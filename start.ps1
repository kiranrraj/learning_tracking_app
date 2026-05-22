<#
.SYNOPSIS
    LearnTrack server manager — start, stop, reload, logs, port, status, seed
.DESCRIPTION
    Manages the local FastAPI backend server, local MongoDB setup, and seeds data.
    Supports running in the background (default) with hidden windows and persistent logging,
    or in the foreground with real-time log output and stream logging.
.PARAMETER Command
    The action to execute:
    - start (default): Start the server (background/foreground).
    - stop: Stop the background server and its process tree.
    - reload: Restart the server on the active port.
    - port: Restart the server on a new port.
    - logs: Stream the persistent log file in real-time.
    - seed: Seed the local MongoDB collections with 12 weeks of curriculum/behavioral tracks.
    - status: Check if the background server is actively running.
    - help: Display this help message.
.PARAMETER Port
    Select a custom port for the server (defaults to 8000).
.PARAMETER Mode
    Select how the server is run:
    - bg / background (default): Run silently in the background. uvicorn logs are written to `.learntrack.log`.
    - fg / foreground: Run directly in the active terminal. Logs are shown on screen and recorded in `.learntrack.log` in real-time.
.EXAMPLE
    .\start.ps1
    Starts the server in background mode on port 8000.

    .\start.ps1 start -Mode fg
    Starts the server in foreground mode with real-time logs printed to the screen.

    .\start.ps1 start -Port 9000 -Mode background
    Starts the server in the background on port 9000.

    .\start.ps1 stop
    Stops the background server process.
#>

