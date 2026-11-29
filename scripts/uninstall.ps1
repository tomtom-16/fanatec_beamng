[CmdletBinding(SupportsShouldProcess)]
param([string] $UserPath, [string] $GamePath, [string] $Archive)

. "$PSScriptRoot/common.ps1"
$context = Get-BeamNGContext $UserPath $GamePath
Assert-UserDestination $context
if (!(Test-Path -LiteralPath $context.Installed)) {
    Write-Output "ZIP absent : $($context.Installed)"
    return
}

if (!$Archive) { $Archive = $releaseArchive }
Assert-ModArchive $Archive
$expectedHash = (Get-FileHash -LiteralPath $Archive).Hash
if ((Get-FileHash -LiteralPath $context.Installed).Hash -ne $expectedHash) {
    throw "Le ZIP installé diffère. Fournissez avec -Archive le ZIP qui a servi à l’installation."
}

$backupDirectory = Join-Path $context.User 'fanatec-p1-v2-backups'
$backup = Join-Path $backupDirectory "$modName-$([guid]::NewGuid()).zip"
if ($PSCmdlet.ShouldProcess($context.Installed, "Désinstaller et conserver le ZIP dans $backup")) {
    Assert-BeamNGClosed
    $null = [IO.Directory]::CreateDirectory($backupDirectory)
    [IO.File]::Move($context.Installed, $backup)
    Write-Output "ZIP désinstallé et sauvegardé : $backup"
}
