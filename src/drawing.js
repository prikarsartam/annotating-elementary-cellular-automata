export class DrawingLayer {
    constructor(svgElement, getTransform) {
        this.svg = svgElement;
        this.getTransform = getTransform; // Function returning {cellSize, offsetX, offsetY}
        this.isDrawing = false;
        this.currentTool = null;
        this.startCell = null;
        this.tempShape = null;

        this.colorMap = {
            'g': '#00ff00',    // Green
            'r': '#ff0000',    // Red
            'b': '#0000ff',    // Blue
            'v': '#ee82ee',    // Violet
            'm': '#800000',    // Maroon
            'y': '#daa520',    // Deep Yellow (Goldenrod)
            'c': '#8b4513',    // Chocolate Brown (SaddleBrown)
            's': '#87ceeb'     // Sky Blue
        };

        this.annotations = [];
        this.setupEvents();
    }

    setupEvents() {
        this.svg.addEventListener('contextmenu', (e) => e.preventDefault());

        // Pass through left-clicks to elements below (textboxes)
        this.svg.addEventListener('mousedown', (e) => {
            if (e.button === 0) {
                // Left-click: find element below and trigger click on it
                this.svg.style.pointerEvents = 'none';
                const elementBelow = document.elementFromPoint(e.clientX, e.clientY);
                this.svg.style.pointerEvents = 'auto';

                if (elementBelow && elementBelow.closest('.textbox')) {
                    elementBelow.click();
                    return;
                }
            }
            this.handleMouseDown(e);
        });

        window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        window.addEventListener('mouseup', (e) => this.handleMouseUp(e));
    }

    getActiveKey() {
        return window.currentheldKey;
    }

    // Convert pixel coords to grid cell, accounting for offset
    getCoords(e) {
        const rect = this.svg.getBoundingClientRect();
        const { cellSize, offsetX, offsetY } = this.getTransform();

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Subtract offset to get position relative to grid origin
        const gridX = x - offsetX;
        const gridY = y - offsetY;

        return {
            x, y,
            col: Math.floor(gridX / cellSize),
            row: Math.floor(gridY / cellSize)
        };
    }

    // Get the center of a cell in SVG coordinates (accounting for offset)
    getCellCenter(col, row) {
        const { cellSize, offsetX, offsetY } = this.getTransform();
        return {
            x: offsetX + (col * cellSize) + (cellSize / 2),
            y: offsetY + (row * cellSize) + (cellSize / 2)
        };
    }

    handleMouseDown(e) {
        if (e.button !== 2) return;

        const key = this.getActiveKey();
        if (!key || !Object.keys(this.colorMap).includes(key)) return;

        this.isDrawing = true;
        this.currentTool = key;
        this.startCell = this.getCoords(e);
    }

    handleMouseMove(e) {
        if (!this.isDrawing) return;

        const current = this.getCoords(e);

        if (!this.tempShape) {
            this.tempShape = document.createElementNS("http://www.w3.org/2000/svg", "line");
            this.tempShape.setAttribute("stroke", this.colorMap[this.currentTool]);
            this.tempShape.setAttribute("class", "annotation-line");
            this.tempShape.setAttribute("opacity", "0.7");
            this.svg.appendChild(this.tempShape);
        }

        const start = this.getCellCenter(this.startCell.col, this.startCell.row);
        const end = this.getCellCenter(current.col, current.row);

        this.tempShape.setAttribute("x1", start.x);
        this.tempShape.setAttribute("y1", start.y);
        this.tempShape.setAttribute("x2", end.x);
        this.tempShape.setAttribute("y2", end.y);
    }

    handleMouseUp(e) {
        if (!this.isDrawing) return;
        if (e.button !== 2) return;

        const endCell = this.getCoords(e);

        if (this.startCell.col === endCell.col && this.startCell.row === endCell.row) {
            this.addCircle(this.startCell.col, this.startCell.row, this.colorMap[this.currentTool]);
        } else {
            this.addLine(this.startCell.col, this.startCell.row, endCell.col, endCell.row, this.colorMap[this.currentTool]);
        }

        if (this.tempShape) {
            this.tempShape.remove();
            this.tempShape = null;
        }
        this.isDrawing = false;
        this.currentTool = null;
        this.startCell = null;
    }

    addCircle(col, row, color) {
        const { cellSize } = this.getTransform();
        const center = this.getCellCenter(col, row);

        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", center.x);
        circle.setAttribute("cy", center.y);
        circle.setAttribute("r", cellSize * 0.4);
        circle.setAttribute("stroke", color);
        circle.setAttribute("fill", "none");
        circle.setAttribute("stroke-width", Math.max(1, cellSize / 8));
        circle.setAttribute("opacity", "0.8");

        this.svg.appendChild(circle);
        this.annotations.push({ type: 'circle', col, row, color, element: circle });
    }

    addLine(c1, r1, c2, r2, color) {
        const { cellSize } = this.getTransform();
        const start = this.getCellCenter(c1, r1);
        const end = this.getCellCenter(c2, r2);

        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", start.x);
        line.setAttribute("y1", start.y);
        line.setAttribute("x2", end.x);
        line.setAttribute("y2", end.y);
        line.setAttribute("stroke", color);
        line.setAttribute("stroke-width", Math.max(1, cellSize / 6));
        line.setAttribute("stroke-linecap", "round");
        line.setAttribute("opacity", "0.8");

        this.svg.appendChild(line);
        this.annotations.push({ type: 'line', c1, r1, c2, r2, color, element: line });
    }

    // Redraw all annotations with current transform (after resize)
    redrawAnnotations() {
        const oldAnnotations = [...this.annotations];
        this.clear();

        for (const ann of oldAnnotations) {
            if (ann.type === 'circle') {
                this.addCircle(ann.col, ann.row, ann.color);
            } else if (ann.type === 'line') {
                this.addLine(ann.c1, ann.r1, ann.c2, ann.r2, ann.color);
            }
        }
    }

    undo() {
        const last = this.annotations.pop();
        if (last && last.element) {
            last.element.remove();
        }
    }

    clear() {
        this.svg.innerHTML = '';
        this.annotations = [];
    }
}
