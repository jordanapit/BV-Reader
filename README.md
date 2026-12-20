<div align="center">

<img src="app-icon.png" alt="BV Reader logo" width="128" height="128">

# BV Reader

**Open any PDF and present it like a pro.**
A fast PDF reader with tabs, powerful find, a built-in dual-monitor slide show, a Presenter View, smooth transitions, text selection that even works on scanned pages, and in-app updates.

[![Download](https://img.shields.io/badge/Download-Latest%20Release-2ea44f?style=for-the-badge&logo=github)](../../releases/latest)

![Platform](https://img.shields.io/badge/platform-Windows%2010%20%7C%2011-0078D4?logo=windows&logoColor=white)
![License](https://img.shields.io/badge/license-GPLv3-blue)
![Built with](https://img.shields.io/badge/built%20with-Electron%20%7C%20PDF.js-47848F?logo=electron&logoColor=white)

</div>

---

## Why BV Reader?

Showing a PDF on a projector should be simple. You should not need a full presentation program, a conversion step, or a pile of settings just to put slides on the big screen.

**BV Reader** opens your PDF and turns it into a slide show with one key press. On two monitors, your audience sees the full-screen slides while you keep a **Presenter View** with the current slide, the next slide, and a timer on your own screen.

It is a great fit for **worship services, church events, seminars, classrooms, meetings, and any occasion** where slides arrive as a PDF and need to be shown on a second display.

## Features

### Reading

- **Open PDFs your way**: use the **Open PDF** button, double-click a PDF in Windows Explorer, or drag and drop a file. Drop it on the page area to open it in the current tab. Drop it on the tab bar to open it in the tab under the pointer, or between two tabs to open it in a new tab right there. Only PDF files are accepted: for anything else the pointer shows a "not allowed" sign.
- **Tabs**: every PDF opens in its own tab, right in the title bar, in the style of File Explorer and Notepad. You can open up to 30 tabs, and they get narrower as more are opened, like in Microsoft Edge. Switch with a click or with **Ctrl + Tab**. Each tab remembers its page, zoom, and scroll position, and tabs you are not looking at release their page images to save memory. A PDF opened from Windows Explorer while BV Reader is running opens in a new tab, and opening a PDF that is already open simply jumps to its tab.
- **Multiple windows**: press **Ctrl + N** for another window when you want documents on separate screens. Each window has its own tabs and its own slide show.
- **Two reading modes**: **Continuous Scroll** or **Single Page**. In Single Page mode, the mouse wheel flips pages.
- **Smooth zoom**: **Ctrl + mouse wheel** or **pinch on a touchpad** zooms fluidly around your pointer. The page sharpens as soon as you stop. You can also pick Fit to Screen, 25%, 50%, 75%, 100%, or any custom size from 10% to 500%.
- **Slide preview panel**: thumbnails on the left. Click one to jump to that page, or hide the panel with a single button. The page number in the toolbar follows your scrolling.
- **Select and copy text**: select text normally when the PDF contains real text.
- **Smart text detection**: on scanned pages and on pictures that contain text, BV Reader detects the words automatically (OCR, **English and Indonesian**, fully offline), so you can select and copy them too. Detection runs only for the pages you are looking at.
- **Find in document**: press **Ctrl + F** for a find bar at the top right. It shows how many matches there are (for example "3 of 17"), highlights them on the pages, and jumps between them with **Enter** and **Shift + Enter**.
- **Advanced Find**: press **Ctrl + Shift + F**, or use the small arrow next to the Find button. A separate window offers **Find Next**, **Find Previous**, and **Find All**. Find All lists every match in a table (page and the text around it), and clicking a row jumps to that match. The window stays above BV Reader but never blocks it.
- **Right-click on selected text**: choose **Copy** (Ctrl + C) or **Search for "..." on web** (Ctrl + E), which opens your default browser.
- **Move a zoomed-in page**: when the page is larger than the window, hold the **middle mouse button** and drag to move the page around, with a hand cursor.

### Presenting

- **One-key slide show**: **F5** starts from the beginning, **Shift + F5** starts from the page you are on. Both are also in the Slide Show menu.
- **Dual-monitor presenting**: full-screen slides on the audience monitor and a **Presenter View** (current slide, next slide, timer, and navigation buttons) on yours.
- **Single-monitor presenting**: the slide show simply fills your only screen.
- **Smooth transitions**: choose **Fade**, a true cross-dissolve where the old slide blends into the new one with no dip to black (it also copes with pages of different sizes), or a hard **Cut**.

### Look and feel

- **Modern Windows 11 look**: WinUI 3 style controls, Mica backdrop, dropdowns that open with a Windows-style animation, and your Windows accent color.
- **Light and Dark themes**: or follow your Windows setting automatically.
- **Clean start**: a simple splash screen (just the icon) on the first window; additional windows open instantly.
- **Settings page**: a full page with a back button in the title bar. The tabs smoothly morph into the "BV Reader" title next to the back button, and back again when you return.
- **Minimum window size**: the window cannot be made smaller than 900 x 600 pixels, so the toolbar always stays usable.

### Keeping up to date

- **In-app updates**: BV Reader checks GitHub for a newer version when it starts (at most once a day, and you can turn this off). A notification offers **Download**, shows the progress, and then asks you to **Restart App**. The update installs directly inside the app, with no installer wizard. Choose **Later** and it installs when you close the app.
- **Check on demand**: **Settings > Updates > Check for updates**.

## How it works

BV Reader uses the extended desktop of Windows. A typical presenting setup uses two displays:

```
  +----------------------+        +----------------------+
  |      Monitor 1       |        |      Monitor 2       |
  |    Presenter View    |        |   Full-screen slide  |
  |  (you control here)  |        |  show (the audience  |
  |  current slide       |        |  sees this)          |
  |  next slide, timer   |        |                      |
  +----------------------+        +----------------------+
```

When you start the slide show, the slides fill the **audience** monitor and the Presenter View takes over your **control** monitor. With only one display, the slide show fills that display instead.

## Download and install

Go to the [**Releases**](../../releases/latest) page and download the installer:

| File | Description |
|---|---|
| `BV Reader Setup x.x.x.exe` | **Installer.** Installs for all users into Program Files, with optional PDF association and optional Desktop and Start Menu shortcuts. |

The installer walks you through these steps:

1. **License agreement**
2. **Installation folder** (default: `C:\Program Files\BV Reader`)
3. **PDF association**: choose whether PDF files should be listed with BV Reader
4. **Shortcuts**: choose whether to create Desktop and Start Menu shortcuts
5. **Install**

Windows will ask for administrator permission at the start, because the app is installed for all users. The same permission prompt appears when an in-app update is installed.

> **Windows SmartScreen warning?** This app is not code-signed yet, so Windows may show "Windows protected your PC". Click **More info**, then **Run anyway**. The full source code is in this repository for you to inspect or build yourself.

### Make BV Reader your default PDF app

Windows does not let an installer take over the default PDF app by itself. To set it yourself, right-click any PDF, choose **Open with**, then **Choose another app**, pick **BV Reader**, and tick **Always**. You can also do it in **Settings > Apps > Default apps**.

## Quick start

1. **Open BV Reader**, then open a PDF with **Open PDF**, by dragging a file into the window, or by double-clicking a PDF in Explorer.
2. Scroll or use the page box to browse. Click a thumbnail on the left to jump to a page. Hold **Ctrl** and scroll (or pinch on a touchpad) to zoom.
3. If you have two monitors, click **Settings** and choose the **Presenter View** monitor and the **Slide Show** monitor.
4. Pick a **Transition**: Fade or Cut.
5. Press **F5** to present from the beginning, or **Shift + F5** to present from the current page.
6. Press **Esc**, or click **End Slide Show**, to finish.

### Controls

| Control | What it does |
|---|---|
| **Menu button** (three lines) | Shows or hides the slide preview panel. |
| **Tabs** (title bar) | One tab per document. **+** opens a new tab, the **x** on a tab closes it, and a middle-click closes a tab too. |
| **Open PDF** | Opens a PDF file in a new tab (or in the current tab if it is empty). |
| **Continuous Scroll / Single Page** | Switches the reading mode. |
| **Page box and arrows** | Jump to a page, or go to the previous or next page. |
| **Zoom** | Fit to Screen, preset zoom levels, or a custom size. |
| **Transition** | Fade (cross-dissolve) or Cut (instant). |
| **Slide Show (F5)** | Starts the slide show from the beginning. The small arrow next to it opens a menu with **From Beginning** and **From This Page**. |
| **End Slide Show** | Leaves the slide show. |
| **Find** (magnifier icon) | Opens the find bar (**Ctrl + F**). The small arrow next to it offers **Find** and **Advanced Find**. |
| **Settings** (gear icon) | Opens the Settings page (see below). Use the back arrow in the title bar, or **Esc**, to return. |

### Settings

| Section | Options |
|---|---|
| **Appearance** | Theme: Light, Dark, or Use system setting. |
| **Reading** | Default reading mode, default zoom, and whether the slide preview panel is shown. |
| **Slide Show** | Default transition, the Presenter View monitor, and the Slide Show monitor. |
| **Updates** | Check for updates automatically, and a **Check for updates** button. |
| **About** | Version and publisher information. |

### Keyboard shortcuts

| Key | Action |
|---|---|
| `F5` | Start the slide show from the beginning |
| `Shift` + `F5` | Start the slide show from the current page |
| `Esc` | End the slide show, leave Settings, close the find bar, or close an open dialog or list |
| `→` `↓` `Page Down` `Space` | Next page (during a slide show, or in Single Page mode) |
| `←` `↑` `Page Up` | Previous page (during a slide show, or in Single Page mode) |
| Mouse wheel | Flip pages in Single Page mode |
| `Ctrl` + mouse wheel / touchpad pinch | Zoom in and out |
| `Ctrl` + `T` / `Ctrl` + `W` | New tab / close the current tab (closing the last tab closes the window) |
| `Ctrl` + `Tab` / `Ctrl` + `Shift` + `Tab` | Next / previous tab |
| `Ctrl` + `1` ... `9` | Go to the 1st ... 8th tab, or the last tab with `9` |
| `Ctrl` + `N` | Open a new window |
| `Ctrl` + `F` | Open the find bar |
| `Enter` / `Shift` + `Enter` | In the find bar: next / previous match |
| `Ctrl` + `Shift` + `F` | Open the Advanced Find window |
| `Ctrl` + `E` | Search the selected text on the web |
| Middle mouse button + drag | Move a zoomed-in page around |

### Your settings

BV Reader remembers your theme, reading mode, default zoom, default transition, whether the slide preview panel is shown, and your update preference. They are saved automatically in your user profile (under `%APPDATA%`).

## System requirements

| | Minimum | Recommended |
|---|---|---|
| **Operating system** | Windows 10, 64-bit | Windows 11 |
| **Displays** | 1 | 2 (Presenter View and audience) |
| **Permissions** | Administrator rights to install and update (Program Files) | |
| **Internet** | Not needed to read or present. Only used to check for and download updates. | |

> The Mica backdrop and the Fluent icons look best on Windows 11. On Windows 10 the app works, but some visual effects are not available.

## FAQ and troubleshooting

**The slide show opens on the wrong monitor.**
Open **Settings**, choose the monitors again under **Slide Show**. With only one display, the slide show uses that display.

**A PDF still opens in another program when I double-click it.**
Windows keeps your existing default PDF app. See [Make BV Reader your default PDF app](#make-bv-reader-your-default-pdf-app).

**Windows shows "Windows protected your PC" when I run the installer.**
The installer is not code-signed yet. Click **More info**, then **Run anyway**.

**The background looks plain or dark.**
The Mica effect needs Windows 11 with *Transparency effects* turned on in *Settings > Personalization > Colors*.

**The slide change looks instant.**
Make sure **Transition** is set to **Fade**. **Cut** changes slides immediately.

**I cannot select the text in a scanned page.**
Text in pictures is detected automatically a moment after the page appears on screen (a short notice shows in the bottom-right corner while it works). Clear, printed text works best. Handwriting, very small text, and text touching table lines may be missed.

**Find does not find text on a scanned page.**
Find and Advanced Find search the real text stored in the PDF. Text that BV Reader detects in pictures (smart text detection) is not searched yet.

**The selection does not line up exactly with the letters at high zoom.**
The invisible text layer on top of the page uses substitute fonts, so at large zoom levels the highlight can drift a little from the printed letters. This is normal for PDF viewers based on PDF.js.

**Check for updates says it is not available.**
Updates only work in the installed app, not when running from source with `npm start`.

**A PDF will not open.**
Make sure the file is a valid PDF and is not damaged. The error message shows the reason reported by the PDF engine.

## Build from source

You need **Windows 10/11**, [Node.js](https://nodejs.org) (latest LTS), and [Git](https://git-scm.com).

1. Clone this repository and open a terminal in its folder:

   ```
   git clone https://github.com/jordanapit/BV-Reader.git
   cd BV-Reader
   ```

2. Install the dependencies:

   ```
   npm install
   ```

3. Run the app:

   ```
   npm start
   ```

To open a specific PDF right away:

```
npm start -- "C:\path\to\file.pdf"
```

> Smart text detection needs the language files in the `tessdata` folder (`eng.traineddata` and `ind.traineddata`). They are included in the repository.

### Build the installer

```
npm run dist
```

The installer is created by [electron-builder](https://www.electron.build) (NSIS target). You will find it in the `dist` folder, for example `dist/BV Reader Setup 1.2.261220.exe`.

> The `dist` and `node_modules` folders are not committed to Git (see `.gitignore`). Share installers through the **Releases** page on GitHub.

### Publish a new version (for maintainers)

In-app updates read the latest GitHub Release, so each release must include the update files:

1. Raise `version` in `package.json` (for example `1.1.261216`).
2. Run `npm run dist`.
3. On GitHub, create a new **Release** with the tag `v` + the version (for example `v1.1.261216`).
4. Upload these three files from the `dist` folder:
   - `BV Reader Setup x.x.x.exe`
   - `latest.yml`
   - `BV Reader Setup x.x.x.exe.blockmap`

Without `latest.yml`, installed copies of BV Reader will not see the new version. The repository must stay public for updates to work without a token.

## Project structure

| File | Purpose |
|---|---|
| `main.js` | Electron main process: windows (one per document), the Advanced Find window, displays, theme, file association, and app updates |
| `index.html` | Main interface: toolbar, tabs, slide preview, PDF reader, find, Settings page, Presenter View, text selection and text detection |
| `findwindow.html` | Advanced Find window: Find Next, Find Previous, Find All, and the results table |
| `presenter.html` | Full-screen slide show window for the audience |
| `tessdata/` | Offline language data for smart text detection (English and Indonesian) |
| `installer.nsh` | Extra NSIS installer script: option pages, registry entries, shortcuts |
| `package.json` | Project settings, update source (GitHub), and installer build settings |
| `app-icon.ico` / `app-icon.png` | Application icon |
| `LICENSE` / `LICENSE.txt` | License text (GNU GPL v3) |

## Built with

- [Electron](https://www.electronjs.org/) and [electron-updater](https://www.electron.build/auto-update)
- [PDF.js](https://mozilla.github.io/pdf.js/) by Mozilla
- [Tesseract.js](https://tesseract.projectnaptha.com/) for smart text detection
- [electron-builder](https://www.electron.build/) and [NSIS](https://nsis.sourceforge.io/) for packaging

## Contributing

Bug reports, ideas, and pull requests are very welcome. Please open an [issue](../../issues) to start a conversation.

## License

BV Reader is free and open source software, released under the **GNU General Public License v3.0**. See the [LICENSE](LICENSE) file for details.

Third-party components remain under their own licenses.

## Credits

Developed by **JORD Andreas**.
Published by **BellaVoz Software** ([bellavoz.org](https://www.bellavoz.org/)).

Copyright (c) 2026 BellaVoz Software.