# Truly Notable - V1 Specification

## What & Why
**Goal**: Create an iOS Notes-style writing app with hidden power features and AI foundation
**Success**: Users can write rich text seamlessly, access command palette, and configure AI models
**Value**: Best-in-class note-taking with transformative AI potential

## Requirements

**Must Have**:
- Rich text editor with markdown support (feels like iOS Notes)
- Responsive design (mobile-first, desktop adaptive)
- Command palette (Cmd+K) with search/actions
- Vim mode (locked to insert mode initially)
- BYOM/API key configuration
- Whimsical sage/coral design system
- Draft → Note workflow with auto-save

**Context**:
- Tech stack: Tauri 2.0 + Next.js 15 + TailwindCSS 4 + SQLite
- Platforms: Desktop (Windows/macOS/Linux), Mobile (iOS/Android)
- Integration: MCP client foundation for future AI features
- Constraints: No external dependencies for core writing experience

**Architecture**:
- Frontend: Next.js handles UI, drafts, local storage
- Backend: Tauri (Rust) for native features, file system
- Database: SQLite for draft/note persistence
- AI: MCP client pattern (implementation in future iterations)

## Core Components

### 1. Package Installation & Configuration
```bash
# Core dependencies
npm install tailwindcss@latest @tailwindcss/vite@latest
npm install --save-dev @tauri-apps/cli @tauri-apps/api
npm install better-sqlite3 @types/better-sqlite3
npm install lucide-react class-variance-authority clsx tailwind-merge

# Initialize Tauri
npm run tauri init
```

### 2. Design System
**Colors (TailwindCSS 4 variables)**:
```css
--color-sage-400: #9CAF88
--color-sage-500: #6B7D5A  
--color-mint-300: #B8D4A8
--color-coral-400: #E8A07C
--color-cream-50: #F5F2E8
--color-cream-100: #FEFDFB
```

**Responsive Breakpoints**:
- Mobile: 320px - 768px (touch-first)
- Tablet: 768px - 1024px 
- Desktop: 1024px+ (keyboard shortcuts active)

### 3. UI Architecture
**Layout Structure**:
```
App Container
├── Header (title, status, settings)
├── Editor Area (rich text + vim mode)
├── Status Bar (word count, AI indicator)
└── Command Palette (hidden, Cmd+K)
```

**Touch Targets**: Minimum 44px height (iOS guidelines)
**Safe Areas**: Tauri handles insets automatically

### 4. Editor Features
**Rich Text Editing**:
- Markdown shortcuts (# for headers, ** for bold)
- Live preview mode toggle
- Auto-save every 3 seconds to SQLite
- Vim keybindings (insert mode only initially)

**Command Palette**:
- Fuzzy search across commands
- Model configuration access
- View switching (future: calendar, contacts)
- Keyboard navigation (↑↓ arrows, Enter)

### 5. Data Layer
**SQLite Schema**:
```sql
CREATE TABLE drafts (
  id TEXT PRIMARY KEY,
  content TEXT,
  title TEXT,
  created_at DATETIME,
  updated_at DATETIME
);

CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  content TEXT,
  title TEXT,
  metadata JSON,
  created_at DATETIME,
  updated_at DATETIME
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
```

**Storage Pattern**:
- Drafts: Immediate local storage
- Notes: Promoted drafts with metadata
- Settings: AI model configs, preferences

## Validation

**Test with**:
- Create draft, type continuously for 5 minutes
- Cmd+K opens palette, fuzzy search works
- Responsive: resize window 320px → 1200px
- Mobile: touch editing feels natural
- Vim mode: `Escape` doesn't leave insert initially
- Auto-save: content persists after app restart

**Success Criteria**:
- Writing feels as smooth as iOS Notes
- No lag during typing or window resize
- Command palette responds <100ms
- Cross-platform consistency maintained

## Implementation Plan

### Phase 1: Foundation (Week 1)
1. Install packages, configure Tauri + Next.js
2. Set up TailwindCSS 4 with design tokens
3. Create basic layout with responsive container
4. Implement SQLite schema and basic CRUD

### Phase 2: Editor (Week 2)  
1. Rich text editor with markdown support
2. Auto-save mechanism to SQLite
3. Word count and basic status indicators
4. Mobile touch optimization

### Phase 3: Power Features (Week 3)
1. Command palette with fuzzy search
2. Vim mode integration (insert-locked)
3. Model configuration UI
4. Keyboard shortcuts and navigation

### Phase 4: Polish (Week 4)
1. Cross-platform testing and refinement
2. Performance optimization
3. Mobile gesture handling
4. UI animations and micro-interactions

## Technical Constraints

**Performance**:
- Editor must handle 50,000+ character documents
- Auto-save debounced to prevent excessive writes
- SQLite queries optimized with indexes

**Accessibility**:
- Keyboard navigation for all features
- Screen reader support for editor content
- High contrast mode compatibility

**Mobile Considerations**:
- Virtual keyboard handling
- Touch gesture recognition
- Battery usage optimization

## Success Indicators

**User Experience**:
- Users describe writing as "effortless"
- Power users discover command palette naturally
- Mobile editing feels native on both platforms

**Technical Metrics**:
- Startup time <2 seconds
- Typing latency <16ms (60fps)
- Memory usage <100MB for typical documents

**Foundation Quality**:
- MCP client integration ready for future AI features
- Component architecture supports planned transforms
- Database schema extensible for metadata/relationships

## Notes

This specification focuses on creating the best possible writing experience while establishing foundations for future AI-powered transformations. The goal is not to build AI features yet, but to create a note app so good that users will want the AI enhancements when they arrive.

Hidden power features (vim mode, command palette) should feel discoverable to power users without overwhelming newcomers. The app should feel simple but never limiting.
