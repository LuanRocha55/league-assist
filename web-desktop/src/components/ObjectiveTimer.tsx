import { useEffect, useState } from 'react';
import { Crown, Flame } from 'lucide-react';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { RESPAWNS } from '@/data/objectives';
import { formatClock } from '@/context/GameClock';

const ICONS = { baron: Crown, dragon: Flame } as const;

export function ObjectiveTimer({ compact = false }: { compact?: boolean }) {
  const [nextSpawn, setNextSpawn] = useState<Record<string, number | undefined>>({});
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  const killed = (id: string) => {
    const o = RESPAWNS.find((r) => r.id === id);
    if (o) setNextSpawn((p) => ({ ...p, [id]: Date.now() + o.respawn * 1000 }));
  };
  const clear = (id: string) => setNextSpawn((p) => ({ ...p, [id]: undefined }));

  useKeyboardShortcuts({ onObjectiveDeath: killed });

  return (
    <section className={`panel ${compact ? 'p-3' : 'p-5'}`} aria-labelledby="titulo-objetivos">
      <h2 id="titulo-objetivos" className="panel-title">Renascimento de objetivos</h2>
      {!compact && <p className="text-xs text-muted-foreground mt-1">Marque quando o objetivo morrer para contar o tempo até ele voltar.</p>}

      <ul className="mt-4 space-y-2">
        {RESPAWNS.map((o) => {
          const Icon = ICONS[o.id];
          const at = nextSpawn[o.id];
          const remaining = at ? Math.ceil((at - now) / 1000) : null;
          const ready = remaining !== null && remaining <= 0;
          const soon = remaining !== null && remaining > 0 && remaining <= 30;
          const counting = remaining !== null && !ready;

          return (
            <li
              key={o.id}
              className={`flex items-center gap-3 px-3 py-2.5 border transition ${
                ready ? 'border-accent bg-accent/10 glow-blue' : soon ? 'border-warning/70 bg-warning/10' : 'border-border bg-background/40'
              }`}
            >
              <kbd className="keycap">{o.key}</kbd>
              <Icon className={`w-5 h-5 ${ready ? 'text-accent' : 'text-primary'}`} aria-hidden />
              <span className="flex-1 font-medium">{o.name}</span>

              <span className={`num text-2xl min-w-[4.5rem] text-right ${ready ? 'text-accent' : soon ? 'text-warning' : counting ? 'text-foreground' : 'text-muted-foreground/50'}`}>
                {ready ? 'Vivo' : counting ? formatClock(remaining!) : formatClock(o.respawn)}
              </span>

              {counting || ready ? (
                <button onClick={() => clear(o.id)} className="text-xs px-3 h-8 border border-border text-muted-foreground hover:text-foreground transition">
                  {ready ? 'Ok' : 'Cancelar'}
                </button>
              ) : (
                <button onClick={() => killed(o.id)} className="text-xs px-3 h-8 border border-primary/60 text-primary hover:bg-primary/10 transition">
                  Morreu
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
