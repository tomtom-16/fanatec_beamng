$ErrorActionPreference = 'Stop'
. "$PSScriptRoot/common.ps1"

& node "$PSScriptRoot/preview.mjs" --check
if ($LASTEXITCODE -ne 0) { throw "Actualisez et vérifiez l’aperçu avec npm run preview." }

Add-Type -AssemblyName System.IO.Compression.FileSystem
$null = New-Item -ItemType Directory -Path (Split-Path -Parent $releaseArchive) -Force
$temporaryArchive = "$releaseArchive.$([guid]::NewGuid()).tmp"
try {
    $zip = [IO.Compression.ZipFile]::Open($temporaryArchive, 'Create')
    try {
        foreach ($file in $modFiles) {
            $source = Join-Path $projectRoot "src/$file"
            $entry = $zip.CreateEntry("$entryRoot/$file")
            $entry.LastWriteTime = [DateTimeOffset]::new(2000, 1, 1, 0, 0, 0, [TimeSpan]::Zero)
            $inputStream = [IO.File]::OpenRead($source)
            try {
                $outputStream = $entry.Open()
                try { $inputStream.CopyTo($outputStream) } finally { $outputStream.Dispose() }
            } finally {
                $inputStream.Dispose()
            }
        }
    } finally {
        $zip.Dispose()
    }
    Assert-ModArchive $temporaryArchive -Current
    [IO.File]::Move($temporaryArchive, $releaseArchive, $true)
} finally {
    if (Test-Path -LiteralPath $temporaryArchive) { Remove-Item -LiteralPath $temporaryArchive }
}
Get-FileHash -LiteralPath $releaseArchive
