# LEGO AI CLI Manager — Review Report

> Browser testing & user-perspective review. Tested at `http://localhost:5173` on 2026-03-31.

---

## Testing Summary

| Area | Status | Notes |
|------|--------|-------|
| Page Load | OK | All resources load, ~47 network requests in dev mode |
| API Endpoints | OK | All REST endpoints return 200 |
| WebSocket | OK | Connects, auto-reconnect works, initial "Connection error" flashes briefly |
| LEGO Map | Partial | Renders but usability issues with zoom/fit |
| Add Project Dialog | Partial | Opens correctly, Browse/form works, Cancel button unresponsive |
| TaskPanel | OK | Shows project info, CLI selector, sessions list |
| Hybrid Terminal | Partial | Opens, mode toggle works, xterm.js init error |
| Chat View | OK | Renders placeholder correctly, input works |
| Sidebar | OK | Toggle animation works, session list accurate |
| Character Gallery | OK | Codex character displayed, clickable |
| Keyboard Shortcuts | Not tested | Footer hints visible |

---

## 1. Bugs (Confirmed)

### BUG-001: xterm.js `dimensions` TypeError

**Severity**: Medium  
**Console Error**:
```
Uncaught TypeError: Cannot read properties of undefined (reading 'dimensions')
```
**Source**: `@xterm_xterm.js:1885`  
**Root Cause**: Terminal container has zero dimensions when xterm.js calls `FitAddon.fit()` during initial mount. The `TerminalView` wraps xterm in a flex container, but the first `fit.fit()` call in `useTerminal` fires before the browser has computed layout.  
**Fix**:
```typescript
// In useTerminal.ts, replace immediate fit.fit() with:
requestAnimationFrame(() => {
  fit.fit();
  const dims = fit.proposeDimensions();
  if (dims?.cols && dims?.rows) {
    send({ type: 'session:resize', sessionId, cols: dims.cols, rows: dims.rows });
  }
});
```
Also guard `ResizeObserver` callback against zero dimensions:
```typescript
const ro = new ResizeObserver(() => {
  if (!container.clientWidth || !container.clientHeight) return;
  fit.fit();
  // ...
});
```

---

### BUG-002: TerminalView double header / double Close button

**Severity**: Low (UX confusion)  
**Description**: `TerminalView` renders its own `<div>` with border, header ("Session codex · xxx"), and Close button. When embedded inside `HybridTerminal` (which also has its own header with mode toggle and Close), the user sees **two headers and two Close buttons** stacked vertically.  
**Screenshot Evidence**: Right panel shows "Chat | Split | Terminal | Close" bar, then immediately below: "Session codex · g_AggizIfEos... | Close".  
**Fix**: `TerminalView` should have a "headless" mode when used inside `HybridTerminal`. Extract the terminal container into a separate `<TerminalEmbed>` component without its own chrome, and keep `TerminalView` as the standalone wrapper.

---

### BUG-003: Add Project dialog Cancel button may not respond

**Severity**: Medium  
**Steps to Reproduce**:
1. Click "+ Add Project" tile on map
2. Dialog opens correctly
3. Click "Cancel" button
4. Dialog remains open (Escape key works as fallback)

**Possible Cause**: The dialog's inner `div` has `onClick={(e) => e.stopPropagation()}` which prevents overlay close, but the Cancel button's `onClick={closeAdd}` should still fire directly. This might be a timing issue where framer-motion's `AnimatePresence` interferes, or the button click triggers the underlying drag handler on the canvas.  
**Fix**: Add `pointer-events: auto` explicitly to form buttons, and ensure `onMouseDown` in `useInfiniteCanvas` also excludes `.lego-add-overlay` from drag initiation.

---

### BUG-004: Fit button does not show all LEGO houses

**Severity**: Medium  
**Description**: Clicking the "Fit" zoom control calculates scale based on `contentRef.current.scrollWidth/Height`, but the CSS grid content extent doesn't match the visual extent of the isometric stage. The LEGO house at grid position (1,1) falls below the viewport.  
**Fix**: The `fitContent` function should use `getBoundingClientRect()` on the `.lego-world` element (or on the actual bounding box of all rendered houses) instead of relying on `scrollWidth`/`scrollHeight` of the transform container.

---

### BUG-005: Duplicate API requests on mount

**Severity**: Low (performance)  
**Evidence**: Network tab shows each endpoint called twice:
- `GET /api/projects` × 2
- `GET /api/sessions` × 2
- `GET /api/cli-tools` × 2

**Cause**: React 19 Strict Mode double-renders in development, firing `useEffect` twice. The `TaskPanel` and `App` components both independently fetch sessions.  
**Fix**: 
- Add request deduplication in `api.ts` (cache in-flight promises)
- Or use a data-fetching library like `swr` or `@tanstack/react-query`
- Move `cli-tools` fetch into the project store to avoid per-mount fetching

---