param(
    [Parameter(Position = 0)]
    [ValidateSet("start", "stop", "reload", "port", "logs", "seed", "status", "help")]
    [string]$Command = "start",

    [Parameter(Position = 1)]
    [int]$Port = 0,

    [Parameter(Position = 2)]
    [ValidateSet("background", "bg", "foreground", "fg")]
    [string]$Mode = "bg",

    [Parameter(Mandatory = $false)]
    [Alias("h")]
    [switch]$Help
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

function Start-Server ([int]$ServerPort = $DefaultPort, [string]$RunMode = "bg") {
    # Check if a background server is already running
    if (Test-ServerRunning) {
        Write-Warn "A background server is already running on port $(Get-SavedPort) (PID $(Get-SavedPid))"
        Write-Warn "To stop it first, run:  .\start.ps1 stop"
        return
    }

    # Clear previous log (UTF-8 without BOM)
    [System.IO.File]::WriteAllText($LogFile, "", (New-Object System.Text.UTF8Encoding($false)))

    if ($RunMode -eq "bg" -or $RunMode -eq "background") {
        # BACKGROUND MODE (Hidden window, logging to file)
        
        # Launch uvicorn via cmd so both stdout+stderr go to the log file
        $cmdArgs = "/c uvicorn main:app --reload --port $ServerPort > `"$LogFile`" 2>&1"
        $proc = Start-Process -FilePath "cmd.exe" `
            -ArgumentList $cmdArgs `
            -WorkingDirectory $BackendDir `
            -WindowStyle Hidden `
            -PassThru

        $proc.Id | Out-File $PidFile -Encoding utf8 -NoNewline
        $ServerPort | Out-File $PortFile -Encoding utf8 -NoNewline

        Write-Info "Starting LearnTrack in BACKGROUND on port $ServerPort (PID $($proc.Id))..."
        Start-Sleep -Seconds 4

        $log = if (Test-Path $LogFile) { Get-Content $LogFile -Raw -Encoding utf8 } else { "" }

        if ($log -match "Application startup complete") {
            Write-Ok "Server is up -> http://127.0.0.1:$ServerPort"
            Write-Ok "API docs    -> http://127.0.0.1:$ServerPort/docs"
        } elseif ($log -match "error|Error|ERROR|failed|Failed") {
            Write-Fail "Startup error detected. Run:  .\start.ps1 logs"
        } else {
            Write-Warn "Server launched. Verify with:  .\start.ps1 logs"
        }
    } else {
        # FOREGROUND MODE (Real-time console output + tee to log file)
        Write-Info "Starting LearnTrack in FOREGROUND on port $ServerPort..."
        Write-Info "Logs are mirrored in `.learntrack.log` in real-time."
        Write-Info "Press Ctrl+C to stop the server."
        Write-Host ""

        # Clean up any leftover background PID file so we don't block subsequent starts
        Remove-Item $PidFile -ErrorAction SilentlyContinue
        $ServerPort | Out-File $PortFile -Encoding utf8 -NoNewline

        Push-Location $BackendDir
        try {
            # Start uvicorn directly, output to console, and write in UTF-8 (No BOM) to log file
            $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
            uvicorn main:app --reload --port $ServerPort 2>&1 | ForEach-Object {
                $_
                [System.IO.File]::AppendAllText($LogFile, "$_`r`n", $utf8NoBom)
            }
        } finally {
            Pop-Location
            Remove-Item $PortFile -ErrorAction SilentlyContinue
            Write-Ok "Server stopped."
        }
    }
}

function Stop-Server {
    if (-not (Test-ServerRunning)) {
        Write-Warn "No background server is running."
        Remove-Item $PidFile -ErrorAction SilentlyContinue
        return
    }
    $p = Get-SavedPid
    Write-Info "Stopping background server (PID $p)..."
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
    Get-Content $LogFile -Tail 40 -Wait -Encoding utf8
}

function Show-Status {
    Write-Host ""
    if (Test-ServerRunning) {
        $p    = Get-SavedPid
        $port = Get-SavedPort
        Write-Ok "RUNNING  ->  http://127.0.0.1:$port  (PID $p)"
    } else {
        Write-Fail "STOPPED (No background process active)"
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
    Write-Host "  LearnTrack Server Manager (start.ps1)" -ForegroundColor Cyan
    Write-Host "  ---------------------------------------------" -ForegroundColor DarkGray
    Write-Host "  .\start.ps1                     " -NoNewline; Write-Host "Start server in background on port 8000"
    Write-Host "  .\start.ps1 start -Mode fg      " -NoNewline; Write-Host "Start server in FOREGROUND with real-time logs"
    Write-Host "  .\start.ps1 start -Port 9000    " -NoNewline; Write-Host "Start server on a specific port"
    Write-Host "  .\start.ps1 stop                " -NoNewline; Write-Host "Stop background server"
    Write-Host "  .\start.ps1 reload              " -NoNewline; Write-Host "Restart background server (keep active port)"
    Write-Host "  .\start.ps1 port -Port 9000     " -NoNewline; Write-Host "Restart background server on a different port"
    Write-Host "  .\start.ps1 logs                " -NoNewline; Write-Host "Stream live logs (Ctrl+C to exit)"
    Write-Host "  .\start.ps1 status              " -NoNewline; Write-Host "Check background server status"
    Write-Host "  .\start.ps1 seed                " -NoNewline; Write-Host "Seed MongoDB with 12 weeks of curriculum data"
    Write-Host "  .\start.ps1 help                " -NoNewline; Write-Host "Display this help screen"
    Write-Host ""
}

# -- Router --------------------------------------------------------------------

if ($Help) {
    Show-Help
    return
}

switch ($Command.ToLower()) {
    "start" {
        $p = if ($Port -gt 0) { $Port } else { Get-SavedPort }
        Start-Server -ServerPort $p -RunMode $Mode
    }
    "stop"   { Stop-Server }
    "reload" {
        $p = if ($Port -gt 0) { $Port } else { Get-SavedPort }
        Stop-Server
        Start-Sleep -Seconds 1
        Start-Server -ServerPort $p -RunMode $Mode
    }
    "port" {
        if ($Port -le 0) { Write-Warn "Usage: .\start.ps1 port -Port 9000"; return }
        Stop-Server
        Start-Sleep -Seconds 1
        Start-Server -ServerPort $Port -RunMode $Mode
    }
    "logs"   { Show-Logs   }
    "seed"   { Invoke-Seed }
    "status" { Show-Status }
    default  { Show-Help   }
}
