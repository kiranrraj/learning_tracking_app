<#
.SYNOPSIS
    LearnTrack server manager — start, stop, reload, logs, port, status
.EXAMPLE
    .\manage.ps1 start
    .\manage.ps1 start  -Port 9000
    .\manage.ps1 seed
    .\manage.ps1 stop
    .\manage.ps1 reload
    .\manage.ps1 port   -Port 9000
    .\manage.ps1 logs
    .\manage.ps1 status
#>

param(
    [Parameter(Position = 0)]
    [string]$Command = "help",
    [int]$Port = 0
)

$ScriptDir  = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $ScriptDir "backend"
$PidFile    = Join-Path $ScriptDir ".learntrack.pid"
$LogFile    = Join-Path $ScriptDir ".learntrack.log"
$PortFile   = Join-Path $ScriptDir ".learntrack.port"
$DefaultPort = 8000

# -- Helpers -------------------------------------------------------------------

function Get-SavedPid {
    if (Test-Path $PidFile) { return [int](Get-Content $PidFile -Raw -ErrorAction SilentlyContinue) }
    return $null
}

function Get-SavedPort {
    if (Test-Path $PortFile) { return [int](Get-Content $PortFile -Raw -ErrorAction SilentlyContinue) }
    return $DefaultPort
}

function Test-ServerRunning {
    $p = Get-SavedPid
    if ($null -eq $p) { return $false }
    return ($null -ne (Get-Process -Id $p -ErrorAction SilentlyContinue))
}

function Write-Info  ([string]$msg) { Write-Host "  [*] $msg" -ForegroundColor Cyan    }
function Write-Ok    ([string]$msg) { Write-Host "  [+] $msg" -ForegroundColor Green   }
function Write-Warn  ([string]$msg) { Write-Host "  [!] $msg" -ForegroundColor Yellow  }
function Write-Fail  ([string]$msg) { Write-Host "  [-] $msg" -ForegroundColor Red     }

# -- Commands ------------------------------------------------------------------

function Start-Server ([int]$ServerPort = $DefaultPort) {
    if (Test-ServerRunning) {
        Write-Warn "Server already running on port $(Get-SavedPort) (PID $(Get-SavedPid))"
        return
    }

    # Clear previous log
    "" | Out-File $LogFile -Encoding utf8

    # Launch uvicorn via cmd so both stdout+stderr go to the log file
    $cmdArgs = "/c uvicorn main:app --reload --port $ServerPort > `"$LogFile`" 2>&1"
    $proc = Start-Process -FilePath "cmd.exe" `
        -ArgumentList $cmdArgs `
        -WorkingDirectory $BackendDir `
        -WindowStyle Hidden `
        -PassThru

    $proc.Id | Out-File $PidFile -Encoding utf8 -NoNewline
    $ServerPort | Out-File $PortFile -Encoding utf8 -NoNewline

    Write-Info "Starting LearnTrack on port $ServerPort (PID $($proc.Id))..."
    Start-Sleep -Seconds 4

    $log = if (Test-Path $LogFile) { Get-Content $LogFile -Raw } else { "" }

    if ($log -match "Application startup complete") {
        Write-Ok "Server is up -> http://localhost:$ServerPort"
        Write-Ok "API docs    -> http://localhost:$ServerPort/docs"
    } elseif ($log -match "error|Error|ERROR|failed|Failed") {
        Write-Fail "Startup error detected. Run:  .\manage.ps1 logs"
    } else {
        Write-Warn "Server launched. Verify with:  .\manage.ps1 logs"
    }
}

function Stop-Server {
    if (-not (Test-ServerRunning)) {
        Write-Warn "Server is not running."
        Remove-Item $PidFile -ErrorAction SilentlyContinue
        return
    }
    $p = Get-SavedPid
    Write-Info "Stopping server (PID $p)..."
    # /T kills the entire process tree (cmd.exe + uvicorn reloader + worker)
    & taskkill /F /T /PID $p 2>&1 | Out-Null
    Remove-Item $PidFile -ErrorAction SilentlyContinue
    Write-Ok "Server stopped."
}

function Show-Logs {
    if (-not (Test-Path $LogFile)) {
        Write-Warn "No log file found. Start the server first."
        return
    }
    Write-Info "Streaming logs - press Ctrl+C to exit"
    Write-Host ""
    Get-Content $LogFile -Tail 40 -Wait
}

function Show-Status {
    Write-Host ""
    if (Test-ServerRunning) {
        $p    = Get-SavedPid
        $port = Get-SavedPort
        Write-Ok "RUNNING  ->  http://localhost:$port  (PID $p)"
    } else {
        Write-Fail "STOPPED"
    }
    Write-Host ""
}

function Invoke-Seed {
    Write-Info "Seeding LearnTrack data..."
    Push-Location $BackendDir
    try {
        & python .\run_seed.py
        if ($LASTEXITCODE -eq 0) {
            Write-Ok "Seed complete."
        } else {
            Write-Fail "Seed failed. Make sure MongoDB is running, then try again."
        }
    } finally {
        Pop-Location
    }
}

function Show-Help {
    Write-Host ""
    Write-Host "  LearnTrack Server Manager" -ForegroundColor Cyan
    Write-Host "  ---------------------------------------------" -ForegroundColor DarkGray
    Write-Host "  .\manage.ps1 start              " -NoNewline; Write-Host "Start server (port 8000 or last used)"
    Write-Host "  .\manage.ps1 start -Port 9000   " -NoNewline; Write-Host "Start on a specific port"
    Write-Host "  .\manage.ps1 seed               " -NoNewline; Write-Host "Seed curriculum, topic bank, resources, and targets"
    Write-Host "  .\manage.ps1 stop               " -NoNewline; Write-Host "Stop the server"
    Write-Host "  .\manage.ps1 reload             " -NoNewline; Write-Host "Restart (keep current port)"
    Write-Host "  .\manage.ps1 port  -Port 9000   " -NoNewline; Write-Host "Restart on a different port"
    Write-Host "  .\manage.ps1 logs               " -NoNewline; Write-Host "Stream live logs  (Ctrl+C to exit)"
    Write-Host "  .\manage.ps1 status             " -NoNewline; Write-Host "Check if running"
    Write-Host ""
}

# -- Router --------------------------------------------------------------------

switch ($Command.ToLower()) {
    "start" {
        $p = if ($Port -gt 0) { $Port } else { Get-SavedPort }
        Start-Server -ServerPort $p
    }
    "stop"   { Stop-Server }
    "reload" {
        $p = if ($Port -gt 0) { $Port } else { Get-SavedPort }
        Stop-Server
        Start-Sleep -Seconds 1
        Start-Server -ServerPort $p
    }
    "port" {
        if ($Port -le 0) { Write-Warn "Usage: .\manage.ps1 port -Port 9000"; return }
        Stop-Server
        Start-Sleep -Seconds 1
        Start-Server -ServerPort $Port
    }
    "logs"   { Show-Logs   }
    "seed"   { Invoke-Seed }
    "status" { Show-Status }
    default  { Show-Help   }
}
