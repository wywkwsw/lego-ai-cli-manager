import type { CliTool } from "@ai-cli-manager/shared";
import { motion } from "framer-motion";
import { useId } from "react";
import { CHARACTER_CONFIGS } from "./characters";
import "./LegoCharacter.css";

export type CharacterState = "idle" | "walking" | "working";

interface LegoCharacterProps {
  cliTool: CliTool;
  state: CharacterState;
  size?: number;
  onClick?: () => void;
  className?: string;
}

const HAND_COLOR = "#FFCD00";
const HAND_HIGHLIGHT = "#FFE066";

function Accessory({
  type,
  color,
  uid,
}: {
  type: string;
  color: string;
  uid: string;
}) {
  const lighter = lighten(color, 25);
  const darker = darken(color, 20);
  switch (type) {
    case "hardhat":
      return (
        <g>
          <rect x="16" y="6" width="28" height="10" rx="3" fill={color} />
          <rect
            x="16"
            y="6"
            width="28"
            height="3"
            rx="1.5"
            fill={lighter}
            opacity="0.35"
          />
          <rect x="12" y="14" width="36" height="4" rx="2" fill={color} />
          <rect
            x="12"
            y="14"
            width="36"
            height="1.5"
            rx="0.75"
            fill="rgba(255,255,255,0.12)"
          />
        </g>
      );
    case "goggles":
      return (
        <g>
          <rect x="16" y="10" width="28" height="8" rx="3" fill={color} />
          <circle
            cx="24"
            cy="14"
            r="5"
            fill="#1e293b"
            stroke={color}
            strokeWidth="1.5"
          />
          <circle
            cx="36"
            cy="14"
            r="5"
            fill="#1e293b"
            stroke={color}
            strokeWidth="1.5"
          />
          <line
            x1="29"
            y1="14"
            x2="31"
            y2="14"
            stroke={color}
            strokeWidth="1.5"
          />
          <circle cx="24" cy="14" r="2.5" fill="#60A5FA" opacity="0.4" />
          <circle cx="36" cy="14" r="2.5" fill="#60A5FA" opacity="0.4" />
          <circle cx="22.5" cy="12.5" r="1" fill="rgba(255,255,255,0.3)" />
          <circle cx="34.5" cy="12.5" r="1" fill="rgba(255,255,255,0.3)" />
        </g>
      );
    case "wizard-hat":
      return (
        <g>
          <defs>
            <linearGradient
              id={`wh-${uid}`}
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor={darker} />
              <stop offset="100%" stopColor={lighter} />
            </linearGradient>
          </defs>
          <polygon points="30,0 14,18 46,18" fill={`url(#wh-${uid})`} />
          <rect x="12" y="16" width="36" height="4" rx="2" fill={color} />
          <circle cx="30" cy="5" r="2.5" fill="#FFD700" />
          <circle cx="29" cy="4" r="1" fill="rgba(255,255,255,0.4)" />
        </g>
      );
    case "cap":
      return (
        <g>
          <rect x="16" y="10" width="28" height="8" rx="4" fill={color} />
          <rect
            x="16"
            y="10"
            width="28"
            height="2.5"
            rx="1"
            fill={lighter}
            opacity="0.3"
          />
          <rect x="12" y="16" width="20" height="3" rx="1.5" fill={darker} />
        </g>
      );
    default:
      return null;
  }
}

function lighten(hex: string, amount: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, ((n >> 16) & 255) + amount);
  const g = Math.min(255, ((n >> 8) & 255) + amount);
  const b = Math.min(255, (n & 255) + amount);
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

function darken(hex: string, amount: number): string {
  return lighten(hex, -amount);
}

