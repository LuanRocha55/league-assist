import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Minus, Users, Target, TrendingUp, Keyboard } from 'lucide-react';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

interface PlayerStats {
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
  gold: number;
}

export function GameStats() {
  const [playerStats, setPlayerStats] = useState<PlayerStats>({
    kills: 0,
    deaths: 0,
    assists: 0,
    cs: 0,
    gold: 0
  });

  const [enemyDeaths, setEnemyDeaths] = useState<Record<string, number>>({
    top: 0,
    jungle: 0,
    mid: 0,
    adc: 0,
    support: 0
  });

  const [showHotkeys, setShowHotkeys] = useState(false);
  
  const enemyRoles = ['top', 'jungle', 'mid', 'adc', 'support'];

  const updateStat = (stat: keyof PlayerStats, increment: boolean) => {
    setPlayerStats(prev => ({
      ...prev,
      [stat]: Math.max(0, prev[stat] + (increment ? 1 : -1))
    }));
  };

  const updateEnemyDeath = (role: string, increment: boolean) => {
    setEnemyDeaths(prev => ({
      ...prev,
      [role]: Math.max(0, prev[role] + (increment ? 1 : -1))
    }));
  };

  useKeyboardShortcuts({
    onEnemyDeath: (roleIndex) => {
      if (enemyRoles[roleIndex]) {
        updateEnemyDeath(enemyRoles[roleIndex], true);
      }
    }
  });

  const kda = playerStats.deaths === 0 
    ? (playerStats.kills + playerStats.assists).toFixed(1)
    : ((playerStats.kills + playerStats.assists) / playerStats.deaths).toFixed(1);

  const csPerMinute = playerStats.cs / Math.max(1, 15); // Assuming 15 minutes for demo

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      {/* Player Stats */}
      <Card className="p-4 bg-gradient-to-br from-card to-card/50 border-primary/20">
        <h2 className="text-xl font-bold mb-4 text-success">Your Performance</h2>
        
        <div className="space-y-6">
          {/* KDA */}
          <div className="grid grid-cols-3 gap-4">
            {(['kills', 'deaths', 'assists'] as const).map((stat) => (
              <div key={stat} className="text-center">
                <label className="block text-sm font-medium text-muted-foreground mb-2 capitalize">
                  {stat}
                </label>
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateStat(stat, false)}
                    className="w-8 h-8 p-0"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className={`text-2xl font-bold w-12 ${
                    stat === 'kills' ? 'text-success' : 
                    stat === 'deaths' ? 'text-destructive' : 
                    'text-accent'
                  }`}>
                    {playerStats[stat]}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateStat(stat, true)}
                    className="w-8 h-8 p-0"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* CS and Gold */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">
                CS (Creep Score)
              </label>
              <Input
                type="number"
                value={playerStats.cs}
                onChange={(e) => setPlayerStats(prev => ({ ...prev, cs: Math.max(0, parseInt(e.target.value) || 0) }))}
                className="text-center text-lg"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {csPerMinute.toFixed(1)} CS/min
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">
                Gold
              </label>
              <Input
                type="number"
                value={playerStats.gold}
                onChange={(e) => setPlayerStats(prev => ({ ...prev, gold: Math.max(0, parseInt(e.target.value) || 0) }))}
                className="text-center text-lg"
              />
            </div>
          </div>

          {/* KDA Display */}
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <span className="text-lg font-semibold">KDA Ratio</span>
            </div>
            <span className="text-3xl font-bold text-primary">{kda}</span>
          </div>
        </div>
      </Card>

      {/* Enemy Death Tracker */}
      <Card className="p-4 bg-gradient-to-br from-card to-card/50 border-primary/20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-destructive">Enemy Deaths</h2>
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
            <div className="grid grid-cols-5 gap-1 text-center">
              <div><kbd className="px-1 bg-background rounded">1</kbd><br/>Top</div>
              <div><kbd className="px-1 bg-background rounded">2</kbd><br/>Jung</div>
              <div><kbd className="px-1 bg-background rounded">3</kbd><br/>Mid</div>
              <div><kbd className="px-1 bg-background rounded">4</kbd><br/>ADC</div>
              <div><kbd className="px-1 bg-background rounded">5</kbd><br/>Supp</div>
            </div>
          </div>
        )}
        
        <div className="space-y-4">
          {Object.entries(enemyDeaths).map(([role, deaths]) => (
            <div
              key={role}
              className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border"
            >
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-foreground" />
                <span className="font-medium capitalize text-foreground">{role}</span>
              </div>
              
              <div className="flex items-center gap-3">
                <Badge variant={deaths > 3 ? "destructive" : "outline"}>
                  {deaths} deaths
                </Badge>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateEnemyDeath(role, false)}
                    className="w-8 h-8 p-0"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="enemy"
                    size="sm"
                    onClick={() => updateEnemyDeath(role, true)}
                    className="w-8 h-8 p-0"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-muted/30 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold">Total Enemy Deaths:</span>
            <span className="text-2xl font-bold text-destructive">
              {Object.values(enemyDeaths).reduce((sum, deaths) => sum + deaths, 0)}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}