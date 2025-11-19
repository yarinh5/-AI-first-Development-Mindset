Param(
  [switch]$Force,
  [switch]$User
)

Write-Host "AI-First Dev Assistant - OPENAI_API_KEY setup" -ForegroundColor Cyan

if (!(Test-Path -Path "server")) {
  Write-Host "Please run this script from the project root (where 'server' folder exists)." -ForegroundColor Yellow
  exit 1
}

$secure = Read-Host -Prompt "Enter your OPENAI_API_KEY (input hidden)" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

if ([string]::IsNullOrWhiteSpace($key)) {
  Write-Host "No key provided. Aborting." -ForegroundColor Red
  exit 1
}

function Write-EnvFile {
  Param(
    [string]$Path
  )
  $envLine = "OPENAI_API_KEY=$key"
  if (Test-Path $Path -PathType Leaf -and -not $Force) {
    Write-Host "Skipping $Path (already exists). Use -Force to overwrite." -ForegroundColor Yellow
  } else {
    New-Item -ItemType Directory -Force -Path (Split-Path $Path) | Out-Null
    Set-Content -Path $Path -Value $envLine -NoNewline -Encoding UTF8
    Write-Host "Wrote $Path" -ForegroundColor Green
  }
}

# Create .env for server and cli (these processes load their local .env files)
Write-EnvFile "server/.env"
Write-EnvFile "cli/.env"

# Optionally set as user environment variable
if ($User) {
  [System.Environment]::SetEnvironmentVariable("OPENAI_API_KEY", $key, "User")
  Write-Host "Set user environment variable OPENAI_API_KEY." -ForegroundColor Green
}

Write-Host "Done. You can now run: npm run dev" -ForegroundColor Cyan


