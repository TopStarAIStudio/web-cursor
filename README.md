# Web Cursor ✦

A Chrome extension that replaces the mouse cursor on every web page with stylish anime-inspired cursors, plus sparkle click effects.

## Features

- **9 sticker-style cursors**: Aurora Arrow, Sakura, Moon, Neon, Magic Wand, Kawaii Heart, Cat Paw, Katana, Lightning. Each has a separate hover version for links and buttons.
- **Click effects**: ✦ Sparkle, ◆ Starburst 3D, ❀ Sakura petals, ♥ Hearts
- **Sparkle trail** that follows the mouse
- **Cursor size**: S / M / L
- **Instant apply**: changes show on every open tab without a refresh

## Install

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the project folder.
4. Click the extension icon to choose a cursor and an effect.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | Extension manifest (MV3) |
| `cursors.js` | Cursor designs (SVG) and the CSS that applies them |
| `effects.js` | Canvas particle engine for click effects and the trail |
| `content.js` | Runs on each page and applies the cursor and effects |
| `background.js` | Injects into tabs that are already open |
| `popup.*` | Settings popup |

Chrome doesn't allow extensions on `chrome://` pages or the Chrome Web Store.
