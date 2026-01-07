export class TextBoxManager {
    constructor(container, getTransform) {
        this.container = container;
        this.getTransform = getTransform;
        this.textboxes = [];
        this.nextId = 0;
        this.activeTextbox = null;
        this.isPlacementMode = false;
        this.placeHandler = null;

        // Click outside to deactivate
        document.addEventListener('click', (e) => {
            if (this.activeTextbox !== null && !e.target.closest('.textbox')) {
                this.deactivate(this.activeTextbox);
            }
        });
    }

    enterPlacementMode() {
        this.isPlacementMode = true;
        document.body.style.cursor = 'crosshair';

        // Enable pointer events on container during placement
        this.container.style.pointerEvents = 'auto';

        this.placeHandler = (e) => {
            if (!this.isPlacementMode) return;

            // Only respond to clicks on the container or canvas area
            if (!e.target.closest('#canvas-container')) return;

            e.preventDefault();
            e.stopPropagation();

            const rect = this.container.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            this.create(x, y);
            this.exitPlacementMode();
        };

        document.addEventListener('click', this.placeHandler, true);
    }

    exitPlacementMode() {
        this.isPlacementMode = false;
        document.body.style.cursor = '';
        if (this.placeHandler) {
            document.removeEventListener('click', this.placeHandler, true);
            this.placeHandler = null;
        }
    }

    create(x, y) {
        const id = this.nextId++;

        const textbox = document.createElement('div');
        textbox.className = 'textbox active';
        textbox.dataset.id = id;
        textbox.style.left = `${x}px`;
        textbox.style.top = `${y}px`;

        const content = document.createElement('div');
        content.className = 'textbox-content';
        content.contentEditable = 'true';
        content.textContent = 'add text';  // Default text

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'textbox-delete';
        deleteBtn.innerHTML = '×';
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            this.delete(id);
        };

        // Drag functionality
        let isDragging = false;
        let startX = 0;
        let startY = 0;
        let origLeft = 0;
        let origTop = 0;

        textbox.addEventListener('mousedown', (e) => {
            if (e.target === content || e.target === deleteBtn) return;
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            origLeft = textbox.offsetLeft;
            origTop = textbox.offsetTop;
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            textbox.style.left = `${origLeft + dx}px`;
            textbox.style.top = `${origTop + dy}px`;
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
        });

        // Click to activate
        textbox.addEventListener('click', (e) => {
            e.stopPropagation();
            this.activate(id);
        });

        textbox.appendChild(content);
        textbox.appendChild(deleteBtn);
        this.container.appendChild(textbox);

        const data = {
            id,
            element: textbox,
            content,
            rawText: 'add text',
            x,
            y
        };

        this.textboxes.push(data);
        this.activate(id);

        // Select all text for easy replacement
        const range = document.createRange();
        range.selectNodeContents(content);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        content.focus();

        return data;
    }

    activate(id) {
        if (this.activeTextbox !== null && this.activeTextbox !== id) {
            this.deactivate(this.activeTextbox);
        }

        const data = this.textboxes.find(t => t.id === id);
        if (!data) return;

        data.element.classList.add('active');
        data.content.contentEditable = 'true';

        // Restore raw text for editing
        if (data.rawText) {
            data.content.textContent = data.rawText;
        }

        this.activeTextbox = id;
    }

    deactivate(id) {
        const data = this.textboxes.find(t => t.id === id);
        if (!data) return;

        data.element.classList.remove('active');
        data.content.contentEditable = 'false';

        // Store raw text and render LaTeX
        data.rawText = data.content.textContent;
        this.renderLatex(data);

        if (this.activeTextbox === id) {
            this.activeTextbox = null;
        }
    }

    renderLatex(data) {
        const text = data.rawText;

        // Replace $$...$$ with rendered LaTeX
        const rendered = text.replace(/\$\$([^$]+)\$\$/g, (match, latex) => {
            try {
                if (typeof katex !== 'undefined') {
                    return katex.renderToString(latex, { throwOnError: false });
                }
                return match;
            } catch (e) {
                return match;
            }
        });

        data.content.innerHTML = rendered;
    }

    delete(id) {
        const index = this.textboxes.findIndex(t => t.id === id);
        if (index === -1) return null;

        const data = this.textboxes[index];
        data.element.remove();
        this.textboxes.splice(index, 1);

        if (this.activeTextbox === id) {
            this.activeTextbox = null;
        }

        return data;
    }

    getLastTextbox() {
        if (this.textboxes.length === 0) return null;
        return this.textboxes[this.textboxes.length - 1];
    }

    restore(data) {
        this.container.appendChild(data.element);
        this.textboxes.push(data);
    }

    clear() {
        this.textboxes.forEach(t => t.element.remove());
        this.textboxes = [];
        this.activeTextbox = null;
    }
}
