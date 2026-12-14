# IF Tracker

A modern, privacy-focused **Intermittent Fasting & Hydration Tracker** built with a clean Windows 11 desktop look. Runs as a standalone portable Windows `.exe` (no installation required) or as an offline-ready web app / PWA.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Electron](https://img.shields.io/badge/Desktop-Windows%2011%20Portable-4a78b8.svg)](electron-builder.json)
[![React + TypeScript](https://img.shields.io/badge/React-TypeScript-2fa4a9.svg)](package.json)

## Screenshots

### Light Mode (Default)

![IF Tracker Light Mode](docs/screenshot-light.png)

### Dark Mode

![IF Tracker Dark Mode](docs/screenshot-dark.png)

## Features

- **Windows 11 Desktop Experience** – Clean Fluent-inspired neutral surfaces, soft accents, custom Windows 11 scrollbars, crisp modern app icon, and instant **Light / Dark** mode toggle.
- **Circular Fasting Timer** – Precision SVG progress ring with hour tick markers, `tabular-nums` timer display, live start/target-end window readout, physiological fasting stage indicator, and **Count up / Count down** toggle.
- **Preset & Custom Protocols** – Choose from `12:12`, `14:10`, `16:8`, `18:6`, `20:4`, `23:1 (OMAD)`, or **FLEX** custom hours (`1–72h`, editable even mid-fast).
- **Water Intake Tracker** – Configurable daily target (`0.5–10 L`), quick-add controls (`+250 ml`, `+500 ml`, `+750 ml`, `+1 L`), `-250 ml` undo, reset, and automatic midnight reset.
- **7-Day Summary & Fasting History** – Track 7-day fast count, total hours fasted, average duration, and completion rate. Add inline notes to any entry, delete individual sessions, or **Export CSV** (uses the native Windows Save dialog in the desktop app).
- **Notifications & Milestone Chimes** – In-app toast alerts, native Windows desktop notifications, and gentle Web Audio milestone chimes (start, halfway, 1 hour remaining, complete) with a one-click mute toggle.
- **100% Private & Offline** – All fasting logs, hydration progress, notes, and preferences stay strictly local on your device. No accounts, no tracking, no external servers.

## Running on Windows (Portable — No Installation Required)

1. Double-click **`Start IF Tracker.bat`** in this folder (automatically launches `release/IF-Tracker-Portable.exe` if built, or starts Electron locally), or run:
   ```bash
   npm start
   ```

## Building the Standalone Portable `.exe`

To package the app into a single standalone Windows executable (`release/IF-Tracker-Portable.exe`) with the embedded modern icon:

```bash
npm install
npm run build:portable
```

The resulting `release/IF-Tracker-Portable.exe` can be copied anywhere or uploaded to GitHub Releases — no installer needed.

## Running as a Web App / PWA

### Live Demo

[Click here to try IF Tracker live](https://vojislav77.github.io/if-tracker)

### Local Web Build

You can also run or deploy the web frontend on its own:

```bash
npm install
npm run dev:vite      # Local dev server at http://localhost:5173
npm run build:renderer # Production static bundle in dist/
```

## Tech Stack

- **Desktop**: Electron 35 + `electron-builder` (Windows x64 Portable `.exe`)
- **Frontend**: React 18, TypeScript, Vite 6, Lucide Icons
- **Storage & Audio**: LocalStorage (backwards-compatible with v1 data), Web Audio API

## License

This project is licensed under the [MIT License](LICENSE).
