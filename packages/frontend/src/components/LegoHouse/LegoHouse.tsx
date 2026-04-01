import type { Project } from "@ai-cli-manager/shared";
import { motion } from "framer-motion";
import { useId } from "react";
import "./LegoHouse.css";

export function adjustColor(hex: string, amount: number): string {
  const normalized = hex.replace(/^#/, "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized;
  if (full.length !== 6) return "#6b7280";
  const n = parseInt(full, 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  r = Math.max(0, Math.min(255, r + amount));
  g = Math.max(0, Math.min(255, g + amount));
  b = Math.max(0, Math.min(255, b + amount));
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

function rgbaFromHex(hex: string, alpha: number): string {
  const normalized = hex.replace(/^#/, "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized;
  if (full.length !== 6) return `rgba(107, 114, 128, ${alpha})`;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function LegoStud({
  cx,
  cy,
  fill,
  highlight,
  rim,
}: {
  cx: number;
  cy: number;
  fill: string;
  highlight: string;
  rim: string;
}) {
  return (
    <g>
      <ellipse cx={cx} cy={cy + 1.8} rx="4" ry="1.2" fill="rgba(0,0,0,0.12)" />
      <circle
        cx={cx}
        cy={cy}
        r="3.6"
        fill={fill}
        stroke={rim}
        strokeWidth="0.6"
      />
      <circle
        cx={cx}
        cy={cy}
        r="2.4"
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="0.4"
      />
      <circle cx={cx - 1} cy={cy - 1} r="1.3" fill={highlight} />
    </g>
  );
}

const SEAM_A = [25, 50];
const SEAM_B = [13, 38, 63];

function BrickCourse({
  x,
  y,
  w,
  h,
  fill,
  seams,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  seams: number[];
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="2" fill={fill} />
      <rect
        x={x}
        y={y}
        width={w}
        height={2}
        rx="1"
        fill="rgba(255,255,255,0.13)"
      />
      <rect
        x={x}
        y={y + h - 1.5}
        width={w}
        height={1.5}
        rx="0.5"
        fill="rgba(0,0,0,0.1)"
      />
      {seams.map((s) => (
        <line
          key={s}
          x1={x + s}
          y1={y + 1}
          x2={x + s}
          y2={y + h - 1}
          stroke="rgba(0,0,0,0.08)"
          strokeWidth="0.8"
        />
      ))}
    </g>
  );
}

type LegoHouseProps = {
  project: Project;
  isSelected: boolean;
  isActive: boolean;
  onClick: () => void;
  style?: React.CSSProperties;
};

export function LegoHouse({
  project,
  isSelected,
  isActive,
  onClick,
  style,
}: LegoHouseProps) {
  const uid = useId();
  const base = project.color;
  const foundation = adjustColor(base, -55);
  const foundationTop = adjustColor(base, -40);
  const wall = adjustColor(base, 35);
  const wallMid = adjustColor(base, 18);
  const roof = adjustColor(base, -40);
  const roofLight = adjustColor(base, -22);
  const roofEdge = adjustColor(base, -55);
  const door = adjustColor(base, -70);
  const doorInner = adjustColor(base, -85);
  const windowFrame = adjustColor(base, -25);
  const windowGlass = adjustColor(base, 55);
  const stud = adjustColor(base, 50);
  const studHighlight = "rgba(255,255,255,0.35)";
  const studRim = adjustColor(base, -5);
  const studDark = adjustColor(base, 10);
  const studDarkHighlight = "rgba(255,255,255,0.22)";
  const studDarkRim = adjustColor(base, -15);

  const glowColor = base;

  const studPositions = [0, 1, 2, 3, 4, 5].map((i) => 28 + i * 13);

  return (
    <motion.div
      className="lego-house"
      style={style}
      data-selected={isSelected}
      data-active={isActive}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      whileHover={{ scale: 1.06, y: -4 }}
      whileTap={{ scale: 0.98 }}
      animate={{
        filter: isSelected
          ? `drop-shadow(0 0 16px ${rgbaFromHex(glowColor, 0.65)})`
          : isActive
            ? `drop-shadow(0 0 14px ${rgbaFromHex(glowColor, 0.5)})`
            : "drop-shadow(0 4px 8px rgba(0,0,0,0.35))",
      }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
    >
      <div
        className="lego-house-glow lego-house-lift"
        style={
          {
            boxShadow: isSelected
              ? `0 0 28px color-mix(in srgb, ${glowColor} 55%, transparent), 0 0 48px color-mix(in srgb, ${glowColor} 25%, transparent)`
              : isActive
                ? `0 0 20px color-mix(in srgb, ${glowColor} 40%, transparent)`
                : "none",
            background: isSelected
              ? `radial-gradient(ellipse at center, color-mix(in srgb, ${glowColor} 22%, transparent), transparent 70%)`
              : isActive
                ? `radial-gradient(ellipse at center, color-mix(in srgb, ${glowColor} 15%, transparent), transparent 70%)`
                : "transparent",
          } as React.CSSProperties
        }
      />
      {isActive && (
        <div className="lego-smoke" aria-hidden>
          <span />
          <span />
          <span />
        </div>
      )}
      {isActive && <div className="lego-activity-dot" aria-hidden />}
      <svg
        viewBox="0 0 120 140"
        xmlns="http://www.w3.org/2000/svg"
        className="lego-house-lift"
      >
        <defs>
          <linearGradient id={`rf-${uid}`} x1="0%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor={roofLight} />
            <stop offset="100%" stopColor={roof} />
          </linearGradient>
          <linearGradient id={`fn-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={foundationTop} />
            <stop offset="100%" stopColor={foundation} />
          </linearGradient>
          <linearGradient id={`wg-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={windowGlass} stopOpacity="0.5" />
            <stop offset="50%" stopColor={windowGlass} stopOpacity="0.15" />
            <stop offset="100%" stopColor={windowGlass} stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* Foundation block with gradient */}
        <rect
          x="18"
          y="108"
          width="84"
          height="24"
          rx="3"
          fill={`url(#fn-${uid})`}
        />
        <rect
          x="18"
          y="108"
          width="84"
          height="2.5"
          rx="1"
          fill="rgba(255,255,255,0.1)"
        />
        <rect
          x="18"
          y="130"
          width="84"
          height="2"
          rx="1"
          fill="rgba(0,0,0,0.15)"
        />
        {/* Foundation studs */}
        {studPositions.map((cx) => (
          <LegoStud
            key={`sf-${cx}`}
            cx={cx}
            cy={110}
            fill={foundationTop}
            highlight="rgba(255,255,255,0.18)"
            rim={foundation}
          />
        ))}

        {/* Wall course 3 (bottom) with alternating brick bond */}
        <BrickCourse
          x={22}
          y={88}
          w={76}
          h={22}
          fill={wallMid}
          seams={SEAM_B}
        />
        {studPositions.map((cx) => (
          <LegoStud
            key={`s2-${cx}`}
            cx={cx}
            cy={91}
            fill={studDark}
            highlight={studDarkHighlight}
            rim={studDarkRim}
          />
        ))}

        {/* Wall course 2 (middle) */}
        <BrickCourse x={22} y={66} w={76} h={22} fill={wall} seams={SEAM_A} />
        {studPositions.map((cx) => (
          <LegoStud
            key={`s1-${cx}`}
            cx={cx}
            cy={69}
            fill={stud}
            highlight={studHighlight}
            rim={studRim}
          />
        ))}

        {/* Wall course 1 (top) */}
        <BrickCourse
          x={22}
          y={44}
          w={76}
          h={22}
          fill={wallMid}
          seams={SEAM_B}
        />
        {studPositions.map((cx) => (
          <LegoStud
            key={`s0-${cx}`}
            cx={cx}
            cy={47}
            fill={studDark}
            highlight={studDarkHighlight}
            rim={studDarkRim}
          />
        ))}

        {/* Roof edge overhang */}
        <polygon
          points="14,44 60,12 106,44 100,44 60,20 20,44"
          fill={roofEdge}
        />
        {/* Roof face with gradient */}
        <polygon points="18,44 60,16 102,44 60,44" fill={`url(#rf-${uid})`} />
        {/* Roof ridge highlight */}
        <line
          x1="60"
          y1="16"
          x2="102"
          y2="44"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
        />
        {/* Roof bottom edge shadow */}
        <line
          x1="18"
          y1="44"
          x2="102"
          y2="44"
          stroke="rgba(0,0,0,0.12)"
          strokeWidth="1"
        />

        {/* Chimney */}
        <rect x="78" y="22" width="14" height="26" rx="2" fill={wallMid} />
        <rect
          x="78"
          y="22"
          width="14"
          height="2"
          rx="1"
          fill="rgba(255,255,255,0.1)"
        />
        {/* Chimney cap */}
        <rect x="76" y="19" width="18" height="5" rx="1.5" fill={roof} />
        <rect
          x="76"
          y="19"
          width="18"
          height="1.5"
          rx="0.75"
          fill="rgba(255,255,255,0.12)"
        />
        {/* Chimney studs */}
        <LegoStud
          cx={85}
          cy={21.5}
          fill={roofLight}
          highlight="rgba(255,255,255,0.2)"
          rim={roof}
        />

        {/* Door */}
        <rect x="48" y="82" width="24" height="32" rx="2" fill={door} />
        <rect x="50" y="84" width="20" height="28" rx="1.5" fill={doorInner} />
        {/* Door panel lines */}
        <line
          x1="50"
          y1="97"
          x2="70"
          y2="97"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="0.7"
        />
        {/* Door knob */}
        <circle cx="66" cy="100" r="1.8" fill={adjustColor(door, 30)} />
        <circle cx={65.5} cy={99.5} r="0.7" fill="rgba(255,255,255,0.35)" />

        {/* Left window */}
        <g>
          <rect
            x="30"
            y="56"
            width="16"
            height="16"
            rx="1.5"
            fill={windowFrame}
          />
          {/* Glass with gradient reflection */}
          <rect
            x="31.5"
            y="57.5"
            width="13"
            height="13"
            rx="0.5"
            fill={`url(#wg-${uid})`}
          />
          {/* Cross frame */}
          <line
            x1="38"
            y1="56"
            x2="38"
            y2="72"
            stroke={adjustColor(windowFrame, -20)}
            strokeWidth="1.8"
          />
          <line
            x1="30"
            y1="64"
            x2="46"
            y2="64"
            stroke={adjustColor(windowFrame, -20)}
            strokeWidth="1.8"
          />
          {/* Glass reflection shine */}
          <line
            x1="32"
            y1="58"
            x2="34.5"
            y2="62"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>

        {/* Right window */}
        <g>
          <rect
            x="74"
            y="56"
            width="16"
            height="16"
            rx="1.5"
            fill={windowFrame}
          />
          <rect
            x="75.5"
            y="57.5"
            width="13"
            height="13"
            rx="0.5"
            fill={`url(#wg-${uid})`}
          />
          <line
            x1="82"
            y1="56"
            x2="82"
            y2="72"
            stroke={adjustColor(windowFrame, -20)}
            strokeWidth="1.8"
          />
          <line
            x1="74"
            y1="64"
            x2="90"
            y2="64"
            stroke={adjustColor(windowFrame, -20)}
            strokeWidth="1.8"
          />
          <line
            x1="76"
            y1="58"
            x2="78.5"
            y2="62"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>

        {/* Global plastic sheen overlay */}
        <rect
          x="18"
          y="12"
          width="88"
          height="120"
          rx="4"
          fill="url(#rf-${uid})"
          opacity="0"
          pointerEvents="none"
        />
      </svg>
    </motion.div>
  );
}
