# GTA VI Field Guide (home screen app)

GitHub Pages host for the GTA VI Field Guide, so it can be added to an iPhone home screen as a full-screen web app with offline use.

- `index.html`: the guide, plus web app tags (manifest, icons, full screen in standalone mode, service worker registration).
- `sw.js`: caches the whole guide for offline use; a new guide version replaces the cache on next launch.
- `manifest.webmanifest`, `icons/`: home screen name and icons.

Unofficial fan reference. Not affiliated with Rockstar Games or Take-Two Interactive.
