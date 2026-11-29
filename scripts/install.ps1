[CmdletBinding(SupportsShouldProcess)]
param([string] $UserPath, [string] $GamePath, [string] $Archive)

. "$PSScriptRoot/common.ps1"
if (!$Archive) { $Archive = $releaseArchive }
$context = Get-BeamNGContext $UserPath $GamePath
Assert-UserDestination $context
Assert-ModArchive $Archive
$archivePath = (Resolve-Path -LiteralPath $Archive).ProviderPath
$hash = (Get-FileHash -LiteralPath $archivePath).Hash

if (Test-Path -LiteralPath $context.Legacy) {
    if (!$WhatIfPreference) { throw "Le mod expérimental est actif sur disque : $($context.Legacy)" }
    Write-Warning "Désactivez le mod expérimental avant l’installation : $($context.Legacy)"
}

if (Test-Path -LiteralPath $context.Installed) {
    if ((Get-FileHash -LiteralPath $context.Installed).Hash -ne $hash) {
        throw "Un autre ZIP occupe déjà la destination : $($context.Installed)"
    }
    Write-Output "ZIP déjà installé : $($context.Installed)"
    return
}

if ($PSCmdlet.ShouldProcess($context.Installed, 'Installer le ZIP utilisateur')) {
    Assert-BeamNGClosed
    $null = [IO.Directory]::CreateDirectory($context.Mods)
    $temporaryArchive = "$($context.Installed).$([guid]::NewGuid()).tmp"
    try {
        [IO.File]::Copy($archivePath, $temporaryArchive)
        if ((Get-FileHash -LiteralPath $temporaryArchive).Hash -ne $hash) {
            throw 'Le ZIP source a changé pendant la copie.'
        }
        [IO.File]::Move($temporaryArchive, $context.Installed)
    } finally {
        if (Test-Path -LiteralPath $temporaryArchive) { Remove-Item -LiteralPath $temporaryArchive }
    }
    Write-Output "ZIP installé : $($context.Installed)"
}
