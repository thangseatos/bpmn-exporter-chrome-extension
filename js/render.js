/** BPMN rendering + SVG->PNG conversion */
export async function bpmnToSvg(viewer, xml) {
    await viewer.importXML(xml);
    const { svg } = await viewer.saveSVG({ format: true });
    if (!svg || svg.length === 0) throw new Error("Empty SVG generated");
    return svg;
}

export function measureSvg(svg, hostContainer) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svg, "image/svg+xml");
    const element = /** @type {SVGSVGElement} */ (doc.documentElement);
    hostContainer.appendChild(element);
    const bbox = element.getBBox();
    hostContainer.removeChild(element);
    return { width: bbox.width, height: bbox.height };
}

export async function svgToPngBlob(svg, size, margin) {
    const width = size.width + 2 * margin;
    const height = size.height + 2 * margin;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
    const img = new Image();
    const dataUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

    await new Promise((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = (e) => reject(e);
        img.src = dataUrl;
    });

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, margin, margin, size.width, size.height);

    return new Promise((resolve, reject) => {
        canvas.toBlob(b => (b ? resolve(b) : reject(new Error("Empty PNG generated"))), "image/png");
    });
}
