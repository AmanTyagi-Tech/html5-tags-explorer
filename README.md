# HTML5 Tags Explorer

Zero-build interactive reference and live HTML sandbox covering all 114 standard HTML5 elements across 15 MDN categories.

## Project Layout

```text
html5-tags-explorer/
├── index.html      # Semantic application shell
├── styles.css      # Design tokens, dark/light themes, responsive layout
├── app.js          # State, filtering, hash routing, sandbox preview, shortcuts
└── data/
    └── tags.js     # 114-element MDN dataset and offline media data URLs
```

## Features

- **Explorer & Live Sandbox**: Browse elements grouped by MDN category, inspect key attributes and element types (`Container`, `Void`, `Special`), edit markup live, and preview inside a sandboxed `iframe` (`allow-scripts allow-modals`) with an independent Light/Dark preview toggle.
- **Directory View**: Filterable card grid across all 114 elements with one-click **Open in Sandbox**, **Copy**, and **MDN** documentation links.
- **Search & Multi-Facet Filtering**: Debounced search across tag names, attributes, categories, descriptions, and code snippets, paired with category and element-type (`All`, `Container`, `Void`, `Special`) filters.
- **URL Hash Deep-Linking**: Restores view and selected element across reloads and shared links (`#tag=details`, `#view=directory`).
- **System-Aware Themes**: Defaults to `prefers-color-scheme` on first load and persists manual Light/Dark overrides in `localStorage`.
- **Offline Assets**: Inline SVG, WAV, and WebVTT data URLs keep media and image-map examples functional without external network requests.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `/` | Focus search input in active view |
| `↑` / `↓` | Select previous / next element in Explorer |
| `Tab` | Insert two spaces inside the HTML editor |
| `Esc` | Clear active search query or blur input |

## Usage

Open `index.html` directly in a browser (`file://`) or serve the repository root with any static HTTP server or GitHub Pages. No bundler, package manager, or build step is required.
