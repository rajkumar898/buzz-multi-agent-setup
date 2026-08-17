<#
.SYNOPSIS
    Prepares Windows and installs the Claude Code and Codex CLIs for use with Buzz.

.DESCRIPTION
    Automates Phase A and Phase B of docs/SETUP-WINDOWS.md.

    This script makes two changes to your machine, both reversible:

      1. Sets the PowerShell execution policy to RemoteSigned for the CURRENT USER only.
         Windows blocks .ps1 files by default, and npm ships as a .ps1 script, so npm
         cannot run at all until this is changed. No administrator rights are required.
         Undo with:  Set-ExecutionPolicy -Scope CurrentUser Undefined

      2. Installs two global npm packages:
           @anthropic-ai/claude-code
           @openai/codex
         Undo with:  npm uninstall -g @anthropic-ai/claude-code @openai/codex

    It does NOT install Node.js or Git — it checks for them and tells you where to get
    them, because those installers are better run interactively.

    Read this script before running it.

.EXAMPLE
    .\setup-windows.ps1

.EXAMPLE
    .\setup-windows.ps1 -SkipPolicy
    Skips the execution-policy change if you have already made it.
#>

[CmdletBinding()]
param(
    [switch]$SkipPolicy
)

$ErrorActionPreference = 'Stop'
$script:Failed = $false

function Write-Step  { param($m) Write-Host "`n=== $m" -ForegroundColor Cyan }
function Write-Ok    { param($m) Write-Host "  [ OK ] $m" -ForegroundColor Green }
function Write-Warn2 { param($m) Write-Host "  [WARN] $m" -ForegroundColor Yellow }
function Write-Bad   { param($m) Write-Host "  [FAIL] $m" -ForegroundColor Red; $script:Failed = $true }

function Test-Command {
    param($Name)
    $null -ne (Get-Command $Name -ErrorAction SilentlyContinue)
}

Write-Host @"

  Buzz multi-agent setup - Windows
  Phases A and B of docs/SETUP-WINDOWS.md

"@ -ForegroundColor White

# ---------------------------------------------------------------- architecture
Write-Step "Checking PowerShell architecture"
if ([Environment]::Is64BitProcess) {
    Write-Ok "Running 64-bit PowerShell"
} else {
    Write-Bad "This is 32-bit PowerShell (x86). Close it and open 'Windows PowerShell' instead."
    Write-Host "`nStopping - rerun from the 64-bit shell.`n" -ForegroundColor Red
    exit 1
}

# ---------------------------------------------------------------- policy
if (-not $SkipPolicy) {
    Write-Step "Setting execution policy (CurrentUser -> RemoteSigned)"
    $current = Get-ExecutionPolicy -Scope CurrentUser
    if ($current -eq 'RemoteSigned' -or $current -eq 'Unrestricted' -or $current -eq 'Bypass') {
        Write-Ok "Already set to $current"
    } else {
        Write-Host "  Current policy: $current" -ForegroundColor Gray
        Write-Host "  npm ships as a .ps1 script and cannot run while scripts are blocked." -ForegroundColor Gray
        $answer = Read-Host "  Change it to RemoteSigned for your user account? [y/N]"
        if ($answer -match '^[Yy]') {
            Set-ExecutionPolicy -Scope CurrentUser RemoteSigned -Force
            Write-Ok "Execution policy set to RemoteSigned"
        } else {
            Write-Bad "Declined. npm will not work until this is changed."
        }
    }
} else {
    Write-Step "Skipping execution policy change (-SkipPolicy)"
}

# ---------------------------------------------------------------- node
Write-Step "Checking Node.js and npm"
if (Test-Command node) {
    $nodeVer = (& node --version)
    $major = [int](($nodeVer -replace '^v','') -split '\.')[0]
    if ($major -ge 20) { Write-Ok "node $nodeVer" }
    else { Write-Warn2 "node $nodeVer - version 20 or newer is recommended" }
} else {
    Write-Bad "node not found. Install the LTS build from https://nodejs.org then reopen PowerShell."
}

if (Test-Command npm) {
    Write-Ok "npm $(& npm --version)"
} else {
    Write-Bad "npm not found. It ships with Node.js - see above."
}

# ---------------------------------------------------------------- git
Write-Step "Checking Git for Windows"
if (Test-Command git) {
    Write-Ok (& git --version)
} else {
    Write-Bad "git not found. Buzz requires Git Bash on Windows - install from https://git-scm.com"
}

if ($script:Failed) {
    Write-Host "`nPrerequisites are missing. Install them, reopen PowerShell, and rerun this script.`n" -ForegroundColor Red
    exit 1
}

# ---------------------------------------------------------------- CLIs
Write-Step "Installing the agent CLIs"

function Install-Cli {
    param($Package, $Command, $Label)

    if (Test-Command $Command) {
        Write-Ok "$Label already installed - $(& $Command --version 2>&1 | Select-Object -First 1)"
        return
    }

    Write-Host "  Installing $Package ..." -ForegroundColor Gray
    & npm install -g $Package 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }

    # npm may block the package's postinstall script, which is what places the binary.
    if (-not (Test-Command $Command)) {
        Write-Warn2 "$Command not on PATH yet - npm most likely blocked the postinstall script."
        Write-Host "  Attempting to approve pending install scripts ..." -ForegroundColor Gray
        & npm approve-scripts --allow-scripts-pending 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
        & npm install -g $Package 2>&1 | ForEach-Object { Write-Host "    $_" -ForegroundColor DarkGray }
    }

    if (Test-Command $Command) { Write-Ok "$Label installed" }
    else { Write-Warn2 "$Label still not on PATH. Close and reopen PowerShell, then run .\scripts\verify.ps1" }
}

Install-Cli -Package '@anthropic-ai/claude-code' -Command 'claude' -Label 'Claude Code'
Install-Cli -Package '@openai/codex'             -Command 'codex'  -Label 'Codex'

# ---------------------------------------------------------------- gateway check
Write-Step "Checking for gateway overrides on Claude Code"
$overrides = @('ANTHROPIC_API_KEY','ANTHROPIC_BASE_URL','ANTHROPIC_AUTH_TOKEN') |
    Where-Object { [Environment]::GetEnvironmentVariable($_, 'User') -or (Get-Item "env:$_" -ErrorAction SilentlyContinue) }

if ($overrides) {
    Write-Warn2 "These variables are set: $($overrides -join ', ')"
    Write-Host "  They redirect Claude Code to a third-party gateway and bypass your Claude plan." -ForegroundColor Gray
    Write-Host "  Your Buzz agent would silently run a different model. To clear them:" -ForegroundColor Gray
    foreach ($v in $overrides) {
        Write-Host "    [Environment]::SetEnvironmentVariable(`"$v`",`$null,`"User`")" -ForegroundColor Gray
    }
} else {
    Write-Ok "No gateway overrides found"
}

# ---------------------------------------------------------------- next steps
Write-Host @"

  ---------------------------------------------------------------
  Phases A and B are done. Next, sign in to each CLI:

      claude      # complete the browser sign-in, then /exit
      codex       # sign in with your ChatGPT account, then exit

  Confirm everything with:

      .\scripts\verify.ps1

  Then continue from Phase C in docs/SETUP-WINDOWS.md - installing
  Buzz, creating a community, and configuring the two agents.
  ---------------------------------------------------------------

"@ -ForegroundColor White
