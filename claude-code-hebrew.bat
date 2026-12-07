<# :
@echo off
chcp 65001 >nul
set "SELF=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "iex ([IO.File]::ReadAllText($env:SELF, [Text.Encoding]::UTF8))"
echo.
pause
exit /b
#>

# Claude Code in Hebrew - version 1.0.0
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}

$verbs = @(
    'חושב', 'מעיין', 'בודק', 'מתבונן', 'לומד את העניין', 'מסדר את הדברים',
    'עובד על זה', 'מחפש', 'מנתח', 'כותב', 'בונה', 'מתקן', 'מרכיב', 'מחשב',
    'שוקל', 'מברר', 'מלבן את הסוגיה', 'מעבד', 'מתכנן', 'עוד רגע קט'
)

$tips = @(
    'הקלד /help כדי לראות את כל הפקודות',
    'לחץ Esc כדי לעצור באמצע עבודה',
    'לחץ Shift+Tab כדי להחליף בין מצבי העבודה',
    'הקלד /clear כדי להתחיל שיחה נקיה',
    'הקלד /compact כדי לקצר שיחה ארוכה ולחסוך מקום',
    'הקלד /resume כדי לחזור לשיחה קודמת',
    'הקלד /init כדי ליצור קובץ CLAUDE.md לפרויקט',
    'הקלד /model כדי להחליף מודל',
    'הקלד @ ואחריו שם קובץ כדי לצרף אותו',
    'כדאי לבקש תכנית לפני שינוי גדול',
    'כדאי לגבות את הקבצים לפני שינויים'
)

# Reverses Hebrew for terminals without right-to-left support, keeps English words readable
function Convert-Visual([string]$text) {
    $chars = $text.ToCharArray()
    [array]::Reverse($chars)
    $reversed = -join $chars
    return [regex]::Replace($reversed, '[A-Za-z0-9/+_.\-]*[A-Za-z][A-Za-z0-9/+_.\-]*(?: [A-Za-z0-9/+_.\-]*[A-Za-z][A-Za-z0-9/+_.\-]*)*', {
        param($m)
        $c = $m.Value.ToCharArray()
        [array]::Reverse($c)
        -join $c
    })
}

$flip = $false
function Say([string]$text, [string]$color = 'Gray') {
    if ($script:flip) { $text = Convert-Visual $text }
    Write-Host $text -ForegroundColor $color
}

function Set-Key($obj, [string]$name, $value) {
    $obj | Add-Member -NotePropertyName $name -NotePropertyValue $value -Force
}

function Read-Json([string]$path) {
    $raw = [IO.File]::ReadAllText($path, [Text.Encoding]::UTF8)
    if ([string]::IsNullOrWhiteSpace($raw)) { return (New-Object psobject) }
    return ($raw | ConvertFrom-Json)
}

try {
    $dir = $env:CLAUDE_CONFIG_DIR
    if (-not $dir) { $dir = Join-Path $env:USERPROFILE '.claude' }
    $file = Join-Path $dir 'settings.json'
    $backup = Join-Path $dir 'settings.before-hebrew.json'
    $keys = @('language', 'spinnerVerbs', 'spinnerTipsOverride')

    Write-Host ''
    Write-Host '  Claude Code - Hebrew' -ForegroundColor Cyan
    Write-Host ''
    Write-Host '  Test word:  שלום' -ForegroundColor Yellow
    Write-Host ''
    Write-Host '  1 = The word above starts with ש on the right (correct Hebrew)'
    Write-Host '  2 = The word above looks backwards'
    Write-Host '  3 = Remove the translation'
    Write-Host '  0 = Exit'
    Write-Host ''
    $choice = (Read-Host '  Choose 1 / 2 / 3 / 0').Trim()

    if ($choice -notin @('1', '2', '3')) { return }
    $flip = ($choice -eq '2')

    if (-not (Test-Path -LiteralPath $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }

    if (Test-Path -LiteralPath $file) {
        $settings = Read-Json $file
    } else {
        $settings = New-Object psobject
    }

    if ($choice -eq '3') {
        if (-not (Test-Path -LiteralPath $backup)) {
            Say 'Translation is not installed - nothing to remove'
            return
        }
        $old = Read-Json $backup
        foreach ($k in $keys) {
            if ($old.PSObject.Properties[$k]) {
                Set-Key $settings $k $old.$k
            } else {
                $settings.PSObject.Properties.Remove($k)
            }
        }
    } else {
        # The backup is created once, so it always holds the original settings
        if (-not (Test-Path -LiteralPath $backup)) {
            if (Test-Path -LiteralPath $file) {
                Copy-Item -LiteralPath $file -Destination $backup
            } else {
                [IO.File]::WriteAllText($backup, '{}')
            }
        }
        $old = Read-Json $backup

        if ($flip) {
            $v = @($verbs | ForEach-Object { Convert-Visual $_ })
            $t = @($tips | ForEach-Object { Convert-Visual $_ })
            # Replies would show backwards here, so the reply language stays as it was
            if ($old.PSObject.Properties['language']) {
                Set-Key $settings 'language' $old.language
            } else {
                $settings.PSObject.Properties.Remove('language')
            }
        } else {
            $v = $verbs
            $t = $tips
            Set-Key $settings 'language' 'hebrew'
        }

        Set-Key $settings 'spinnerVerbs' ([pscustomobject]@{ mode = 'replace'; verbs = $v })
        Set-Key $settings 'spinnerTipsOverride' ([pscustomobject]@{ excludeDefault = $true; tips = $t })
    }

    $json = $settings | ConvertTo-Json -Depth 50
    [IO.File]::WriteAllText($file, $json, (New-Object Text.UTF8Encoding($false)))

    if ($choice -eq '3') {
        Remove-Item -LiteralPath $backup
        Write-Host ''
        Say 'התרגום הוסר' 'Green'
    } else {
        Write-Host ''
        Say 'התרגום הותקן בהצלחה' 'Green'
    }
    Say 'סגור את Claude Code ופתח אותו מחדש'
}
catch {
    Write-Host ''
    Write-Host '  Error - nothing was changed. The settings file may be damaged.' -ForegroundColor Red
    Write-Host "  $($_.Exception.Message)" -ForegroundColor Red
}
