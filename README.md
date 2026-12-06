# Mobility Companion

A lightweight, offline-capable Progressive Web App for daily mobility.

## Requirements

- Python 3
- Modern web browser

No external dependencies or build tools.

## Development

From the project directory:

    make serve

Or:

    python3 -m http.server 8000

Open:

    http://localhost:8000

## Android installation

The PWA requires a secure context for service workers and installation.

Use HTTPS hosting for installation on Android.

Open the hosted site in Chrome and select:

    Install app

## Project structure

- index.html       Application shell
- css/style.css   Application styling
- js/app.js       Application logic
- js/exercises.js Exercise definitions
- manifest.json   PWA configuration
- sw.js           Offline service worker
- assets/icons/   Application icons
- docs/           Project documentation

## Storage

Session history is stored locally in browser localStorage.
