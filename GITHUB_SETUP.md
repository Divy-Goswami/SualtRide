# GitHub Setup Instructions

Follow these steps to push your SaultRide project to GitHub:

## Prerequisites

1. **Install Git** (if not already installed):
   - Download from: https://git-scm.com/download/win
   - Or use: `winget install Git.Git` (Windows Package Manager)

2. **Create a GitHub Account** (if you don't have one):
   - Sign up at: https://github.com

## Step 1: Initialize Git Repository

Open a terminal in your project directory and run:

```bash
cd C:\Users\divyg\Saultride-Cursor
git init
```

## Step 2: Add All Files

```bash
git add .
```

## Step 3: Create Initial Commit

```bash
git commit -m "Initial commit: SaultRide ride-sharing platform with backend, maps, weather, and chat"
```

## Step 4: Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `SaultRide` (or your preferred name)
3. Description: "Ride-sharing platform for Sault Ste. Marie, Ontario"
4. Choose Public or Private
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

## Step 5: Connect and Push

After creating the repository, GitHub will show you commands. Use these:

```bash
# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/SaultRide.git

# Rename main branch (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

## Alternative: Using GitHub CLI

If you have GitHub CLI installed:

```bash
gh repo create SaultRide --public --source=. --remote=origin --push
```

## Important Notes

- **Environment Files**: The `.env` files are ignored for security. Make sure to:
  - Document required environment variables in README
  - Use GitHub Secrets for CI/CD if needed
  
- **Data Files**: The `backend/data/*.json` files are ignored. These contain user data and should not be committed.

- **First Push**: If you get authentication errors, you may need to:
  - Use a Personal Access Token instead of password
  - Set up SSH keys
  - Use GitHub Desktop app

## Troubleshooting

### Authentication Issues
```bash
# Use Personal Access Token (Settings > Developer settings > Personal access tokens)
git remote set-url origin https://YOUR_TOKEN@github.com/YOUR_USERNAME/SaultRide.git
```

### Large Files
If you have large files, consider using Git LFS:
```bash
git lfs install
git lfs track "*.largefile"
```

## Next Steps After Pushing

1. Add a repository description on GitHub
2. Add topics/tags: `ride-sharing`, `react`, `nodejs`, `sault-ste-marie`
3. Consider adding a LICENSE file
4. Set up GitHub Actions for CI/CD (optional)
5. Enable GitHub Pages for documentation (optional)

