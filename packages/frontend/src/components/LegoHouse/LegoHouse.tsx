import type { Project } from '@ai-cli-manager/shared';
import { motion } from 'framer-motion';
import './LegoHouse.css';

export function adjustColor(hex: string, amount: number): string {
  const normalized = hex.replace(/^#/, '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized;
  if (full.length !== 6) return '#6b7280';
  const n = parseInt(full, 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  r = Math.max(0, Math.min(255, r + amount));
  g = Math.max(0, Math.min(255, g + amount));
  b = Math.max(0, Math.min(255, b + amount));
  return `#${[r, g, b]
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('')}`;
}

function rgbaFromHex(hex: string, alpha: number): string {
  const normalized = hex.replace(/^#/, '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized;
  if (full.length !== 6) return `rgba(107, 114, 128, ${alpha})`;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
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
  const base = project.color;
  const foundation = adjustColor(base, -55);
  const wall = adjustColor(base, 35);
  const wallMid = adjustColor(base, 18);
  const roof = adjustColor(base, -40);
  const roofEdge = adjustColor(base, -55);
  const door = adjustColor(base, -70);
  const windowFrame = adjustColor(base, -25);
  const stud = adjustColor(base, 50);
  const studShadow = adjustColor(base, 10);

  const glowColor = base;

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
        if (e.key === 'Enter' || e.key === ' ') {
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
            : 'drop-shadow(0 4px 8px rgba(0,0,0,0.35))',
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
    >
      <div
        className="lego-house-glow lego-house-lift"
        style={
          {
            boxShadow: isSelected
              ? `0 0 28px color-mix(in srgb, ${glowColor} 55%, transparent), 0 0 48px color-mix(in srgb, ${glowColor} 25%, transparent)`
              : isActive
                ? `0 0 20px color-mix(in srgb, ${glowColor} 40%, transparent)`
                : 'none',
            background: isSelected
              ? `radial-gradient(ellipse at center, color-mix(in srgb, ${glowColor} 22%, transparent), transparent 70%)`
              : isActive
                ? `radial-gradient(ellipse at center, color-mix(in srgb, ${glowColor} 15%, transparent), transparent 70%)`
                : 'transparent',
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
        <rect
          x="18"
          y="108"
          width="84"
          height="24"
          rx="3"
          fill={foundation}
        />
        <rect x="22" y="88" width="76" height="22" rx="2" fill={wallMid} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle
            key={`s2-${i}`}
            cx={28 + i * 13}
            cy="91"
            r="3.2"
            fill={studShadow}
          />
        ))}
        <rect x="22" y="66" width="76" height="22" rx="2" fill={wall} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle
            key={`s1-${i}`}
            cx={28 + i * 13}
            cy="69"
            r="3.2"
            fill={stud}
          />
        ))}
        <rect x="22" y="44" width="76" height="22" rx="2" fill={wallMid} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle
            key={`s0-${i}`}
            cx={28 + i * 13}
            cy="47"
            r="3.2"
            fill={studShadow}
          />
        ))}
        <polygon
          points="14,44 60,12 106,44 100,44 60,20 20,44"
          fill={roofEdge}
        />
        <polygon points="18,44 60,16 102,44 60,44" fill={roof} />
        <rect x="78" y="22" width="14" height="26" rx="2" fill={wallMid} />
        <rect x="80" y="20" width="10" height="6" rx="1" fill={roof} />
        <rect x="48" y="82" width="24" height="32" rx="2" fill={door} />
        <rect x="50" y="84" width="20" height="28" rx="1" fill={adjustColor(door, -15)} />
        <g>
          <rect x="30" y="56" width="16" height="16" rx="1" fill={windowFrame} />
          <line x1="38" y1="56" x2="38" y2="72" stroke={adjustColor(windowFrame, -20)} strokeWidth="1.5" />
          <line x1="30" y1="64" x2="46" y2="64" stroke={adjustColor(windowFrame, -20)} strokeWidth="1.5" />
        </g>
        <g>
          <rect x="74" y="56" width="16" height="16" rx="1" fill={windowFrame} />
          <line x1="82" y1="56" x2="82" y2="72" stroke={adjustColor(windowFrame, -20)} strokeWidth="1.5" />
          <line x1="74" y1="64" x2="90" y2="64" stroke={adjustColor(windowFrame, -20)} strokeWidth="1.5" />
        </g>
      </svg>
    </motion.div>
  );
}
