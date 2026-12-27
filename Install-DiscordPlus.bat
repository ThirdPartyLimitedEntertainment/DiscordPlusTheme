@echo off
rem Discord+ for Sunbird (Windows). Puts the theme, its two pictures and its fonts into
rem Sunbird's themes folder and picks Discord+ as the theme. Run it again to update.
rem Sunbird is looked for under LOCALAPPDATA at Discord\phoenix\sunbird. If it is somewhere
rem else, drag its sunbird folder onto this file, or pass the folder as an argument.
rem Everything after the marker at the end of this file is PowerShell, which the line below
rem cuts out of this file and runs.
setlocal
set "SELF=%~f0"
set "SUNBIRD_ARG=%~1"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$t = [IO.File]::ReadAllText($env:SELF); $i = $t.IndexOf('#==' + 'ps=='); Invoke-Expression $t.Substring($i + 7)"
set "RC=%errorlevel%"
echo.
pause
exit /b %RC%
#==ps==
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$theme = 'DiscordPlus.theme.css'
$url = 'https://raw.githubusercontent.com/ThirdPartyLimitedEntertainment/DiscordPlusTheme/main/dist/DiscordPlus.zip'
$utf8 = New-Object System.Text.UTF8Encoding $false

function Say($text, $color) { Write-Host $text -ForegroundColor $color }
function Fail($text) { Write-Host ''; Say "Install failed: $text" 'Red'; exit 1 }

# Where Sunbird lives, and its themes folder
if ($env:SUNBIRD_ARG) {
  $sunbird = $env:SUNBIRD_ARG.Trim('"')
  if ((Split-Path $sunbird -Leaf) -ieq 'themes') { $themes = $sunbird; $sunbird = Split-Path $sunbird -Parent }
  else { $themes = Join-Path $sunbird 'themes' }
} else {
  if (-not $env:LOCALAPPDATA) { Fail 'LOCALAPPDATA is not set. Pass the path of the sunbird folder as an argument.' }
  $sunbird = Join-Path $env:LOCALAPPDATA 'Discord\phoenix\sunbird'
  $themes = Join-Path $sunbird 'themes'
}
if (-not (Test-Path -LiteralPath $sunbird -PathType Container)) {
  Fail ("Sunbird was not found at '" + $sunbird + "'. Install Sunbird first, or drag its sunbird folder onto this file.")
}

function Pick-Theme($configPath) {
  # Sets the theme Sunbird shows at its next start, leaving the rest of themes.json as it is.
  $raw = $null
  if (Test-Path -LiteralPath $configPath) { $raw = [IO.File]::ReadAllText($configPath) }
  if (-not ($raw -and $raw.Trim())) {
    $lines = '{', ('  "active": "' + $theme + '"'), '}'
    [IO.File]::WriteAllText($configPath, (($lines -join [Environment]::NewLine) + [Environment]::NewLine), $utf8)
    return $true
  }
  $config = $raw | ConvertFrom-Json
  if ($config.active -eq $theme) { return $true }
  $config | Add-Member -NotePropertyName active -NotePropertyValue $theme -Force
  $json = $config | ConvertTo-Json -Depth 10
  $back = $json | ConvertFrom-Json
  foreach ($part in 'quick_css', 'settings', 'looks') {
    $before = ConvertTo-Json -InputObject $config.$part -Depth 10 -Compress
    $after = ConvertTo-Json -InputObject $back.$part -Depth 10 -Compress
    if ($before -cne $after) { throw "themes.json would not round-trip (part $part)" }
  }
  [IO.File]::WriteAllText($configPath, ($json + [Environment]::NewLine), $utf8)
  return $true
}

