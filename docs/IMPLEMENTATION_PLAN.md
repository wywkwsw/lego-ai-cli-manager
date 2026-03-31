# LEGO AI CLI Manager — Implementation Plan

> Visual LEGO-themed web editor for managing multiple AI CLI projects (Codex, Claude, Gemini, OpenCode)

---

## 1. Project Overview

### 1.1 Problem Statement

Developers frequently switch between multiple AI CLI tools (codex, claude, gemini, opencode) across different projects. Opening each project in a full IDE consumes excessive system memory. This tool provides a lightweight web-based manager that:

- Displays projects as LEGO-style buildings on an interactive map
- Spawns AI CLI processes via pseudo-terminals
- Streams real-time output through WebSocket
- Offers a hybrid chat + terminal interface

### 1.2 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Frontend (React + Vite)                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │ LegoMap  │  │ TaskPanel│  │ ChatView │  │ TerminalView  │  │
│  └──────────┘  └──────────┘  └──────────┘  └───────────────┘  │
│       │              │              │               │           │
│  ┌────┴──────────────┴──────────────┴───────────────┴────┐     │
│  │              WebSocket Client (useWebSocket)          │     │
│  └───────────────────────┬───────────────────────────────┘     │
│                          │ ws://localhost:5173/ws (Vite proxy)  │
└──────────────────────────┼─────────────────────────────────────┘
                           │
┌──────────────────────────┼─────────────────────────────────────┐
│                     Backend (Fastify)                           │
│  ┌───────────────────────┴───────────────────────────────┐     │
│  │              WebSocket Handler                         │     │
│  └───────┬───────────────────────────────────┬───────────┘     │
│  ┌───────┴──────┐  ┌──────────────┐  ┌───────┴──────┐         │
│  │ SessionMgr   │  │ ProjectSvc   │  │ PtyManager   │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│                                         │ node-pty             │
│                                    ┌────┴────┐                 │
│                                    │ AI CLI  │                 │
│                                    │ Process │                 │
│                                    └─────────┘                 │
└────────────────────────────────────────────────────────────────┘
```

### 1.3 Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Monorepo | pnpm workspaces | — |
| Frontend | React | 19.x |
| Bundler | Vite | 6.x |
| Styling | Tailwind CSS | 4.x |
| State | Zustand | 5.x |
| Animation | Framer Motion | 11.x |
| Terminal UI | xterm.js | 5.5.x |
| Markdown | react-markdown | 9.x |
| Backend | Fastify | 5.x |
| PTY | node-pty | 1.x |
| WebSocket | @fastify/websocket | 11.x |
| CORS | @fastify/cors | 10.x |
| ID Gen | nanoid | 5.x |
| Dev Runner | tsx | 4.x |
| Language | TypeScript | 5.7.x |

---

## 2. Monorepo Structure

```
ai-cli-manager/
├── package.json                    # Workspace root (pnpm scripts)
├── pnpm-workspace.yaml             # packages/*
├── tsconfig.base.json              # Shared TS config
├── .gitignore
├── docs/
│   ├── IMPLEMENTATION_PLAN.md      # This file
│   └── REVIEW_REPORT.md            # Testing & optimization report
│
├── packages/
│   ├── shared/                     # @ai-cli-manager/shared
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts            # Re-exports
│   │       ├── project.ts          # Project, CliTool, CliToolInfo types
│   │       ├── session.ts          # Session, SessionStatus types
│   │       └── websocket.ts        # ClientMessage, ServerMessage protocol
│   │
│   ├── backend/                    # @ai-cli-manager/backend
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts            # Fastify entry (CORS, WS, routes, shutdown)
│   │       ├── config/
│   │       │   └── cli-tools.ts    # CLI_TOOLS definitions & detection
│   │       ├── routes/
│   │       │   ├── project-routes.ts   # REST: CRUD + native folder picker
│   │       │   └── session-routes.ts   # REST: session list, CLI tools
│   │       ├── services/
│   │       │   ├── project-service.ts  # JSON-file project storage
│   │       │   ├── pty-manager.ts      # node-pty lifecycle manager
│   │       │   └── session-manager.ts  # Session orchestrator
│   │       └── websocket/
│   │           └── handler.ts          # WS message dispatch
│   │
│   └── frontend/                   # @ai-cli-manager/frontend
│       ├── package.json
│       ├── vite.config.ts          # React plugin, Tailwind, proxy, code-split
│       ├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
│       ├── index.html
│       └── src/
│           ├── main.tsx            # React entry
│           ├── App.tsx             # Root: map + panel + terminal layout
│           ├── index.css           # Tailwind v4 theme (LEGO palette)
│           ├── vite-env.d.ts
│           ├── services/
│           │   └── api.ts          # REST client (projects, sessions, pickFolder)
│           ├── hooks/
│           │   ├── useWebSocket.ts       # Shared WS connection + pub/sub
│           │   ├── useTerminal.ts        # xterm.js integration
│           │   ├── useInfiniteCanvas.ts  # Pan/zoom/scroll for map
│           │   └── useKeyboardShortcuts.ts
│           ├── stores/
│           │   ├── projectStore.ts       # Zustand project state
│           │   └── sessionStore.ts       # Zustand session state
│           └── components/
│               ├── Layout/
│               │   └── AppLayout.tsx     # Header, sidebar, footer
│               ├── LegoMap/
│               │   ├── LegoMap.tsx       # Isometric grid + add project dialog
│               │   └── LegoMap.css       # CSS grid, decorations, canvas controls
│               ├── LegoHouse/
│               │   ├── LegoHouse.tsx     # SVG house per project
│               │   └── LegoHouse.css     # Glow, smoke, selection effects
│               ├── LegoCharacter/
│               │   ├── LegoCharacter.tsx  # SVG minifigure with framer-motion
│               │   ├── LegoCharacter.css
│               │   ├── characters.ts      # Per-CLI config (color, hat, tool)
│               │   └── CharacterGallery.tsx
│               ├── Terminal/
│               │   ├── TerminalView.tsx   # xterm.js wrapper
│               │   └── HybridTerminal.tsx # Split: chat + terminal + toggle
│               ├── ChatView/
│               │   ├── ChatView.tsx       # ANSI parser → chat bubbles
│               │   └── ChatBubble.tsx     # Markdown rendering, role styling
│               └── TaskPanel/
│                   └── TaskPanel.tsx       # CLI tool selector, launch, sessions
```

---

## 3. Implementation Tasks

### Phase 1: Foundation

#### T001 — Initialize pnpm monorepo
- **Files**: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`
- **Acceptance**: `pnpm install` succeeds; all 3 workspace packages resolve

