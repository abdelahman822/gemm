<#
Helper PowerShell script to create a GitHub repository and push the current folder.
Requires: git and GitHub CLI (`gh`) installed and authenticated (run `gh auth login`).

Usage:
  - Open PowerShell in the project folder and run: .\publish.ps1
  - Follow prompts for repo name and privacy.
#>

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Write-Error "git is not installed or not in PATH. Install Git and retry."; exit 1
}
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  Write-Error "GitHub CLI (gh) is not installed or not in PATH. Install it and run 'gh auth login' first."; exit 1
}

$repo = Read-Host "Enter GitHub repo name (example: my-ironflow-site)"
if ([string]::IsNullOrWhiteSpace($repo)) { Write-Error "Repo name is required"; exit 1 }

$privateResp = Read-Host "Make repository private? (y/N)"
$privateFlag = $false
if ($privateResp -match '^(y|Y)') { $privateFlag = $true }

if (-not (Test-Path .git)) {
  git init
}

git add --all
try { git commit -m "Initial commit" -q } catch { Write-Host "No changes to commit or initial commit skipped" }

$visibility = $privateFlag ? '--private' : '--public'

Write-Host "Creating repository on GitHub and pushing..."
gh repo create $repo $visibility --source=. --push --confirm

if ($LASTEXITCODE -eq 0) { Write-Host "Repository created and code pushed. Visit: https://github.com/$(gh api user --jq .login)/$repo" }
