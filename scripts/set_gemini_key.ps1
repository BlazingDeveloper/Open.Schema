# Asks for a Gemini API key and sets it for this PowerShell session only.
$secure = Read-Host "Gemini API key" -AsSecureString
$env:GEMINI_API_KEY = [System.Net.NetworkCredential]::new("", $secure).Password
Write-Host "GEMINI_API_KEY is set for this session." -ForegroundColor Green
