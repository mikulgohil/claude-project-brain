# Project Brain installer for Windows.
# Guide: docs/guides/non-technical-setup.md
#
# Needs nothing installed: only Windows PowerShell 5.1, which Windows 10 and 11 include.
# Does NOT install git, the GitHub CLI, Node, winget packages or anything that needs admin rights.
# Changes only: Documents\Project Brain (created or updated).
# A folder that is replaced is renamed with a date, never deleted.
#
# Run it either way:
#   1. Double-click "Install Project Brain.bat" in the same folder.
#   2. Open PowerShell (Start menu, type PowerShell) and paste:
#      [Net.ServicePointManager]::SecurityProtocol='Tls12'; iex (irm 'https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/windows/install-project-brain.ps1')
#
# Written without "exit" so that running it with iex never closes the user's window.

# Change these two lines when the plugin repo moves to the company GitHub organisation.
$Repo = 'mikulgohil/claude-project-brain'
$Branch = 'main'

function Install-ProjectBrain {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'   # the progress bar makes downloads 10x slower in PowerShell 5.1
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem

    # Documents may be redirected to OneDrive; GetFolderPath follows the redirect.
    $BrainHome = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Project Brain'
    $PluginZip = Join-Path $BrainHome 'project-brain-plugin.zip'
    $Work = Join-Path ([IO.Path]::GetTempPath()) ('project-brain-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $Work -Force | Out-Null

    function Step($Text) { Write-Host ''; Write-Host $Text -ForegroundColor Cyan }

    function Find-Claude {
        $candidates = @(
            (Join-Path $env:LOCALAPPDATA 'AnthropicClaude\claude.exe'),
            (Join-Path $env:LOCALAPPDATA 'Programs\Claude\Claude.exe'),
            (Join-Path $env:ProgramFiles 'Claude\Claude.exe')
        )
        foreach ($c in $candidates) { if (Test-Path -LiteralPath $c) { return $c } }
        try {
            $app = Get-StartApps | Where-Object { $_.Name -eq 'Claude' } | Select-Object -First 1
            if ($app) { return "shell:AppsFolder\$($app.AppID)" }
        } catch { }
        return $null
    }

    function Move-Aside($Path) {
        if (Test-Path -LiteralPath $Path) {
            $old = "$Path (old $(Get-Date -Format 'yyyy-MM-dd-HHmmss'))"
            Rename-Item -LiteralPath $Path -NewName (Split-Path $old -Leaf)
            Write-Host "Kept your previous copy as: $old"
        }
    }

    # Zip with forward slashes in entry names. Compress-Archive in PowerShell 5.1 can write
    # backslashes, which other tools then read as one long file name instead of folders.
    function New-ZipFromFolder($Source, $Destination) {
        if (Test-Path -LiteralPath $Destination) { Remove-Item -LiteralPath $Destination -Force }
        $base = (Resolve-Path -LiteralPath $Source).Path.TrimEnd('\') + '\'
        $zip = [IO.Compression.ZipFile]::Open($Destination, [IO.Compression.ZipArchiveMode]::Create)
        try {
            Get-ChildItem -LiteralPath $Source -Recurse -File -Force | ForEach-Object {
                $rel = $_.FullName.Substring($base.Length).Replace('\', '/')
                if ($rel -like 'evals/*' -or $_.Name -eq '.DS_Store') { return }
                [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $rel)
            }
        } finally { $zip.Dispose() }
    }

    # A zip from the tech lead may hold one top-level folder or loose files; return the brain folder.
    function Get-BrainRoot($Dir) {
        $entries = @(Get-ChildItem -LiteralPath $Dir -Force | Where-Object { $_.Name -notin '__MACOSX', '.DS_Store' })
        if ($entries.Count -eq 1 -and $entries[0].PSIsContainer) { return $entries[0].FullName }
        return $Dir
    }

    try {
        Clear-Host
        Write-Host 'Project Brain setup for Windows' -ForegroundColor White
        Write-Host 'This takes about a minute. It installs nothing except files in Documents\Project Brain.'

        # 1. Claude Desktop -------------------------------------------------------
        Step 'Step 1 of 4: checking the Claude desktop app'
        $claude = Find-Claude
        if ($claude) {
            Write-Host 'Claude is installed.'
        } else {
            Write-Host 'Claude is not installed yet. Opening the download page in your browser.'
            Write-Host 'Download Claude for Windows, run the installer, then come back here.'
            Start-Process 'https://claude.ai/download'
            [void](Read-Host 'When Claude is installed, press Enter to continue')
            $claude = Find-Claude
            if (-not $claude) { Write-Host 'Claude was not found. Setup will continue; install it before step A of the next steps.' -ForegroundColor Yellow }
        }

        # 2. Download the plugin -------------------------------------------------
        Step 'Step 2 of 4: downloading Project Brain'
        New-Item -ItemType Directory -Path $BrainHome -Force | Out-Null
        $repoZip = Join-Path $Work 'repo.zip'
        try {
            Invoke-WebRequest -UseBasicParsing -Uri "https://codeload.github.com/$Repo/zip/refs/heads/$Branch" -OutFile $repoZip
        } catch {
            throw 'Could not download from GitHub. Check your internet connection, or a company network may block GitHub downloads (use option 3 in the guide).'
        }
        Expand-Archive -LiteralPath $repoZip -DestinationPath (Join-Path $Work 'repo') -Force
        $src = (Get-ChildItem -LiteralPath (Join-Path $Work 'repo') -Directory | Select-Object -First 1).FullName
        $pluginSrc = Join-Path $src 'plugins\project-brain'
        if (-not (Test-Path -LiteralPath (Join-Path $pluginSrc '.claude-plugin\plugin.json'))) { throw 'The download did not contain the plugin.' }

        # 3. Package the plugin --------------------------------------------------
        Step 'Step 3 of 4: preparing the plugin file'
        New-ZipFromFolder $pluginSrc $PluginZip
        $version = (Get-Content -LiteralPath (Join-Path $pluginSrc '.claude-plugin\plugin.json') -Raw | ConvertFrom-Json).version
        Write-Host "Plugin file ready (version $version): $PluginZip"

        # 4. Project brain folder ------------------------------------------------
        Step 'Step 4 of 4: which project brain do you want on this computer?'
        Write-Host '  1  The demo project (Harbourline website, sample data, good for trying it out)'
        Write-Host '  2  A brain zip file my tech lead sent me'
        Write-Host '  3  None, I use the GitHub connector'
        $choice = (Read-Host 'Type 1, 2 or 3 and press Enter').Trim()
        $brainDir = $null

        if ($choice -eq '1') {
            $brainDir = Join-Path $BrainHome 'Harbourline website'
            Move-Aside $brainDir
            Copy-Item -LiteralPath (Join-Path $src 'demo\harbourline-website') -Destination $brainDir -Recurse
        } elseif ($choice -eq '2') {
            Write-Host 'Drag the zip file from File Explorer into this window, then press Enter.'
            $zipPath = (Read-Host '>').Trim().Trim('"').Trim("'")
            if (-not (Test-Path -LiteralPath $zipPath -PathType Leaf)) { throw "Could not find the file: $zipPath" }
            $unpacked = Join-Path $Work 'brain'
            Expand-Archive -LiteralPath $zipPath -DestinationPath $unpacked -Force
            $root = Get-BrainRoot $unpacked
            $brainDir = Join-Path $BrainHome ([IO.Path]::GetFileNameWithoutExtension($zipPath))
            Move-Aside $brainDir
            Copy-Item -LiteralPath $root -Destination $brainDir -Recurse
            $junk = Join-Path $brainDir '__MACOSX'
            if (Test-Path -LiteralPath $junk) { Remove-Item -LiteralPath $junk -Recurse -Force }
        } else {
            Write-Host 'Skipped. You will use the GitHub connector (option 1 in the guide).'
        }

        if ($brainDir -and -not (Get-ChildItem -LiteralPath $brainDir -Recurse -Depth 3 -Filter 'brain.yaml' -ErrorAction SilentlyContinue | Select-Object -First 1)) {
            Write-Host 'Warning: this folder has no brain.yaml, so it may not be a project brain. Check with your tech lead.' -ForegroundColor Yellow
        }

        # Next steps file --------------------------------------------------------
        $next = @"
Project Brain: what to do next
==============================

A. Add the plugin to Claude (once, and again after each update)
   1. Open Claude and click Cowork.
   2. In the left sidebar click Customize (newer versions: Explore), then Plugins.
   3. Click Add, then Upload plugin.
   4. Choose this file: $PluginZip

B. Open the project in Cowork
   1. In Cowork, create a new project and choose "Use an existing folder".
   2. Pick the project folder inside: $BrainHome
   3. Allow Claude to use the folder when asked.

C. Connect your work accounts (once)
   Customize (or Settings) > Connectors > Connect: Atlassian (Jira and Confluence), Slack, Microsoft 365.

D. Say: "Work on <project name>"
   The demo project is called "Harbourline website".

To update later, run the setup again. Your old folder is kept with a date in its name.
Full guide: https://github.com/$Repo/blob/$Branch/docs/guides/non-technical-setup.md
"@
        Set-Content -LiteralPath (Join-Path $BrainHome 'START HERE.txt') -Value $next -Encoding UTF8

        Step 'Done.'
        Write-Host $next
        Invoke-Item -LiteralPath $BrainHome
        if ($claude -like 'shell:*') { Start-Process explorer.exe $claude } elseif ($claude) { Start-Process $claude }
    } catch {
        Write-Host ''
        Write-Host "Problem: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host 'Nothing else on your computer was changed.'
        Write-Host 'Take a screenshot of this window and send it to your tech lead.'
    } finally {
        Remove-Item -LiteralPath $Work -Recurse -Force -ErrorAction SilentlyContinue
        [void](Read-Host 'Press Enter to close')
    }
}

Install-ProjectBrain
