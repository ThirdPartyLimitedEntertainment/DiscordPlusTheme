# Discord+ for Sunbird

[Discord+](https://github.com/PlusInsta/discord-plus) by PlusInsta, ported to Discord's
native desktop client ("Phoenix") running the [Sunbird](https://github.com/sunbird-tools/sunbird)
plugin loader.

The look is DiscordPlus's own: an animated photo backdrop behind see-through floating panels,
rounded corners, no borders, and Poppins as the font, in dark and light mode.

![dark mode backdrop: Moonlit Dusk](discordplus-dusk.jpg)

## Install

**In one step.** In Discord, open Settings > Sunbird > Themes, press **Install from URL** and
paste this link:

```
https://raw.githubusercontent.com/ThirdPartyLimitedEntertainment/DiscordPlusTheme/main/dist/DiscordPlus.zip
```

Sunbird unpacks the theme, its two pictures and its fonts into a `DiscordPlus` folder of the
themes directory. Pick **Discord+** in the list.

**From a release.** Under [Releases](https://github.com/ThirdPartyLimitedEntertainment/DiscordPlusTheme/releases),
download `DiscordPlus-<version>.zip` and press **Install from File or ZIP** there instead.

**By hand.** Copy these into `%LOCALAPPDATA%\Discord\phoenix\sunbird\themes`, keeping the names
(the theme loads the pictures and fonts by relative path):

```
DiscordPlus.theme.css
discordplus-dusk.jpg
discordplus-dawn.jpg
discordplus-fonts/
```

The backdrop photo needs the `shader-background` plugin; without it the theme loads on a plain
background.

The install link is a raw file rather than a release's download link because Sunbird follows no
redirects and GitHub's release links redirect. It always serves the newest release.

Tested on client build 2.0.102170. The theme styles Discord's elements by their IDs, so a
different client version may render some parts differently.

## Updates

A theme installed from a ZIP does not update by itself: install the newest ZIP and delete the
old copy in Themes. For automatic updates, turn on **Auto-update themes** there and install the
theme file from its link instead:

```
https://raw.githubusercontent.com/ThirdPartyLimitedEntertainment/DiscordPlusTheme/main/DiscordPlus.theme.css
```

That saves `DiscordPlus.theme.css` at the top of the themes directory, so its pictures and fonts
have to be next to it: copy `discordplus-dusk.jpg`, `discordplus-dawn.jpg` and
`discordplus-fonts` there first (**Open Themes Folder** shows the directory; the ZIP install
keeps them in its own folder), and delete that copy if you do not want the theme listed twice.
Sunbird then takes each higher `@version` the link serves when Discord starts, and leaves a copy
you have edited alone.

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
| `discordplus-dusk.jpg`, `discordplus-dawn.jpg` | The two backdrop pictures. |
| `discordplus-fonts/` | Poppins Regular and Bold, with its license (SIL Open Font License). |
| `dist/DiscordPlus.zip` | The four above in one file: what the install link serves and each release attaches. |
| `src/build-theme.mjs` | The script that writes `DiscordPlus.theme.css`, with notes on every rule. |
| `src/pack.mjs` | The script that writes `dist/DiscordPlus.zip`. |

## Making a release

`src/build-theme.mjs` writes the theme into your themes folder (`--themes=<dir>` writes
somewhere else; the folder must contain the pictures and fonts, since the script checks them).
To publish a change:

1. Edit the generator, raise `@version` in it and run `node src/build-theme.mjs`.
2. Copy the theme it wrote into the repository, then run `node src/pack.mjs`, which writes
   `dist/DiscordPlus.zip` for it.
3. Commit, push a tag named `v<version>`, and give it a release: on GitHub, choose Draft a
   new release, pick the tag and upload `dist/DiscordPlus.zip` as `DiscordPlus-<version>.zip`.

## Credits

- Discord+ by [PlusInsta](https://plusinsta.xyz), MIT license. The colors, layout and the two
  backdrop pictures are DiscordPlus's own; the shader and the element rules are a port.
- [Poppins](https://fonts.google.com/specimen/Poppins) by the Poppins Project Authors,
  SIL Open Font License 1.1 (see `discordplus-fonts/Poppins-OFL.txt`).

This repository earlier held a Valenced port of the same theme and legacy Bunny/Vendetta
JSON themes; they remain in its history.
