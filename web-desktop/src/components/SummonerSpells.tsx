import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Keyboard } from 'lucide-react';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { GameImage } from '@/components/ui/game-image';
import { ImageService, type GameImageData } from '@/services/ImageService';

interface SummonerSpell {
  id: string;
  name: string;
  cooldown: number; // in seconds
  isActive: boolean;
  endTime?: number;
}

const summonerSpells: SummonerSpell[] = [
  { id: 'SummonerFlash', name: 'Flash', cooldown: 300, isActive: false }, // 5 minutes
  { id: 'SummonerTeleport', name: 'Teleport', cooldown: 360, isActive: false }, // 6 minutes
  { id: 'SummonerBarrier', name: 'Barrier', cooldown: 180, isActive: false }, // 3 minutes
  { id: 'SummonerDot', name: 'Ignite', cooldown: 180, isActive: false }, // 3 minutes
  { id: 'SummonerHeal', name: 'Heal', cooldown: 240, isActive: false }, // 4 minutes
];

export function SummonerSpells() {
  const [playerSpells, setPlayerSpells] = useState<SummonerSpell[]>([]);
  const [enemySpells, setEnemySpells] = useState<SummonerSpell[]>([]);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [showHotkeys, setShowHotkeys] = useState(false);
  const [spellImages, setSpellImages] = useState<Map<string, GameImageData>>(new Map());

  useEffect(() => {
    // Initialize with Flash and Teleport for player
    setPlayerSpells([
      { ...summonerSpells[0], isActive: false }, // Flash
      { ...summonerSpells[1], isActive: false }, // Teleport
    ]);
    
    // Initialize with Flash and Ignite for enemy
    setEnemySpells([
      { ...summonerSpells[0], isActive: false }, // Flash
      { ...summonerSpells[3], isActive: false }, // Ignite
    ]);

    // Load spell images
    loadSpellImages();
    
    // Preload critical game images
    ImageService.preloadCriticalImages();
  }, []);

  const loadSpellImages = async () => {
    try {
      const images = await ImageService.getSummonerSpells();
      const imageMap = new Map<string, GameImageData>();
      
      images.forEach(img => {
        imageMap.set(img.name.toLowerCase(), img);
        imageMap.set(img.id.toLowerCase(), img);
      });
      
      setSpellImages(imageMap);
    } catch (error) {
      console.error('Failed to load spell images:', error);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Auto-reset expired timers
  useEffect(() => {
    setPlayerSpells(prev => prev.map(spell => {
      if (spell.isActive && spell.endTime && currentTime >= spell.endTime) {
        return { ...spell, isActive: false, endTime: undefined };
      }
      return spell;
    }));
    
    setEnemySpells(prev => prev.map(spell => {
      if (spell.isActive && spell.endTime && currentTime >= spell.endTime) {
        return { ...spell, isActive: false, endTime: undefined };
      }
      return spell;
    }));
  }, [currentTime]);

  useKeyboardShortcuts({
    onPlayerSpellUsed: (spellIndex) => {
      if (playerSpells[spellIndex]) {
        startCooldown(playerSpells[spellIndex].id, true);
      }
    },
    onEnemySpellUsed: (spellIndex) => {
      if (enemySpells[spellIndex]) {
        startCooldown(enemySpells[spellIndex].id, false);
      }
    }
  });

  const startCooldown = (spellId: string, isPlayer: boolean) => {
    const now = Date.now();
    const updateSpells = (prev: SummonerSpell[]) =>
      prev.map(spell =>
        spell.id === spellId
          ? { ...spell, isActive: true, endTime: now + (spell.cooldown * 1000) }
          : spell
      );

    if (isPlayer) {
      setPlayerSpells(updateSpells);
    } else {
      setEnemySpells(updateSpells);
    }
  };

  const resetCooldown = (spellId: string, isPlayer: boolean) => {
    const updateSpells = (prev: SummonerSpell[]) =>
      prev.map(spell =>
        spell.id === spellId
          ? { ...spell, isActive: false, endTime: undefined }
          : spell
      );

    if (isPlayer) {
      setPlayerSpells(updateSpells);
    } else {
      setEnemySpells(updateSpells);
    }
  };

  const getTimeRemaining = (endTime: number) => {
    const remaining = Math.max(0, endTime - currentTime);
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    return remaining > 0 ? `${minutes}:${seconds.toString().padStart(2, '0')}` : 'Ready!';
  };

  const getSpellImageUrl = (spellId: string, spellName: string): string => {
    const image = spellImages.get(spellId.toLowerCase()) || spellImages.get(spellName.toLowerCase());
    return image?.url || '/placeholder.svg';
  };

  const SpellTracker = ({ 
    spells, 
    title, 
    isPlayer, 
    titleColor 
  }: { 
    spells: SummonerSpell[]; 
    title: string; 
    isPlayer: boolean;
    titleColor: string;
  }) => (
    <div>
      <h3 className={`font-medium mb-2 ${titleColor}`}>{title}</h3>
      <div className="space-y-2">
        {spells.map((spell) => {
          const isReady = !spell.isActive || (spell.endTime && currentTime >= spell.endTime);
          const timeRemaining = spell.endTime ? spell.endTime - currentTime : 0;
          const isCloseToReady = timeRemaining > 0 && timeRemaining <= 10000; // 10 seconds
          
          return (
            <div
              key={`${isPlayer ? 'player' : 'enemy'}-${spell.id}`}
              className={`flex items-center justify-between p-2 rounded-lg border transition-all ${
                isReady
                  ? isPlayer 
                    ? 'border-success bg-success/20 glow-green' 
                    : 'border-destructive bg-destructive/20 glow-red'
                  : isCloseToReady
                  ? 'border-warning bg-warning/20 animate-pulse'
                  : 'border-border bg-muted/30'
              }`}
            >
              <div className="flex items-center gap-2">
                <GameImage
                  src={getSpellImageUrl(spell.id, spell.name)}
                  alt={spell.name}
                  size="sm"
                  glow={isReady}
                  className={`transition-colors ${
                    isReady ? (isPlayer ? 'border-success/50' : 'border-destructive/50') : 
                    isCloseToReady ? 'border-warning/50' :
                    'border-border opacity-60'
                  }`}
                />
                <span className="font-medium text-sm">{spell.name}</span>
              </div>
              
              <div className="flex items-center gap-2">
                {spell.isActive && spell.endTime && (
                  <div className="text-center">
                    <div className={`font-mono text-lg font-bold ${
                      isReady ? (isPlayer ? 'text-success' : 'text-destructive') : 
                      isCloseToReady ? 'text-warning' :
                      'text-muted-foreground'
                    }`}>
                      {isReady ? 'UP!' : getTimeRemaining(spell.endTime)}
                    </div>
                  </div>
                )}
                
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => startCooldown(spell.id, isPlayer)}
                    disabled={spell.isActive && !isReady}
                    className="min-w-[50px] h-8 text-xs"
                  >
                    Use
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => resetCooldown(spell.id, isPlayer)}
                    className="min-w-[50px] h-8 text-xs"
                  >
                    Reset
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <Card className="p-4 bg-gradient-to-br from-card to-card/50 border-primary/20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-primary">Summoner Spells</h2>
        <button
          onClick={() => setShowHotkeys(!showHotkeys)}
          className="p-1 text-muted-foreground hover:text-primary transition-colors"
          title="Show/Hide Hotkeys"
        >
          <Keyboard className="w-4 h-4" />
        </button>
      </div>
      
      {showHotkeys && (
        <div className="mb-4 p-2 bg-muted/50 rounded-md text-xs text-muted-foreground">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="font-semibold mb-1">Your Spells:</div>
              <div className="space-y-1">
                <div><kbd className="px-1 bg-background rounded">Q</kbd> First Spell</div>
                <div><kbd className="px-1 bg-background rounded">W</kbd> Second Spell</div>
              </div>
            </div>
            <div>
              <div className="font-semibold mb-1">Enemy Spells:</div>
              <div className="space-y-1">
                <div><kbd className="px-1 bg-background rounded">A</kbd> First Spell</div>
                <div><kbd className="px-1 bg-background rounded">S</kbd> Second Spell</div>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-4">
        <SpellTracker 
          spells={playerSpells} 
          title="Your Spells" 
          isPlayer={true}
          titleColor="text-success"
        />
        <SpellTracker 
          spells={enemySpells} 
          title="Enemy Spells" 
          isPlayer={false}
          titleColor="text-destructive"
        />
      </div>
    </Card>
  );
}