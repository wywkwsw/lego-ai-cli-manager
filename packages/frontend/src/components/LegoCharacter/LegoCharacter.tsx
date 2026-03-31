import type { CliTool } from '@ai-cli-manager/shared';
import { motion } from 'framer-motion';
import { CHARACTER_CONFIGS } from './characters';
import './LegoCharacter.css';

export type CharacterState = 'idle' | 'walking' | 'working';

interface LegoCharacterProps {
  cliTool: CliTool;
  state: CharacterState;
  size?: number;
  onClick?: () => void;
  className?: string;
}

const HAND_COLOR = '#FFCD00';

function Accessory({ type, color }: { type: string; color: string }) {
  switch (type) {
    case 'hardhat':
      return (
        <g>
          <rect x="16" y="6" width="28" height="10" rx="3" fill={color} />
          <rect x="12" y="14" width="36" height="4" rx="2" fill={color} />
        </g>
      );
    case 'goggles':
      return (
        <g>
          <rect x="16" y="10" width="28" height="8" rx="3" fill={color} />
          <circle cx="24" cy="14" r="5" fill="#334155" stroke={color} strokeWidth="1.5" />
          <circle cx="36" cy="14" r="5" fill="#334155" stroke={color} strokeWidth="1.5" />
          <line x1="29" y1="14" x2="31" y2="14" stroke={color} strokeWidth="1.5" />
          <circle cx="24" cy="14" r="2" fill="#60A5FA" opacity="0.6" />
          <circle cx="36" cy="14" r="2" fill="#60A5FA" opacity="0.6" />
        </g>
      );
    case 'wizard-hat':
      return (
        <g>
          <polygon points="30,0 14,18 46,18" fill={color} />
          <rect x="12" y="16" width="36" height="4" rx="2" fill={color} />
          <circle cx="30" cy="5" r="2" fill="#FFD700" />
        </g>
      );
    case 'cap':
      return (
        <g>
          <rect x="16" y="10" width="28" height="8" rx="4" fill={color} />
          <rect x="12" y="16" width="20" height="3" rx="1.5" fill={color} />
        </g>
      );
    default:
      return null;
  }
}

function Tool({ type, color }: { type: string; color: string }) {
  switch (type) {
    case 'hammer':
      return (
        <g>
          <rect x="0" y="0" width="3" height="14" rx="1" fill="#8B6914" />
          <rect x="-3" y="-2" width="9" height="5" rx="1" fill={color} />
        </g>
      );
    case 'beaker':
      return (
        <g>
          <rect x="0" y="0" width="6" height="10" rx="1" fill="#E0E7FF" opacity="0.8" />
          <rect x="-1" y="0" width="8" height="3" rx="1" fill="#E0E7FF" />
          <rect x="1" y="4" width="4" height="4" rx="0.5" fill="#60A5FA" opacity="0.6" />
        </g>
      );
    case 'wand':
      return (
        <g>
          <rect x="1" y="0" width="2.5" height="16" rx="1" fill="#8B6914" />
          <circle cx="2.25" cy="0" r="3" fill="#FFD700" />
          <circle cx="2.25" cy="0" r="1.5" fill="#FEF3C7" />
        </g>
      );
    case 'wrench':
      return (
        <g>
          <rect x="1" y="2" width="2.5" height="12" rx="1" fill={color} />
          <path d="M-1,0 Q2.25,-3 5.5,0 L4.5,2 Q2.25,0 0,2 Z" fill={color} />
        </g>
      );
    default:
      return null;
  }
}

const breatheAnimation = {
  y: [0, -1.5, 0],
  transition: { duration: 2.5, repeat: Infinity, ease: 'easeInOut' },
};

const walkArm = {
  rotate: [0, 25, 0, -25, 0],
  transition: { duration: 0.6, repeat: Infinity, ease: 'easeInOut' },
};

const walkLeg = {
  rotate: [0, -20, 0, 20, 0],
  transition: { duration: 0.6, repeat: Infinity, ease: 'easeInOut' },
};

const walkArmReverse = {
  rotate: [0, -25, 0, 25, 0],
  transition: { duration: 0.6, repeat: Infinity, ease: 'easeInOut' },
};

const walkLegReverse = {
  rotate: [0, 20, 0, -20, 0],
  transition: { duration: 0.6, repeat: Infinity, ease: 'easeInOut' },
};

const workArm = {
  rotate: [0, -30, -10, -30, 0],
  transition: { duration: 0.8, repeat: Infinity, ease: 'easeInOut' },
};

const toolBob = {
  y: [0, -4, 0],
  transition: { duration: 0.8, repeat: Infinity, ease: 'easeInOut' },
};

export const LegoCharacter = ({
  cliTool,
  state,
  size = 60,
  onClick,
  className = '',
}: LegoCharacterProps) => {
  const config = CHARACTER_CONFIGS[cliTool];
  const { color, accentColor, accessory, tool } = config;

  const bodyAnim = state === 'idle' ? breatheAnimation : {};
  const leftArmAnim = state === 'walking' ? walkArm : state === 'working' ? workArm : {};
  const rightArmAnim = state === 'walking' ? walkArmReverse : {};
  const leftLegAnim = state === 'walking' ? walkLeg : {};
  const rightLegAnim = state === 'walking' ? walkLegReverse : {};
  const toolAnim = state === 'working' ? toolBob : {};

  return (
    <div
      className={`lego-character ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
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
        <motion.g animate={bodyAnim}>
          <Accessory type={accessory} color={accentColor} />

          <g>
            <rect x="16" y="18" width="28" height="24" rx="6" fill="#FFCD00" />
            <circle cx="23" cy="28" r="2.2" fill="#1A1A2E" />
            <circle cx="37" cy="28" r="2.2" fill="#1A1A2E" />
            <path
              d="M25 34 Q30 38 35 34"
              fill="none"
              stroke="#1A1A2E"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>

          <rect x="16" y="42" width="28" height="20" rx="3" fill={color} />
          <line x1="30" y1="48" x2="30" y2="58" stroke={accentColor} strokeWidth="2" />

          <motion.g
            animate={leftArmAnim}
            style={{ originX: '16px', originY: '44px' }}
          >
            <rect x="6" y="42" width="10" height="16" rx="3" fill={color} />
            <circle cx="11" cy="60" r="4" fill={HAND_COLOR} />
            <motion.g
              animate={toolAnim}
              style={{ originX: '11px', originY: '60px' }}
            >
              <g transform="translate(5, 56)">
                <Tool type={tool} color={accentColor} />
              </g>
            </motion.g>
          </motion.g>

          <motion.g
            animate={rightArmAnim}
            style={{ originX: '44px', originY: '44px' }}
          >
            <rect x="44" y="42" width="10" height="16" rx="3" fill={color} />
            <circle cx="49" cy="60" r="4" fill={HAND_COLOR} />
          </motion.g>

          <motion.g
            animate={leftLegAnim}
            style={{ originX: '22px', originY: '62px' }}
          >
            <rect x="17" y="62" width="12" height="16" rx="2" fill={accentColor} />
          </motion.g>
          <motion.g
            animate={rightLegAnim}
            style={{ originX: '38px', originY: '62px' }}
          >
            <rect x="31" y="62" width="12" height="16" rx="2" fill={accentColor} />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
};
