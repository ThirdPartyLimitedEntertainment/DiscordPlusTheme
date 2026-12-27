# Discord+ for Sunbird

[Discord+](https://github.com/PlusInsta/discord-plus) by PlusInsta, ported to Discord's
native desktop client ("Phoenix") running the [Sunbird](https://github.com/sunbird-tools/sunbird)
plugin loader.

The look is DiscordPlus's own: an animated photo backdrop behind see-through floating panels,
rounded corners, no borders, and Poppins as the font, in dark and light mode.

![dark mode backdrop: Moonlit Dusk](discordplus-dusk.jpg)

## Install

1. Copy these into `%LOCALAPPDATA%\Discord\phoenix\sunbird\themes`, keeping the names (the
   theme loads the pictures and fonts by relative path):

   ```
   DiscordPlus.theme.css
   discordplus-dusk.jpg
   discordplus-dawn.jpg
   discordplus-fonts/
   ```

2. Pick **Discord+** in Settings > Sunbird > Themes. The backdrop photo needs the
   `shader-background` plugin; without it the theme loads on a plain background.

Tested on client build 2.0.102170. The theme styles Discord's elements by their IDs, so a
different client version may render some parts differently.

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
| `src/build-theme.mjs` | The script that writes `DiscordPlus.theme.css`, with notes on every rule. |

To change the theme, edit `src/build-theme.mjs` and run `node src/build-theme.mjs`. It writes
the theme into your themes folder (`--themes=<dir>` to write somewhere else; the folder must
contain the pictures and fonts, since the script checks them).

## Credits

- Discord+ by [PlusInsta](https://plusinsta.xyz), MIT license. The colors, layout and the two
  backdrop pictures are DiscordPlus's own; the shader and the element rules are a port.
- [Poppins](https://fonts.google.com/specimen/Poppins) by the Poppins Project Authors,
  SIL Open Font License 1.1 (see `discordplus-fonts/Poppins-OFL.txt`).

This repository earlier held a Valenced port of the same theme and legacy Bunny/Vendetta
JSON themes; they remain in its history.