#### T002 — Define shared types
- **Files**: `packages/shared/src/project.ts`, `session.ts`, `websocket.ts`, `index.ts`
- **Acceptance**: `CliTool`, `Project`, `Session`, `ClientMessage`, `ServerMessage` types exported

### Phase 2: Backend Core

#### T003 — Fastify server setup
- **Files**: `packages/backend/src/index.ts`
- **Acceptance**: Server starts on port 3001 with CORS, WebSocket, and route plugins

#### T004 — Project CRUD + native folder picker
- **Files**: `project-routes.ts`, `project-service.ts`
- **API**:
  - `GET /api/projects` — list all
  - `POST /api/projects` — create
  - `PUT /api/projects/:id` — update
  - `DELETE /api/projects/:id` — remove
  - `POST /api/pick-folder` — native OS folder dialog (macOS `osascript`, Win `powershell`, Linux `zenity`/`kdialog`)
- **Storage**: `~/.ai-cli-manager/projects.json`

#### T005 — PTY manager (node-pty)
- **Files**: `pty-manager.ts`
- **Key decisions**:
  - Spawn CLI via login shell: `pty.spawn(shell, ['-lc', command])` to inherit full PATH
  - Cache login shell env via `getLoginShellEnv()` (exec `zsh -lc "env"`)
  - Session lifecycle: create → onData → onExit → close
  - Graceful `closeAll()` on server shutdown

