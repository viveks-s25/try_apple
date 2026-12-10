# VOS — Virtual Operating System

A browser-based desktop environment built with HTML, CSS, and JavaScript.

## Run

Open `index.html` in any modern browser (Edge, Chrome, Firefox).

## Features

- Boot & lock screen
- Draggable, resizable windows with minimize/maximize/close
- Desktop with icons and right-click context menus
- Taskbar with pinned apps, running apps, search, clock, system tray
- Start menu with pinned/recommended/all apps search
- Notification center + toast notifications
- Quick settings panel
- Virtual file system (folders, files, shortcuts) persisted in localStorage
- Built-in apps: Files, Notepad, Calculator, Terminal, Browser, Settings, Calendar, Paint, Tic-Tac-Toe, Snake, System Monitor, Clock, Help
- Themes, wallpapers, account/PIN settings
- Keyboard shortcuts: Alt+Tab, Ctrl+Alt+T, Meta/Win, Esc

## Project Structure

- `index.html` — main layout
- `css/variables.css` — theming tokens
- `style.css` — component styles
- `js/core.js` — OS core (state, FS, window manager, UI)
- `js/apps.js` — built-in applications
- `js/init.js` — boot sequence
- `assets/` — icons, wallpapers, sounds