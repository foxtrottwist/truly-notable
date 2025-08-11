# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Truly Notable is an AI-native notebook application built with Next.js 15, React 19, and TypeScript. It features a custom design system inspired by iOS Notes and will be deployed as a cross-platform desktop/mobile app using Tauri.

## Development Commands

```bash
npm run dev          # Start development server with Turbopack
npm run build        # Production build with static export
npm run start        # Start production server
npm run lint         # Run ESLint checks
```

### Future Commands (when Tauri is integrated)
```bash
npm run tauri dev    # Desktop development mode
npm run tauri android dev  # Android development
npm run tauri ios dev      # iOS development
```

## Architecture

### Technology Stack
- **Framework**: Next.js 15.4.6 with App Router (`/src/app/`)
- **UI**: React 19.1.0 with TypeScript
- **Styling**: TailwindCSS 4 with custom design system
- **Desktop/Mobile**: Tauri 2.0 (planned)
- **Database**: SQLite via better-sqlite3 (planned)

### Key Architectural Decisions
1. **Static Export**: Next.js configured for `output: 'export'` to work with Tauri
2. **App Router**: Using Next.js 13+ App Router pattern in `/src/app/`
3. **Local-First**: All data stored locally, no cloud dependencies
4. **Mobile-First Design**: Touch targets minimum 44px, responsive 320px-1280px+

### Design System (in `src/app/globals.css`)
- **Colors**: Sage greens (`--color-sage-*`), coral accents (`--color-coral-*`), cream backgrounds
- **Typography**: System fonts with iOS Notes-style consistency
- **Custom Utilities**: Touch targets, editor styles, vim cursor animation

## Core Features to Implement

1. **Rich Text Editor**: Markdown support with iOS Notes feel, sub-16ms typing latency
2. **Command Palette**: Cmd+K with fuzzy search for all actions
3. **Vim Mode**: Insert-mode locked initially, full vim bindings later
4. **Auto-save**: 3-second debounced SQLite persistence
5. **MCP Integration**: Model Context Protocol client for AI features

## Important Configuration

### Next.js Config (`next.config.ts`)
- Static export mode enabled
- Trailing slashes enabled
- Image optimization disabled for static export

### TypeScript (`tsconfig.json`)
- Path alias: `@/*` maps to `./src/*`
- Strict mode enabled
- ES2017 target with bundler module resolution

## Development Guidelines

1. **Performance Critical**: Maintain sub-16ms typing latency
2. **Touch-First**: All interactions must work on mobile
3. **Accessibility**: Follow WCAG guidelines, include focus styles
4. **Code Style**: Follow existing patterns in the codebase
5. **Testing**: Add tests for new features (framework TBD)

## Project Status

Currently in initial setup phase with Next.js foundation and custom design system. Next major milestone is implementing the rich text editor with local SQLite storage.