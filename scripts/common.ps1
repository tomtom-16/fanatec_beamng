$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$modName = 'fanatec_p1_v2_imagepack'
$version = (Get-Content -Raw -LiteralPath (Join-Path $projectRoot 'package.json') | ConvertFrom-Json).version
$releaseArchive = Join-Path $projectRoot "dist/$modName-$version.zip"
$textModFiles = @('index.js', 'config.js', 'button-mapping.js', 'customize.js', 'viewer-hook.js')
$legacyIcons = @(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 21, 24, 26 | ForEach-Object { "icons/button$_.svg" }) +
    @('icons/rpov.svg', 'icons/lpov.svg', 'icons/dpov.svg', 'icons/upov.svg')
$legacySvgFiles = $textModFiles + 'pictograms.js' + $legacyIcons
$legacyWheelFiles = $legacySvgFiles + 'icons/button27.svg'
$legacyHubFiles = $legacyWheelFiles + @('beamng-wheel-data.js', 'wheel-bindings.js', 'wheel-language.js', 'wheel-panel.js', 'wheel-profiles.js') + @(
    Get-ChildItem -LiteralPath (Join-Path $projectRoot 'src/icons') -Filter 'pack-*.svg' -File |
        Sort-Object Name | ForEach-Object { "icons/$($_.Name)" }
)
$modFiles = $legacyHubFiles + 'beamng-wheel-ui.js'
$entryRoot = "ui/ui-vue/mods/$modName"

function Get-BeamNGContext([string] $UserPath, [string] $GamePath) {
    $beamLocal = Join-Path $env:LOCALAPPDATA 'BeamNG'
    $launcherIni = Join-Path $beamLocal 'BeamNG.drive.ini'
    $settings = @{}
    if (Test-Path -LiteralPath $launcherIni -PathType Leaf) {
        foreach ($line in Get-Content -LiteralPath $launcherIni) {
            if ($line -match '^\s*(userFolder|installPath|version)\s*=\s*(.*?)\s*$') {
                $settings[$Matches[1]] = $Matches[2].Trim('"')
            }
        }
    }

    if (!$GamePath) { $GamePath = $settings.installPath }
    if (!$UserPath) {
        $UserPath = $settings.userFolder
        if (!$UserPath) { $UserPath = 'BeamNG.drive/current' }
        if (![IO.Path]::IsPathRooted($UserPath)) { $UserPath = Join-Path $beamLocal $UserPath }
    }
    $user = (Resolve-Path -LiteralPath $UserPath).ProviderPath
    $game = if ($GamePath) { (Resolve-Path -LiteralPath $GamePath).ProviderPath }
    $mods = Join-Path $user 'mods'
    [pscustomobject]@{
        User = $user
        Game = $game
        Mods = $mods
        Legacy = if ($game) { Join-Path $game 'ui/ui-vue/mods/fanatec_test/index.js' }
        Diff = Join-Path $user 'settings/inputmaps/00200eb7.diff'
        Installed = Join-Path $mods "$modName.zip"
        Version = $settings.version
    }
}

function Assert-UserDestination($context) {
    if (!$context.Game) { throw 'Renseignez le dossier du jeu avec -GamePath.' }
    $prefix = $context.Game.TrimEnd('\', '/') + [IO.Path]::DirectorySeparatorChar
    $user = $context.User.TrimEnd('\', '/') + [IO.Path]::DirectorySeparatorChar
    if ($user.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase) -or
        (Test-Path -LiteralPath (Join-Path $context.User 'BeamNG.drive.exe'))) {
        throw 'La destination utilisateur pointe dans une installation de BeamNG.'
    }
    if (!(Test-Path -LiteralPath (Join-Path $context.User 'settings') -PathType Container)) {
        throw 'Le dossier utilisateur doit contenir settings. Utilisez -UserPath si besoin.'
    }
    foreach ($path in @($context.Mods, $context.Installed, (Join-Path $context.User 'fanatec-p1-v2-backups'))) {
        $item = Get-Item -LiteralPath $path -Force -ErrorAction SilentlyContinue
        if ($item -and ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            throw "Lien de fichier ou de dossier inattendu : $path"
        }
    }
}

function Assert-BeamNGClosed {
    if (Get-Process -Name 'BeamNG.drive*' -ErrorAction SilentlyContinue) {
        throw 'Fermez BeamNG.drive avant cette opération.'
    }
}

function Assert-ModArchive([string] $Archive, [switch] $Current) {
    $path = (Resolve-Path -LiteralPath $Archive).ProviderPath
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $zip = [IO.Compression.ZipFile]::OpenRead($path)
    try {
        $actual = @($zip.Entries | ForEach-Object { $_.FullName })
        $files = $modFiles
        if (!$Current) {
            if ($actual.Count -eq $textModFiles.Count) { $files = $textModFiles }
            elseif ($actual.Count -eq $legacySvgFiles.Count) { $files = $legacySvgFiles }
            elseif ($actual.Count -eq $legacyWheelFiles.Count) { $files = $legacyWheelFiles }
            elseif ($actual.Count -eq $legacyHubFiles.Count) { $files = $legacyHubFiles }
        }
        $expected = $files | ForEach-Object { "$entryRoot/$_" }
        if ($actual.Count -ne $files.Count -or (Compare-Object $expected $actual -CaseSensitive)) {
            throw "Structure du ZIP inattendue : $path"
        }
    } finally {
        $zip.Dispose()
    }
}