### BUG-006: WebSocket shows "Connection error" briefly on page load

**Severity**: Low (cosmetic)  
**Description**: Footer shows red "Connection error" status for ~500ms before WebSocket connects. This is because `useWebSocket` starts with status `closed` and the first render shows the disconnected state.  
**Fix**: Initialize WebSocket status as `'connecting'` instead of `'closed'` since the connection attempt starts immediately.

---

## 2. UX Issues

### UX-001: Map dominated by empty green baseplate

**Impact**: High  
**Description**: The isometric green baseplate occupies ~80% of the map viewport. With only 1-2 projects, most of the map is empty green space. The actual LEGO houses are small and hard to discover.  
**Recommendations**:
- Make baseplate size dynamic based on project count
- Auto-center on the first project on initial load
- Add a subtle "getting started" tooltip when there are few projects
- Consider a top-down view option for small project counts

---

### UX-002: LEGO house scrolls out of view when TaskPanel opens

**Impact**: Medium  
**Description**: When a project is selected, the TaskPanel appears at the bottom of the left column. The map area shrinks and the selected house scrolls out of the visible area, breaking the visual connection between the house and the panel.  
**Recommendations**:
- Auto-scroll the map to center the selected house when TaskPanel opens
- Or float the TaskPanel as an overlay/popover near the selected house
- Or move the TaskPanel to the right side (where the terminal currently goes)

---

### UX-003: No visible "selected" state on LEGO house in map

**Impact**: Medium  
**Description**: After clicking a house, the TaskPanel appears but the house itself may not show obvious visual selection (it scrolls away). Even at correct zoom, the selection glow is subtle.  
**Recommendations**:
- Add a pulsing border or ring effect to the selected house
- Add a label/tooltip showing the project name on hover
- Scroll/pan the map to center the selected house

---

### UX-004: Chat "Waiting for output" placeholder is subtle

**Impact**: Low  
**Description**: When opening a session, the Chat panel shows a small avatar circle + "Waiting for Codex output..." in the center of a large dark area. Users might think the panel is broken.  
**Recommendations**:
- Add animated loading dots
- Show a brief "Connecting to Codex..." → "Codex is ready" transition
- Show the CLI startup log as system messages

---

### UX-005: Task (optional) field purpose is unclear

**Impact**: Low  
**Description**: The "Task (optional)" input in TaskPanel has placeholder "Describe what to run..." but it's not clear if this text is sent to the CLI as an initial prompt or just for the user's notes.  
**Recommendations**:
- Add a tooltip explaining the field's purpose
- If it IS sent as an initial prompt, make this clear: "Initial prompt for the AI"
- If it's just a note, consider renaming to "Notes" or removing it

---

### UX-006: No project deletion from the map

**Impact**: Medium  
**Description**: The backend supports `DELETE /api/projects/:id` but the frontend has no UI for deleting projects. Users have to manually edit the JSON storage file.  
**Recommendations**:
- Add a right-click context menu on LEGO houses with "Edit" and "Delete" options
- Or add an "Edit" / "Delete" button in the TaskPanel when a project is selected

---

### UX-007: Session ID displayed as raw hash

**Impact**: Low  
**Description**: Session identifiers like `g_AggizIfEosr6oc9y4FF` are shown in the sidebar and TaskPanel. These are not human-readable.  
**Recommendations**:
- Show "Codex #1", "Claude #2" etc. with incrementing counters
- Show the project name + CLI tool instead of the raw session ID
- Only show the first 6-8 characters of the ID as a sub-label

---

## 3. Optimization Suggestions

### OPT-001: Auto-fit map on initial load

**Priority**: High  
**Description**: Call `fitContent()` after projects are first loaded so the map starts centered on existing content instead of at the default position.

```typescript
// In LegoMap.tsx
useEffect(() => {
  if (projects.length > 0) {
    requestAnimationFrame(() => fitContent());
  }
}, [projects.length > 0]); // only on first load
```

---

### OPT-002: Add Error Boundary to prevent black screen crashes

**Priority**: High  
**Description**: Runtime errors (like the fixed `useInfiniteCanvas` race condition) cause the entire page to go black. A React Error Boundary around key components would show a recovery UI instead.

```typescript
// ErrorBoundary.tsx
class ErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return <FallbackUI onRetry={() => this.setState({ hasError: false })} />;
    }
    return this.props.children;
  }
}
```

---

### OPT-003: Lazy load xterm.js

**Priority**: Medium  
**Description**: xterm.js (~200KB gzipped) is loaded upfront even if the user never opens a terminal. Lazy-loading it when the terminal panel first opens would improve initial page load.

```typescript
const TerminalView = React.lazy(() => import('./TerminalView'));

// In HybridTerminal:
<Suspense fallback={<div className="flex items-center justify-center h-full">Loading terminal...</div>}>
  <TerminalView sessionId={sessionId} onClose={onClose} />
</Suspense>
```

