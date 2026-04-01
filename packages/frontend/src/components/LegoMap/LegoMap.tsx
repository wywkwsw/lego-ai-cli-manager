import type { CliTool } from "@ai-cli-manager/shared";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html, Sparkles } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  N8AO,
  SMAA,
  Vignette,
  ToneMapping,
  DepthOfField,
  BrightnessContrast,
  HueSaturation,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { LegoScene } from "@/components/Lego3D/LegoScene";
import { LegoBaseplate3D } from "@/components/Lego3D/LegoBaseplate3D";
import { LegoHouse3D } from "@/components/Lego3D/LegoHouse3D";
import { LegoTree3D } from "@/components/Lego3D/LegoTree3D";
import { LegoFlower3D } from "@/components/Lego3D/LegoFlower3D";
import { SmokeParticles } from "@/components/Lego3D/SmokeParticles";
import { LegoCharacter } from "@/components/LegoCharacter/LegoCharacter";
import { api } from "@/services/api";
import { useProjectStore } from "@/stores/projectStore";
import { useSessionStore } from "@/stores/sessionStore";
import "./LegoMap.css";

const CLI_OPTIONS: CliTool[] = ["codex", "claude", "gemini", "opencode"];

const DEFAULT_CAM: [number, number, number] = [16, 19, 16];
const DEFAULT_TARGET: [number, number, number] = [0, 1.5, 0];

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

function getHousePosition(
  index: number,
  total: number,
): [number, number, number] {
  const cols = Math.min(4, Math.max(1, total));
  const spacing = 9;
  const col = index % cols;
  const row = Math.floor(index / cols);
  const stagger = row % 2 === 1 ? spacing / 2 : 0;
  const xOff = ((cols - 1) * spacing) / 2;
  return [col * spacing - xOff + stagger, 0, row * spacing * 0.95];
}

function AddTile3D({
  position,
  onClick,
}: {
  position: [number, number, number];
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <group position={position}>
      <mesh
        position={[0, 0.2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "default";
        }}
      >
        <boxGeometry args={[5, 0.4, 3.5]} />
        <meshPhysicalMaterial
          color={hovered ? "#2a4a72" : "#1a3355"}
          roughness={0.4}
          metalness={0}
          transparent
          opacity={0.75}
        />
      </mesh>
      <Html center position={[0, 0.65, 0]} style={{ pointerEvents: "none" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            userSelect: "none",
          }}
        >
          <span
            style={{
              color: "rgba(255,255,255,0.45)",
              fontSize: 22,
              fontWeight: 600,
            }}
          >
            +
          </span>
          <span
            style={{
              color: "rgba(255,255,255,0.35)",
              fontSize: 10,
              fontWeight: 500,
            }}
          >
            Add Project
          </span>
        </div>
      </Html>
    </group>
  );
}

