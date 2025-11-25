# Next.js Development Server Startup Script
# This script ensures a clean start by removing lock files and killing old processes

Write-Host "Starting Next.js Development Server..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Kill all Node.js processes
Write-Host "Step 1: Stopping all Node.js processes..." -ForegroundColor Yellow
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    $nodeProcesses | Stop-Process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    Write-Host "  ✓ Terminated $($nodeProcesses.Count) Node.js process(es)" -ForegroundColor Green
} else {
    Write-Host "  ✓ No Node.js processes found" -ForegroundColor Green
}

# Step 2: Kill processes on port 3000
Write-Host "`nStep 2: Clearing port 3000..." -ForegroundColor Yellow
$port3000 = netstat -ano | findstr ":3000" | ForEach-Object { 
    $parts = $_.Split(' ', [StringSplitOptions]::RemoveEmptyEntries)
    if ($parts.Length -gt 0) { $parts[-1] }
} | Where-Object { $_ -ne '0' -and $_ -match '^\d+$' } | Select-Object -Unique

if ($port3000) {
    foreach ($pid in $port3000) {
        taskkill /F /PID $pid 2>$null | Out-Null
    }
    Start-Sleep -Seconds 1
    Write-Host "  ✓ Port 3000 cleared" -ForegroundColor Green
} else {
    Write-Host "  ✓ Port 3000 is free" -ForegroundColor Green
}

# Step 3: Remove .next folder
Write-Host "`nStep 3: Removing .next folder..." -ForegroundColor Yellow
if (Test-Path ".next") {
    Remove-Item ".next" -Recurse -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 1
    Write-Host "  ✓ .next folder removed" -ForegroundColor Green
} else {
    Write-Host "  ✓ No .next folder found" -ForegroundColor Green
}

# Step 4: Remove any lock files
Write-Host "`nStep 4: Removing lock files..." -ForegroundColor Yellow
$lockFiles = Get-ChildItem -Path . -Filter "*.lock" -Recurse -ErrorAction SilentlyContinue
if ($lockFiles) {
    $lockFiles | Remove-Item -Force -ErrorAction SilentlyContinue
    Write-Host "  ✓ Removed $($lockFiles.Count) lock file(s)" -ForegroundColor Green
} else {
    Write-Host "  ✓ No lock files found" -ForegroundColor Green
}

# Step 5: Wait a moment
Write-Host "`nStep 5: Final cleanup..." -ForegroundColor Yellow
Start-Sleep -Seconds 2
Write-Host "  ✓ Cleanup complete" -ForegroundColor Green

# Step 6: Start the server
Write-Host "`n" -NoNewline
Write-Host "Starting Next.js development server..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

npm run dev