function Tool({ type, color }: { type: string; color: string }) {
  switch (type) {
    case "hammer":
      return (
        <g>
          <rect x="0" y="0" width="3" height="14" rx="1" fill="#8B6914" />
          <rect
            x="0"
            y="0"
            width="1.5"
            height="14"
            rx="0.5"
            fill="rgba(255,255,255,0.08)"
          />
          <rect x="-3" y="-2" width="9" height="5" rx="1" fill={color} />
          <rect
            x="-3"
            y="-2"
            width="9"
            height="1.5"
            rx="0.5"
            fill="rgba(255,255,255,0.15)"
          />
        </g>
      );
    case "beaker":
      return (
        <g>
          <rect
            x="0"
            y="0"
            width="6"
            height="10"
            rx="1"
            fill="#E0E7FF"
            opacity="0.8"
          />
          <rect x="-1" y="0" width="8" height="3" rx="1" fill="#E0E7FF" />
          <rect
            x="1"
            y="4"
            width="4"
            height="4"
            rx="0.5"
            fill="#60A5FA"
            opacity="0.6"
          />
          <line
            x1="1"
            y1="1"
            x2="1"
            y2="8"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="0.8"
          />
        </g>
      );
    case "wand":
      return (
        <g>
          <rect x="1" y="0" width="2.5" height="16" rx="1" fill="#8B6914" />
          <circle cx="2.25" cy="0" r="3" fill="#FFD700" />
          <circle cx="2.25" cy="0" r="1.5" fill="#FEF3C7" />
          <circle cx="1.5" cy="-1" r="0.8" fill="rgba(255,255,255,0.5)" />
        </g>
      );
    case "wrench":
      return (
        <g>
          <rect x="1" y="2" width="2.5" height="12" rx="1" fill={color} />
          <rect
            x="1"
            y="2"
            width="1"
            height="12"
            rx="0.5"
            fill="rgba(255,255,255,0.1)"
          />
          <path d="M-1,0 Q2.25,-3 5.5,0 L4.5,2 Q2.25,0 0,2 Z" fill={color} />
        </g>
      );
    default:
      return null;
  }
}

const breatheAnimation = {
  y: [0, -1.5, 0],
  transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
};

const walkArm = {
  rotate: [0, 25, 0, -25, 0],
  transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" },
};

const walkLeg = {
  rotate: [0, -20, 0, 20, 0],
  transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" },
};

const walkArmReverse = {
  rotate: [0, -25, 0, 25, 0],
  transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" },
};

const walkLegReverse = {
  rotate: [0, 20, 0, -20, 0],
  transition: { duration: 0.6, repeat: Infinity, ease: "easeInOut" },
};

const workArm = {
  rotate: [0, -30, -10, -30, 0],
  transition: { duration: 0.8, repeat: Infinity, ease: "easeInOut" },
};

const toolBob = {
  y: [0, -4, 0],
  transition: { duration: 0.8, repeat: Infinity, ease: "easeInOut" },
};

