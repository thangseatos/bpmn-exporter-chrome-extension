/** Background messaging */
export function sendMessageToBackground(action, message, type = "info", dirName = null) {
    if (!chrome?.runtime?.sendMessage) return;
    chrome.runtime
        .sendMessage({ action, message, type, dirName })
        .catch(err => console.warn("Could not send message to background:", err?.message || err));
}
