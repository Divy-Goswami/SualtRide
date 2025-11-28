# PowerShell script to push SaultRide to GitHub
# Run this script: .\push-to-github.ps1

Write-Host "🚀 Preparing to push SaultRide to GitHub..." -ForegroundColor Cyan

# Check if git is installed
try {
    $gitVersion = git --version
    Write-Host "✅ Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Navigate to project directory
$projectPath = "C:\Users\divyg\Saultride-Cursor"
Set-Location $projectPath

# Initialize git if not already initialized
if (-not (Test-Path ".git")) {
    Write-Host "📦 Initializing Git repository..." -ForegroundColor Cyan
    git init
}

# Check current remote
$remoteExists = git remote get-url origin 2>$null
if ($remoteExists) {
    Write-Host "📍 Current remote: $remoteExists" -ForegroundColor Yellow
    $update = Read-Host "Remote already exists. Update to new URL? (y/n)"
    if ($update -eq "y") {
        git remote set-url origin https://github.com/Divy-Goswami/SualtRide.git
        Write-Host "✅ Remote updated" -ForegroundColor Green
    }
} else {
    Write-Host "🔗 Adding remote repository..." -ForegroundColor Cyan
    git remote add origin https://github.com/Divy-Goswami/SualtRide.git
    Write-Host "✅ Remote added" -ForegroundColor Green
}

# Add all files
Write-Host "📝 Adding files to staging..." -ForegroundColor Cyan
git add .

# Check if there are changes to commit
$status = git status --porcelain
if ($status) {
    Write-Host "💾 Committing changes..." -ForegroundColor Cyan
    git commit -m "Initial commit: SaultRide ride-sharing platform

- Full-stack ride-sharing application for Sault Ste. Marie, Ontario
- React + TypeScript frontend with Vite
- Node.js + Express backend
- Features: Maps, Weather, Real-time Chat, Location Tracking
- JWT authentication
- File-based database (easily upgradeable)"
    Write-Host "✅ Changes committed" -ForegroundColor Green
} else {
    Write-Host "ℹ️  No changes to commit" -ForegroundColor Yellow
}

# Set main branch
Write-Host "🌿 Setting main branch..." -ForegroundColor Cyan
git branch -M main

# Push to GitHub
Write-Host "⬆️  Pushing to GitHub..." -ForegroundColor Cyan
Write-Host "⚠️  You may be prompted for credentials" -ForegroundColor Yellow
Write-Host "   Use your GitHub Personal Access Token (not password)" -ForegroundColor Yellow

try {
    git push -u origin main
    Write-Host "✅ Successfully pushed to GitHub!" -ForegroundColor Green
    Write-Host "🔗 Repository: https://github.com/Divy-Goswami/SualtRide" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Error pushing to GitHub" -ForegroundColor Red
    Write-Host "   Make sure you have:" -ForegroundColor Yellow
    Write-Host "   1. GitHub account access" -ForegroundColor Yellow
    Write-Host "   2. Personal Access Token (Settings > Developer settings > Personal access tokens)" -ForegroundColor Yellow
    Write-Host "   3. Repository permissions" -ForegroundColor Yellow
}

