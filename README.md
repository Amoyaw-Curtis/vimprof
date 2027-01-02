# VimProf

Interactive Vim mastery & Corne v4 Colemak-DH trainer, available as a macOS desktop app (Tauri) and web app.

**[Try the Live Web Demo →](https://amoyaw-curtis.github.io/vimprof/)**

## Screenshots

### Learning Path
![Learning Path](docs/screenshots/learning-path.png)

### Interactive Labs
![Interactive Labs](docs/screenshots/interactive-labs.png)

### Corne DH Playground
![Corne DH Playground](docs/screenshots/corne-playground.png)

### Cheat Sheet
![Cheat Sheet](docs/screenshots/cheat-sheet.png)

## Features

- **Learning Path**: Structured progression across React/TSX, Vue SFC, Golang, General Code, and Prose/Docs with completion tracking.
- **Interactive Labs**: Real CodeMirror 6 Vim editor with live keystroke counting, par scoring, keystroke HUD, hints, and optimal solutions.
- **Speed Run**: Timed Vim challenges to build speed and accuracy.
- **Multi-File Sandbox**: Practice Vim navigation and editing across multiple files.
- **Corne DH Playground**: Interactive Corne v4 split keyboard Colemak-DH drills, WPM/accuracy tracking, and layer visualizer.
- **Cheat Sheet & Quick Lookup (`⌘K`)**: Searchable Vim command reference with bookmarks.

## Installation (macOS)

### Homebrew

```bash
brew tap Amoyaw-Curtis/tap
brew install --cask vimprof
```

### DMG

Download the latest `.dmg` from [GitHub Releases](https://github.com/Amoyaw-Curtis/vimprof/releases).

## Development

Requires [pnpm](https://pnpm.io/) (and Rust/Cargo for Tauri desktop builds).

```bash
# Install dependencies
pnpm install

# Start web dev server
pnpm dev

# Run ESLint and unit tests
pnpm lint
pnpm test

# Build web bundle
pnpm build

# Run or build Tauri desktop app
pnpm tauri:dev
pnpm tauri:build
```

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Editor**: CodeMirror 6 + `@replit/codemirror-vim`
- **Desktop**: Tauri v2
- **Testing**: Vitest

## License

[MIT](LICENSE)
