// Builds DiscordPlus.theme.css in Sunbird's documented theme format for Desktop Phoenix,
// carrying over as much of DiscordPlus as this client can draw.
//
// Format (github.com/acasamit/ultracord themes/README.md,
// github.com/sunbird-tools/sunbird docs/element-rules.md, and the
// sunbird-tools/plugins shader-background source):
//   - a `.theme-light { }` block holds the light-mode colors and comes FIRST;
//   - a `:root { }` block holds the dark-mode colors and comes LAST (it applies in
//     both modes; the light block overrides it in light mode);
//   - `@font-face` swaps Discord's font for files beside the theme;
//   - rules naming elements by ID style them; top-level ones apply in both modes, and
//     ones inside a `.theme-light { }` block in light mode only (it comes after, so it wins);
//   - `@image`, `@param` and one top-level `@shader background { }` draw the photo backdrop.
//
// What carries over from DiscordPlus (src/DiscordPlus-source.theme.css, and the user's
// settings in the original stub): the accent (hue 320 / 60% / 31%), its surface colors
// and alphas, which surfaces are panels and which are clear, its layout (10px margins,
// gaps, insets and rounding), its interface font (Poppins, the two weights it loads),
// and its two backdrops, which the shader animates. Left out: blur behind panels, Roboto for
// message text and Righteous for headings (this client swaps one font family), and the CSS
// transitions on Discord's own elements, which no rule here can express.
//
// Usage: node build-theme.mjs [--dry] [--solid]
//   --solid  opaque colors, no shader, pictures, fonts or rules
import fs from "node:fs";
import path from "node:path";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = a.match(/^--([^=]+)=(.*)$/);
    return m ? [m[1], m[2]] : [a.replace(/^--/, ""), true];
  })
);
// The Sunbird themes folder; --themes=<dir> overrides it (for another machine or a test).
const THEMES = args.themes ||
  (process.env.LOCALAPPDATA &&
    path.join(process.env.LOCALAPPDATA, "Discord", "phoenix", "sunbird", "themes")) ||
  "C:\\Users\\C\\AppData\\Local\\Discord\\phoenix\\sunbird\\themes";
const TARGET = path.join(THEMES, "DiscordPlus.theme.css");
const SOLID = "solid" in args;

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const [r, g, b] =
    hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
  const m = l - c / 2;
  return [r + m, g + m, b + m];
}
const clamp255 = (v) => Math.round(Math.min(1, Math.max(0, v)) * 255);
/** `hsl(320, 50%, 2.5%)` as written in DiscordPlus -> `#0a0307` */
const hex = (rgb) => "#" + rgb.map((v) => clamp255(v).toString(16).padStart(2, "0")).join("");
const hsl = (h, s, l) => hex(hslToRgb(h, s / 100, l / 100));
/** `#rrggbb` at an alpha, in the space-separated form Sunbird's docs use */
const at = (color, a) => `rgb(${[1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).join(" ")} / ${a})`;
/** `hsl(...)` at an alpha */
const hsla = (h, s, l, a) => at(hsl(h, s, l), a);

const H = 320; // --dplus-background-color-hue and --dplus-accent-color-hue in the user's settings
const R = 10; // --dplus-radius-ui, --dplus-spacing-ui and --dplus-spacing-app

// DiscordPlus's surfaces, by the names and formulas of src/DiscordPlus-source.theme.css.
const dark = {
  panel: hsl(H, 50, 2.5), // --dplus-bgc-ui-base and popout: server column, sidebar, header, member list, popups
  message: hsl(H, 50, 10), // --dplus-bgc-chatmsg: each message group, the message box
  card: hsl(H, 30, 12.5), // --dplus-bgc-ui-card
  cardHover: hsl(H, 37.5, 15), // --dplus-bgc-ui-card-hover
  accent: hsl(H, 60, 31), // --dplus-accent-ui
  accentHover: hsl(H, 66, 20.7), // --dplus-accent-ui-hover (saturation x1.1, lightness / 1.5)
  accentActive: hsl(H, 66, 16.5),
  accentText: hsl(H, 60, 72), // the accent itself is too dark to read as text on these surfaces
  border: hsl(H, 45, 22),
  borderSubtle: hsl(H, 45, 16),
  fill: (a) => hsla(H, 60, 31, a),
};
const light = {
  panel: hsl(H, 50, 97.5),
  message: hsl(H, 50, 90),
  card: hsl(H, 30, 87.5),
  cardHover: hsl(H, 37.5, 85),
  accent: hsl(H, 60, 31),
  accentHover: hsl(H, 62, 26),
  accentActive: hsl(H, 64, 21),
  accentText: hsl(H, 60, 31),
  border: hsl(H, 28, 82),
  borderSubtle: hsl(H, 35, 90),
  fill: (a) => hsla(H, 60, 31, a),
};