#### T006 — Session manager + WebSocket handler
- **Files**: `session-manager.ts`, `websocket/handler.ts`, `session-routes.ts`
- **Protocol** (WebSocket):
  - `session:create` → spawn PTY, respond `session:created`
  - `session:input` → write to PTY stdin
  - `session:output` → stream PTY stdout to client
  - `session:resize` → resize PTY
  - `session:close` → kill PTY
  - `session:status` → status change notifications
  - `session:error` → error messages

### Phase 3: Frontend Core

#### T007 — Vite + React + Tailwind setup
- **Files**: `vite.config.ts`, `index.html`, `main.tsx`, `index.css`
- **Config**: React plugin, Tailwind CSS v4, path alias `@/`, proxy `/api` + `/ws` → `:3001`, code splitting (xterm vendor chunk)

#### T008 — REST API client
- **Files**: `services/api.ts`
- **Methods**: `getProjects()`, `addProject()`, `updateProject()`, `deleteProject()`, `getSessions()`, `getCliTools()`, `pickFolder()`

#### T009 — WebSocket hook
- **Files**: `hooks/useWebSocket.ts`
- **Features**: Singleton connection, auto-reconnect (exponential backoff), message parsing, pub/sub subscription by message type

#### T010 — Zustand stores
- **Files**: `stores/projectStore.ts`, `stores/sessionStore.ts`
- **State**: Projects list, selected project, sessions map, active session

### Phase 4: LEGO Visual System

#### T011 — Isometric LEGO map
- **Files**: `LegoMap.tsx`, `LegoMap.css`
- **Features**:
  - CSS grid with isometric transforms
  - Pan/zoom/scroll via `useInfiniteCanvas` hook
  - Decorative elements (trees, flowers, paths)
  - Add Project button opens modal dialog
  - Modal: native folder picker via Browse button, auto-fill name from folder path

#### T012 — LEGO houses (SVG)
- **Files**: `LegoHouse.tsx`, `LegoHouse.css`
- **Features**:
  - SVG building with project color
  - Selected state: glow + scale animation
  - Active state (has running session): animated chimney smoke

#### T013 — LEGO characters (SVG + framer-motion)
- **Files**: `LegoCharacter.tsx`, `LegoCharacter.css`, `characters.ts`, `CharacterGallery.tsx`
- **Per-CLI config**: Codex (hardhat, hammer), Claude (top hat, quill), Gemini (crown, wand), OpenCode (cap, wrench)
- **Animation states**: `idle` (breathing), `walking` (bounce), `working` (tool swing)

#### T014 — Infinite canvas hook
- **Files**: `hooks/useInfiniteCanvas.ts`
- **Features**: Mouse drag pan, wheel zoom, touch pinch-zoom, keyboard shortcuts (+/-/F/0), fit-to-content, reset view

### Phase 5: Terminal & Chat

#### T015 — xterm.js terminal view
- **Files**: `TerminalView.tsx`, `hooks/useTerminal.ts`
- **Features**: Dark LEGO theme, FitAddon for auto-resize, WebSocket data bridge, `session:input`/`session:output`/`session:resize`

#### T016 — Chat bubble view
- **Files**: `ChatView.tsx`, `ChatBubble.tsx`
- **Features**:
  - Parse raw terminal output → structured chat messages
  - Strip ANSI escape codes (CSI, OSC, DCS, box-drawing, control chars)
  - Merge consecutive assistant messages
  - Markdown rendering for assistant messages
  - User input sends `\r` (carriage return) for terminal execution

#### T017 — Hybrid terminal
- **Files**: `HybridTerminal.tsx`
- **Modes**: `chat` (left only), `split` (chat + terminal), `terminal` (right only)
- **Toggle**: Button bar to switch modes

### Phase 6: Polish

#### T018 — Keyboard shortcuts
- **Files**: `hooks/useKeyboardShortcuts.ts`, `Layout/AppLayout.tsx`
- **Shortcuts**: `Ctrl+`` toggle terminal, `Esc` close terminal, `Ctrl+N` new project
- **Footer**: Connection status indicator + shortcut hints

#### T019 — Code splitting
- **Files**: `vite.config.ts`
- **Chunks**: `xterm` (xterm + addons), `vendor` (react, framer-motion, zustand)

---

## 4. Data Models

### 4.1 Project

```typescript
type CliTool = 'codex' | 'claude' | 'gemini' | 'opencode';

