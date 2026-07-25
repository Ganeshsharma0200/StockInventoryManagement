$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$sourceFbx = Resolve-Path (Join-Path $projectRoot "..\Idle.fbx")
$converter = Resolve-Path (Join-Path $projectRoot "tools\fbx2gltf\FBX2glTF-windows-x86_64\FBX2glTF-windows-x86_64.exe")
$assets = Resolve-Path (Join-Path $projectRoot "assets")

$characterOut = Join-Path $assets "character.glb"
$idleOut = Join-Path $assets "idle.glb"

Write-Host "Source FBX: $sourceFbx"
Write-Host "Writing: $characterOut"
& $converter --binary --input $sourceFbx --output $characterOut

Write-Host "Writing: $idleOut"
& $converter --binary --input $sourceFbx --output $idleOut

Get-Item $characterOut, $idleOut | Select-Object FullName, Length, LastWriteTime
