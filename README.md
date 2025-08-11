# Truly Notable

An AI-native notebook application that automatically understands and connects your ideas. Built with Tauri + Next.js for cross-platform desktop and mobile support.

## Features

- **AI-Enhanced Writing**: Auto-generates titles, extracts metadata, and builds knowledge graphs
- **Local-First**: All data stored locally with SQLite
- **Cross-Platform**: Desktop (Windows, macOS, Linux) and Mobile (iOS, Android)
- **Draft Management**: Seamless draft-to-note workflow
- **Semantic Search**: Natural language queries across all content
- **Transform Views**: View notes as calendar, kanban, contacts, or timeline

## Tech Stack

- **Frontend**: Next.js + React + TypeScript
- **Desktop/Mobile**: Tauri 2.0 (Rust)
- **Database**: SQLite
- **Styling**: TailwindCSS 4
- **AI Integration**: MCP (Model Context Protocol)

## Development

### Prerequisites

- Node.js 18+
- Rust (via rustup)
- Platform-specific requirements:
  - **Windows**: Microsoft Visual Studio C++ Build Tools, WebView2
  - **macOS**: Xcode Command Line Tools
  - **Linux**: webkit2gtk-4.0-dev, build-essential, curl, wget, file, openssl, appmenu-gtk3-module

### Setup

```bash
# Install dependencies
npm install

# Install Tauri CLI
npm install --save-dev @tauri-apps/cli

# Initialize Tauri (run once)
npm run tauri init

# Start development server
npm run dev
```

### Tauri Development

```bash
# Desktop development
npm run tauri dev

# Mobile development (requires additional setup)
npm run tauri android dev
npm run tauri ios dev
```

## Architecture

- **Next.js**: UI rendering, draft management, local SQLite operations
- **MCP Server**: AI processing (embeddings, relationships, title generation)
- **SQLite**: Draft storage, note persistence, metadata

## Contributing

This project uses the AI-native approach where the application intelligently organizes content without manual intervention.

## License

MIT