---

### OPT-004: Request deduplication / SWR caching

**Priority**: Medium  
**Description**: API calls are duplicated on mount. Using `swr` or `@tanstack/react-query` would provide:
- Automatic deduplication
- Stale-while-revalidate caching
- Background refetching
- Error retry

---

### OPT-005: Sidebar accessibility when collapsed

**Priority**: Low  
**Description**: When the sidebar is collapsed (animated to width: 0), the content remains in the DOM and is accessible to screen readers. Add `aria-hidden="true"` and `inert` attribute when collapsed.

```tsx
<motion.aside
  aria-hidden={!sidebarOpen}
  inert={!sidebarOpen ? '' : undefined}
  // ...
>
```

---

### OPT-006: Debounce ResizeObserver in useTerminal

**Priority**: Low  
**Description**: The `ResizeObserver` in `useTerminal.ts` calls `fit.fit()` and sends `session:resize` on every resize event. During window resize, this fires many times per second. Add debouncing.

```typescript
let resizeTimeout: number;
const ro = new ResizeObserver(() => {
  clearTimeout(resizeTimeout);
  resizeTimeout = window.setTimeout(() => {
    if (!container.clientWidth || !container.clientHeight) return;
    fit.fit();
    const next = fit.proposeDimensions();
    if (next?.cols && next?.rows) {
      send({ type: 'session:resize', sessionId, cols: next.cols, rows: next.rows });
    }
  }, 100);
});
```

---

### OPT-007: Add project edit and delete UI

**Priority**: Medium  
**Description**: Backend supports project CRUD but frontend only has Create and Read. Add:
- Right-click context menu on LEGO houses
- Edit dialog (reuse Add dialog with pre-filled values)
- Delete confirmation dialog

---

### OPT-008: Persist and restore sessions across page refreshes

**Priority**: Medium  
**Description**: Currently, if the page refreshes, the running PTY sessions on the backend are orphaned. The frontend fetches `/api/sessions` on load but doesn't reconnect to their output streams. Add logic to re-subscribe to existing session output via WebSocket on reconnect.

---

### OPT-009: Mobile / narrow viewport support

**Priority**: Low  
**Description**: The current layout assumes a desktop viewport. At narrow widths:
- The sidebar, map, TaskPanel, and terminal all compete for space
- The isometric map doesn't scale well on small screens
- Consider responsive breakpoints with a mobile-first layout

---

### OPT-010: Production build configuration

**Priority**: Medium  
**Description**: Current setup is development-only. For production:
- Add `compression` plugin for Fastify
- Configure Vite production build with proper base URL
- Add a `Dockerfile` for containerized deployment
- Add health-check endpoint (`GET /api/health`)
- Secure WebSocket connection with origin validation

---

## 4. Screenshot Evidence

| Test | Result | Observation |
|------|--------|-------------|
| Initial page load | Pass | Map renders, sidebar shows "No active sessions" |
| WebSocket connection | Pass | Connects after ~500ms, footer shows "Connected · 1 active" |
| Add Project dialog | Partial | Opens, form fields work, Cancel unresponsive, Escape works |
| Select project (click house) | Pass | TaskPanel appears with project info and sessions |
| Open terminal (click session) | Partial | HybridTerminal opens, xterm.js throws `dimensions` error |
| Chat mode | Pass | Shows "Waiting for Codex output..." placeholder |
| Split mode | Pass | Shows chat + terminal side by side |
| Terminal mode | Partial | Shows terminal area but appears mostly black (dimensions error) |
| Close terminal | Pass | Panel closes correctly |
| Fit zoom control | Partial | Adjusts zoom but doesn't center on LEGO houses |
| Hide sidebar | Pass | Sidebar collapses with spring animation |
| Character gallery | Pass | Codex character rendered with animation |

---

## 5. Priority Matrix

```
         IMPACT
    High ┤  BUG-001  OPT-001  OPT-002  UX-001
         │  BUG-004  UX-002
         │
  Medium ┤  BUG-002  BUG-003  UX-003   UX-006
         │  OPT-003  OPT-004  OPT-007  OPT-008
         │
     Low ┤  BUG-005  BUG-006  UX-004   UX-005
         │  UX-007   OPT-005  OPT-006  OPT-009
         │  OPT-010
         └───────────────────────────────────────
              Quick Fix    Medium    Large Effort
                       EFFORT →
```

**Recommended execution order** (highest value first):
1. OPT-002 — Error Boundary (prevents black screen crashes)
2. BUG-001 — xterm.js dimensions fix (terminal unusable without it)
3. OPT-001 — Auto-fit map (critical first impression)
4. BUG-002 — Remove double header in TerminalView
5. UX-001 + UX-002 — Map layout improvements
6. BUG-003 — Cancel button fix
7. OPT-003 — Lazy load xterm.js
8. OPT-007 — Project edit/delete UI
