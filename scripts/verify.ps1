<#
.SYNOPSIS
    Checks every prerequisite for the Buzz multi-agent setup and reports what is missing.

.DESCRIPTION
    Read-only. Changes nothing on your machine. Run it whenever something is not working -
    it maps each failure back to the phase in docs/SETUP-WINDOWS.md that fixes it.

.EXAMPLE
    .\verify.ps1
#>

[CmdletBinding()]
param()

$results = @()

function Add-Check {
    param($Name, $Status, $Detail, $Fix)
    $script:results += [pscustomobject]@{
        Name = $Name; Status = $Status; Detail = $Detail; Fix = $Fix
    }
}

function Test-Command {
    param($Name)
    $null -ne (Get-Command $Name -ErrorAction SilentlyContinue)
}

Write-Host "`n  Buzz multi-agent setup - verification`n" -ForegroundColor White

# ---- architecture
if ([Environment]::Is64BitProcess) {
    Add-Check 'PowerShell (64-bit)' 'PASS' 'Running 64-bit' $null
} else {
    Add-Check 'PowerShell (64-bit)' 'FAIL' 'Running 32-bit (x86)' 'Open "Windows PowerShell", not the (x86) entry'
}

# ---- execution policy
$policy = Get-ExecutionPolicy -Scope CurrentUser
if ($policy -in @('RemoteSigned','Unrestricted','Bypass')) {
    Add-Check 'Execution policy' 'PASS' $policy $null
} else {
    Add-Check 'Execution policy' 'FAIL' $policy 'Phase A.2 - Set-ExecutionPolicy -Scope CurrentUser RemoteSigned'
}

# ---- node
if (Test-Command node) {
    $v = & node --version
    $major = [int](($v -replace '^v','') -split '\.')[0]
    if ($major -ge 20) { Add-Check 'Node.js' 'PASS' $v $null }
    else               { Add-Check 'Node.js' 'WARN' "$v (20+ recommended)" 'Phase A.3 - update from nodejs.org' }
} else {
    Add-Check 'Node.js' 'FAIL' 'not found' 'Phase A.3 - install from nodejs.org'
}

# ---- npm
if (Test-Command npm) {
    Add-Check 'npm' 'PASS' (& npm --version) $null
} else {
    Add-Check 'npm' 'FAIL' 'not found' 'Phase A.3 - ships with Node.js; also check the execution policy'
}

# ---- git
if (Test-Command git) {
    Add-Check 'Git for Windows' 'PASS' ((& git --version) -replace 'git version ','') $null
} else {
    Add-Check 'Git for Windows' 'FAIL' 'not found' 'Phase A.4 - Buzz needs Git Bash; install from git-scm.com'
}

# ---- claude code
if (Test-Command claude) {
    Add-Check 'Claude Code CLI' 'PASS' ((& claude --version 2>&1) | Select-Object -First 1) $null
} else {
    Add-Check 'Claude Code CLI' 'FAIL' 'not found' 'Phase B.2 - npm approve-scripts --allow-scripts-pending, then reinstall'
}

# ---- codex
if (Test-Command codex) {
    Add-Check 'Codex CLI' 'PASS' ((& codex --version 2>&1) | Select-Object -First 1) $null
} else {
    Add-Check 'Codex CLI' 'FAIL' 'not found' 'Phase B.1 - npm install -g @openai/codex'
}

# ---- gateway overrides
$overrides = @('ANTHROPIC_API_KEY','ANTHROPIC_BASE_URL','ANTHROPIC_AUTH_TOKEN') |
    Where-Object { [Environment]::GetEnvironmentVariable($_, 'User') -or (Get-Item "env:$_" -ErrorAction SilentlyContinue) }
if ($overrides) {
    Add-Check 'Claude Code model source' 'WARN' "$($overrides -join ', ') set" 'Phase B.4 - clear these or your agent runs a third-party model'
} else {
    Add-Check 'Claude Code model source' 'PASS' 'no gateway overrides' $null
}

# ---- buzz workspace
$buzzPath = Join-Path $HOME '.buzz'
if (Test-Path $buzzPath) {
    Add-Check 'Buzz workspace (.buzz)' 'PASS' $buzzPath $null
} else {
    Add-Check 'Buzz workspace (.buzz)' 'WARN' 'not found' 'Phase C - created when you install and launch Buzz'
}

# ---------------------------------------------------------------- report
foreach ($r in $results) {
    $colour = switch ($r.Status) { 'PASS' {'Green'} 'WARN' {'Yellow'} default {'Red'} }
    $label  = $r.Name.PadRight(26)
    Write-Host ("  [{0}] {1} {2}" -f $r.Status.PadRight(4), $label, $r.Detail) -ForegroundColor $colour
    if ($r.Fix) { Write-Host ("         -> {0}" -f $r.Fix) -ForegroundColor DarkGray }
}

$failed  = ($results | Where-Object Status -eq 'FAIL').Count
$warned  = ($results | Where-Object Status -eq 'WARN').Count

Write-Host ""
if ($failed -gt 0) {
    Write-Host "  $failed check(s) failed, $warned warning(s). See docs/TROUBLESHOOTING.md`n" -ForegroundColor Red
    exit 1
} elseif ($warned -gt 0) {
    Write-Host "  All required checks passed, with $warned warning(s).`n" -ForegroundColor Yellow
} else {
    Write-Host "  All checks passed. Continue from Phase C in docs/SETUP-WINDOWS.md`n" -ForegroundColor Green
}
