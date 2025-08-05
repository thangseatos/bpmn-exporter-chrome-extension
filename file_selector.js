const statusElement = document.getElementById('status');
const viewerContainer = document.getElementById('bpmnJsHiddenContainer');

if (!viewerContainer) {
    console.error("Critical Error: #bpmnJsHiddenContainer not found in the DOM. BpmnJS cannot be initialized.");
    statusElement.innerHTML = `<span class="message-error">Critical Error: BpmnJS setup failed. Please check extension files.</span>`;
    sendMessageToPopup("conversionError", "Critical Error: BPMN viewer setup failed.", 'error');
    throw new Error("BpmnJS container missing.");
}

// Function to send messages back to the popup/main extension logic
function sendMessageToPopup(action, message, type = 'info', dirName = null) {
    chrome.runtime.sendMessage({ action, message, type, dirName })
        .catch(err => console.warn("Could not send message to popup:", err.message));
}

// New function to append a message to the status log
function appendStatus(message, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.innerHTML = `<span class="message-${type}">${message}</span>`;
    statusElement.appendChild(messageDiv);
    statusElement.scrollTop = statusElement.scrollHeight; // Auto-scroll to the bottom
}

// Function to clear the status area for a new run
function clearStatus() {
    statusElement.innerHTML = '';
}


