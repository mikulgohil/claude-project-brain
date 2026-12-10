# Project Brain installer for Windows.
# Guide: docs/guides/non-technical-setup.md
#
# First it asks what to set up:
#   1  Project Brain only (most people): installs nothing, writes only Documents\Project Brain.
#   2  Project Brain and developer tools
#   3  Developer tools only
# Developer tools are a menu; the person picks what they want:
#   Git, GitHub CLI, Node.js LTS, Vercel CLI, Claude Code, GitHub Desktop, VS Code.
# Each tool is tried with winget first (built into Windows 10 and 11; Git, GitHub CLI and
# Node.js may show a Windows admin prompt). If that fails or is declined, it falls back to a
# per-user install that needs no admin rights, under %LOCALAPPDATA%\Programs, and adds it to
# this user's PATH. Claude Code on Windows needs Git, so picking it adds Git.
# A Project Brain folder that is replaced is renamed with a date, never deleted.
#
# Run it either way:
#   1. Double-click "Install Project Brain.bat" in the same folder.
#   2. Open PowerShell (Start menu, type PowerShell) and paste:
#      [Net.ServicePointManager]::SecurityProtocol='Tls12'; iex (irm 'https://raw.githubusercontent.com/mikulgohil/claude-project-brain/main/setup/windows/install-project-brain.ps1')
#      Developer tools only: set $env:PB_TOOLS='1' first, in the same window.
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
    $Record = Join-Path $BrainHome 'What was installed.txt'   # plain-language log of every change, with how to undo it
    $script:Route = @{}   # per tool: 'winget' or 'user', so the record says what really happened
    $Programs = Join-Path $env:LOCALAPPDATA 'Programs'
    $Arm = $env:PROCESSOR_ARCHITECTURE -eq 'ARM64'
    $Work = Join-Path ([IO.Path]::GetTempPath()) ('project-brain-' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $Work -Force | Out-Null
    $script:BrainDone = $false
    $script:Claude = $null

    function Step($Text) { Write-Host ''; Write-Host $Text -ForegroundColor Cyan }
    function Have($Cmd) { [bool](Get-Command $Cmd -ErrorAction SilentlyContinue) }
    function Write-Record([string[]]$Lines) {
        New-Item -ItemType Directory -Path $BrainHome -Force | Out-Null
        Add-Content -LiteralPath $Record -Value $Lines -Encoding UTF8
    }
    function Write-RecordHeader($Title) { Write-Record @('', "=== $(Get-Date -Format 'yyyy-MM-dd HH:mm') : $Title ===") }
    function Confirm-Yes($Question) { return ((Read-Host $Question).Trim() -match '^(y|yes)$') }
    function Get-File($Url, $Out) { Invoke-WebRequest -UseBasicParsing -Uri $Url -OutFile $Out }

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

    # -------------------------------------------------------------------------
    # Project Brain
    # -------------------------------------------------------------------------
    function Setup-Brain {
        Step 'What this part does'
        Write-Host "  - Downloads Project Brain from GitHub (github.com/$Repo), about 1.5 MB."
        Write-Host "  - Creates the folder: $BrainHome"
        Write-Host '    and puts the plugin file there, plus a project folder if you choose one.'
        Write-Host '  - Installs no apps, needs no admin rights, and changes no settings.'
        Write-Host '  - To remove it later: delete the Project Brain folder in Documents.'
        if ((Read-Host 'Press Enter to continue, or type n and press Enter to stop').Trim() -match '^(n|no)$') {
            Write-Host 'Stopped. Nothing was changed.'; return
        }

        Step 'Checking the Claude desktop app'
        $script:Claude = Find-Claude
        if ($script:Claude) {
            Write-Host 'Claude is installed.'
        } else {
            Write-Host 'Claude is not installed yet. Opening the download page in your browser.'
            Write-Host 'Download Claude for Windows, run the installer, then come back here.'
            Start-Process 'https://claude.ai/download'
            [void](Read-Host 'When Claude is installed, press Enter to continue')
            $script:Claude = Find-Claude
            if (-not $script:Claude) { Write-Host 'Claude was not found. Setup will continue; install it before step A of the next steps.' -ForegroundColor Yellow }
        }

        Step 'Downloading Project Brain'
        New-Item -ItemType Directory -Path $BrainHome -Force | Out-Null
        $repoZip = Join-Path $Work 'repo.zip'
        try { Get-File "https://codeload.github.com/$Repo/zip/refs/heads/$Branch" $repoZip }
        catch { throw 'Could not download from GitHub. Check your internet connection, or a company network may block GitHub downloads (use the files-from-your-tech-lead way in the guide).' }
        Expand-Archive -LiteralPath $repoZip -DestinationPath (Join-Path $Work 'repo') -Force
        $src = (Get-ChildItem -LiteralPath (Join-Path $Work 'repo') -Directory | Select-Object -First 1).FullName
        $pluginSrc = Join-Path $src 'plugins\project-brain'
        if (-not (Test-Path -LiteralPath (Join-Path $pluginSrc '.claude-plugin\plugin.json'))) { throw 'The download did not contain the plugin.' }

        Step 'Preparing the plugin file'
        New-ZipFromFolder $pluginSrc $PluginZip
        $version = (Get-Content -LiteralPath (Join-Path $pluginSrc '.claude-plugin\plugin.json') -Raw | ConvertFrom-Json).version
        Write-Host "Plugin file ready (version $version): $PluginZip"
        Write-RecordHeader 'Project Brain files'
        Write-Record @("- Plugin file (version $version): $PluginZip",
            '  What it is: the Project Brain add-on, ready to upload in Claude (Customize, Plugins, Add, Upload plugin).',
            '  To remove: delete the file. To remove the plugin from Claude: Customize, Plugins, project-brain, Remove.')

        Step 'Which project brain do you want on this computer?'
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
            Write-Host 'Skipped. You will use the GitHub connector.'
        }
        if ($brainDir) {
            Write-Record @("- Project folder: $brainDir", "  What it is: a copy of the project's shared notes, for Claude to read in Cowork.", '  To remove: delete the folder.')
        }
        if ($brainDir -and -not (Get-ChildItem -LiteralPath $brainDir -Recurse -Depth 3 -Filter 'brain.yaml' -ErrorAction SilentlyContinue | Select-Object -First 1)) {
            Write-Host 'Warning: this folder has no brain.yaml, so it may not be a project brain. Check with your tech lead.' -ForegroundColor Yellow
        }

        $script:Next = @"
Project Brain: what to do next
==============================

A. Add the plugin to Claude (once, and again after each update)
   1. Open Claude and click Cowork.
   2. In the left sidebar click Customize (newer versions: Explore), then Plugins.
   3. Click Add, then Upload plugin.
   4. Choose this file: $PluginZip

B. Open the project in Cowork
   1. In Cowork, create a new project and choose "Use an existing folder".
   2. Pick the project's own folder inside: $BrainHome
   3. Allow Claude to use the folder when asked.

C. Connect your work accounts (once)
   Customize (or Settings) > Connectors > Connect: Atlassian (Jira and Confluence), Slack, Microsoft 365.

D. Say: "Work on <project name>"
   The demo project is called "Harbourline website".

To update later, run the setup again. Your old folder is kept with a date in its name.
Full guide: https://github.com/$Repo/blob/$Branch/docs/guides/non-technical-setup.md
"@
        Set-Content -LiteralPath (Join-Path $BrainHome 'START HERE.txt') -Value $script:Next -Encoding UTF8
        $script:BrainDone = $true
    }

    # -------------------------------------------------------------------------
    # Developer tools
    # -------------------------------------------------------------------------
    function Update-SessionPath {
        $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
    }
    function Add-UserPath($Dir) {
        $p = [Environment]::GetEnvironmentVariable('Path', 'User')
        if (-not (($p -split ';') -contains $Dir)) {
            [Environment]::SetEnvironmentVariable('Path', $(if ($p) { "$p;$Dir" } else { $Dir }), 'User')
            Write-Record @("- Added $Dir to your PATH, so new PowerShell windows find the tool.",
                '  To undo: Start, type "environment variables for your account", open Path, remove that line.')
        }
        Update-SessionPath
    }
    function Install-Winget($Id, [switch]$UserScope, [switch]$MayAskAdmin) {
        if (-not (Have 'winget')) { return $false }
        if ($MayAskAdmin) {
            Write-Host '  Windows may now ask: "Do you want to allow this app to make changes to your device?"' -ForegroundColor Yellow
            Write-Host '  That is expected: this tool normally installs for all users. Click Yes if you can.'
            Write-Host '  If you click No, or cannot, it is installed just for you instead.'
        }
        $wargs = @('install', '--id', $Id, '-e', '--silent', '--accept-source-agreements', '--accept-package-agreements')
        if ($UserScope) { $wargs += @('--scope', 'user') }
        & winget @wargs | Out-Host
        $ok = ($LASTEXITCODE -eq 0)
        Update-SessionPath
        return $ok
    }
    function Get-LatestAsset($GitHubRepo, $Pattern) {
        $rel = Invoke-RestMethod -UseBasicParsing -Uri "https://api.github.com/repos/$GitHubRepo/releases/latest"
        $asset = $rel.assets | Where-Object { $_.name -match $Pattern } | Select-Object -First 1
        if (-not $asset) { throw "No download found for $GitHubRepo" }
        return $asset.browser_download_url
    }
    function Expand-ToPrograms($ZipUrl, $Name) {
        $zipFile = Join-Path $Work "$Name.zip"
        Get-File $ZipUrl $zipFile
        $dest = Join-Path $Programs $Name
        if (Test-Path -LiteralPath $dest) { Remove-Item -LiteralPath $dest -Recurse -Force }
        New-Item -ItemType Directory -Path $Programs -Force | Out-Null
        Expand-Archive -LiteralPath $zipFile -DestinationPath $dest -Force
        return $dest
    }

    # Plain-language facts shown BEFORE anything is installed, and written to the record afterwards.
    # Sizes are approximate and vary by version.
    $Tools = @(
        @{ Key = 'git'; Label = 'Git'; Why = 'version control, needed for any GitHub work'; Cmd = 'git'
           From = 'the official Git for Windows package (gitforwindows.org), through winget'
           Where = 'Program Files for all users, or just for you in your Programs folder; about 400 MB'
           Asks = 'possibly the Windows admin prompt (Yes if you can; No installs it just for you)'
           RemoveWinget = 'Settings, Apps, Installed apps, Git, Uninstall'; RemoveUser = "delete the folder $Programs\Git" },
        @{ Key = 'gh'; Label = 'GitHub CLI (gh)'; Why = 'GitHub from the terminal: pull requests, issues'; Cmd = 'gh'
           From = "GitHub's official release (cli.github.com), through winget"
           Where = 'Program Files, or just for you in your Programs folder; about 40 MB'
           Asks = 'possibly the Windows admin prompt (Yes if you can; No installs it just for you)'
           RemoveWinget = 'Settings, Apps, Installed apps, GitHub CLI, Uninstall'; RemoveUser = "delete the folder $Programs\gh" },
        @{ Key = 'node'; Label = 'Node.js LTS'; Why = 'runs JavaScript tools and the brain checker'; Cmd = 'node'
           From = 'nodejs.org, the official Long Term Support build, through winget'
           Where = 'Program Files, or just for you in your Programs folder; about 110 MB'
           Asks = 'possibly the Windows admin prompt (Yes if you can; No installs it just for you)'
           RemoveWinget = 'Settings, Apps, Installed apps, Node.js, Uninstall'; RemoveUser = "delete the folder $Programs\nodejs" },
        @{ Key = 'vercel'; Label = 'Vercel CLI'; Why = 'deploy websites to Vercel (adds Node.js)'; Cmd = 'vercel'
           From = 'npm, the official Node.js package registry (package: vercel)'
           Where = 'your npm folder, about 180 MB'; Asks = 'nothing'
           RemoveWinget = 'in PowerShell: npm uninstall -g vercel'; RemoveUser = 'in PowerShell: npm uninstall -g vercel' },
        @{ Key = 'claude'; Label = 'Claude Code'; Why = 'Claude in the terminal, for developers (adds Git)'; Cmd = 'claude'
           From = "Anthropic's official installer (claude.ai/install.ps1)"
           Where = "$env:USERPROFILE\.local\bin and $env:USERPROFILE\.local\share\claude, about 300 MB"; Asks = 'nothing'
           RemoveWinget = "delete $env:USERPROFILE\.local\bin\claude.exe and the folder $env:USERPROFILE\.local\share\claude"
           RemoveUser = "delete $env:USERPROFILE\.local\bin\claude.exe and the folder $env:USERPROFILE\.local\share\claude" },
        @{ Key = 'desktop'; Label = 'GitHub Desktop'; Why = 'GitHub with buttons instead of commands'; Cmd = $null
           From = "GitHub's official installer (desktop.github.com)"
           Where = 'just for you, about 420 MB'; Asks = 'nothing'
           RemoveWinget = 'Settings, Apps, Installed apps, GitHub Desktop, Uninstall'; RemoveUser = 'Settings, Apps, Installed apps, GitHub Desktop, Uninstall' },
        @{ Key = 'vscode'; Label = 'VS Code'; Why = 'code and text editor'; Cmd = 'code'
           From = "Microsoft's official user installer (code.visualstudio.com)"
           Where = 'just for you, about 500 MB'; Asks = 'nothing'
           RemoveWinget = 'Settings, Apps, Installed apps, Visual Studio Code, Uninstall'; RemoveUser = 'Settings, Apps, Installed apps, Visual Studio Code, Uninstall' }
    )
    function Test-Installed($Tool) {
        if ($Tool.Key -eq 'desktop') { return (Test-Path (Join-Path $env:LOCALAPPDATA 'GitHubDesktop\GitHubDesktop.exe')) }
        return (Have $Tool.Cmd)
    }
    function Get-ToolVersion($Tool) {
        try {
            switch ($Tool.Key) {
                'desktop' { return 'app installed' }
                'vscode'  { return 'VS Code ' + ((& code --version 2>$null) | Select-Object -First 1) }
                'node'    { return 'node ' + (& node --version 2>$null) }
                default   { return ((& $Tool.Cmd --version 2>$null) | Select-Object -First 1) }
            }
        } catch { return 'installed' }
    }

    function Install-Tool($Key) {
        switch ($Key) {
            'git' {
                if (Install-Winget 'Git.Git' -MayAskAdmin) { $script:Route.git = 'winget'; return }
                $script:Route.git = 'user'
                Write-Host 'Using the per-user Git instead (no admin needed).'
                $url = Get-LatestAsset 'git-for-windows/git' $(if ($Arm) { '^PortableGit-.*-arm64\.7z\.exe$' } else { '^PortableGit-.*-64-bit\.7z\.exe$' })
                $exe = Join-Path $Work 'PortableGit.exe'
                Get-File $url $exe
                $dest = Join-Path $Programs 'Git'
                Start-Process -FilePath $exe -ArgumentList @('-y', "-o`"$dest`"") -Wait
                Add-UserPath (Join-Path $dest 'cmd')
                [Environment]::SetEnvironmentVariable('CLAUDE_CODE_GIT_BASH_PATH', (Join-Path $dest 'bin\bash.exe'), 'User')
            }
            'gh' {
                if (Install-Winget 'GitHub.cli' -MayAskAdmin) { $script:Route.gh = 'winget'; return }
                $script:Route.gh = 'user'
                Write-Host 'Using the per-user GitHub CLI instead (no admin needed).'
                $dest = Expand-ToPrograms (Get-LatestAsset 'cli/cli' $(if ($Arm) { '_windows_arm64\.zip$' } else { '_windows_amd64\.zip$' })) 'gh'
                Add-UserPath (Join-Path $dest 'bin')
            }
            'node' {
                if (Install-Winget 'OpenJS.NodeJS.LTS' -MayAskAdmin) { $script:Route.node = 'winget'; return }
                $script:Route.node = 'user'
                Write-Host 'Using the per-user Node.js instead (no admin needed).'
                $lts = (Invoke-RestMethod -UseBasicParsing -Uri 'https://nodejs.org/dist/index.json') | Where-Object { $_.lts } | Select-Object -First 1
                $plat = $(if ($Arm) { 'win-arm64' } else { 'win-x64' })
                $dest = Expand-ToPrograms "https://nodejs.org/dist/$($lts.version)/node-$($lts.version)-$plat.zip" 'nodejs'
                $inner = (Get-ChildItem -LiteralPath $dest -Directory | Select-Object -First 1).FullName
                Add-UserPath $inner
            }
            'vercel' {
                & npm.cmd install -g --no-fund --no-update-notifier vercel | Out-Host
                Update-SessionPath
            }
            'claude' {
                # Its own process: Anthropic's installer calls "exit", which would close this window.
                Start-Process -FilePath 'powershell.exe' -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', "[Net.ServicePointManager]::SecurityProtocol='Tls12'; irm https://claude.ai/install.ps1 | iex" -Wait -NoNewWindow
                Add-UserPath (Join-Path $env:USERPROFILE '.local\bin')
            }
            'desktop' {
                if (Install-Winget 'GitHub.GitHubDesktop' -UserScope) { return }
                $exe = Join-Path $Work 'GitHubDesktopSetup.exe'
                Get-File 'https://central.github.com/deployments/desktop/desktop/latest/win32' $exe
                Start-Process -FilePath $exe -Wait
            }
            'vscode' {
                if (Install-Winget 'Microsoft.VisualStudioCode' -UserScope) { return }
                $exe = Join-Path $Work 'VSCodeUserSetup.exe'
                Get-File $(if ($Arm) { 'https://update.code.visualstudio.com/latest/win32-arm64-user/stable' } else { 'https://update.code.visualstudio.com/latest/win32-x64-user/stable' }) $exe
                Start-Process -FilePath $exe -ArgumentList '/VERYSILENT', '/NORESTART', '/MERGETASKS=!runcode' -Wait
                Update-SessionPath
            }
        }
    }

    function Setup-Tools {
        Step 'Developer tools'
        Write-Host "Pick what you need. Anything already installed is skipped.`n"
        for ($i = 0; $i -lt $Tools.Count; $i++) {
            $t = $Tools[$i]
            $mark = $(if (Test-Installed $t) { '  (already installed)' } else { '' })
            Write-Host ('  {0}  {1,-16} {2}{3}' -f ($i + 1), $t.Label, $t.Why, $mark)
        }
        Write-Host '  a  All of the above'
        $answer = Read-Host 'Type the numbers you want, separated by spaces (for example: 1 2 5), or press Enter to skip'
        $picked = @()
        if ($answer -match '[aA]') { $picked = $Tools.Key }
        else {
            foreach ($n in ($answer -split '[\s,]+')) {
                if ($n -match '^\d+$' -and [int]$n -ge 1 -and [int]$n -le $Tools.Count) { $picked += $Tools[[int]$n - 1].Key }
            }
        }
        if ($picked -contains 'vercel' -and $picked -notcontains 'node') { $picked += 'node' }   # Vercel CLI runs on Node.js
        if ($picked -contains 'claude' -and $picked -notcontains 'git') { $picked += 'git' }     # Claude Code on Windows needs Git
        if (-not $picked) { Write-Host 'No tools picked.'; return }

        Step 'Here is exactly what will happen'
        $todo = @($Tools | Where-Object { $picked -contains $_.Key -and -not (Test-Installed $_) })
        foreach ($t in $Tools) {
            if ($picked -notcontains $t.Key) { continue }
            if (Test-Installed $t) { Write-Host "  $($t.Label): already installed, nothing to do."; continue }
            Write-Host "  $($t.Label): $($t.Why)"
            Write-Host "      From:     $($t.From)"
            Write-Host "      Goes to:  $($t.Where)"
            Write-Host "      Asks you: $($t.Asks)"
            Write-Host "      Remove:   $($t.RemoveWinget)"
        }
        if (-not $todo) { Write-Host 'Nothing to install.'; return }
        Write-Host ''
        Write-Host 'Nothing has been installed yet. Sizes are approximate.'
        Write-Host 'A record of everything installed, with how to remove it, will be saved in:'
        Write-Host "  $Record"
        if (-not (Confirm-Yes 'Install these now? Type y and press Enter, or just press Enter to cancel')) {
            Write-Host 'Cancelled. Nothing was installed.'; return
        }
        Write-RecordHeader 'Developer tools'

        $results = @()
        foreach ($t in $Tools) {
            if ($picked -notcontains $t.Key) { continue }
            if (Test-Installed $t) { $results += ,@($t.Label, "already installed: $(Get-ToolVersion $t)"); continue }
            Step "Installing $($t.Label)"
            Write-Host "  From:    $($t.From)"
            Write-Host "  Goes to: $($t.Where)"
            try { Install-Tool $t.Key } catch { Write-Host "  $($_.Exception.Message)" -ForegroundColor Yellow }
            if (Test-Installed $t) {
                $results += ,@($t.Label, "installed: $(Get-ToolVersion $t)")
                $how = $(if ($script:Route[$t.Key] -eq 'user') { 'just for you (no admin)' } elseif ($script:Route[$t.Key] -eq 'winget') { 'with winget' } else { 'from the official source' })
                $remove = $(if ($script:Route[$t.Key] -eq 'user') { $t.RemoveUser } else { $t.RemoveWinget })
                Write-Record @("- $($t.Label) ($(Get-ToolVersion $t)): $($t.Why).", "  Installed $how. From: $($t.From).", "  To remove: $remove.")
            }
            else {
                $results += ,@($t.Label, "NOT installed, see the guide's developer tools section")
                Write-Record @("- $($t.Label): the install did not finish.", "  If anything was left behind, remove it with: $($t.RemoveUser).")
            }
        }
        Step 'Developer tools summary'
        foreach ($r in $results) { Write-Host ('  {0,-16} {1}' -f $r[0], $r[1]) }
        Write-Host ''
        Write-Host 'A record of what was installed and how to remove each item is in:'
        Write-Host "  $Record"
        Write-Host 'Open a NEW PowerShell window before using these commands, so it picks up the new tools.'
        Write-Host 'Next steps for developers: run "gh auth login", and "claude" to sign in to Claude Code.'
    }

    # -------------------------------------------------------------------------
    try {
        Clear-Host
        Write-Host 'Project Brain setup for Windows' -ForegroundColor White
        $mode = $(if ($env:PB_TOOLS) { '3' } else { '' })
        if (-not $mode) {
            Write-Host ''
            Write-Host 'What do you want to set up?'
            Write-Host '  1  Project Brain only (most people choose this; installs nothing)'
            Write-Host '  2  Project Brain and developer tools (Git, GitHub CLI, Node.js, Vercel CLI, Claude Code and more)'
            Write-Host '  3  Developer tools only'
            $mode = (Read-Host 'Type 1, 2 or 3 and press Enter').Trim()
        }
        switch ($mode) {
            '2' { Setup-Brain; Setup-Tools }
            '3' { Setup-Tools }
            default { Setup-Brain }
        }

        Step 'Done.'
        if ($script:BrainDone) {
            Write-Host $script:Next
            Invoke-Item -LiteralPath $BrainHome
            if ($script:Claude -like 'shell:*') { Start-Process explorer.exe $script:Claude } elseif ($script:Claude) { Start-Process $script:Claude }
        }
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
