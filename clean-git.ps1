# Remove Git-related files and directories
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue .git
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue .github
Remove-Item -Recurse -Force -ErrorAction SilentlyContinue .gitignore

Write-Host "Git files have been removed. The repository has been reset to a clean state." -ForegroundColor Green
Write-Host "You can now start fresh with a new Git repository."