export const LegoCharacter = ({
  cliTool,
  state,
  size = 60,
  onClick,
  className = "",
}: LegoCharacterProps) => {
  const uid = useId();
  const config = CHARACTER_CONFIGS[cliTool];
  const { color, accentColor, accessory, tool } = config;

  const bodyAnim = state === "idle" ? breatheAnimation : {};
  const leftArmAnim =
    state === "walking" ? walkArm : state === "working" ? workArm : {};
  const rightArmAnim = state === "walking" ? walkArmReverse : {};
  const leftLegAnim = state === "walking" ? walkLeg : {};
  const rightLegAnim = state === "walking" ? walkLegReverse : {};
  const toolAnim = state === "working" ? toolBob : {};

  const torsoLight = lighten(color, 18);
  const accentLight = lighten(accentColor, 15);

  return (
    <div
      className={`lego-character ${className}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div className="lego-character-shadow" />
      <svg
        viewBox="0 0 60 80"
        width={size}
        height={size * (80 / 60)}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`hd-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE066" />
            <stop offset="100%" stopColor="#E6B800" />
          </linearGradient>
          <linearGradient id={`ts-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={torsoLight} />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
          <linearGradient id={`lg-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={accentLight} />
            <stop offset="100%" stopColor={accentColor} />
          </linearGradient>
        </defs>

        <motion.g animate={bodyAnim}>
          <Accessory type={accessory} color={accentColor} uid={uid} />

          {/* Head with gradient */}
          <g>
            <rect
              x="16"
              y="18"
              width="28"
              height="24"
              rx="6"
              fill={`url(#hd-${uid})`}
            />
            {/* Head top highlight */}
            <rect
              x="16"
              y="18"
              width="28"
              height="5"
              rx="3"
              fill="rgba(255,255,255,0.12)"
            />
            {/* Eyes */}
            <circle cx="23" cy="28" r="2.2" fill="#1A1A2E" />
            <circle cx="37" cy="28" r="2.2" fill="#1A1A2E" />
            {/* Eye highlights */}
            <circle cx="22.3" cy="27.3" r="0.8" fill="rgba(255,255,255,0.5)" />
            <circle cx="36.3" cy="27.3" r="0.8" fill="rgba(255,255,255,0.5)" />
            {/* Smile */}
            <path
              d="M25 34 Q30 38 35 34"
              fill="none"
              stroke="#1A1A2E"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>

          {/* Torso with gradient */}
          <rect
            x="16"
            y="42"
            width="28"
            height="20"
            rx="3"
            fill={`url(#ts-${uid})`}
          />
          {/* Torso top highlight */}
          <rect
            x="16"
            y="42"
            width="28"
            height="3"
            rx="1.5"
            fill="rgba(255,255,255,0.1)"
          />
          {/* Center line detail */}
          <line
            x1="30"
            y1="48"
            x2="30"
            y2="58"
            stroke={accentColor}
            strokeWidth="2"
          />

          {/* Left arm */}
          <motion.g
            animate={leftArmAnim}
            style={{ originX: "16px", originY: "44px" }}
          >
            <rect
              x="6"
              y="42"
              width="10"
              height="16"
              rx="3"
              fill={`url(#ts-${uid})`}
            />
            <rect
              x="6"
              y="42"
              width="10"
              height="2.5"
              rx="1"
              fill="rgba(255,255,255,0.08)"
            />
            <circle cx="11" cy="60" r="4" fill={HAND_COLOR} />
            <circle
              cx="10"
              cy="59"
              r="1.5"
              fill={HAND_HIGHLIGHT}
              opacity="0.4"
            />
            <motion.g
              animate={toolAnim}
              style={{ originX: "11px", originY: "60px" }}
            >
              <g transform="translate(5, 56)">
                <Tool type={tool} color={accentColor} />
              </g>
            </motion.g>
          </motion.g>

          {/* Right arm */}
          <motion.g
            animate={rightArmAnim}
            style={{ originX: "44px", originY: "44px" }}
          >
            <rect
              x="44"
              y="42"
              width="10"
              height="16"
              rx="3"
              fill={`url(#ts-${uid})`}
            />
            <rect
              x="44"
              y="42"
              width="10"
              height="2.5"
              rx="1"
              fill="rgba(255,255,255,0.08)"
            />
            <circle cx="49" cy="60" r="4" fill={HAND_COLOR} />
            <circle
              cx="48"
              cy="59"
              r="1.5"
              fill={HAND_HIGHLIGHT}
              opacity="0.4"
            />
          </motion.g>

          {/* Left leg */}
          <motion.g
            animate={leftLegAnim}
            style={{ originX: "22px", originY: "62px" }}
          >
            <rect
              x="17"
              y="62"
              width="12"
              height="16"
              rx="2"
              fill={`url(#lg-${uid})`}
            />
            <rect
              x="17"
              y="62"
              width="12"
              height="2"
              rx="1"
              fill="rgba(255,255,255,0.08)"
            />
          </motion.g>
          {/* Right leg */}
          <motion.g
            animate={rightLegAnim}
            style={{ originX: "38px", originY: "62px" }}
          >
            <rect
              x="31"
              y="62"
              width="12"
              height="16"
              rx="2"
              fill={`url(#lg-${uid})`}
            />
            <rect
              x="31"
              y="62"
              width="12"
              height="2"
              rx="1"
              fill="rgba(255,255,255,0.08)"
            />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
};