function LegoWorld3D({
  projects,
  selectedProjectId,
  sessionActivity,
  sessions,
  selectProject,
  onAddOpen,
}: {
  projects: Array<{
    id: string;
    name: string;
    path: string;
    color: string;
    defaultCli: CliTool;
  }>;
  selectedProjectId: string | null;
  sessionActivity: Map<string, boolean>;
  sessions: Map<
    string,
    { projectId: string; cliTool: CliTool; status: string }
  >;
  selectProject: (id: string) => void;
  onAddOpen: () => void;
}) {
  const total = projects.length + 1;

  return (
    <>
      <LegoBaseplate3D rows={48} cols={48} />

      {projects.map((project, index) => {
        const pos = getHousePosition(index, total);
        const chars = getProjectCharacters(project.id, sessions);
        const isActive = sessionActivity.get(project.id) ?? false;
        const isSelected = selectedProjectId === project.id;
        return (
          <group key={project.id}>
            <LegoHouse3D
              project={project}
              position={pos}
              isSelected={isSelected}
              isActive={isActive}
              onClick={() => selectProject(project.id)}
            />
            {/* Project label */}
            <Html
              position={[pos[0], 0.05, pos[2] + 2.8]}
              center
              style={{ pointerEvents: "none" }}
            >
              <span className="lego-3d-label">{project.name}</span>
            </Html>
            {/* Characters */}
            {chars.map((ch, ci) => (
              <Html
                key={`${ch.cliTool}-${ci}`}
                position={[pos[0] + 3 + ci * 1.2, 0.4, pos[2] + 2.2]}
                center
                style={{ pointerEvents: "none" }}
              >
                <LegoCharacter
                  cliTool={ch.cliTool}
                  state={ch.state}
                  size={28}
                />
              </Html>
            ))}
            {/* Chimney smoke for active projects */}
            {isActive && (
              <SmokeParticles
                position={[pos[0] + 1.8, 5.5, pos[2] - 0.6]}
                count={14}
              />
            )}
            {/* Selection sparkles */}
            {isSelected && (
              <Sparkles
                position={[pos[0], 3, pos[2]]}
                count={30}
                scale={8}
                size={3}
                speed={0.4}
                color={project.color}
                opacity={0.7}
              />
            )}
          </group>
        );
      })}

      {/* Add project tile */}
      <AddTile3D
        position={getHousePosition(projects.length, total)}
        onClick={onAddOpen}
      />

      {/* Decorations - trees */}
      <LegoTree3D position={[-16, 0.16, -14]} />
      <LegoTree3D position={[17, 0.16, -12]} scale={0.9} />
      <LegoTree3D position={[-14, 0.16, 14]} scale={1.1} />
      <LegoTree3D position={[18, 0.16, 13]} />
      <LegoTree3D position={[0, 0.16, -17]} scale={0.85} />
      <LegoTree3D position={[-19, 0.16, 0]} scale={0.95} />
      <LegoTree3D position={[20, 0.16, -3]} scale={1.05} />
      <LegoTree3D position={[-5, 0.16, 18]} scale={0.9} />

      {/* Decorations - flowers */}
      <LegoFlower3D position={[-12, 0.16, -16]} />
      <LegoFlower3D position={[13, 0.16, -14]} petalColor="#f472b6" />
      <LegoFlower3D position={[-15, 0.16, 8]} petalColor="#a78bfa" />
      <LegoFlower3D position={[10, 0.16, 16]} petalColor="#fb923c" />
      <LegoFlower3D position={[16, 0.16, 5]} petalColor="#34d399" />
      <LegoFlower3D position={[-8, 0.16, -18]} petalColor="#f9a8d4" />
      <LegoFlower3D position={[4, 0.16, 19]} petalColor="#c084fc" />
    </>
  );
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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controlsRef = useRef<any>(null);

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

  const handleZoomIn = useCallback(() => {
    const c = controlsRef.current;
    if (!c) return;
    const cam = c.object as THREE.PerspectiveCamera;
    const dir = new THREE.Vector3().subVectors(c.target, cam.position);
    cam.position.addScaledVector(dir.normalize(), dir.length() * 0.2);
    c.update();
  }, []);

  const handleZoomOut = useCallback(() => {
    const c = controlsRef.current;
    if (!c) return;
    const cam = c.object as THREE.PerspectiveCamera;
    const dir = new THREE.Vector3().subVectors(cam.position, c.target);
    cam.position.addScaledVector(dir.normalize(), dir.length() * 0.2);
    c.update();
  }, []);

  const resetView = useCallback(() => {
    const c = controlsRef.current;
    if (!c) return;
    const cam = c.object as THREE.PerspectiveCamera;
    cam.position.set(...DEFAULT_CAM);
    c.target.set(...DEFAULT_TARGET);
    c.update();
  }, []);

  return (
    <div className="lego-map-root">
      {/* Controls toolbar */}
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
          onClick={resetView}
          title="Reset (0)"
        >
          Reset
        </button>
        <span className="lego-ctrl-sep" />
        <button
          type="button"
          className="lego-ctrl-btn lego-ctrl-btn-text"
          onClick={() => setAddOpen(true)}
          title="Add project"
        >
          Add Project
        </button>
      </div>

      {/* 3D Canvas viewport */}
      <div className="lego-map-viewport lego-map-viewport-3d">
        <Canvas
          camera={{ position: DEFAULT_CAM, fov: 35, near: 0.1, far: 300 }}
          shadows
          gl={{
            antialias: false,
            toneMapping: THREE.NoToneMapping,
            outputColorSpace: THREE.SRGBColorSpace,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
          }}
        >
          <color attach="background" args={["#0d0d18"]} />
          <fog attach="fog" args={["#0d0d18", 60, 120]} />

          <LegoScene>
            <LegoWorld3D
              projects={projects}
              selectedProjectId={selectedProjectId}
              sessionActivity={sessionActivity}
              sessions={sessions}
              selectProject={selectProject}
              onAddOpen={() => setAddOpen(true)}
            />
          </LegoScene>

          <OrbitControls
            ref={controlsRef}
            target={DEFAULT_TARGET}
            maxPolarAngle={Math.PI / 2.2}
            minPolarAngle={Math.PI / 10}
            minDistance={8}
            maxDistance={80}
            rotateSpeed={0.45}
            panSpeed={0.6}
            zoomSpeed={0.8}
            enableDamping
            dampingFactor={0.08}
          />

          <EffectComposer multisampling={0}>
            <N8AO
              aoRadius={0.8}
              intensity={2.5}
              distanceFalloff={0.6}
              halfRes
            />
            <Bloom
              luminanceThreshold={0.85}
              luminanceSmoothing={0.3}
              intensity={0.35}
              mipmapBlur
            />
            <DepthOfField
              focusDistance={0.02}
              focalLength={0.06}
              bokehScale={3}
            />
            <SMAA />
            <BrightnessContrast brightness={0.02} contrast={0.08} />
            <HueSaturation saturation={0.08} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            <Vignette eskil={false} offset={0.25} darkness={0.4} />
          </EffectComposer>
        </Canvas>
      </div>

      {/* Add project dialog (pure DOM overlay) */}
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