$version = ''
$had = $false
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('DiscordPlus-' + [guid]::NewGuid().ToString('N'))
$picked = $false
$note = $null
try {
  New-Item -ItemType Directory -Path $tmp | Out-Null
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $zip = Join-Path $tmp 'DiscordPlus.zip'
  Say 'Downloading Discord+...' 'Gray'
  Invoke-WebRequest -Uri $url -OutFile $zip -UseBasicParsing
  $head = New-Object byte[] 2
  $stream = [IO.File]::OpenRead($zip)
  try { [void]$stream.Read($head, 0, 2) } finally { $stream.Close() }
  if ($head[0] -ne 0x50 -or $head[1] -ne 0x4B) { Fail 'what was downloaded is not the Discord+ package' }
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $out = Join-Path $tmp 'unpacked'
  [IO.Compression.ZipFile]::ExtractToDirectory($zip, $out)
  foreach ($name in 'DiscordPlus.theme.css', 'discordplus-dusk.jpg', 'discordplus-dawn.jpg', 'discordplus-fonts') {
    if (-not (Test-Path -LiteralPath (Join-Path $out $name))) { Fail "the package has no $name" }
  }
  $version = [regex]::Match([IO.File]::ReadAllText((Join-Path $out $theme)), '@version\s+(\S+)').Groups[1].Value

  if (-not (Test-Path -LiteralPath $themes)) { New-Item -ItemType Directory -Path $themes | Out-Null }
  $had = Test-Path -LiteralPath (Join-Path $themes $theme)
  foreach ($name in 'DiscordPlus.theme.css', 'discordplus-dusk.jpg', 'discordplus-dawn.jpg') {
    Copy-Item -LiteralPath (Join-Path $out $name) -Destination (Join-Path $themes $name) -Force
  }
  Copy-Item -LiteralPath (Join-Path $out 'discordplus-fonts') -Destination $themes -Recurse -Force
} catch {
  Fail $_.Exception.Message
} finally {
  Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue
}
try { $picked = Pick-Theme (Join-Path $sunbird 'themes.json') }
catch { $note = "Sunbird's themes.json was left alone (it could not be read or updated). Pick Discord+ there: Settings > Sunbird > Themes." }

# The two Sunbird plugins that show themes
$labels = @{ 'desktop-themes' = 'Desktop Themes'; 'shader-background' = 'Shader Background' }
$gone = @()
$off = @()
$disabled = @()
$pluginsFile = Join-Path $sunbird 'plugins.json'
if (Test-Path -LiteralPath $pluginsFile) {
  try { $disabled = @(([IO.File]::ReadAllText($pluginsFile) | ConvertFrom-Json).disabled) } catch { $disabled = @() }
}
foreach ($plugin in 'desktop-themes', 'shader-background') {
  if (-not (Test-Path -LiteralPath (Join-Path (Join-Path $sunbird 'plugins') ($plugin + '.wasm')))) { $gone += $labels[$plugin] }
  elseif ($disabled -contains $plugin) { $off += $labels[$plugin] }
}

Write-Host ''
if ($version) { Say ("Discord+ " + $version + " is in Sunbird's themes folder") 'Green' }
Say ("  " + $themes) 'Gray'
if ($had) { Say 'It replaced the copy that was there.' 'Gray' }
if ($picked) { Say 'Discord+ is picked as the theme.' 'Green' }
if ($note) { Say $note 'Yellow' }
if ($gone.Count -gt 0) {
  Say ("Sunbird's " + ($gone -join ' and ') + " plugin" + $(if ($gone.Count -gt 1) { 's are' } else { ' is' }) + " not installed yet. Install " + $(if ($gone.Count -gt 1) { 'them' } else { 'it' }) + " under Settings > Sunbird > Plugin Catalog: the theme shows once " + $(if ($gone.Count -gt 1) { 'they are' } else { 'it is' }) + ' on.') 'Yellow'
}
if ($off.Count -gt 0) {
  Say ("Sunbird's " + ($off -join ' and ') + " plugin" + $(if ($off.Count -gt 1) { 's are' } else { ' is' }) + ' off. Turn ' + $(if ($off.Count -gt 1) { 'them' } else { 'it' }) + ' on under Settings > Sunbird > Plugins.') 'Yellow'
}
Write-Host ''
$running = $false
try { $running = [bool](Get-Process -Name Discord -ErrorAction SilentlyContinue) } catch {}
if ($running) { Say 'Discord is open. Quit it from its icon next to the clock (Quit Discord) and start it again: the theme turns on as Discord starts.' 'Cyan' }
else { Say 'Start Discord to see the theme.' 'Cyan' }
exit 0
