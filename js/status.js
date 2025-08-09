/** Status UI helpers */
const STATUS_CLASS = {
    info: "message-info",
    success: "message-success",
    warning: "message-warning",
    error: "message-error",
};

const statusElement = document.getElementById("status");
if (!statusElement) {
    console.error("Critical Error: #status not found in the DOM.");
    throw new Error("Status element missing.");
}

export function appendStatus(message, type = "info") {
    const div = document.createElement("div");
    div.innerHTML = `<span class="${STATUS_CLASS[type] || STATUS_CLASS.info}">${message}</span>`;
    statusElement.appendChild(div);
    requestAnimationFrame(() => (statusElement.scrollTop = statusElement.scrollHeight));
}

export function clearStatus() {
    statusElement.innerHTML = "";
}
