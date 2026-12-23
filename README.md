# BibleVerse World

An immersive, interactive 3D Bible exploration and learning platform built with React, TypeScript, Three.js, React Three Fiber, Drei, Rapier Physics, Zustand, and Tailwind CSS.

## Quick Start

1. **Install dependencies & sync public-domain Bible datasets:**
   ```bash
   npm install
   npm run sync:bible
   ```
2. **Start the application:**
   - Frontend only (with full offline/IndexedDB persistence and local public-domain Scripture):
     ```bash
     npm run dev
     ```
   - Frontend + Optional Express/SQLite Account & Sync API:
     ```bash
     npm run dev:full
     ```

## Features Included

- **Procedurally Built 3D Grand Scripture Library:** Marble floor, colonnade pillars, arches, stained glass windows, hanging banners, warm lanterns, central illuminated Bible monument, grand staircase, mezzanine gallery, and hidden discovery scrolls.
- **First-Person Physics Movement (`@react-three/rapier`):** Smooth WASD movement, mouse look (Pointer Lock), sprint (`Shift`), raycast-verified jump (`Space`), subtle walk bob, collision detection, and touch virtual controls.
- **All 66 Books in 3D:** Every Old Testament (West Wing) and New Testament (East Wing) book is physically placed across labeled alcove bays and display pedestals with raycast highlighting and contextual `E` interaction prompts.
- **Full Bible Reader & Concordance Search:** Supports 5 bundled public-domain translations (`KJV`, `WEB`, `ASV`, `DRA`, `Geneva 1599`) sourced from `bible-data-main`, verse bookmarking, color highlighting, copying, sharing, font sizing, light/dark reading themes, and keyword/reference search.
- **Quests, Bible Knowledge Quiz & Biblical Worlds:** Verified objective progression unlocking badges, titles, and North Apse portals to the **Garden of Eden** and **Shores of Galilee**.

## Optional Configuration

Copy `.env.example` to `.env` if you wish to configure custom Express ports, JWT secrets, or external Bible API / Supabase integrations. Guest exploration works completely offline without login.
