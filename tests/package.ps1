$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/../scripts/common.ps1"

function Assert-Condition([bool] $Condition, [string] $Message) {
    if (!$Condition) { throw $Message }
}

function Assert-Throws([scriptblock] $Operation, [string] $Message) {
    try {
        & $Operation
    } catch {
        if ($_.Exception.Message -like "*$Message*") { return }
        throw
    }
    throw "Erreur attendue : $Message"
}

Assert-ModArchive $releaseArchive -Current
$zip = [IO.Compression.ZipFile]::OpenRead($releaseArchive)
try {
    Assert-Condition ($zip.Entries.Count -eq $modFiles.Count) 'Le ZIP doit contenir tous les modules et pictogrammes.'
    foreach ($entry in $zip.Entries) {
        $name = $entry.FullName.Substring($entryRoot.Length + 1)
        $source = Join-Path $projectRoot "src/$name"
        $stream = $entry.Open()
        try {
            Assert-Condition ((Get-FileHash -InputStream $stream).Hash -eq (Get-FileHash -LiteralPath $source).Hash) "Contenu différent : $name"
        } finally {
            $stream.Dispose()
        }
        if ($name.EndsWith('.svg')) {
            [xml] $svg = Get-Content -Raw -LiteralPath $source
            $root = $svg.DocumentElement
            Assert-Condition ($root.LocalName -ceq 'svg' -and $root.NamespaceURI -ceq 'http://www.w3.org/2000/svg' -and $root.GetAttribute('viewBox') -ceq '0 0 24 24') "SVG invalide : $name"
        }
    }
} finally {
    $zip.Dispose()
}
Write-Output 'OK — structure du ZIP, modules et SVG valides.'

Assert-BeamNGClosed
$fixtureName = "fanatec-p1-v2-test-$([guid]::NewGuid())"
$tempRoot = (Resolve-Path -LiteralPath ([IO.Path]::GetTempPath())).ProviderPath
$fixture = Join-Path $tempRoot $fixtureName
$game = Join-Path $fixture 'game'
$user = Join-Path $fixture 'user'
$mods = Join-Path $user 'mods'
$target = Join-Path $mods "$modName.zip"
$maps = Join-Path $user 'settings/inputmaps'
$legacyDir = Join-Path $game 'ui/ui-vue/mods/fanatec_test'
$legacy = Join-Path $legacyDir 'index.js'
$diff = Join-Path $maps '00200eb7.diff'
$install = Join-Path $projectRoot 'scripts/install.ps1'
$uninstall = Join-Path $projectRoot 'scripts/uninstall.ps1'
$parameters = @{ UserPath = $user; GamePath = $game }

try {
    $null = [IO.Directory]::CreateDirectory($maps)
    $null = [IO.Directory]::CreateDirectory($legacyDir)
    Set-Content -LiteralPath $diff -Value '{"imagePack":"fanatec_generic","bindings":[{"control":"xaxis","action":"steering"}]}'
    $diffHash = (Get-FileHash -LiteralPath $diff).Hash
    Set-Content -LiteralPath $legacy -Value 'export function onLoad() {}'
    $legacyHash = (Get-FileHash -LiteralPath $legacy).Hash

    & $install @parameters -WhatIf
    Assert-Condition (!(Test-Path -LiteralPath $mods)) 'La simulation a écrit dans le dossier utilisateur.'
    Assert-Throws { & $install @parameters } 'expérimental est actif'
    Assert-Condition ((Get-FileHash -LiteralPath $legacy).Hash -eq $legacyHash) 'Le prototype a changé.'
    Assert-Throws { & $install -UserPath $game -GamePath $game } 'une installation de BeamNG'
    Move-Item -LiteralPath $legacy -Destination (Join-Path $fixture 'legacy.js')
    Write-Output 'OK — simulation, conflit expérimental et protection du dossier du jeu.'

    & $install @parameters
    & $install @parameters
    $archiveHash = (Get-FileHash -LiteralPath $releaseArchive).Hash
    Assert-Condition ((Get-FileHash -LiteralPath $target).Hash -eq $archiveHash) 'Le ZIP installé diffère.'
    & $uninstall @parameters -WhatIf
    Assert-Condition (Test-Path -LiteralPath $target) 'La simulation a déplacé le ZIP.'
    & $uninstall @parameters
    & $uninstall @parameters
    $backupDir = Join-Path $user 'fanatec-p1-v2-backups'
    $backups = @(Get-ChildItem -LiteralPath $backupDir -File)
    Assert-Condition ($backups.Count -eq 1) 'Une sauvegarde est attendue.'
    Assert-Condition ((Get-FileHash -LiteralPath $backups[0].FullName).Hash -eq $archiveHash) 'La sauvegarde du ZIP diffère.'
    Assert-Condition (!(Test-Path -LiteralPath $target)) 'Le ZIP figure toujours dans mods.'
    Write-Output 'OK — installation, désinstallation, répétition et sauvegarde.'

    Set-Content -LiteralPath $target -Value 'autre fichier'
    $otherHash = (Get-FileHash -LiteralPath $target).Hash
    Assert-Throws { & $install @parameters } 'autre ZIP'
    Assert-Throws { & $uninstall @parameters } 'ZIP installé diffère'
    Assert-Condition ((Get-FileHash -LiteralPath $target).Hash -eq $otherHash) 'Le fichier inconnu a changé.'
    Assert-Condition ((Get-FileHash -LiteralPath $diff).Hash -eq $diffHash) 'Le fichier de commandes a changé.'
    Write-Output 'OK — fichier tiers et fichier de commandes intacts.'
} finally {
    if (Test-Path -LiteralPath $fixture) {
        $resolved = (Resolve-Path -LiteralPath $fixture).ProviderPath
        if ((Split-Path -Parent $resolved) -eq $tempRoot.TrimEnd('\', '/') -and (Split-Path -Leaf $resolved) -eq $fixtureName) {
            Remove-Item -LiteralPath $resolved -Recurse -Force
        }
    }
}
