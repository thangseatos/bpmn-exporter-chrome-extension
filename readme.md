Here’s a complete `README.md` for your **BPMN to PNG Exporter** Chrome Extension project:

---

# BPMN to PNG Exporter

A **Chrome Extension** that allows you to select a local folder containing `.bpmn` files, automatically process them using [bpmn-js](https://github.com/bpmn-io/bpmn-js), and export each diagram as an **optimized PNG image** into an `/images` subfolder.

## ✨ Features

* 🗂 **Folder-based processing** – Pick a folder and automatically scan all `.bpmn` files.
* 📄 **BPMN rendering** – Uses `bpmn-js` to accurately render diagrams.
* 🖼 **Export to PNG** – Converts BPMN diagrams into high-quality PNG images.
* 📂 **Organized output** – Saves exports into an `/images` subfolder inside the selected folder.
* 📜 **Live status log** – Shows detailed progress, success, and error messages.
* 🔄 **Automatic cleanup** – Resets state after each run for a smooth workflow.
* ❗ **Error handling** – Detects malformed BPMN files, permission issues, and empty diagrams.

## 📁 Project Structure

```
.
├── background.js           # Handles extension icon clicks, tab management, and messaging
├── file_selector.html      # UI for folder selection and conversion status display
├── file_selector.js        # Core logic for BPMN processing and PNG exporting
├── manifest.json           # Chrome Extension manifest (v3)
└── lib/
    └── bpmn-viewer.development.js  # BPMN viewer library
```

## 🚀 How It Works

1. **Click the extension icon** in Chrome.
2. **A new tab** opens with the folder selection UI.
3. **Select a folder** containing `.bpmn` files.
4. The extension:

   * Creates/opens `/images` inside the selected folder.
   * Renders each BPMN file with `bpmn-js`.
   * Exports the diagram as a PNG with margins and white background.
   * Saves PNGs into `/images`.
5. **View progress** in the status log, with counts of successes and failures.

## 🛠 Installation (Developer Mode)

1. Clone or download this repository.
2. Open **Google Chrome** and navigate to:

   ```
   chrome://extensions
   ```
3. Enable **Developer Mode** (top-right corner).
4. Click **Load unpacked** and select the project folder.
5. The extension icon should now appear in the toolbar.

## 🔑 Permissions

The extension requests:

* `"storage"` – for internal state handling.
* `"downloads"` – for writing PNG files to your chosen folder.

## ⚠️ Limitations

* Requires **Chrome 86+** (File System Access API support).
* Cannot run in **Incognito Mode** unless explicitly allowed in extension settings.
* Folder access permissions are **temporary**; you'll need to reselect the folder each session.

## 📸 Screenshots

*(You can add screenshots here showing the folder selection screen and status log.)*

## 📄 License

This project is licensed under the MIT License.

---

If you want, I can also prepare a **diagram** showing the extension's workflow from **icon click → folder selection → processing → PNG export** so your README is more visually engaging. That would make it easier for others to understand the logic flow at a glance.
