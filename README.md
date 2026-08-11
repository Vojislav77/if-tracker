# Simple IF Tracker

A lightweight, privacy-focused **Intermittent Fasting & Water Tracker** web app. Zero dependencies, single-file, fully installable as a PWA, and works completely offline.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-green.svg)](https://web.dev/progressive-web-apps/)
[![Vanilla JS](https://img.shields.io/badge/JS-Vanilla-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)


<img width="457" height="708" alt="001" src="https://github.com/user-attachments/assets/694fb2df-8dfd-441f-8b69-c9fec97143ea" />


## Features

* **Smart Fasting Timer** – Count Up or Count Down with real-time progress & hour markers
* **Preset Protocols** – 12:12, 14:10, 16:8, 18:6, 20:4, 23:1 (OMAD) + fully customizable **FLEX** hours
* **Water Intake Tracker** – Set daily targets, quick-add buttons, auto-resets at midnight (even if the page stays open)
* **Collapsible History & Stats** – Editable notes, weekly analytics (total fasts, avg duration, completion rate), and **CSV export**
* **Dual Notifications** – In-app toasts (work without browser permissions) + optional native system alerts
* **Audio & Haptic Feedback** – Milestone chimes & mobile vibration
* **Dark/Light Mode** – System-aware with manual toggle & persistent preference
* **Installable PWA** – Add to home screen with a proper app manifest (all icon sizes)
* **Linux Desktop App** – Ready-made, self-contained **AppImage** included (no browser or webview needed)
* **100% Private** – All data stored locally. No accounts, no tracking, no external servers

## Recent Fixes & Improvements

* **No more duplicate "Fast Started" alerts** – The start notification now fires exactly once
* **Fixed CSV export** – The date column is properly quoted, so exported files open cleanly in Excel/Sheets
* **Safer notes handling** – Notes are HTML-escaped, so quotes & special characters can't break the history view
* **Reliable completion on reload** – A finished fast correctly shows the "Complete" status and is logged to history exactly once
* **Live FLEX hours** – Changing custom hours updates the goal and markers instantly, even mid-fast
* **Water tracker reset** – Resets at midnight even when the page is left open (checked every minute)
* **Proper PWA manifest** – Real `manifest.json` with all icon sizes (64/128/256/512) instead of a runtime workaround
* **Smoother toasts** – Fade-out animation added
* **No theme flash** – Dark mode is applied before first paint
* **Defensive storage** – Corrupted `localStorage` data no longer crashes the app

## How to Use

### Local Use

1. Download or clone this repository
2. Open `index.html` in any modern browser
3. *(Optional)* Run a local server for full PWA support: `python -m http.server` or `npx serve`

### Live Demo

[Click here to try it live](https://vojislav77.github.io/if-tracker)

### Install as App

* **Android**: Chrome → `⋮` → `Add to Home screen`
* **iOS**: Safari → `Share` → `Add to Home Screen`
* **Desktop**: Click the install icon in your browser's address bar

### Desktop App (AppImage)

A self-contained Linux desktop build (`IF-Tracker-1.0.0-x86_64.AppImage`, ~102 MB) is included in this repository. It wraps the app in an Electron shell that bundles its own renderer, so it runs on any modern Linux distro with no browser or webview dependencies.

* **Run** – double-click the AppImage in your file manager, or run `./IF-Tracker-1.0.0-x86_64.AppImage` in a terminal
* **Window** – opens at 480×730 with the IF Tracker icon in the titlebar & taskbar
* **Data** – stored locally by Electron, fully offline & private (same data model as the web version)
* **KDE Plasma (Wayland)** – the app registers the Wayland app-id `iftracker`, so for the titlebar/taskbar icon simply install the matching desktop entry & icon:

  ```
  mkdir -p ~/.local/share/applications
  mkdir -p ~/.local/share/icons/hicolor/{64,128,256,512}x{64,128,256,512}/apps
  cp if_tracker_icon_{64,128,256,512}.png ~/.local/share/icons/hicolor/<size>/apps/iftracker.png
  ```

  Create `~/.local/share/applications/iftracker.desktop` with:

  ```
  [Desktop Entry]
  Name=IF Tracker
  Comment=Intermittent Fasting & Water Tracker
  Exec=/full/path/to/IF-Tracker-1.0.0-x86_64.AppImage
  Icon=iftracker
  Type=Application
  Terminal=false
  Categories=Utility;
  ```

  Then refresh the application cache: `kbuildsycoca6`. This also adds an "IF Tracker" entry to the KDE app menu.

## Tech Stack

* **HTML5** / **CSS3** (Variables, Flexbox/Grid, Smooth Transitions)
* **Vanilla JavaScript** (ES6+, Web Audio API, Vibration API)
* **LocalStorage** for persistent state & preferences
* **Zero Dependencies** – No frameworks, no build steps, no external APIs

## Privacy & Offline Support

* All fasting logs, water intake, notes, and UI preferences are stored **locally in your browser**
* No internet connection required after first load
* Zero analytics, trackers, or third-party scripts
* Works seamlessly on `localhost`, `file://`, or any static host

## License

This project is licensed under the [MIT License](LICENSE). Free to use, modify, and distribute.

* * *

*Built for simplicity, speed, and your health. Stay hydrated & fast strong!*
