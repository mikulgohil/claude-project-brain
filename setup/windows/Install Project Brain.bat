@echo off
rem Project Brain installer for Windows: double-click this file.
rem It runs install-project-brain.ps1 from the same folder, allowing it for this one run only.
rem Guide: docs/guides/non-technical-setup.md
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-project-brain.ps1"
