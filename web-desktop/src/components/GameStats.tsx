import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useGameClock } from '@/context/GameClock';

interface PlayerStats {
  kills: number;
  deaths: number;
  assists: number;
  cs: number;
}

const ROLES = [
  { id: 'top', name: 'Topo', key: '1' },
  { id: 'jungle', name: 'Selva', key: '2' },
  { id: 'mid', name: 'Meio', key: '3' },
  { id: 'adc', name: 'Atirador', key: '4' },
  { id: 'support', name: 'Suporte', key: '5' },
] as const;

const STAT_LABELS = { kills: 'Abates', deaths: 'Mortes', assists: 'Assist.' } as const;

function Stepper({ value, onChange, label, tone }: { value: number; onChange: (v: number) => void; label: string; tone: string }) {
  return (
    <div className="text-center">
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <div className="flex items-center justify-center gap-1.5">
        <button className="w-7 h-7 grid place-items-center border border-border text-muted-foreground hover:text-foreground hover:border-primary/60 transition" onClick={() => onChange(Math.max(0, value - 1))} aria-label={`Diminuir ${label}`}>
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className={`num text-3xl w-10 ${tone}`}>{value}</span>
        <button className="w-7 h-7 grid place-items-center border border-border text-muted-foreground hover:text-foreground hover:border-primary/60 transition" onClick={() => onChange(value + 1)} aria-label={`Aumentar ${label}`}>
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export function GameStats() {
  const { elapsed } = useGameClock();
  const [stats, setStats] = useState<PlayerStats>({ kills: 0, deaths: 0, assists: 0, cs: 0 });
  const [enemyDeaths, setEnemyDeaths] = useState<Record<string, number>>({ top: 0, jungle: 0, mid: 0, adc: 0, support: 0 });

  const set = (k: keyof PlayerStats) => (v: number) => setStats((p) => ({ ...p, [k]: v }));
  const bumpEnemy = (role: string, delta: number) =>
    setEnemyDeaths((p) => ({ ...p, [role]: Math.max(0, p[role] + delta) }));

  useKeyboardShortcuts({
    onEnemyDeath: (i) => { if (ROLES[i]) bumpEnemy(ROLES[i].id, 1); },
  });

  const kda = stats.deaths === 0 ? stats.kills + stats.assists : (stats.kills + stats.assists) / stats.deaths;
  const minutes = elapsed / 60;
  const csPerMin = minutes >= 1 ? (stats.cs / minutes).toFixed(1) : '–';
  const totalEnemy = Object.values(enemyDeaths).reduce((a, b) => a + b, 0);

  return (
    <div className="grid lg:grid-cols-2 gap-4 h-full">
      <section className="panel p-5" aria-labelledby="titulo-desempenho">
        <h2 id="titulo-desempenho" className="panel-title">Seu desempenho</h2>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <Stepper label={STAT_LABELS.kills} value={stats.kills} onChange={set('kills')} tone="text-accent" />
          <Stepper label={STAT_LABELS.deaths} value={stats.deaths} onChange={set('deaths')} tone="text-destructive" />
          <Stepper label={STAT_LABELS.assists} value={stats.assists} onChange={set('assists')} tone="text-foreground" />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
          <div>
            <div className="text-xs text-muted-foreground">KDA</div>
            <div className="num text-3xl text-primary">{kda.toFixed(1)}</div>
          </div>
          <div>
            <label htmlFor="cs" className="text-xs text-muted-foreground">Farm (CS)</label>
            <div className="flex items-baseline gap-2">
              <input
                id="cs"
                type="number"
                min={0}
                inputMode="numeric"
                value={stats.cs}
                onChange={(e) => set('cs')(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-20 bg-input border border-border px-2 py-1 num text-2xl text-foreground focus:border-primary outline-none"
              />
              <span className="text-xs text-muted-foreground tabular">{csPerMin}/min</span>
            </div>
          </div>
        </div>
      </section>

      <section className="panel p-5" aria-labelledby="titulo-inimigos">
        <div className="flex items-baseline justify-between">
          <h2 id="titulo-inimigos" className="panel-title">Mortes inimigas</h2>
          <span className="text-sm text-muted-foreground">
            Total <span className="num text-xl text-destructive ml-1">{totalEnemy}</span>
          </span>
        </div>

        <ul className="mt-4 space-y-1.5">
          {ROLES.map((r) => {
            const n = enemyDeaths[r.id];
            return (
              <li key={r.id} className="flex items-center gap-3 py-1">
                <kbd className="keycap">{r.key}</kbd>
                <span className="flex-1 text-sm">{r.name}</span>
                <span className={`num text-xl w-8 text-right ${n > 0 ? 'text-destructive' : 'text-muted-foreground/60'}`}>{n}</span>
                <div className="flex gap-1">
                  <button className="w-7 h-7 grid place-items-center border border-border text-muted-foreground hover:text-foreground transition" onClick={() => bumpEnemy(r.id, -1)} aria-label={`Diminuir mortes do ${r.name}`}>
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button className="w-7 h-7 grid place-items-center border border-destructive/60 bg-destructive/15 text-destructive hover:bg-destructive/25 transition" onClick={() => bumpEnemy(r.id, 1)} aria-label={`Somar morte do ${r.name}`}>
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
