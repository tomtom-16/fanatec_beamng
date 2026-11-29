param([string] $UserPath, [string] $GamePath)

. "$PSScriptRoot/common.ps1"
$context = Get-BeamNGContext $UserPath $GamePath
$log = Join-Path $context.User 'beamng.log'
$loggedPath = if (Test-Path -LiteralPath $log -PathType Leaf) {
    $line = Select-String -LiteralPath $log -Pattern 'Virtual Filesystem: user path:\s*(.*?)\s+\(' | Select-Object -First 1
    if ($line) { $line.Matches[0].Groups[1].Value }
}
$pack = if (Test-Path -LiteralPath $context.Diff -PathType Leaf) {
    $inputmap = Get-Content -Raw -LiteralPath $context.Diff | ConvertFrom-Json
    $inputmap.imagePack
}
[pscustomobject]@{
    VersionLanceur = $context.Version
    VersionExecutable = if ($context.Game) {
        (Get-Item -LiteralPath (Join-Path $context.Game 'Bin64/BeamNG.drive.x64.exe') -ErrorAction SilentlyContinue).VersionInfo.FileVersion
    }
    Installation = $context.Game
    DossierUtilisateur = $context.User
    DossierDansLeJournal = $loggedPath
    FichierFanatec = $context.Diff
    ImagePack = $pack
    ModExperimentalPresent = [bool]($context.Legacy -and (Test-Path -LiteralPath $context.Legacy))
    ZipUtilisateurPresent = Test-Path -LiteralPath $context.Installed -PathType Leaf
    ZipDistribuablePresent = Test-Path -LiteralPath $releaseArchive -PathType Leaf
}
