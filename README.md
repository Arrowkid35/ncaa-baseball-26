# NCAA Baseball 26

NCAA Baseball 26 is now packaged as an **installable Progressive Web App (PWA)** instead of a plain static mockup.

## Features

- **Quick Play** for instant NCAA-style exhibition games.
- **Franchise Mode** with local save data, recruiting, morale, budget, and season progression.
- **Installable build** with a web app manifest, service worker caching, and standalone display mode.
- **Offline support** after the first successful load in a supported browser.

## Run locally

Use any static file server from the project root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in a Chromium-based browser for the best install experience.

## Install the game

1. Launch the local server.
2. Open the site in Chrome, Edge, or another browser with PWA install support.
3. Click the **Install Game** button in the app, or use the browser install option in the address bar/menu.
4. After installation, launch **NCAA Baseball 26** like a standalone desktop or mobile app.
