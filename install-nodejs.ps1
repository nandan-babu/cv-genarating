# Install Node.js using winget (Windows Package Manager)
Write-Host "Installing Node.js..." -ForegroundColor Green

try {
    # Try winget first
    winget install OpenJS.NodeJS
    Write-Host "Node.js installed successfully!" -ForegroundColor Green
} catch {
    Write-Host "winget failed. Please download manually from https://nodejs.org/" -ForegroundColor Red
    Start-Process "https://nodejs.org/en/download/"
}

# Refresh environment variables
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

# Verify installation
Write-Host "Verifying installation..." -ForegroundColor Yellow
node --version
npm --version

Write-Host "Installation complete! Restart VS Code and try again." -ForegroundColor Green
Read-Host "Press Enter to continue"