document.getElementById('selectFolderButton').addEventListener('click', async () => {
    clearStatus();
    appendStatus('Starting conversion...', 'info');

    const viewer = new BpmnJS({ container: viewerContainer });

    let selectedDirName = '';
    let dirHandle = null;
    let imagesDirHandle = null;

    try {
        dirHandle = await window.showDirectoryPicker();
        selectedDirName = dirHandle.name;

        try {
            imagesDirHandle = await dirHandle.getDirectoryHandle('images', { create: true });
            appendStatus(`✅ Obtained handle for '/images' subfolder.`, 'info');
        } catch (subfolderError) {
            console.error(`[ERROR - SUBFOLDER] Failed to get/create 'images' subfolder:`, subfolderError);
            appendStatus(`❗ Could not create/access '/images' subfolder. Error: ${subfolderError.message || 'Unknown'}. Please try again or check permissions.`, 'error');
            sendMessageToPopup("conversionError", `Failed to create/access /images subfolder: ${subfolderError.message}`, 'error');
            return;
        }

        let filesProcessed = 0;
        let filesExported = 0;
        let filesFailed = 0;

        const bpmnFiles = [];
        for await (const entry of dirHandle.values()) {
            if (entry.kind === 'file' && entry.name.endsWith('.bpmn')) {
                bpmnFiles.push(entry);
            }
        }

        if (bpmnFiles.length === 0) {
            appendStatus(`ℹ️ No .bpmn files found in '${selectedDirName}'.`, 'info');
        } else {
            appendStatus(`Found ${bpmnFiles.length} BPMN files. Starting conversion...`, 'info');
        }

        for (const entry of bpmnFiles) {
            filesProcessed++;
            appendStatus(`- Processing file ${filesProcessed} of ${bpmnFiles.length}: '${entry.name}'`, 'info');

            try {
                const file = await entry.getFile();
                const xml = await file.text();

                if (xml.length === 0) {
                    appendStatus(`❌ Failed: '${entry.name}' (Empty XML)`, 'error');
                    filesFailed++;
                    continue;
                }

                try {
                    await viewer.importXML(xml);
                } catch (importError) {
                    appendStatus(`❌ Failed to import '${entry.name}'. This is likely a malformed file.`, 'error');
                    filesFailed++;
                    continue;
                }

                const { svg } = await viewer.saveSVG({ format: true });

                if (!svg || svg.length === 0) {
                    appendStatus(`❌ Failed: '${entry.name}' (Empty SVG generated)`, 'error');
                    filesFailed++;
                    continue;
                }

                // Use a more reliable way to get the SVG dimensions
                const parser = new DOMParser();
                const svgDoc = parser.parseFromString(svg, "image/svg+xml");
                const svgElement = svgDoc.documentElement;

                // Get a more accurate bounding box of the entire diagram content
                // Note: We need to temporarily append the element to the DOM to get an accurate bbox.
                viewerContainer.appendChild(svgElement);
                const bbox = svgElement.getBBox();
                viewerContainer.removeChild(svgElement);

                // Add a small margin for better visual appeal
                const margin = 20;
                const width = bbox.width + 2 * margin;
                const height = bbox.height + 2 * margin;

                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = width;
                tempCanvas.height = height;
                const ctx = tempCanvas.getContext('2d');

                const img = new Image();

                // We'll use the 'svg' string directly here
                const svgDataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

                await new Promise((resolve, reject) => {
                    img.onload = resolve;
                    img.onerror = reject;
                    img.src = svgDataUrl;
                });

                // Draw the image onto the canvas, accounting for the bounding box offset and margin
                // This is the most crucial part. We are translating the drawing context to properly align the SVG
                ctx.fillStyle = 'white'; // Set a white background for the PNG
                ctx.fillRect(0, 0, width, height);
                ctx.drawImage(img, margin, margin, bbox.width, bbox.height);

                const pngBlob = await new Promise(resolve => tempCanvas.toBlob(resolve, 'image/png'));

                if (!pngBlob || pngBlob.size === 0) {
                    appendStatus(`❌ Failed: '${entry.name}' (Empty PNG generated)`, 'error');
                    filesFailed++;
                    continue;
                }

                const pngFileName = entry.name.replace('.bpmn', '.png');

                try {
                    const fileHandle = await imagesDirHandle.getFileHandle(pngFileName, { create: true });
                    const writable = await fileHandle.createWritable();
                    await writable.write(pngBlob);
                    await writable.close();

                    filesExported++;
                    appendStatus(`✅ Exported '${pngFileName}' successfully.`, 'success');

                } catch (saveError) {
                    let errorMsg = `❌ Failed to save '${pngFileName}'. Reason: ${saveError.message || 'Unknown'}`;
                    if (saveError.name === 'NotAllowedError') {
                        errorMsg = `❌ Failed to save '${pngFileName}'. Reason: Permission Denied.`;
                    }
                    appendStatus(errorMsg, 'error');
                    filesFailed++;
                }

            } catch (err) {
                filesFailed++;
                appendStatus(`❌ Failed to process '${entry.name}'. Error: ${err.message || 'Unknown'}`, 'error');
            }
        }

        try {
            viewer.destroy();
        } catch (destroyError) {
            console.error('[ERROR] Failed to destroy BpmnJS viewer:', destroyError);
        }

        const successCount = filesExported;
        const failCount = filesFailed;
        let finalMessage = `\n--- Conversion Summary ---\n` +
            `Total BPMN files found: ${filesProcessed}\n` +
            `Successfully exported: ${successCount}\n` +
            `Failed to export: ${failCount}`;

        if (failCount > 0 && successCount === 0) {
            sendMessageToPopup("conversionError", finalMessage, 'error');
        } else if (failCount > 0) {
            sendMessageToPopup("conversionComplete", finalMessage, 'warning', selectedDirName);
        } else if (successCount > 0) {
            sendMessageToPopup("conversionComplete", null, 'success', selectedDirName);
        }

        appendStatus(finalMessage, 'info');


    } catch (err) {
        if (err.name === 'AbortError') {
            const message = '⚠️ Folder selection cancelled by user.';
            appendStatus(message, 'warning');
            sendMessageToPopup("folderSelectionCancelled", null, 'warning');
        } else {
            const message = `❗ An unexpected error occurred: ${err.message || 'Unknown error'}`;
            console.error("[ERROR - FOLDER SELECT]", err);
            appendStatus(message, 'error');
            sendMessageToPopup("conversionError", message, 'error');
        }
    }
});

appendStatus('Click "Select Folder & Start Conversion" to begin.', 'info');