export class GridRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: false });
        this.cellSize = 4;
        this.offsetX = 0;
        this.offsetY = 0;
        this.gridWidth = 0;
        this.gridHeight = 0;
    }

    render(gridData, width, height, containerWidth, containerHeight) {
        this.gridWidth = width;
        this.gridHeight = height;

        // Reserve space for labels
        const labelMargin = 30; // pixels for row/column labels
        const availableWidth = containerWidth - labelMargin;
        const availableHeight = containerHeight - labelMargin;

        this.canvas.width = Math.floor(containerWidth);
        this.canvas.height = Math.floor(containerHeight);

        const cellW = availableWidth / width;
        const cellH = availableHeight / height;

        this.cellSize = Math.min(cellW, cellH);

        const totalDrawWidth = width * this.cellSize;
        const totalDrawHeight = height * this.cellSize;

        // Offset includes label margin
        this.offsetX = labelMargin + (availableWidth - totalDrawWidth) / 2;
        this.offsetY = labelMargin + (availableHeight - totalDrawHeight) / 2;

        // Fill background white
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid lines first (light gray)
        this.drawGridLines(width, height);

        // Draw cells (black for 1)
        this.ctx.fillStyle = '#000000';
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                if (gridData[y * width + x] === 1) {
                    this.ctx.fillRect(
                        this.offsetX + x * this.cellSize,
                        this.offsetY + y * this.cellSize,
                        this.cellSize,
                        this.cellSize
                    );
                }
            }
        }

        // Draw axis labels
        this.drawLabels(width, height);
    }

    drawGridLines(width, height) {
        this.ctx.strokeStyle = 'rgba(200, 200, 200, 1.0)';  // 0.3 = 30% opacity
        this.ctx.lineWidth = 0.5;

        // Vertical lines
        for (let x = 0; x <= width; x++) {
            const px = this.offsetX + x * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(px, this.offsetY);
            this.ctx.lineTo(px, this.offsetY + height * this.cellSize);
            this.ctx.stroke();
        }

        // Horizontal lines
        for (let y = 0; y <= height; y++) {
            const py = this.offsetY + y * this.cellSize;
            this.ctx.beginPath();
            this.ctx.moveTo(this.offsetX, py);
            this.ctx.lineTo(this.offsetX + width * this.cellSize, py);
            this.ctx.stroke();
        }
    }

    drawLabels(width, height) {
        const centerCol = Math.floor(width / 2); // This is column index 0

        // Determine font size based on cell size
        const fontSize = Math.max(8, Math.min(12, this.cellSize * 0.8));
        this.ctx.font = `${fontSize}px sans-serif`;
        this.ctx.fillStyle = 'rgba(100, 100, 100, 1.0)';  // 0.5 = 50% opacity
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        // Column labels (at top) - centered at 0
        // Only draw every Nth label if cells are too small
        const colStep = this.cellSize < 10 ? Math.ceil(20 / this.cellSize) : 1;

        for (let x = 0; x < width; x += colStep) {
            const colLabel = x - centerCol; // -n ... 0 ... +n
            const px = this.offsetX + x * this.cellSize + this.cellSize / 2;
            const py = this.offsetY - 5;

            // Only draw 0 and multiples of step
            if (colStep === 1 || colLabel === 0 || colLabel % colStep === 0) {
                this.ctx.fillText(String(colLabel), px, py);
            }
        }

        // Row labels (at left) - t = 0, 1, 2, ...
        const rowStep = this.cellSize < 10 ? Math.ceil(20 / this.cellSize) : 1;
        this.ctx.textAlign = 'right';

        for (let y = 0; y < height; y += rowStep) {
            const rowLabel = y; // t = 0, 1, 2, ...
            const px = this.offsetX - 5;
            const py = this.offsetY + y * this.cellSize + this.cellSize / 2;

            this.ctx.fillText(String(rowLabel), px, py);
        }
    }

    getTransform() {
        return {
            cellSize: this.cellSize,
            offsetX: this.offsetX,
            offsetY: this.offsetY,
            width: this.canvas.width,
            height: this.canvas.height
        };
    }
}
