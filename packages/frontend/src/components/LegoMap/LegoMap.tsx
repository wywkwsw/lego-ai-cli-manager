import type { CliTool } from "@ai-cli-manager/shared";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useMemo, useState } from "react";
import { LegoHouse } from "@/components/LegoHouse/LegoHouse";
import { LegoCharacter } from "@/components/LegoCharacter/LegoCharacter";
import { api } from "@/services/api";
import { useProjectStore } from "@/stores/projectStore";
import { useSessionStore } from "@/stores/sessionStore";
import { useInfiniteCanvas } from "@/hooks/useInfiniteCanvas";
import "./LegoMap.css";

const CLI_OPTIONS: CliTool[] = ["codex", "claude", "gemini", "opencode"];

function projectHasActiveSession(
  projectId: string,
  sessions: Map<string, { projectId: string; status: string }>,
): boolean {
  for (const s of sessions.values()) {
    if (
      s.projectId === projectId &&
      (s.status === "running" || s.status === "starting")
    ) {
      return true;
    }
  }
  return false;
}

function getProjectCharacters(
  projectId: string,
  sessions: Map<
    string,
    { projectId: string; cliTool: CliTool; status: string }
  >,
): Array<{ cliTool: CliTool; state: "idle" | "walking" | "working" }> {
  const chars: Array<{
    cliTool: CliTool;
    state: "idle" | "walking" | "working";
  }> = [];
  for (const s of sessions.values()) {
    if (
      s.projectId === projectId &&
      (s.status === "running" || s.status === "starting")
    ) {
      chars.push({
        cliTool: s.cliTool,
        state: s.status === "starting" ? "walking" : "working",
      });
    }
  }
  return chars;
}

function gridPlacement(index: number): { col: number; row: number } {
  const cols = 4;
  const col = index % cols;
  const row = Math.floor(index / cols);
  const stagger = row % 2;
  return { col: col * 2 + 1 + stagger, row: row + 1 };
}

