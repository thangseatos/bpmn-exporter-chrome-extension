console.log('Background service worker started.');

let conversionTabId = null;

// Listen for the icon click event
chrome.action.onClicked.addListener((tab) => {
    console.log('Extension icon clicked. Attempting to open tab.');

    // Check if the file_selector tab is already open
    chrome.tabs.query({ url: chrome.runtime.getURL("file_selector.html") }, (tabs) => {
        if (tabs.length > 0) {
            // Tab already exists, so just focus it
            chrome.tabs.update(tabs[0].id, { active: true });
        } else {
            // Tab does not exist, create it
            chrome.tabs.create({ url: "file_selector.html" }, (newTab) => {
                conversionTabId = newTab.id;
            });
        }
    });
});

// Listen for messages from the file_selector.js script in the new tab
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (sender.tab && sender.tab.id !== conversionTabId) {
        return; // Ignore messages from other tabs
    }

    if (request.action === "conversionComplete") {
        const message = request.dirName ? `BPMN to SVG conversion is complete in '${request.dirName}'!` : 'BPMN to SVG conversion is complete!';
        console.log("Conversion Complete:", message);

        // --- NEW FIX: Reset the tab ID so the next run works ---
        conversionTabId = null;
    } else if (request.action === "conversionError") {
        console.error("Conversion Error:", request.message);

        // --- NEW FIX: Reset the tab ID so the next run works ---
        conversionTabId = null;
    } else if (request.action === "folderSelectionCancelled") {
        console.warn("Folder selection cancelled by user.");

        // --- NEW FIX: Reset the tab ID so the next run works ---
        conversionTabId = null;
    }
});