import { appendStatus, clearStatus } from "./status.js";
import { sendMessageToBackground } from "./messaging.js";
import { pickDirectory, ensureFormatDir, listBpmnFiles, savePng, saveSvg } from "./fs.js";
import { bpmnToSvg, measureSvg, svgToPngBlob } from "./render.js";

// DOM
const viewerContainer = document.getElementById("bpmnJsHiddenContainer");
const selectBtn = document.getElementById("selectFolderButton");

if (!viewerContainer) {
    appendStatus("Critical Error: BpmnJS setup failed. Please check extension files.", "error");
    sendMessageToBackground("conversionError", "Critical Error: BPMN viewer setup failed.", "error");
    throw new Error("BpmnJS container missing.");
}

const PNG_MARGIN = 20;

async function processOne(viewer, formatDir, fileHandle, format) {
    try {
        const file = await fileHandle.getFile();
        const xml = await file.text();
        if (!xml) {
            appendStatus(`❌ Failed: '${fileHandle.name}' (Empty XML)`, "error");
            return false;
        }

        let svg;
        try {
            svg = await bpmnToSvg(viewer, xml);
        } catch {
            appendStatus(`❌ Failed to import '${fileHandle.name}'. Likely malformed.`, "error");
            return false;
        }

        if (format === "png") {
            const size = measureSvg(svg, viewerContainer);
            const pngBlob = await svgToPngBlob(svg, size, PNG_MARGIN);
            await savePng(formatDir, fileHandle.name, pngBlob);
            appendStatus(`✅ PNG exported: '${fileHandle.name.replace(/\.bpmn$/i, ".png")}'`, "success");
        } else {
            await saveSvg(formatDir, fileHandle.name, svg);
            appendStatus(`✅ SVG exported: '${fileHandle.name.replace(/\.bpmn$/i, ".svg")}'`, "success");
        }
        return true;
    } catch (err) {
        appendStatus(`❌ Failed to process '${fileHandle.name}': ${err?.message || "Unknown"}`, "error");
        return false;
    }
}

async function processAll(dir, formatDir, format) {
    const files = await listBpmnFiles(dir);
    if (files.length === 0) {
        appendStatus(`ℹ️ No .bpmn files found in '${dir.name}'.`, "info");
        return { processed: 0, ok: 0, failed: 0 };
    }

    appendStatus(`Found ${files.length} BPMN files. Starting ${format.toUpperCase()} export...`, "info");

    let processed = 0, ok = 0, failed = 0;
    const viewer = new BpmnJS({ container: viewerContainer });

    try {
        for (const handle of files) {
            processed++;
            appendStatus(`- Processing file ${processed} of ${files.length}: '${handle.name}'`, "info");
            const success = await processOne(viewer, formatDir, handle, format);
            if (success) ok++;
            else failed++;
        }
    } finally {
        try { viewer.destroy(); } catch { }
    }

    return { processed, ok, failed };
}

function summarize(dirName, stats, format) {
    const { processed, ok, failed } = stats;
    const summary =
        `\n--- Conversion Summary ---\n` +
        `Total BPMN files: ${processed}\n` +
        `${format.toUpperCase()} exported: ${ok}\n` +
        `Failed: ${failed}`;
    appendStatus(summary, "info");

    if (failed === processed) {
        sendMessageToBackground("conversionError", summary, "error");
    } else if (failed > 0) {
        sendMessageToBackground("conversionComplete", summary, "warning", dirName);
    } else {
        sendMessageToBackground("conversionComplete", null, "success", dirName);
    }
}

async function onSelectFolderClick() {
    clearStatus();

    const format = /** @type {HTMLInputElement} */(document.querySelector("input[name='exportFormat']:checked")).value;
    appendStatus(`Starting ${format.toUpperCase()} export...`, "info");

    let dir;
    try {
        dir = await pickDirectory();
    } catch (err) {
        if (err?.name === "AbortError") {
            appendStatus("⚠️ Folder selection cancelled by user.", "warning");
            sendMessageToBackground("folderSelectionCancelled", null, "warning");
        } else {
            appendStatus(`❗ Unexpected error: ${err?.message || "Unknown"}`, "error");
            sendMessageToBackground("conversionError", err?.message || "Unknown", "error");
        }
        return;
    }

    let formatDir;
    try {
        formatDir = await ensureFormatDir(dir, format);
        appendStatus(`✅ Obtained handle for '/${format === "png" ? "pngs" : "svgs"}' subfolder.`, "info");
    } catch (err) {
        appendStatus(`❗ Could not create/access '/${format === "png" ? "pngs" : "svgs"}': ${err?.message || "Unknown"}`, "error");
        sendMessageToBackground("conversionError", err?.message || "Unknown", "error");
        return;
    }

    const stats = await processAll(dir, formatDir, format);
    summarize(dir.name, stats, format);
}

selectBtn?.addEventListener("click", onSelectFolderClick);
appendStatus('Select export format, then click "Select Folder & Start Conversion".', "info");