// The Friends list's text, which sits straight on the photo (DiscordPlus leaves the list clear).
const friendsText = {
  dark: { name: "#ffffff", secondary: "#ededf0" },
  light: { name: "#060607", secondary: "#43464d" },
};

// Discord's own colors for what DiscordPlus leaves alone, per mode.
const vanilla = {
  dark: {
    text: "#dbdee1", muted: "#949ba4", strong: "#ffffff", header: "#ffffff", headerSecondary: "#b5bac1", subtle: "#c9cdd4",
    // subtle is Discord's #949ba4, lightened: it is the grey that sits straight on the photo
    // (the dates in the server boost list), where the plain grey is hard to read.
    link: "#00a8fc", interactive: "#b5bac1", interactiveHover: "#dbdee1", interactiveActive: "#ffffff", interactiveMuted: "#4f545c",
    placeholder: "#6a6d78", channels: "#87898c", channelIcon: "#87898c", iconSubtle: "#b5bac1", iconMuted: "#7a7d84",
    scrollFill: "226 141 198", scrollFillAt: [0.3, 0.35],
  },
  light: {
    text: "#2e3338", muted: "#6d6f78", strong: "#060607", header: "#060607", headerSecondary: "#4f5660", subtle: "#6d6f78",
    link: "#006ce7", interactive: "#4f5660", interactiveHover: "#2e3338", interactiveActive: "#060607", interactiveMuted: "#b9bbbe",
    placeholder: "#6d6f78", channels: "#6a6d74", channelIcon: "#949ba4", iconSubtle: "#6d6f78", iconMuted: "#b5bac1",
    scrollFill: "126 32 95", scrollFillAt: [0.3, 0.35],
  },
};

function tokens(p, v, fills) {
  return {
    // Broad colors: each paints a whole family.
    "bg-tertiary": p.panel, // the server list
    "bg-secondary": p.panel, // the channel and member lists
    "bg-primary": p.message, // the chat
    "bg-elevated": p.panel, // popups and menus
    "accent-color": p.accent, // buttons, links and highlights
    "text-normal": v.text,
    "text-muted": v.muted,
    // DiscordPlus draws no borders (none on panels, headers, inputs or menus), and this client
    // would draw them as 1px lines in this color under the headers, round the message box when
    // it has the focus and along the member list.
    "ui-border-color": "transparent",
    "radius-scale": String(R / 8), // 1 is Discord's rounding (8px); DiscordPlus's is 10px

    // Surfaces
    "background-primary": p.message,
    "background-secondary": p.panel,
    "background-tertiary": p.panel,
    "background-secondary-alt": p.card,
    "background-floating": p.panel,
    "background-accent": p.accent,
    "background-base-lowest": p.panel,
    "background-base-lower": p.panel,
    "background-base-low": p.message,
    // What the broad colors expand to; the message box's inner layers read these
    "chat-background-default": p.message,
    "home-background": p.message,
    "bg-base-primary": p.message,
    "background-surface-high": p.card,
    "background-surface-higher": p.cardHover,
    "background-surface-highest": p.cardHover,
    "card-background-default": p.card,
    "card-primary-bg": p.card,
    "card-secondary-bg": p.cardHover,
    "modal-background": p.panel,
    "modal-footer-background": p.panel,
    "chat-input-container-background": p.message,
    "channeltextarea-background": p.message,
    "input-background-default": p.card,
    "background-mod-subtle": p.panel,
    "background-mod-normal": p.card,
    "background-mod-strong": p.cardHover,
    "background-modifier-hover": p.fill(fills[0]),
    "background-modifier-active": p.fill(fills[1]),
    "background-modifier-selected": p.fill(fills[2]),
    "background-modifier-accent": p.border,

    // Text and icons
    "text-strong": v.strong,
    "text-subtle": v.subtle,
    "text-link": v.link,
    "text-brand": p.accentText,
    "header-primary": v.header,
    "header-secondary": v.headerSecondary,
    "icon-brand": p.accentText,
    "icon-subtle": v.iconSubtle,
    "icon-muted": v.iconMuted,
    "interactive-normal": v.interactive,
    "interactive-hover": v.interactiveHover,
    "interactive-active": v.interactiveActive,
    "interactive-muted": v.interactiveMuted,
    "interactive-text-hover": v.interactiveHover,
    "interactive-text-active": v.interactiveActive,
    "interactive-icon-hover": v.interactiveHover,
    "interactive-icon-active": v.interactiveActive,
    "input-placeholder-text-default": v.placeholder,
    "channels-default": v.channels,
    "channel-icon": v.channelIcon,

    // Brand controls: a step darker on hover, another on press, as DiscordPlus does
    "background-brand": p.accent,
    "brand-500": p.accent,
    "brand-560": p.accentHover,
    "brand-600": p.accentActive,
    "brand-experiment": p.accent,
    "brand-experiment-560": p.accentHover,
    "brand-experiment-600": p.accentActive,
    "button-filled-brand-background": p.accent,
    "button-filled-brand-background-hover": p.accentHover,
    "button-filled-brand-background-active": p.accentActive,
    "button-filled-brand-text": "#ffffff",
    "control-primary-background-default": p.accent,
    "control-primary-background-hover": p.accentHover,
    "control-primary-background-active": p.accentActive,
    "control-primary-text-default": "#ffffff",
    "control-secondary-text-default": v.text,
    "control-secondary-text-hover": v.text,
    "control-secondary-text-active": v.text,
    "control-secondary-icon-default": v.subtle,

    // Scrollbars and the window frame
    "scrollbar-thin-thumb": `rgb(${v.scrollFill} / ${v.scrollFillAt[0]})`,
    "scrollbar-thin-track": "transparent",
    "scrollbar-auto-thumb": `rgb(${v.scrollFill} / ${v.scrollFillAt[1]})`,
    "scrollbar-auto-track": "transparent",
    "app-frame-background": SOLID ? p.panel : "rgb(0 0 0 / 0%)", // nothing painted by Discord: the photo is the window
    "app-frame-border": "transparent",
  };
}

