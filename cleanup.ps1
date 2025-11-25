# Next.js Development Server Cleanup Script
# This script kills all Node.js processes and removes the .next folder to fix lock file issues

Write-Host "Cleaning up Next.js development environment..." -ForegroundColor Yellow

# Kill all Node.js processes
Write-Host "`nStopping all Node.js processes..." -ForegroundColor Cyan
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    $nodeProcesses | Stop-Process -Force
    Write-Host "✓ Terminated $($nodeProcesses.Count) Node.js process(es)" -ForegroundColor Green
} else {
    Write-Host "✓ No Node.js processes found" -ForegroundColor Green
}

# Wait a moment for processes to fully terminate
Start-Sleep -Seconds 2

# Remove .next folder
Write-Host "`nRemoving .next folder..." -ForegroundColor Cyan
if (Test-Path ".next") {
    Remove-Item ".next" -Recurse -Force
    Write-Host "✓ .next folder removed" -ForegroundColor Green
} else {
    Write-Host "✓ No .next folder found" -ForegroundColor Green
}

# Remove lock file if it exists
Write-Host "`nChecking for lock files..." -ForegroundColor Cyan
if (Test-Path ".next\dev\lock") {
    Remove-Item ".next\dev\lock" -Force
    Write-Host "✓ Lock file removed" -ForegroundColor Green
} else {
    Write-Host "✓ No lock file found" -ForegroundColor Green
}

Write-Host "`n✓ Cleanup complete! You can now run 'npm run dev' safely." -ForegroundColor Green

