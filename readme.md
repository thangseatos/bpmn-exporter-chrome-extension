Here’s the **full updated README.md** reflecting the PNG **or** SVG export option and the new `/pngs` and `/svgs` folder structure.

---

# BPMN to PNG/SVG Exporter

A **Chrome Extension** that lets you select a local folder containing `.bpmn` files and export them as either **PNG** or **SVG** diagrams using [bpmn-js](https://github.com/bpmn-io/bpmn-js).
The exported files are saved in a dedicated `/pngs` or `/svgs` subfolder inside your selected folder.

---

## ✨ Features

* 🗂 **Folder-based batch export** – Select a folder and automatically process all `.bpmn` files inside it.
* 🎨 **Accurate rendering** – Uses `bpmn-js` to correctly render diagrams.
* 📤 **Export format choice** – Choose between **PNG** or **SVG** before starting.
* 📂 **Organized output** –

  * PNG exports go into `/pngs`
  * SVG exports go into `/svgs`
* 📜 **Live status updates** – See conversion progress, success, and error logs as it runs.
* 🛡 **Robust error handling** – Detects malformed BPMN files, empty files, permission issues, and export failures.

---

## 📁 Project Structure

```
.
├── manifest.json                 # Chrome Extension manifest
├── background.js                 # Handles icon click, tab management, and messaging
├── file_selector.html             # UI for format selection, folder picking, and status log
├── js/
│   ├── main.js                    # Core processing logic
│   ├── fs.js                      # File system access utilities
│   ├── render.js                  # BPMN rendering + PNG/SVG conversion
│   ├── status.js                  # Status log display
│   └── messaging.js               # Communication with background.js
└── lib/
    └── bpmn-viewer.development.js # BPMN rendering library
```

---

## 🚀 How It Works

1. Click the **extension icon** in Chrome.
2. A new tab opens showing:

   * Radio buttons to select **PNG** or **SVG** output format.
   * A button to choose your source folder.
3. Click **Select Folder & Start Conversion**.
4. The extension:

   * Creates `/pngs` or `/svgs` inside your chosen folder.
   * Renders each `.bpmn` file.
   * Saves each export in the appropriate subfolder.
5. Progress and results are shown in the **status log**.

---

## 🛠 Installation (Developer Mode)

1. Clone or download this repository.
2. Open **Google Chrome** and navigate to:

   ```
   chrome://extensions
   ```
3. Enable **Developer mode** (top-right corner).
4. Click **Load unpacked** and select the project folder.
5. The extension icon should now appear in your toolbar.

---

## 🔑 Permissions

* `"storage"` – for internal extension state management.
* `"downloads"` – for saving output files to the selected folder.

---

## ⚠️ Requirements & Limitations

* Requires **Chrome 86+** (File System Access API support).
* Folder access is temporary; you must reselect it each time.
* Only runs in Chrome or other Chromium-based browsers that support the File System Access API.

---

## 📸 Example Output Structure

If you choose **PNG** export:

```
Selected Folder/
├── process1.bpmn
├── process2.bpmn
├── process3.bpmn
└── pngs/
    ├── process1.png
    ├── process2.png
    └── process3.png
```

If you choose **SVG** export:

```
Selected Folder/
├── process1.bpmn
├── process2.bpmn
├── process3.bpmn
└── svgs/
    ├── process1.svg
    ├── process2.svg
    └── process3.svg
```

---

## 📄 License

This project is licensed under the MIT License.

---

Do you want me to also add a **“Hybrid mode”** in the README where the extension can export both PNG and SVG in one run, saving to both `/pngs` and `/svgs`? That might be a good optional feature to document.
