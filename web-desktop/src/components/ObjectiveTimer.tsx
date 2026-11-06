import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Crown, Zap, Shield, Keyboard } from 'lucide-react';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

interface Objective {
  id: string;
  name: string;
  icon: React.ElementType;
  respawnTime: number; // in seconds
  isActive: boolean;
  nextSpawn?: number;
}

const objectives: Objective[] = [
  { id: 'baron', name: 'Baron', icon: Crown, respawnTime: 420, isActive: false }, // 7 minutes
  { id: 'dragon', name: 'Dragon', icon: Zap, respawnTime: 300, isActive: false }, // 5 minutes
  { id: 'herald', name: 'Herald', icon: Shield, respawnTime: 480, isActive: false }, // 8 minutes
];

export function ObjectiveTimer() {
  const [objectiveStates, setObjectiveStates] = useState<Objective[]>(objectives);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [showHotkeys, setShowHotkeys] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const startTimer = (objectiveId: string) => {
    const now = Date.now();
    setObjectiveStates(prev =>
      prev.map(obj =>
        obj.id === objectiveId
          ? { ...obj, isActive: true, nextSpawn: now + (obj.respawnTime * 1000) }
          : obj
      )
    );
  };

  const resetTimer = (objectiveId: string) => {
    setObjectiveStates(prev =>
      prev.map(obj =>
        obj.id === objectiveId
          ? { ...obj, isActive: false, nextSpawn: undefined }
          : obj
      )
    );
  };

  const getTimeRemaining = (nextSpawn: number) => {
    const remaining = Math.max(0, nextSpawn - currentTime);
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Auto-reset expired timers
  useEffect(() => {
    setObjectiveStates(prev => 
      prev.map(obj => {
        if (obj.isActive && obj.nextSpawn && currentTime >= obj.nextSpawn) {
          return { ...obj, isActive: false, nextSpawn: undefined };
        }
        return obj;
      })
    );
  }, [currentTime]);

  useKeyboardShortcuts({
    onObjectiveDeath: startTimer
  });

  return (
    <Card className="p-4 bg-gradient-to-br from-card to-card/50 border-primary/20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-primary">Objective Timers</h2>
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
          <div className="grid grid-cols-3 gap-2 text-center">
            <div><kbd className="px-1 bg-background rounded">F1</kbd> Baron</div>
            <div><kbd className="px-1 bg-background rounded">F2</kbd> Dragon</div>
            <div><kbd className="px-1 bg-background rounded">F3</kbd> Herald</div>
          </div>
        </div>
      )}
      <div className="space-y-3">
        {objectiveStates.map((objective) => {
          const Icon = objective.icon;
          const isSpawned = objective.nextSpawn && currentTime >= objective.nextSpawn;
          const timeRemaining = objective.nextSpawn ? objective.nextSpawn - currentTime : 0;
          const isCloseToSpawn = timeRemaining > 0 && timeRemaining <= 30000; // 30 seconds
          
          return (
            <div
              key={objective.id}
              className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                isSpawned
                  ? 'border-success bg-success/20 animate-pulse glow-green'
                  : isCloseToSpawn
                  ? 'border-warning bg-warning/20 animate-pulse'
                  : objective.isActive
                  ? 'border-accent bg-accent/10'
                  : 'border-border bg-muted/30 hover:bg-muted/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-6 h-6 ${
                  isSpawned ? 'text-success' : 
                  isCloseToSpawn ? 'text-warning' : 
                  'text-foreground'
                }`} />
                <span className="font-semibold">{objective.name}</span>
              </div>
              
              <div className="flex items-center gap-3">
                {objective.isActive && objective.nextSpawn && (
                  <div className="text-center">
                    <div className={`font-mono text-2xl font-bold ${
                      isSpawned ? 'text-success' : 
                      isCloseToSpawn ? 'text-warning' : 
                      'text-accent'
                    }`}>
                      {isSpawned ? 'READY!' : getTimeRemaining(objective.nextSpawn)}
                    </div>
                    {isCloseToSpawn && !isSpawned && (
                      <div className="text-xs text-warning">Spawning soon!</div>
                    )}
                  </div>
                )}
                
                <div className="flex gap-1">
                  <Button
                    variant={objective.isActive ? "secondary" : "default"}
                    size="sm"
                    onClick={() => startTimer(objective.id)}
                    disabled={objective.isActive}
                    className={`${!objective.isActive ? 'bg-gradient-gold hover:shadow-gold' : ''} min-w-[60px]`}
                  >
                    Kill
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => resetTimer(objective.id)}
                    className="min-w-[60px]"
                  >
                    Reset
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}