# Discord+ for Sunbird

[Discord+](https://github.com/PlusInsta/discord-plus) by PlusInsta, ported to Discord's
native desktop client ("Phoenix") running the [Sunbird](https://github.com/sunbird-tools/sunbird)
plugin loader.

The look is DiscordPlus's own: an animated photo backdrop behind see-through floating panels,
rounded corners, no borders, and Poppins as the font, in dark and light mode.

![dark mode backdrop: Moonlit Dusk](discordplus-dusk.jpg)

## Install

**The easy way, on Windows.** Download `Install-DiscordPlus.bat` from the newest
[release](https://github.com/ThirdPartyLimitedEntertainment/DiscordPlusTheme/releases) and run
it. It puts the theme, its two pictures and its fonts into Sunbird's themes folder and picks
**Discord+** as the theme. Windows asks you to confirm before it runs a downloaded script. If
Discord is open, quit it from its icon next to the clock and start it again: the theme turns on
as Discord starts. Run it again to update, and if your Sunbird folder is somewhere else, drag it
onto the file.

**From a link.** In Discord, open Settings > Sunbird > Themes. Which link to use depends on the
Sunbird version.

**Sunbird newer than 0.8.8** installs a ZIP from a link. Press **Install from URL** and paste:

```
https://raw.githubusercontent.com/ThirdPartyLimitedEntertainment/DiscordPlusTheme/main/dist/DiscordPlus.zip
```

It unpacks the theme, its two pictures and its fonts into a `DiscordPlus` folder of the themes
directory, in one step.

**Sunbird 0.8.8** installs theme files only. Press **Install from URL** with:

```
https://raw.githubusercontent.com/ThirdPartyLimitedEntertainment/DiscordPlusTheme/main/DiscordPlus.theme.css
```

Then, once, put the pictures and fonts next to it in the themes directory (**Open Themes
Folder** shows it): `discordplus-dusk.jpg`, `discordplus-dawn.jpg` and the `discordplus-fonts`
folder. The release ZIP below holds them, and so does this repository. Without them there is no
photo and the font is Discord's.

Pick **Discord+** in the list. The backdrop photo needs the `shader-background` plugin; without
it the theme loads on a plain background.

Both links are raw files rather than a release's download link because Sunbird follows no
redirects and GitHub's release links redirect, and both always serve the newest release. A given
version is under [Releases](https://github.com/ThirdPartyLimitedEntertainment/DiscordPlusTheme/releases)
as `DiscordPlus-<version>.zip`: install that ZIP as above, or unpack it and copy its files into
the themes directory, keeping the names (the theme loads the pictures and fonts by relative path).

Tested on client build 2.0.102170 and Sunbird 0.8.8. The theme styles Discord's elements by their
IDs, so a different client version may render some parts differently.

## Updates

With **Auto-update themes** on, a theme installed from a link is replaced when the link serves a
higher `@version` as Discord starts; a copy you have edited is left alone. On Windows, run
`Install-DiscordPlus.bat` again to update. A theme installed from a ZIP does not update by
itself: install the ZIP link again and delete the old copy in Themes.

## Settings

The gear on the theme's card (Settings > Sunbird > Themes) has two settings:

| Setting | Values | Meaning |
| --- | --- | --- |
| Backdrop picture | `dusk` / `dawn` | The photo behind everything. `dusk` suits dark mode, `dawn` light mode. |
| Backdrop motion | 0 to 3 | How much the picture breathes and drifts. 0 is still, as in DiscordPlus. |

The shader cannot tell light mode from dark, so the picture does not switch by itself: take
`dawn` when you run light mode.

## Differences from Discord+

- DiscordPlus draws each group of messages as its own card. Which messages form a group
  cannot be seen from a theme here, so the whole message list is one rounded card.
- Pages that take the chat's place (Server Boosts, and the like) get a light panel, so their
  text does not sit straight on the photo.
- Dialogs dim the window behind them and the Server Boost intro (the server menu's Server
  Boost) fills the window, as in Discord: the client paints both from a base color the theme
  leaves clear, so the theme paints them itself.
- Poppins keeps its glyphs but takes gg sans's line metrics (1.334 em instead of 1.5 em), so
  rows keep the height Discord lays them out at.
- In light mode the client keeps dark text over a dark member banner or profile effect.

## Files

| File | Purpose |
| --- | --- |
| `DiscordPlus.theme.css` | The theme: colors, element rules and the shader that draws the photo. |
| `Install-DiscordPlus.bat` | The Windows installer: downloads the ZIP, unpacks it into Sunbird's themes folder and picks the theme. |
| `discordplus-dusk.jpg`, `discordplus-dawn.jpg` | The two backdrop pictures. |
| `discordplus-fonts/` | Poppins Regular and Bold, with its license (SIL Open Font License). |
| `dist/DiscordPlus.zip` | The four above in one file: what the install link serves and each release attaches. |
| `src/build-theme.mjs` | The script that writes `DiscordPlus.theme.css`, with notes on every rule. |
| `src/pack.mjs` | The script that writes `dist/DiscordPlus.zip`. |
| `.github/workflows/release.yml` | Publishes a release when a tag named `v<version>` is pushed. |

## Making a release

`src/build-theme.mjs` writes the theme into your themes folder (`--themes=<dir>` writes
somewhere else; the folder must contain the pictures and fonts, since the script checks them).
To publish a change:

1. Edit the generator, raise `@version` in it and run `node src/build-theme.mjs`.
2. Copy the theme it wrote into the repository, then run `node src/pack.mjs`, which writes
   `dist/DiscordPlus.zip` for it.
3. Commit, and push a tag named `v<version>` whose message is the release's notes (an annotated
   tag: `git tag -a v1.2.3 -F notes.txt`, then `git push origin v1.2.3`). The release workflow
   checks the tag against the theme and the ZIP against the theme file, then publishes a release
   holding `DiscordPlus-<version>.zip` and `Install-DiscordPlus.bat`.

## Credits

- Discord+ by [PlusInsta](https://plusinsta.xyz), MIT license. The colors, layout and the two
  backdrop pictures are DiscordPlus's own; the shader and the element rules are a port.
- [Poppins](https://fonts.google.com/specimen/Poppins) by the Poppins Project Authors,
  SIL Open Font License 1.1 (see `discordplus-fonts/Poppins-OFL.txt`).

This repository earlier held a Valenced port of the same theme and legacy Bunny/Vendetta
JSON themes; they remain in its history.
