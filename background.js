console.log('BPMN to PNG/SVG Exporter service worker started.');

let conversionTabId = null;

function resetConversionState() {
    conversionTabId = null;
}

// Handle icon click
chrome.action.onClicked.addListener(() => {
    console.log('Extension icon clicked. Attempting to open conversion tab.');

    chrome.tabs.query({ url: chrome.runtime.getURL("file_selector.html") }, (tabs) => {
        if (tabs.length > 0) {
            // Tab already exists — focus it
            chrome.tabs.update(tabs[0].id, { active: true });
        } else {
            // Create a new tab
            chrome.tabs.create({ url: "file_selector.html" }, (newTab) => {
                conversionTabId = newTab.id;
            });
        }
    });
});

// Listen for messages from file_selector.html (via main.js + messaging.js)
chrome.runtime.onMessage.addListener((request, sender) => {
    if (sender.tab && sender.tab.id !== conversionTabId) {
        return; // Ignore messages from other tabs
    }

    switch (request.action) {
        case "conversionComplete": {
            const message = request.dirName
                ? `BPMN to PNG/SVG conversion is complete in '${request.dirName}'!`
                : 'BPMN to PNG/SVG conversion is complete!';
            console.log("Conversion Complete:", message);
            break;
        }
        case "conversionError":
            console.error("Conversion Error:", request.message);
            break;
        case "folderSelectionCancelled":
            console.warn("Folder selection cancelled by user.");
            break;
    }

    resetConversionState();
});
