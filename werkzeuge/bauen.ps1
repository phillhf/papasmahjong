# Testet und baut Papas Mahjong: APK zum direkten Installieren
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot; Set-Location $root
$env:TEMP = $env:TMP = 'C:\Android\tmp'
function Check($was) { if ($LASTEXITCODE -ne 0) { throw "Fehlgeschlagen: $was" } }

$rest = Start-Process node '--test','--test-skip-pattern="Drei Jahre"','tests/regeln.test.js' -NoNewWindow -PassThru; $null = $rest.Handle
$laeufe = 0..2 | ForEach-Object { $env:TEIL = $_; $p = Start-Process node '--test','--test-name-pattern="Drei Jahre"','tests/regeln.test.js' -NoNewWindow -PassThru; $null = $p.Handle; $p }
Remove-Item Env:TEIL
@($rest) + $laeufe | ForEach-Object { $_.WaitForExit(); if ($_.ExitCode -ne 0) { throw 'Fehlgeschlagen: Regeltests' } }
node tests/durchspielen.js; Check 'Durchspielen'
& .\gradlew.bat assembleRelease lintRelease --parallel --console=plain -q; Check 'Bau'
$ver = [regex]::Match((Get-Content app\build.gradle.kts -Raw), 'versionName = "([^"]+)"').Groups[1].Value
New-Item -ItemType Directory -Force ausgabe | Out-Null
$apk = "ausgabe\Papas-Mahjong-$ver.apk"
Copy-Item app\build\outputs\apk\release\app-release.apk $apk -Force
& (Join-Path $env:LOCALAPPDATA 'Android\Sdk\build-tools\36.0.0\apksigner.bat') verify $apk; Check 'Signatur prüfen'
Write-Output "Fertig: $apk"