// With a backdrop, surfaces let it show through at DiscordPlus's own alphas
// (--dplus-background-color-alpha: 0.8, with the multipliers the source applies).
// The two lowest bases are left clear on purpose: besides the rail, the sidebar and the user
// panel, this client fills the whole window from them, twice over, and 0.8 x 0.8 of them hides
// 96% of the shader. Rules below paint those three panels instead. The three chat backgrounds
// are clear too: the chat is clear in DiscordPlus, and the message box's inner layers read them.
const SEE_THROUGH = {
  "background-base-lowest": 0, "background-base-lower": 0,
  "chat-background-default": 0, "home-background": 0, "bg-base-primary": 0,
  "bg-tertiary": 0.8, "background-tertiary": 0.8,
  "bg-secondary": 0.8, "background-secondary": 0.8,
  "bg-primary": 0.88, "background-primary": 0.88, "background-base-low": 0.88,
  "bg-elevated": 0.96, "background-floating": 0.96, "modal-background": 0.96, "modal-footer-background": 0.96,
  "background-secondary-alt": 0.8, "background-surface-high": 0.8, "card-background-default": 0.8, "card-primary-bg": 0.8,
  "input-background-default": 0.8, "chat-input-container-background": 0.88, "channeltextarea-background": 0.88,
  "background-surface-higher": 0.88, "card-secondary-bg": 0.88, "background-surface-highest": 0.88,
  "background-mod-subtle": 0.5, "background-mod-normal": 0.6, "background-mod-strong": 0.7,
};
function seeThrough(t) {
  const out = { ...t };
  for (const [name, a] of Object.entries(SEE_THROUGH)) {
    if (!/^#[0-9a-f]{6}$/.test(t[name])) throw new Error(`--${name} is ${t[name]}, expected a hex color to make see-through`);
    out[name] = at(t[name], a === 0 ? "0%" : a);
  }
  return out;
}

const fills = { light: [0.08, 0.14, 0.2], dark: [0.16, 0.24, 0.32] };
const lightTokens = SOLID ? tokens(light, vanilla.light, fills.light) : seeThrough(tokens(light, vanilla.light, fills.light));
const darkTokens = SOLID ? tokens(dark, vanilla.dark, fills.dark) : seeThrough(tokens(dark, vanilla.dark, fills.dark));

const block = (selector, t, groups) => {
  const lines = [`${selector} {`];
  for (const [label, names] of groups) {
    lines.push(`  /* ${label} */`);
    for (const n of names) lines.push(`  --${n}: ${t[n]};`);
  }
  lines.push("}");
  return lines.join("\n");
};
const names = Object.keys(lightTokens);
const between = (start, end) => names.slice(names.indexOf(start), end ? names.indexOf(end) : undefined);
const groups = [
  ["Broad colors", between("bg-tertiary", "background-primary")],
  ["Surfaces", between("background-primary", "text-strong")],
  ["Text and icons", between("text-strong", "background-brand")],
  ["Brand controls", between("background-brand", "scrollbar-thin-thumb")],
  ["Scrollbars and the window frame", between("scrollbar-thin-thumb")],
];

// ---- fonts, pictures, setting, shader ----
const FONTS = [
  // The two weights DiscordPlus loads from Google Fonts, as Discord's main family.
  ["discordplus-fonts/Poppins-Regular.ttf"],
  ["discordplus-fonts/Poppins-Bold.ttf"],
];
const PICTURES = [
  ["dusk", "discordplus-dusk.jpg"], // Moonlit Dusk 2018, DiscordPlus's dark backdrop
  ["dawn", "discordplus-dawn.jpg"], // Dawn 2020, its light one
];
// DiscordPlus draws a still artwork. Everything it animates through CSS (hover fades, popouts,
// bouncing icons) has no counterpart in this client's rules; what can move is the backdrop, and
// only as a whole: the artwork is smooth vector art, so anything drawn per pixel or per block
// over it (a twinkle, a flash) reads as flickering squares, and following the pointer is noise.
const SHADER = `@shader background {
  // The artwork breathes (a slow zoom) and drifts, more the higher "Backdrop motion" is set;
  // at 0 it is as still as in DiscordPlus.
  @fragment
  fn main(@builtin(position) pos: vec4f) -> @location(0) vec4f {
    let p = pos.xy;
    let t = sunbird.time;
    let motion = sunbird.param.motion;

    // A zoom of up to 1.4% over about two and a half minutes, and a drift of some ten pixels.
    let zoom = 1.0 + 0.014 * motion * (0.5 - 0.5 * cos(t * 0.043));
    let drift = vec2f(0.007, -0.005) * motion * sin(t * 0.037 + vec2f(0.0, 1.9));

    if (sunbird.param.photo == 1u) {
      return sunbird_image_dawn((sunbird_cover_dawn(p) - 0.5) / zoom + 0.5 + drift);
    }
    return sunbird_image_dusk((sunbird_cover_dusk(p) - 0.5) / zoom + 0.5 + drift);
  }
}`;

// ---- DiscordPlus's layout, as rules on the elements the client lays out ----
// IDs are from the recording of this build (themes/elements) and the documented list.
function layoutRules(p, t, mode) {
  return [
    "/* ==================== DiscordPlus's layout ==================== */",
    "/* Section numbers are those of DiscordPlus's own stylesheet. Element IDs are from a */",
    "/* recording of this build (Settings > Sunbird > Themes, or the DevTools Elements tab). */",
    "",
    "/* 3.2 Margins: everything floats 10px inside the window, the photo around it */",
    "#app-body { margin: 10px; }",
    "",
    "/* 9.1 Title bar: a rounded bar, 10px from the window's top and sides. Margins only move it */",
    "/* here (it keeps the full width), so the right margin is a width; the window buttons are a */",
    "/* separate element flush with the bar's rounded end, so they are moved inside. */",
    `#app-title { width: 98.9%; margin: 10px 10px 0 10px; border-radius: 10px; background: ${at(p.panel, 0.8)}; }`,
    "/* The bar's text carries the bar's own ID, so the rule above squeezes it left: its own */",
    "/* width and place in the row are given back, which centers it again, as in the plain client */",
    "#title-bar #app-title { width: auto; margin: 0 0 0 0; background: transparent; border-radius: 0px; }",
    "#title-bar, #title-bar-strip { border-radius: 10px; }",
    "/* The caption buttons sit at the window's top edge; inside the bar they are centered in it */",
    "#window-controls { inset-inline-end: 14px; margin-top: 10px; }",
    "",
    "/* 10.1 Guilds: a rounded panel across the column's full width (its icons are centred in it), */",
    "/* stopping 10px above the user panel. The column's own box runs down to the user panel, so */",
    "/* the panel is a pseudo-element that ends there; the list is cut off at the same line. */",
    `#rail-nav { width: 74px; padding: 10px 0 11px 0; border-radius: 10px; }`,
    `#rail-nav::before { content: ""; position: absolute; inset: 0; bottom: 48px; border-radius: 10px; background: ${at(p.panel, 0.8)}; }`,
    "#guild { border-radius: 10px; }",
    "#guild::image { border-radius: 10px; }",
    "",
    "/* 10.2 User panel: one card across both columns, flush with the bottom margin and the */",
    "/* sidebar's right edge (the 10px before the main content stays clear) */",
    "#user-panels-host { inset-inline-start: 0; inset-block-end: 0; }",
    "#user-panels { width: 101.7%; }",
    "",
    "/* 10.3 Sidebar: 10px after the guilds, ending 10px short of the main content and 10px above */",
    "/* the user panel (the same pseudo-element; its padding-bottom ends the list there too) */",
    `#sidebar-nav { width: 92.8%; margin-left: 10px; padding-bottom: 65px; border-radius: 10px; }`,
    `#sidebar-nav::before { content: ""; position: absolute; inset: 0; bottom: 65px; border-radius: 10px; background: ${at(p.panel, 0.8)}; }`,
    "/* channel and DM rows inset 10px. This client ends both lists 50px above the panel's bottom */",
    "/* (a row cut in half over empty panel), so each list's box is placed over the whole panel; */",
    "/* the client insets a row's highlight 8px inside the row, hence the 2px around the lists */",
    "#channel-list-drop, #dm-list-box { position: absolute; inset: 0; padding: 0 2px; }",
    "#channel-list-box, #dm-item, #dm-top-item { margin: 0; border-radius: 10px; }",
    "#dm-wrap > * { border-radius: 10px; }",
    "",
    "/* Avatars at 20% (8px of a 40px avatar); the picture is clipped to the rounded box */",
    "Avatar > div { border-radius: 8px; overflow: hidden; }",
    "",
    "/* 12.1 Main content: the header and the member list are panels, the chat between them clear, */",
    "/* with the photo showing for 10px before the member list (12.6) */",
    `#channel-header { border-radius: 10px; background: ${at(p.panel, 0.8)}; }`,
    "#chat-pane { border-radius: 10px; padding-right: 6px; }",
    "#friends-main { border-radius: 10px; }",
    "",
    "/* 12.2 Friends list: DiscordPlus leaves it clear, so its status lines and headings sit on the */",
    "/* photo; lighter (in light mode darker) than Discord's muted grey, to stay readable there */",
    "#friends-list-rows::text, #friend { color: " + t.secondary + "; }",
    "#friend-row-name { color: " + t.name + "; }",
    `#member-list { border-radius: 10px; background: ${at(p.panel, 0.8)}; }`,
    "",
    /* The chat and the Friends page are clear in DiscordPlus, the photo behind them. The light
       block below puts a surface back: its text is dark, and the photo may be the dark one. */
    "#chat-pane, #friends-main { background: transparent; }",
    "",
    "/* A page that takes the chat's place (Server Boosts, and the like) is laid out in containers */",
    "/* without IDs directly under app-body; its second level is the page itself. Discord fills it; */",
    "/* here it gets a light panel (the columns' at half strength), so the photo still shows through */",
    "/* and the page's text does not sit on it. */",
    `#app-body > div:not([id]) > div { background: ${at(p.panel, 0.4)}; border-radius: 10px; }`,

    "/* 7.1 Modals: a dialog draws over a scrim (modal-scrim), which Discord fills from a base */",
    "/* color that is clear here, so it is painted again, as dark as Discord's own. A dialog's box */",
    "/* is filled by Discord (the invite dialog, the quick switcher); the keyboard combos box is */",
    "/* the one that draws none, so it gets a popup's fill. Menus draw no scrim. */",
    `#modal-scrim { background: ${mode === "light" ? "rgb(0 0 0 / 0.5)" : "rgb(0 0 0 / 0.7)"}; }`,
    `#keyboard-shortcuts-panel { background: ${at(p.panel, 0.96)}; border-radius: 10px; }`,
    "/* The Server Boost intro (the server menu's Server Boost) is a layer over the whole window, */",
    "/* filled by Discord the same way: clear here, the page under it showed through its text. */",
    "/* It is a page of its own, so it is filled solid (the page under it would ghost through); */",
    "/* the close button above it stays clear. */",
    `#layer-trap-guild-boosting-marketing { background: ${p.panel}; }`,
    "",
    "/* 12.4 Chat: DiscordPlus draws each group of messages and the message box (12.4.5) as cards. */",
    "/* Which messages form a group cannot be seen here, so the whole list is one card: the scroller */",
    "/* carries the message color and clips what scrolls under the header and the box to its rounded */",
    "/* corners. Its section stops it 10px under the header and 16px above the box's area, so the box */",
    "/* keeps its 10px gap; the client then keeps the last message 41px above the list's end, so */",
    "/* every message is moved 16px down: 16px of card above the first, 24px under the last. */",
    "#chat-messages-section { padding: 10px 0 16px 0; }",
    `#chat-messages { background: ${at(p.message, 0.88)}; border-radius: 10px; overflow: hidden; }`,
    "#chat-item { position: relative; inset: 16px 0 0 0; }",
    `#composer-backing { background: ${at(p.message, 0.88)}; border-radius: 10px; margin-top: 10px; }`,
    "#composer-scroller, #composer-field, #composer-field #mana-field { background: transparent; }",
    "/* The field is laid out across the whole area above the card; moved down to sit exactly in the */",
    "/* card, which leaves the 10px above it clear for the photo, as in DiscordPlus */",
    "#composer-scroller { margin-top: 10px; margin-bottom: -8px; }",
  ];
}
function lightRules(p, t) {
  return [
    "",
    "/* ==================== The same in light mode (last, so it wins there) ==================== */",
    ".theme-light {",
    ...layoutRules(p, t, "light").slice(4).map((l) => "  " + l),
    `  #chat-pane, #friends-main { background: ${at(p.message, 0.88)}; }`,
  "}",
  ];
}

const out = [
  "/**",
  " * @name Discord+",
  " * @description DiscordPlus for Desktop Phoenix: an animated photo backdrop, floating panels, rounded corners and Poppins.",
  " * @author PlusInsta, ported by hand",
  " * @version 3.4.3",
  " * @source https://github.com/PlusInsta/discord-plus",
  ...(SOLID ? [] : PICTURES.map(([n, f]) => ` * @image ${n} ${f}`)),
  ...(SOLID ? [] : [
    " * @param photo select dusk|dawn Backdrop picture",
    " * @param motion number 1 0..3 Backdrop motion",
  ]),
  "*/",
  "",
  "/*",
  " * Sunbird reads two color blocks here. The first holds the light-mode colors, the second",
  " * the dark ones, and it applies the second in both modes, so the order matters.",
  ...(SOLID
    ? [" * This is the plain variant: opaque colors only.", " *"]
    : [
        " * After them: the font, then DiscordPlus's layout as rules on Discord's elements, then",
        " * the same rules for light mode, then the shader that draws the photo. Surfaces are",
        " * see-through at DiscordPlus's own alphas, so the photo shows as it does there.",
        " *",
        " * This client also fills the whole window from the two lowest base colors, so those are",
        " * left clear and the server column, the channel sidebar and the message box get their",
        " * colors from the rules instead. Each column's own box runs down to the user panel and",
        " * its fill cannot be cleared, so the guild and channel panels are pseudo-elements that",
        " * stop 10px above it, and the photo shows in that gap and beside the columns.",
        " *",
        " * The picture moves as a whole: it breathes (a slow zoom) and drifts. The gear on this",
        " * theme's card in Settings > Sunbird > Themes sets how much (\"Backdrop motion\"; 0 is",
        " * still, as in DiscordPlus) and picks the picture (\"Backdrop picture\"): the shader cannot",
        " * tell light mode from dark, so it does not switch by itself. Take dawn for light mode.",
        " *",
        " * Two things the rules cannot see: which messages form a group (so the whole message list",
        " * is one rounded card instead of a card per group), and how dark a member's banner or",
        " * profile effect is (in light mode the client keeps dark text over a dark one).",
        " *",
        " * discordplus-fonts holds Poppins (SIL Open Font License, see the license file there).",
        " *",
      ]),
  " * The original DiscordPlus download is kept beside this file as",
  " * DiscordPlus.theme.css.orig; its stylesheets cannot run in this client.",
  " */",
  ...(SOLID ? [] : FONTS.map(([file]) => `@font-face { font-family: "gg sans"; src: url("${file}"); }`)),
  ...(SOLID ? [] : [""]),
  block(".theme-light", lightTokens, groups),
  "",
  block(":root", darkTokens, groups),
  ...(SOLID ? [] : ["", ...layoutRules(dark, friendsText.dark, "dark"), ...lightRules(light, friendsText.light)]),
  ...(SOLID ? [] : ["", SHADER]),
  "",
].join("\n");

// Checks
const COLOR = /^(#[0-9a-f]{6}|rgb\(\d+ \d+ \d+ \/ [\d.]+%?\)|transparent)$/;
for (const [mode, t] of [["light", lightTokens], ["dark", darkTokens]]) {
  for (const [k, v] of Object.entries(t)) {
    if (k !== "radius-scale" && !COLOR.test(v)) throw new Error(`${mode} --${k} is not a plain color: ${v}`);
  }
}
if (Object.keys(lightTokens).join() !== Object.keys(darkTokens).join()) throw new Error("the two modes set different names");
if (groups.some(([, n]) => n.length === 0)) throw new Error("a group matched no names");
if ((out.match(/\/\* @mode/g) ?? []).length) throw new Error("a stray @mode marker");
const body = out.split("\n").slice(out.split("\n").findIndex((l) => l === "*/") + 1).join("\n");
if (/@import|!important|var\(|calc\(|^\s*\*\s*@[\w-]+\s+\S/m.test(body)) throw new Error("a construct Sunbird does not read");
let depth = 0;
for (const ch of out.replace(/\/\*[\s\S]*?\*\//g, "")) {
  if (ch === "{") depth++;
  else if (ch === "}" && --depth < 0) throw new Error("unbalanced braces");
}
if (depth !== 0) throw new Error(`unbalanced braces: ${depth} unclosed`);
const lightAt = out.indexOf("\n.theme-light {");
const rootAt = out.indexOf("\n:root {");
if (lightAt < 0 || rootAt < 0 || lightAt > rootAt) throw new Error("the .theme-light block must come before the :root block");
if (!SOLID) {
  if ((out.match(/@shader background \{/g) ?? []).length !== 1) throw new Error("expected exactly one shader");
  for (const [, file] of PICTURES) {
    const bytes = fs.readFileSync(path.join(THEMES, file));
    if (!bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) throw new Error(`${file} is not a JPEG`);
    if (bytes.length >= 1_000_000) throw new Error(`${file} is ${bytes.length} bytes, over 1 MB`);
  }
  for (const [file] of FONTS) {
    const bytes = fs.readFileSync(path.join(THEMES, file));
    if (!bytes.subarray(0, 4).equals(Buffer.from([0, 1, 0, 0]))) throw new Error(`${file} is not a TrueType file`);
  }
  for (const [name] of PICTURES) {
    for (const fn of [`sunbird_image_${name}(`, `sunbird_cover_${name}(`]) {
      if (!SHADER.includes(fn)) throw new Error(`the shader never calls ${fn}`);
    }
  }
  // Every element rule's selector: an ID path (children with `>`, descendants with a space) or a
  // type name path, as the rules require.
  for (const m of body.replace(/\n:root \{[\s\S]*?\n\}/g, "").replace(/\.theme-light \{[\s\S]*?\n\}/g, "").matchAll(/^([^@\s/*:][^{]*)\{/gm)) {
    for (const sel of m[1].split(",")) {
      if (!/^(#[A-Za-z0-9_-]+|Avatar)((?: > | )(?:#[A-Za-z0-9_-]+|\*|div(?::not\(\[id\]\))?))*(::[a-z]+)?$/.test(sel.trim())) {
        throw new Error(`selector the element rules would refuse: ${sel.trim()}`);
      }
    }
  }
}

console.log(`${SOLID ? "solid" : "full"} variant: ${Object.keys(lightTokens).length} tokens per mode`);
console.log(`dark   panel ${darkTokens["bg-tertiary"]}  chat ${darkTokens["bg-primary"]}  accent ${darkTokens["accent-color"]}`);
console.log(`light  panel ${lightTokens["bg-tertiary"]}  chat ${lightTokens["bg-primary"]}`);
console.log(`size   ${Buffer.byteLength(out)} bytes, ${out.split("\n").length} lines`);
if ("dry" in args) console.log("dry run: nothing written");
else fs.writeFileSync(TARGET, out, "utf8"), console.log(`wrote  ${TARGET}`);
