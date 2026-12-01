---
title: FAQ
description: Common questions about LAN pairing, virtual audio routing, plugins, and security
order: 5
category: Support
---

# Frequently Asked Questions

## 1. Why is the Installed plugins list empty on first launch?
v2d keeps its core clean with zero hardcoded third-party apps. Open **Plugins → Marketplace** inside the desktop app to one-click install any plugin you actually use, or import a `.v2dplugin` file directly.

## 2. How do I create a plugin without designing an SVG icon?
Just pick an **Emoji** (like `🎬`, `🎵`, `📊`, `⚡`) inside the [Visual Plugin Studio](/en/create/) or upload any PNG/SVG image. It embeds cleanly into a single `.v2dplugin` file.

## 3. Are community plugins safe to install?
Yes. `schemaVersion: 2` plugins are **pure declarative JSON** — no arbitrary scripts, binaries, or remote code execution. Every shortcut, window pattern, and action is transparent on each plugin's detail page.

## 4. Do I need to update the Mini Program when installing new plugins?
No! The Mini Program is 100% protocol-driven (SDUI). Installing or toggling any plugin on desktop immediately syncs its swipeable control card to your phone.
