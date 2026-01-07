export function enableExport(btnId, canvas, svg, getParams) {
    const btn = document.getElementById(btnId);

    btn.addEventListener('click', async () => {
        // Create a composite canvas
        const composite = document.createElement('canvas');
        composite.width = canvas.width;
        composite.height = canvas.height;
        const ctx = composite.getContext('2d');

        // 1. Draw base CA
        ctx.drawImage(canvas, 0, 0);

        // 2. Draw SVG on top
        // Serialization trick
        const svgData = new XMLSerializer().serializeToString(svg);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        const img = new Image();
        img.onload = () => {
            ctx.drawImage(img, 0, 0);

            // 3. Download
            const { rule, steps } = getParams();
            const date = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `${rule}__${steps}_${date}.png`;

            const link = document.createElement('a');
            link.download = filename;
            link.href = composite.toDataURL('image/png');
            link.click();

            URL.revokeObjectURL(url);
        };
        img.src = url;
    });
}
