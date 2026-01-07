import './style.css';
import { computeECA, createInitialCondition } from './ca.js';
import { GridRenderer } from './renderer.js';
import { DrawingLayer } from './drawing.js';
import { TextBoxManager } from './textbox.js';
import { enableExport } from './export.js';

// Global state for keys
window.currentheldKey = null;
window.addEventListener('keydown', (e) => {
  if (['g', 'r', 'b', 'v', 'm', 'y', 'c', 's'].includes(e.key.toLowerCase())) {
    window.currentheldKey = e.key.toLowerCase();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.key.toLowerCase() === window.currentheldKey) {
    window.currentheldKey = null;
  }
});

const appState = {
  rule: 30,
  steps: 100,
  initialType: 'deterministic',
  extras: {}
};

function main() {
  const canvas = document.getElementById('caCanvas');
  const svg = document.getElementById('drawingLayer');
  const textboxLayer = document.getElementById('textboxLayer');

  const renderer = new GridRenderer(canvas);
  const drawingLayer = new DrawingLayer(svg, () => renderer.getTransform());
  const textboxManager = new TextBoxManager(textboxLayer, () => renderer.getTransform());

  // Unified undo stack
  const undoStack = [];

  // Override drawing layer to track undo
  const originalAddCircle = drawingLayer.addCircle.bind(drawingLayer);
  drawingLayer.addCircle = (...args) => {
    originalAddCircle(...args);
    const last = drawingLayer.annotations[drawingLayer.annotations.length - 1];
    undoStack.push({ type: 'drawing', data: last });
  };

  const originalAddLine = drawingLayer.addLine.bind(drawingLayer);
  drawingLayer.addLine = (...args) => {
    originalAddLine(...args);
    const last = drawingLayer.annotations[drawingLayer.annotations.length - 1];
    undoStack.push({ type: 'drawing', data: last });
  };

  // Track textbox creation for undo
  const originalCreate = textboxManager.create.bind(textboxManager);
  textboxManager.create = (...args) => {
    const data = originalCreate(...args);
    undoStack.push({ type: 'textbox', data });
    return data;
  };

  // Undo (Ctrl+Z)
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();

      const last = undoStack.pop();
      if (!last) return;

      if (last.type === 'drawing') {
        // Remove from drawing layer
        const idx = drawingLayer.annotations.indexOf(last.data);
        if (idx !== -1) {
          drawingLayer.annotations.splice(idx, 1);
          if (last.data.element) last.data.element.remove();
        }
      } else if (last.type === 'textbox') {
        textboxManager.delete(last.data.id);
      }
    }
  });

  // Controls
  const ruleInput = document.getElementById('ruleInput');
  const stepsInput = document.getElementById('stepsInput');
  const initialInput = document.getElementById('initialInput');
  const initialSettings = document.getElementById('initialSettings');
  const runBtn = document.getElementById('runBtn');
  const themeToggle = document.getElementById('themeToggle');
  const textMathBtn = document.getElementById('textMathBtn');

  // Text+Math button
  textMathBtn.addEventListener('click', () => {
    textboxManager.enterPlacementMode();
  });

  // Theme
  const body = document.body;
  themeToggle.addEventListener('click', () => {
    if (body.classList.contains('theme-light')) {
      body.classList.replace('theme-light', 'theme-dark');
    } else {
      body.classList.replace('theme-dark', 'theme-light');
    }
  });

  // Dynamic Initial Settings UI
  function updateInitialUI() {
    const val = initialInput.value;
    initialSettings.innerHTML = '';

    if (val === 'deterministic') {
      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = 'e.g., 101';
      input.value = '1';
      input.id = 'deterministicInput';
      initialSettings.appendChild(input);
    } else if (val === 'random') {
      const input = document.createElement('input');
      input.type = 'number';
      input.min = '0';
      input.max = '1';
      input.step = '0.01';
      input.value = '0.5';
      input.placeholder = '0-1';
      input.id = 'randomInput';
      initialSettings.appendChild(input);
    }
  }

  initialInput.addEventListener('change', updateInitialUI);
  updateInitialUI();


  // Export
  enableExport('exportBtn', canvas, svg, () => appState);

  // Run
  function run(preserveDrawings = false) {
    appState.rule = parseInt(ruleInput.value, 10);
    appState.steps = parseInt(stepsInput.value, 10);
    appState.initialType = initialInput.value;

    if (appState.initialType === 'deterministic') {
      const el = document.getElementById('deterministicInput');
      appState.extras = { sequence: el ? el.value : '1' };
    } else if (appState.initialType === 'random') {
      const el = document.getElementById('randomInput');
      appState.extras = { probability: el ? parseFloat(el.value) : 0.5 };
    }

    const width = (appState.steps * 2) + 1;
    const initialRaw = createInitialCondition(appState.initialType, width, appState.extras);
    const gridData = computeECA(appState.rule, initialRaw, appState.steps);

    const viewport = document.querySelector('.viewport');
    const w = viewport.clientWidth - 20;
    const h = viewport.clientHeight - 20;

    renderer.render(gridData, width, appState.steps + 1, w, h);

    if (preserveDrawings) {
      drawingLayer.redrawAnnotations();
    } else {
      drawingLayer.clear();
      textboxManager.clear();
      undoStack.length = 0;
    }
  }

  runBtn.addEventListener('click', () => run(false));

  // Resize listener - preserve drawings
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (appState.rule) run(true);
    }, 100);
  });

  // Initial Run
  setTimeout(() => run(false), 0);
}

main();
