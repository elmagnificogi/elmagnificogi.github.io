# Run with PowerShell. Use -Uninstall to disable the preview without reverting
# any later Typora updates or changes to other extensions.
param(
    [string]$Resources = 'D:\Typora\resources',
    [switch]$Uninstall
)
$ErrorActionPreference = 'Stop'
$userData = Join-Path $env:APPDATA 'Typora'
$extension = Join-Path $userData 'elmagnifico-blog'
$theme = Join-Path $userData 'themes\elmagnifico-blog.css'
$entry = Join-Path $Resources 'window.html'
$images = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\img')).Path
$link = Join-Path $extension 'img'
$loader = '<script type="module" src="typora://app/userData/elmagnifico-blog/post-header.js"></script>'
$encoding = [Text.UTF8Encoding]::new($false, $true)
$original = $encoding.GetString([IO.File]::ReadAllBytes($entry))
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss-fff'

if ($Uninstall) {
    $updated = $original.Replace($loader, '')
} else {
    if (-not $original.Contains('</body></html>') -or -not $original.Contains('id="write"')) {
        throw 'Unrecognized Typora window.html. No changes made.'
    }
    $updated = $original
    if (-not $original.Contains($loader)) {
        $updated = $original.Replace('</body></html>', $loader + '</body></html>')
    }
    if (-not (Test-Path -LiteralPath $extension)) {
        New-Item -ItemType Directory -Path $extension | Out-Null
    }
    # Restrict the image source to the blog's img folder. No copying or sync job.
    if (Test-Path -LiteralPath $link) {
        $item = Get-Item -LiteralPath $link -Force
        if ($item.LinkType -ne 'Junction' -or $item.Target -notcontains $images) {
            throw "Unexpected image directory: $link"
        }
    } else {
        New-Item -ItemType Junction -Path $link -Target $images | Out-Null
    }
    foreach ($file in @('elmagnifico-blog.css', 'post-header.js')) {
        $source = Join-Path $PSScriptRoot $file
        $target = if ($file -eq 'post-header.js') { Join-Path $extension $file } else { $theme }
        if (Test-Path -LiteralPath $target) {
            if ((Get-FileHash -LiteralPath $source).Hash -eq (Get-FileHash -LiteralPath $target).Hash) { continue }
            [IO.File]::Copy($target, (Join-Path $extension "$file.$stamp.bak"))
        }
        [IO.File]::Copy($source, $target, $true)
        if ((Get-FileHash -LiteralPath $source).Hash -ne (Get-FileHash -LiteralPath $target).Hash) {
            throw "Copy verification failed: $target"
        }
    }
}
if ($original -ne $updated) {
    $backup = "$entry.elmagnifico-$stamp.bak"
    [IO.File]::Copy($entry, $backup)
    Write-Output "Backup: $backup"
    if ($encoding.GetString([IO.File]::ReadAllBytes($backup)) -cne $original) {
        throw 'Typora changed during installation. No edits made to window.html.'
    }
    try {
        [IO.File]::WriteAllText($entry, $updated, $encoding)
        if ($encoding.GetString([IO.File]::ReadAllBytes($entry)) -cne $updated) {
            throw 'Could not verify window.html.'
        }
    } catch {
        [IO.File]::Copy($backup, $entry, $true)
        throw
    }
}
Write-Output "Header enabled: $($updated.Contains($loader))"
Write-Output "Theme: $theme"
Write-Output "Extension: $extension"
