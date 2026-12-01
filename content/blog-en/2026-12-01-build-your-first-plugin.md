---
title: Build Your First Desktop Remote Plugin in 60 Seconds
date: 2026-12-01
author: illli-studio
tags: [Tutorial, Plugins]
description: No coding or SVG design required — pick an Emoji icon, map a few hotkeys, and control any desktop app from your phone.
---

# Build Your First Desktop Remote Plugin in 60 Seconds

Want to control PowerPoint slides, OBS recording, or Spotify playback from your phone over Wi-Fi?

## 1. Open Visual Plugin Studio
Head to [Visual Plugin Studio](/en/create/), enter a plugin ID (e.g. `powerpoint`) and display name, then click an **Emoji icon** like `📊` (or upload an image).

## 2. Add Your Buttons
Add 3–4 actions using universal primitives:
- **Start Slideshow**: `hotkey` → `F5`
- **Next Slide**: `hotkey` → `Right`
- **Previous Slide**: `hotkey` → `Left`
- **Exit**: `hotkey` → `Esc`

## 3. Export, Test, and Share
Click **Download `.v2dplugin`**, import it inside v2d Desktop (**Plugins → Import**), and your new swipeable card is live on your phone. Happy with it? Submit it via our [Contributing Guide](/en/docs/contribute-plugin/) so anyone can install it in one click!
