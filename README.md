<div align="center">

<img src="docs/banner.png" alt="Web Cursor — anime-sparkle cursors and magical click effects" width="100%">

<br>

![Manifest V3](https://img.shields.io/badge/Manifest-V3-a78bfa?style=for-the-badge&logo=googlechrome&logoColor=white)
![Chrome](https://img.shields.io/badge/Chrome-Extension-f472b6?style=for-the-badge&logo=googlechrome&logoColor=white)
![Vanilla JS](https://img.shields.io/badge/Vanilla-JavaScript-22d3ee?style=for-the-badge&logo=javascript&logoColor=white)
![No tracking](https://img.shields.io/badge/Tracking-None-fde047?style=for-the-badge)

**Turn every click into a little moment of magic.** ✨
Pick a cute cursor, choose a sparkle effect, and the whole web feels brand new.

[Features](#-features) · [Cursors](#-meet-the-cursors) · [Click effects](#-click-effects) · [Install](#-install-in-30-seconds) · [FAQ](#-faq)

</div>

---

## 🌸 Features

| | |
| --- | --- |
| 🖱️ **9 hand-drawn cursors** | Sticker-style designs with a bold outline, so they're easy to see on both light and dark pages |
| ✨ **Hover versions** | Links and buttons get their own version of each cursor, with a little sparkle |
| 💥 **4 click effects** | Sparkle, 3D Starburst, Sakura petals and floating Hearts |
| 🌠 **Sparkle trail** | Glitter follows your mouse as you move |
| 📏 **3 sizes** | Small, Medium or Large: you choose how big the cursor is |
| ⌨️ **Quick toggle** | Press **Alt+Shift+C** to turn the cursor on or off anywhere (you can change the key at `chrome://extensions/shortcuts`) |
| ⚡ **Instant apply** | Changes show on every open tab without a refresh |
| 🔒 **Private** | No accounts, no tracking, no network requests. Your settings stay in your browser |

## 🎀 Meet the cursors

<div align="center">
<img src="docs/gallery.png" alt="All nine cursors: Aurora Arrow, Sakura, Moon, Neon, Magic Wand, Kawaii Heart, Cat Paw, Katana, Lightning" width="100%">
</div>

| Cursor | Vibe | Click point |
| --- | --- | --- |
| 🌈 **Aurora Arrow** | Classic arrow in dreamy violet, pink and cyan | Arrow tip |
| 🌸 **Sakura** | Soft cherry blossom | Center |
| 🌙 **Moon** | Golden crescent with a tiny star | Top point |
| 💠 **Neon** | Glowing cyber ring | Center |
| 🪄 **Magic Wand** | A gold star on a wand | The star |
| 💖 **Kawaii Heart** | Glossy candy heart | Center |
| 🐾 **Cat Paw** | Squishy pink toe beans | Center |
| 🗡️ **Katana** | Sharp anime blade that glows red on hover | Blade tip |
| ⚡ **Lightning** | Bright yellow bolt that turns electric blue on hover | Top point |

## 💫 Click effects

<div align="center">
<img src="docs/effects.png" alt="Sparkle, Starburst 3D, Sakura and Hearts click effects" width="100%">
</div>

- **✦ Sparkle**: a flash, a glowing ring, anime-style lines bursting outward and twinkling stars
- **◆ Starburst 3D**: gems fly out in 3D, spinning and catching the light
- **❀ Sakura**: cherry petals flutter down, flipping as they fall
- **♥ Hearts**: hearts pop up and spin like coins

Effect colors follow the cursor you pick, so everything matches. 🎨

## 🎛️ The popup

<img src="docs/popup.png" alt="Web Cursor settings popup" width="300" align="right">

Click the ✦ icon in your toolbar to:

- pick one of the **9 cursors**
- choose a **click effect** (or turn effects off)
- set the **cursor size**: S, M or L
- turn the **sparkle trail** on or off
- try everything in the **preview area** before you use it

If the extension can't run on the current page, the popup tells you why and shows a one-click fix.

<br clear="right">

## 🚀 Install in 30 seconds

1. **Download** this repo: click **Code → Download ZIP** and unzip it, or run

   ```bash
   git clone https://github.com/TopStarAIStudio/web-cursor.git
   ```

2. Open **`chrome://extensions`** and switch on **Developer mode** (top right).
3. Click **Load unpacked** and select the `web-cursor` folder.
4. Pin the ✦ icon, open any website, and enjoy the sparkles! 🎉

> Works in Chrome, Edge, Brave, Opera and other Chromium browsers.

## 🧩 How it works

```text
web-cursor/
├── manifest.json   # Manifest V3 config
├── cursors.js      # SVG cursor designs + the CSS that applies them
├── effects.js      # Canvas particle engine for clicks and the trail
├── content.js      # Runs on each page and applies the cursor and effects
├── background.js   # Injects into tabs that are already open
├── popup.html/css/js  # The settings popup
└── icons/          # Toolbar icons
```

- Cursors are **SVGs** turned into CSS `cursor` images, with no image downloads.
- Effects are drawn on a **transparent canvas** that ignores the mouse, so pages work as normal.
- Settings sync through `chrome.storage`, so every tab updates the moment you change something.

## ❓ FAQ

<details>
<summary><b>The cursor doesn't show on some pages</b></summary>

Chrome doesn't let extensions run on `chrome://` pages, the New Tab page or the Chrome Web Store. On normal websites, open the popup: if you see a yellow banner, click **Allow on all sites**.
</details>

<details>
<summary><b>The Large cursor switches back to normal near the edge of the window</b></summary>

That's a Chrome safety rule for cursors bigger than 32 px. Use the **S** size if you don't want this.
</details>

<details>
<summary><b>Does it slow down websites?</b></summary>

No. The effect canvas only animates while particles are on screen, then goes back to sleep.
</details>

<details>
<summary><b>Does it collect any data?</b></summary>

No. There are no analytics and no network requests. Your settings are stored only in Chrome's own storage.
</details>

---

<div align="center">

Made with 💖 and a lot of ✨ by **[TopStarAIStudio](https://github.com/TopStarAIStudio)**

If Web Cursor made you smile, please give it a ⭐!

</div>
