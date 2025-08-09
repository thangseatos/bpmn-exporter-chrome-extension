/** File System Access helpers */
export async function pickDirectory() {
    return window.showDirectoryPicker();
}

export async function ensureFormatDir(dir, format) {
    const folderName = format === "svg" ? "svgs" : "pngs";
    return dir.getDirectoryHandle(folderName, { create: true });
}

export async function listBpmnFiles(dir) {
    const result = [];
    for await (const entry of dir.values()) {
        if (entry.kind === "file" && entry.name.endsWith(".bpmn")) {
            result.push(entry);
        }
    }
    return result;
}

export async function savePng(pngsDir, baseName, blob) {
    const pngName = baseName.replace(/\.bpmn$/i, ".png");
    const fileHandle = await pngsDir.getFileHandle(pngName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(blob);
    await writable.close();
}

export async function saveSvg(svgsDir, baseName, svgText) {
    const svgName = baseName.replace(/\.bpmn$/i, ".svg");
    const fileHandle = await svgsDir.getFileHandle(svgName, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(svgText);
    await writable.close();
}