export function LegoMap() {
  const projects = useProjectStore((s) => s.projects);
  const selectProject = useProjectStore((s) => s.selectProject);
  const selectedProjectId = useProjectStore((s) => s.selectedProjectId);
  const addProject = useProjectStore((s) => s.addProject);
  const sessions = useSessionStore((s) => s.sessions);

  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const [path, setPath] = useState("");
  const [color, setColor] = useState("#006CB7");
  const [defaultCli, setDefaultCli] = useState<CliTool>("codex");
  const [submitting, setSubmitting] = useState(false);
  const [picking, setPicking] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const sessionActivity = useMemo(() => {
    const m = new Map<string, boolean>();
    for (const p of projects) {
      m.set(p.id, projectHasActiveSession(p.id, sessions));
    }
    return m;
  }, [projects, sessions]);

  const closeAdd = useCallback(() => {
    setAddOpen(false);
    setFormError(null);
    setName("");
    setPath("");
    setColor("#006CB7");
    setDefaultCli("codex");
  }, []);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim() || !path.trim()) {
      setFormError("Name and path are required.");
      return;
    }
    setSubmitting(true);
    try {
      await addProject({
        name: name.trim(),
        path: path.trim(),
        color,
        defaultCli,
      });
      closeAdd();
    } catch {
      setFormError("Could not add project.");
    } finally {
      setSubmitting(false);
    }
  };

  const {
    canvasRef,
    contentRef,
    state: canvasState,
    handlers,
    isDragging,
    zoomIn: handleZoomIn,
    zoomOut: handleZoomOut,
    resetView,
    fitContent,
  } = useInfiniteCanvas();

  const zoomPercent = Math.round(canvasState.scale * 100);

  return (
    <div className="lego-map-root">
      {/* Zoom controls */}
      <div className="lego-canvas-controls">
        <button
          type="button"
          className="lego-ctrl-btn"
          onClick={handleZoomOut}
          title="Zoom out (-)"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M3 8h10"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <span className="lego-ctrl-zoom">{zoomPercent}%</span>
        <button
          type="button"
          className="lego-ctrl-btn"
          onClick={handleZoomIn}
          title="Zoom in (+)"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M8 3v10M3 8h10"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <span className="lego-ctrl-sep" />
        <button
          type="button"
          className="lego-ctrl-btn lego-ctrl-btn-text"
          onClick={fitContent}
          title="Fit all (F)"
        >
          Fit
        </button>
        <button
          type="button"
          className="lego-ctrl-btn lego-ctrl-btn-text"
          onClick={resetView}
          title="Reset (0)"
        >
          Reset
        </button>
      </div>

      {/* Infinite canvas viewport */}
      <div
        ref={canvasRef}
        className={`lego-map-viewport bg-lego-darker ${isDragging ? "is-grabbing" : ""}`}
        onMouseDown={handlers.onMouseDown}
        onWheel={handlers.onWheel}
        onTouchStart={handlers.onTouchStart}
        onTouchMove={handlers.onTouchMove}
        onTouchEnd={handlers.onTouchEnd}
      >
        <div
          ref={contentRef}
          className="lego-map-canvas"
          style={{
            transform: `translate(${canvasState.x}px, ${canvasState.y}px) scale(${canvasState.scale})`,
          }}
        >
          <div className="lego-map-stage">
            <div
              className="lego-deco-tree"
              style={{ left: "8%", top: "18%" }}
            />
            <div
              className="lego-deco-tree"
              style={{ right: "10%", top: "22%" }}
            />
            <div
              className="lego-deco-tree"
              style={{ left: "14%", bottom: "20%" }}
            />
            <div
              className="lego-deco-flower"
              style={{ left: "22%", top: "72%" }}
            />
            <div
              className="lego-deco-flower"
              style={{ right: "18%", top: "68%" }}
            />
            <div
              className="lego-deco-flower"
              style={{ left: "48%", bottom: "12%" }}
            />
            <div
              className="lego-path"
              style={{
                width: "38%",
                left: "28%",
                top: "42%",
                transform: "rotate(-8deg)",
              }}
            />
            <div
              className="lego-path"
              style={{
                width: "32%",
                right: "18%",
                top: "55%",
                transform: "rotate(12deg)",
              }}
            />

            <div className="lego-world">
              <div className="lego-baseplate" aria-hidden />
              <div
                className="lego-grid"
                style={{
                  gridTemplateColumns: "repeat(9, var(--lego-tile-w))",
                }}
              >
                {projects.map((project, index) => {
                  const { col, row } = gridPlacement(index);
                  return (
                    <div
                      key={project.id}
                      className="lego-tile"
                      style={{ gridColumn: col, gridRow: row }}
                    >
                      <div className="relative">
                        <LegoHouse
                          project={project}
                          isSelected={selectedProjectId === project.id}
                          isActive={sessionActivity.get(project.id) ?? false}
                          onClick={() => selectProject(project.id)}
                        />
                        {getProjectCharacters(project.id, sessions).map(
                          (ch, ci) => (
                            <div
                              key={`${ch.cliTool}-${ci}`}
                              className="absolute"
                              style={{
                                bottom: -4,
                                right: -10 + ci * 22,
                                zIndex: 3,
                              }}
                            >
                              <LegoCharacter
                                cliTool={ch.cliTool}
                                state={ch.state}
                                size={28}
                              />
                            </div>
                          ),
                        )}
                      </div>
                      <span className="lego-tile-label">{project.name}</span>
                    </div>
                  );
                })}
                <button
                  type="button"
                  className="lego-tile lego-tile-add"
                  style={{
                    gridColumn: gridPlacement(projects.length).col,
                    gridRow: gridPlacement(projects.length).row,
                  }}
                  onClick={() => setAddOpen(true)}
                >
                  <span className="text-2xl leading-none text-lego-text-dim">
                    +
                  </span>
                  <span className="mt-1 text-xs font-medium text-lego-text-dim">
                    Add Project
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {addOpen && (
          <motion.div
            className="lego-add-overlay"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAdd}
          >
            <motion.div
              className="lego-add-dialog p-5"
              role="dialog"
              aria-modal="true"
              aria-labelledby="lego-add-title"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2
                id="lego-add-title"
                className="text-lg font-semibold text-lego-text"
              >
                Add project
              </h2>
              <form className="mt-4 space-y-3" onSubmit={handleAddSubmit}>
                <div>
                  <label
                    className="mb-1 block text-xs text-lego-text-dim"
                    htmlFor="lego-add-name"
                  >
                    Name
                  </label>
                  <input
                    id="lego-add-name"
                    className="w-full rounded-md border border-lego-border bg-lego-darker px-3 py-2 text-sm text-lego-text outline-none focus:ring-2 focus:ring-lego-blue"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label
                    className="mb-1 block text-xs text-lego-text-dim"
                    htmlFor="lego-add-path"
                  >
                    Path
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="lego-add-path"
                      className="min-w-0 flex-1 rounded-md border border-lego-border bg-lego-darker px-3 py-2 font-mono text-sm text-lego-text outline-none focus:ring-2 focus:ring-lego-blue"
                      value={path}
                      onChange={(e) => setPath(e.target.value)}
                      placeholder="/path/to/project"
                      autoComplete="off"
                      readOnly
                    />
                    <button
                      type="button"
                      disabled={picking}
                      className="shrink-0 rounded-md border border-lego-border bg-lego-surface px-3 py-2 text-sm text-lego-text transition hover:bg-lego-surface-light disabled:opacity-50"
                      onClick={async () => {
                        setPicking(true);
                        try {
                          const folder = await api.pickFolder();
                          if (folder) {
                            setPath(folder);
                            if (!name.trim()) {
                              const parts = folder
                                .replace(/\/+$/, "")
                                .split("/");
                              setName(parts[parts.length - 1] || "");
                            }
                          }
                        } catch {
                          setFormError("Could not open folder picker.");
                        } finally {
                          setPicking(false);
                        }
                      }}
                    >
                      {picking ? "Opening…" : "Browse"}
                    </button>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label
                      className="mb-1 block text-xs text-lego-text-dim"
                      htmlFor="lego-add-color"
                    >
                      Color
                    </label>
                    <input
                      id="lego-add-color"
                      type="color"
                      className="h-10 w-full cursor-pointer rounded border border-lego-border bg-lego-darker"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                    />
                  </div>
                  <div className="flex-1">
                    <label
                      className="mb-1 block text-xs text-lego-text-dim"
                      htmlFor="lego-add-cli"
                    >
                      Default CLI
                    </label>
                    <select
                      id="lego-add-cli"
                      className="w-full rounded-md border border-lego-border bg-lego-darker px-3 py-2 text-sm text-lego-text outline-none focus:ring-2 focus:ring-lego-blue"
                      value={defaultCli}
                      onChange={(e) => setDefaultCli(e.target.value as CliTool)}
                    >
                      {CLI_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {formError && (
                  <p className="text-sm text-red-400">{formError}</p>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    className="pointer-events-auto rounded-md px-4 py-2 text-sm text-lego-text-dim hover:bg-lego-surface-light hover:text-lego-text"
                    onClick={closeAdd}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="pointer-events-auto rounded-md bg-lego-blue px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {submitting ? "Adding…" : "Add"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
