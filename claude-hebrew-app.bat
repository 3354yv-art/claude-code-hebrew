<# :
@echo off
chcp 65001 >nul
set "SELF=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "iex ([IO.File]::ReadAllText($env:SELF, [Text.Encoding]::UTF8))"
echo.
pause
exit /b
#>

# Claude in Hebrew as an app - version 1.0.0
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}

$base = 'https://raw.githubusercontent.com/3354yv-art/claude-code-hebrew/main'
$store = 'https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo'

try {
    $chrome = $null
    foreach ($key in 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe',
                     'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe') {
        if (-not $chrome -and (Test-Path $key)) { $chrome = (Get-ItemProperty $key).'(default)' }
    }
    foreach ($root in $env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:LOCALAPPDATA) {
        if ((-not $chrome -or -not (Test-Path -LiteralPath $chrome)) -and $root) {
            $chrome = Join-Path $root 'Google\Chrome\Application\chrome.exe'
        }
    }
    if (-not $chrome -or -not (Test-Path -LiteralPath $chrome)) {
        Write-Host '  Google Chrome was not found on this computer' -ForegroundColor Red
        return
    }

    Write-Host ''
    Write-Host '  Claude Hebrew - setup' -ForegroundColor Cyan
    Write-Host ''
    $answer = Read-Host '  Is the Hebrew translation already installed in Chrome? (y/n)'
    if ($answer.Trim() -ne 'y') {
        Write-Host ''
        Write-Host '  Step 1: add Tampermonkey in the page that opens, and turn on "Allow User Scripts"'
        Start-Process -FilePath $chrome -ArgumentList $store
        Read-Host '  When done, press Enter' | Out-Null
        Write-Host '  Step 2: click "Install" in the page that opens'
        Start-Process -FilePath $chrome -ArgumentList "$base/claude-code-hebrew.user.js"
        Read-Host '  When done, press Enter' | Out-Null
    }

    $folder = Join-Path $env:LOCALAPPDATA 'ClaudeHebrew'
    New-Item -ItemType Directory -Path $folder -Force | Out-Null
    $icon = Join-Path $folder 'icon.ico'
    try {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        Invoke-WebRequest -Uri "$base/icon.ico" -OutFile $icon -UseBasicParsing
    } catch {
        Write-Host '  The icon could not be downloaded, the Chrome icon will be used'
    }

    $desktop = [Environment]::GetFolderPath('Desktop')
    $temp = Join-Path $desktop 'ClaudeHebrew.lnk'
    $final = Join-Path $desktop 'קלוד בעברית.lnk'

    $shell = New-Object -ComObject WScript.Shell
    $link = $shell.CreateShortcut($temp)
    $link.TargetPath = $chrome
    $link.Arguments = '--app=https://claude.ai/new'
    if (Test-Path -LiteralPath $icon) { $link.IconLocation = "$icon,0" }
    $link.Save()
    # Saved with an English name first, because the shortcut tool cannot always save Hebrew names
    Move-Item -LiteralPath $temp -Destination $final -Force

    Write-Host ''
    Write-Host '  Done. A new icon is on the desktop' -ForegroundColor Green
    Start-Process -FilePath $final
}
catch {
    Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
}
