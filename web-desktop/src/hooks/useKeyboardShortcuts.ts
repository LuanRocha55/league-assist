import { useEffect } from 'react';

interface KeyboardShortcutHandlers {
  onObjectiveDeath?: (objectiveId: string) => void;
  onPlayerSpellUsed?: (spellIndex: number) => void;
  onEnemySpellUsed?: (spellIndex: number) => void;
  onEnemyDeath?: (roleIndex: number) => void;
}

export function useKeyboardShortcuts({
  onObjectiveDeath,
  onPlayerSpellUsed,
  onEnemySpellUsed,
  onEnemyDeath
}: KeyboardShortcutHandlers) {
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // Ignore if typing in input fields
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      const key = event.key.toLowerCase();
      
      // Objective timers (F1-F3)
      if (onObjectiveDeath) {
        switch (key) {
          case 'f1':
            event.preventDefault();
            onObjectiveDeath('baron');
            break;
          case 'f2':
            event.preventDefault();
            onObjectiveDeath('dragon');
            break;
          case 'f3':
            event.preventDefault();
            onObjectiveDeath('herald');
            break;
        }
      }

      // Player summoner spells (Q/W)
      if (onPlayerSpellUsed) {
        switch (key) {
          case 'q':
            event.preventDefault();
            onPlayerSpellUsed(0);
            break;
          case 'w':
            event.preventDefault();
            onPlayerSpellUsed(1);
            break;
        }
      }

      // Enemy summoner spells (A/S)
      if (onEnemySpellUsed) {
        switch (key) {
          case 'a':
            event.preventDefault();
            onEnemySpellUsed(0);
            break;
          case 's':
            event.preventDefault();
            onEnemySpellUsed(1);
            break;
        }
      }

      // Enemy deaths (1-5)
      if (onEnemyDeath) {
        const numKey = parseInt(key);
        if (numKey >= 1 && numKey <= 5) {
          event.preventDefault();
          onEnemyDeath(numKey - 1);
        }
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [onObjectiveDeath, onPlayerSpellUsed, onEnemySpellUsed, onEnemyDeath]);
}