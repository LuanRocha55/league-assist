import { Play, RotateCcw } from 'lucide-react';
import { formatClock, useGameClock } from '@/context/GameClock';
import { FIRST_SPAWNS } from '@/data/objectives';

export function GameTimer({ compact = false }: { compact?: boolean }) {
  const { elapsed, running, start, reset, adjust } = useGameClock();

  const upcoming = FIRST_SPAWNS.filter((o) => o.at > elapsed);

  return (
    <section className={`panel ${compact ? 'p-3' : 'p-5'}`} aria-labelledby="titulo-partida">
      <div className="flex items-center justify-between">
        <h2 id="titulo-partida" className="panel-title">Partida</h2>
        {running ? (
          <button onClick={reset} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition">
            <RotateCcw className="w-3.5 h-3.5" /> Zerar
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex items-end justify-between gap-4">
        <div
          className={`num leading-none ${compact ? 'text-4xl' : 'text-6xl'} ${running ? 'text-foreground' : 'text-muted-foreground/60'}`}
          aria-live="off"
        >
          {formatClock(elapsed)}
        </div>
        {!running ? (
          <button onClick={start} className="btn-gold !h-10 !px-4">
            <Play className="w-4 h-4" /> Começar
          </button>
        ) : (
          <div className="flex items-center gap-1" aria-label="Ajustar relógio">
            <button onClick={() => adjust(-10)} className="keycap !h-8 hover:border-primary" title="Atrasar 10 segundos">−10s</button>
            <button onClick={() => adjust(10)} className="keycap !h-8 hover:border-primary" title="Adiantar 10 segundos">+10s</button>
          </div>
        )}
      </div>

      {!compact && (
        <div className="mt-5 border-t border-border pt-4">
          <p className="text-xs text-muted-foreground mb-2">
            {running ? 'Próximos objetivos' : 'Comece junto com o relógio do jogo; ajuste com ±10s se precisar.'}
          </p>
          {running && (
            <ul className="space-y-1.5">
              {upcoming.length === 0 && <li className="text-sm text-muted-foreground">Todos os objetivos já nasceram.</li>}
              {upcoming.map((o) => (
                <li key={o.id} className="flex justify-between text-sm">
                  <span>{o.name}</span>
                  <span className="tabular text-primary">em {formatClock(o.at - elapsed)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
