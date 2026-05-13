# Language: PowerShell. Tools/Frameworks/Libraries: Docker Desktop, Docker Compose, Node.js, npm, React/Vite, Express, MongoDB.

$ErrorActionPreference = "Stop"

function Write-Step {
  param([string]$Message)
  Write-Host ""
  Write-Host "==> $Message" -ForegroundColor Cyan
}

function Test-Command {
  param([string]$Name)
  return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

function Wait-ForDocker {
  param([int]$TimeoutSeconds = 150)

  $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
  while ((Get-Date) -lt $deadline) {
    docker info *> $null
    if ($LASTEXITCODE -eq 0) {
      return $true
    }
    Start-Sleep -Seconds 3
    Write-Host "." -NoNewline
  }

  return $false
}

function Wait-ForHttp {
  param(
    [string]$Url,
    [int]$TimeoutSeconds = 60
  )

  $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
  while ((Get-Date) -lt $deadline) {
    try {
      $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 3
      if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 500) {
        return $true
      }
    } catch {
      Start-Sleep -Seconds 2
    }
  }

  return $false
}

$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

Write-Step "Checking required tools"
if (-not (Test-Command "node")) {
  throw "Node.js is not installed or not in PATH. Install Node.js LTS first."
}
if (-not (Test-Command "npm")) {
  throw "npm is not available in PATH. Reinstall Node.js or fix PATH."
}
if (-not (Test-Command "docker")) {
  throw "Docker CLI is not installed. Install Docker Desktop first."
}

Write-Step "Installing missing npm dependencies"
if (-not (Test-Path "node_modules")) {
  npm install
}
if (-not (Test-Path "client\node_modules")) {
  npm --prefix client install
}
if (-not (Test-Path "server\node_modules")) {
  npm --prefix server install
}

Write-Step "Starting Docker Desktop if needed"
docker info *> $null
if ($LASTEXITCODE -ne 0) {
  $dockerDesktopCandidates = @(
    "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe",
    "$env:LocalAppData\Docker\Docker Desktop.exe"
  )
  $dockerDesktop = $dockerDesktopCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1

  if ($dockerDesktop) {
    Start-Process -FilePath $dockerDesktop
  } else {
    Write-Host "Docker Desktop executable was not found. Please open Docker Desktop manually." -ForegroundColor Yellow
  }

  Write-Host "Waiting for Docker engine" -NoNewline
  if (-not (Wait-ForDocker)) {
    throw "Docker engine did not become ready. Open Docker Desktop and run this script again."
  }
  Write-Host ""
}

Write-Step "Starting MongoDB container"
docker compose up -d mongo

Write-Step "Seeding MongoDB demo data"
npm run seed

Write-Step "Starting React + Express dev servers"
$devCommand = "Set-Location '$Root'; npm run dev"
Start-Process -FilePath "powershell.exe" -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", $devCommand

Write-Step "Opening demo in browser"
if (Wait-ForHttp "http://localhost:5173" 60) {
  Start-Process "http://localhost:5173"
  Write-Host "Frontend: http://localhost:5173" -ForegroundColor Green
  Write-Host "Backend:  http://localhost:5000/api/health" -ForegroundColor Green
} else {
  Write-Host "Dev server is still starting. Open http://localhost:5173 manually in a few seconds." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Demo admin credentials are configured through SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD." -ForegroundColor Green
