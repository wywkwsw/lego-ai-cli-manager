import type { CliTool } from '@ai-cli-manager/shared';
import { motion } from 'framer-motion';
import { LegoCharacter, type CharacterState } from './LegoCharacter';
import { CHARACTER_CONFIGS } from './characters';

interface GalleryCharacter {
  cliTool: CliTool;
  state: CharacterState;
  sessionId?: string;
}

interface CharacterGalleryProps {
  characters: GalleryCharacter[];
  onCharacterClick?: (cliTool: CliTool, sessionId?: string) => void;
}

export const CharacterGallery = ({
  characters,
  onCharacterClick,
}: CharacterGalleryProps) => {
  return (
    <motion.div
      className="flex items-end gap-5 px-2 py-3"
      layout
    >
      {characters.map((ch) => {
        const config = CHARACTER_CONFIGS[ch.cliTool];
        const isActive = ch.state !== 'idle';

        return (
          <motion.div
            key={ch.sessionId ?? ch.cliTool}
            className="relative flex flex-col items-center gap-1.5"
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          >
            {isActive && (
              <motion.div
                className="absolute -bottom-1 h-3 w-12 rounded-full opacity-50"
                style={{ background: config.color }}
                animate={{
                  scale: [1, 1.25, 1],
                  opacity: [0.4, 0.2, 0.4],
                }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
            <LegoCharacter
              cliTool={ch.cliTool}
              state={ch.state}
              size={48}
              onClick={
                onCharacterClick
                  ? () => onCharacterClick(ch.cliTool, ch.sessionId)
                  : undefined
              }
            />
            <span
              className="text-[10px] font-semibold tracking-wide"
              style={{ color: config.color }}
            >
              {config.name}
            </span>
          </motion.div>
        );
      })}
    </motion.div>
  );
};