interface Project {
  id: string;
  name: string;
  path: string;
  color: string;
  defaultCli: CliTool;
  createdAt: string;
}
```

### 4.2 Session

```typescript
type SessionStatus = 'starting' | 'running' | 'idle' | 'closed';

interface Session {
  id: string;
  projectId: string;
  cliTool: CliTool;
  status: SessionStatus;
  createdAt: string;
}
```

### 4.3 WebSocket Protocol

```typescript
// Client → Server
type ClientMessage =
  | { type: 'session:create'; projectId: string; cliTool: CliTool }
  | { type: 'session:input'; sessionId: string; data: string }
  | { type: 'session:resize'; sessionId: string; cols: number; rows: number }
  | { type: 'session:close'; sessionId: string };

// Server → Client
type ServerMessage =
  | { type: 'session:created'; sessionId: string }
  | { type: 'session:output'; sessionId: string; data: string }
  | { type: 'session:status'; sessionId: string; status: SessionStatus }
  | { type: 'session:error'; sessionId: string; error: string };
```

---

## 5. Key Technical Decisions

### 5.1 Login Shell Spawning
CLI tools like `codex` and `claude` are installed via `npm -g` or direct binary and rely on the user's full PATH. Since `node-pty` inherits the Node.js process environment (often stripped), the PTY manager spawns commands through the user's login shell (`zsh -lc <command>`) with a cached full environment.

### 5.2 Native Folder Picker
Browsers cannot access the native file system's folder picker. The backend provides `POST /api/pick-folder` which invokes the OS-native folder dialog via:
- macOS: `osascript` (AppleScript)
- Windows: `powershell` (System.Windows.Forms)
- Linux: `zenity` or `kdialog`

### 5.3 Terminal Output → Chat Parsing
Raw terminal output from TUI applications contains ANSI escape codes, box-drawing characters, and control sequences. The ChatView applies a comprehensive stripping pipeline before displaying messages as chat bubbles.

### 5.4 Carriage Return for Terminal Input
Terminal emulators expect `\r` (carriage return) rather than `\n` (newline) for command execution. The ChatView sends `input + '\r'` when the user clicks Send.

### 5.5 Infinite Canvas Race Condition
The `useInfiniteCanvas` hook captures `dragStart.current` in a local variable at the start of mouse/touch move handlers to prevent a race condition where `onMouseUp` sets the ref to `null` before the `setState` callback executes.

---

## 6. API Reference

### REST Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/projects` | List all projects |
| `POST` | `/api/projects` | Create a project |
| `PUT` | `/api/projects/:id` | Update a project |
| `DELETE` | `/api/projects/:id` | Delete a project |
| `POST` | `/api/pick-folder` | Open native folder picker |
| `GET` | `/api/sessions` | List active sessions |
| `GET` | `/api/cli-tools` | List available CLI tools |

### WebSocket Endpoint

| Path | Protocol |
|------|----------|
| `/ws` | WebSocket (JSON messages per protocol in §4.3) |

---

## 7. Development Commands

```bash
# Install dependencies
pnpm install

# Run both frontend and backend
pnpm dev

# Run individually
pnpm dev:frontend    # Vite dev server on :5173
pnpm dev:backend     # Fastify on :3001

# Build
pnpm build
```

---

## 8. Resolved Issues

| # | Issue | Root Cause | Fix |
|---|-------|-----------|-----|
| 1 | API method mismatch | Frontend `PATCH` vs backend `PUT` | Changed frontend to `PUT` |
| 2 | node-pty spawn failure | Missing `spawn-helper` exec permission + incomplete PATH | `chmod +x` + login shell spawning |
| 3 | Chat garbled output | Raw ANSI codes in chat bubbles | Comprehensive regex stripping |
| 4 | Map click → black screen | `useInfiniteCanvas` race condition on `dragStart.current` | Capture ref in local variable |
| 5 | Chat Send → no execute | Sending `\n` instead of `\r` | Changed to carriage return |
