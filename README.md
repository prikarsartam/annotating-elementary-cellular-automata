# annotating-elementary-cellular-automata

A simple annotating tool to analyse causal influence in deterministic dynamical system like elemenetary cellular automata in one dimension.



### Annotating Tools
Inspired by move-analysing method from the *amazing open-source fully-crowdfunded* [lichess.org](https://lichess.org/). Hold a key and use the **Right Mouse Button**.

| Key | Color | Action |
| --- | --- | --- |
| **g** | Green | **Click**: Circle / **Drag**: Line |
| **r** | Red | **Click**: Circle / **Drag**: Line |
| **b** | Blue | **Click**: Circle / **Drag**: Line |
| **v** | Violet | **Click**: Circle / **Drag**: Line |
| **m** | Maroon | **Click**: Circle / **Drag**: Line |
| **y** | Deep Yellow | **Click**: Circle / **Drag**: Line |
| **c** | Chocolate Brown | **Click**: Circle / **Drag**: Line |
| **s** | Sky Blue | **Click**: Circle / **Drag**: Line |

### Text+Math Annotations
Click the **Text+Math** button, then click anywhere on the diagram to place a text box.

- **Edit Mode**: Type text including LaTeX math wrapped in `$$...$$`.
- **Inactive Mode**: Click outside to deactivate; LaTeX is rendered.
- **Drag**: Click and drag the textbox border to reposition.
- **Delete**: Click the × button (visible in edit mode).

Example: `Hello $$\sum_{i=1}^{n} i$$` renders as "Hello Σᵢ₌₁ⁿ i".

### Exporting
Click "Export PNG" to download a high-quality image of the current grid including your custom drawings. The filename includes the rule number, steps, and timestamp.


### e.g.: relative boundaries of nested dynamics 
![alt text](relative_boundaries__30__16_2026-01-06T19-53-19-903Z.png) 


### e.g.: rightward-propagating avalanche of left-bijections induced by all words of finite length 
![alt text](5_word__2_30__32_2026-01-05T19-08-17-723Z.png)



### e.g.: prenetration of boundary defect 
![alt text](30__8_2026-01-06T11-46-41-288Z.png) 


## Features

- **Efficient Rendering**: Uses HTML5 Canvas for high-speed rendering of cellular automata evolution.
- **Interactive Annotations**: Draw patterns on top of the grid using Lichess-style controls (Right Click + Key).
- **Export**: Save your visualizations with annotations as PNG files.
- **Themes**: Switch between Light and Dark modes.

## Usage

### Exploration
1. **Rule**: Enter a Wolfram Rule number (0-255). Common interesting rules: 30 (Chaos), 90 (Sierpinski), 110 (Turing Complete), 184 (Traffic).
2. **Steps**: Define how many time steps to evolve. The grid width automatically expands to accommodate the "light cone" of influence.
3. **Initial Condition**: Choose between a single focused center cell or a random start.

## Development

### Prerequisites
- Node.js (v14+)
- npm

### Installation
```bash
npm install
```

### Running Locally
```bash
npm run dev
```

## Structure
- `src/ca.js`: Core bitwise logic for ECA.
- `src/renderer.js`: Canvas drawing engine with grid lines and labels.
- `src/drawing.js`: SVG overlay for lines and circles.
- `src/textbox.js`: Draggable text boxes with LaTeX support.
- `src/main.js`: Application controller.

---

© Pritam Sarkar.

--- 