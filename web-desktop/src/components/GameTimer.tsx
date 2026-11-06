import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Clock } from 'lucide-react';

export function GameTimer() {
  const [gameStartTime, setGameStartTime] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const startGame = () => {
    setGameStartTime(Date.now());
  };

  const resetGame = () => {
    setGameStartTime(null);
  };

  const getGameTime = () => {
    if (!gameStartTime) return '00:00';
    
    const elapsed = Math.floor((currentTime - gameStartTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const getNextObjectives = () => {
    if (!gameStartTime) return [];
    
    const elapsed = Math.floor((currentTime - gameStartTime) / 1000);
    const objectives = [];
    
    // First dragon spawns at 5:00
    if (elapsed < 300) {
      objectives.push({ name: 'First Dragon', time: 300 - elapsed });
    }
    
    // Herald spawns at 8:00
    if (elapsed < 480) {
      objectives.push({ name: 'Herald', time: 480 - elapsed });
    }
    
    // Baron spawns at 20:00
    if (elapsed < 1200) {
      objectives.push({ name: 'Baron', time: 1200 - elapsed });
    }
    
    return objectives.sort((a, b) => a.time - b.time).slice(0, 2);
  };

  return (
    <Card className="p-4 bg-gradient-to-br from-card to-card/50 border-primary/20">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-primary">Game Timer</h3>
        </div>
        <div className="flex gap-2">
          {!gameStartTime ? (
            <button
              onClick={startGame}
              className="px-3 py-1 text-sm bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              Start Game
            </button>
          ) : (
            <button
              onClick={resetGame}
              className="px-3 py-1 text-sm bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90 transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>
      
      <div className="text-center">
        <div className="text-3xl font-mono font-bold text-foreground mb-2">
          {getGameTime()}
        </div>
        
        {gameStartTime && (
          <div className="space-y-1">
            {getNextObjectives().map((obj, index) => (
              <div key={index} className="text-sm text-muted-foreground flex justify-between">
                <span>{obj.name}</span>
                <span className="font-mono">
                  {Math.floor(obj.time / 60)}:{(obj.time % 60).toString().padStart(2, '0')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}