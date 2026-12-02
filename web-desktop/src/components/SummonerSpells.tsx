import { useEffect, useState } from 'react';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { ImageService, type GameImageData } from '@/services/ImageService';
import { formatClock } from '@/context/GameClock';

/** Feitiços disponíveis no Summoner's Rift. Nome e recarga reais vêm do Data Dragon (pt_BR) quando há internet. */
const SPELLS = [
  { id: 'SummonerFlash', name: 'Flash', cooldown: 300 },
  { id: 'SummonerTeleport', name: 'Teleporte', cooldown: 360 },
  { id: 'SummonerDot', name: 'Incendiar', cooldown: 180 },
  { id: 'SummonerHeal', name: 'Curar', cooldown: 240 },
  { id: 'SummonerBarrier', name: 'Barreira', cooldown: 180 },
  { id: 'SummonerExhaust', name: 'Exaustão', cooldown: 240 },
  { id: 'SummonerHaste', name: 'Fantasma', cooldown: 240 },
  { id: 'SummonerBoost', name: 'Purificar', cooldown: 240 },
  { id: 'SummonerSmite', name: 'Golpear', cooldown: 15 },
];

type Side = 'player' | 'enemy';
interface Slot { spellId: string; readyAt?: number }

const DEFAULTS: Record<Side, Slot[]> = {
  player: [{ spellId: 'SummonerFlash' }, { spellId: 'SummonerTeleport' }],
  enemy: [{ spellId: 'SummonerFlash' }, { spellId: 'SummonerDot' }],
};
const KEYS: Record<Side, string[]> = { player: ['Q', 'W'], enemy: ['A', 'S'] };
const STORAGE_KEY = 'league-assist:feiticos';

function loadSlots(): Record<Side, Slot[]> {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved?.player?.length === 2 && saved?.enemy?.length === 2) {
      // Recargas em andamento não sobrevivem a um recarregamento da página
      const strip = (s: Slot[]) => s.map(({ spellId }) => ({ spellId: SPELLS.some((x) => x.id === spellId) ? spellId : 'SummonerFlash' }));
      return { player: strip(saved.player), enemy: strip(saved.enemy) };
    }
  } catch { /* usa o padrão */ }
  return DEFAULTS;
}

function SpellIcon({ url, name, dim }: { url?: string; name: string; dim: boolean }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);
  const cls = `w-10 h-10 shrink-0 border border-primary/40 transition ${dim ? 'grayscale opacity-50' : ''}`;
  if (!url || failed) {
    return <div className={`${cls} grid place-items-center bg-secondary font-display text-lg text-primary`} aria-hidden>{name[0]}</div>;
  }
  return <img src={url} alt="" className={cls} onError={() => setFailed(true)} draggable={false} />;
}

export function SummonerSpells({ compact = false }: { compact?: boolean }) {
  const [slots, setSlots] = useState(loadSlots);
  const [remote, setRemote] = useState<Map<string, GameImageData>>(new Map());
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    ImageService.getSummonerSpells()
      .then((list) => setRemote(new Map(list.filter((s) => s.url).map((s) => [s.id, s]))))
      .catch(() => {});
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
  }, [slots]);

  const info = (spellId: string) => {
    const base = SPELLS.find((s) => s.id === spellId) ?? SPELLS[0];
    const r = remote.get(spellId);
    return { name: r?.name || base.name, cooldown: r?.cooldown || base.cooldown, url: r?.url };
  };

  const update = (side: Side, i: number, patch: Partial<Slot>) =>
    setSlots((p) => ({ ...p, [side]: p[side].map((s, j) => (j === i ? { ...s, ...patch } : s)) }));

  const use = (side: Side, i: number) => {
    const s = slots[side][i];
    if (!s) return;
    update(side, i, { readyAt: Date.now() + info(s.spellId).cooldown * 1000 });
  };

  useKeyboardShortcuts({
    onPlayerSpellUsed: (i) => use('player', i),
    onEnemySpellUsed: (i) => use('enemy', i),
  });

  const renderColumn = (side: Side, title: string, tone: string) => (
    <div>
      <h3 className={`text-sm font-semibold mb-2 ${tone}`} style={{ fontFamily: 'inherit', letterSpacing: 0 }}>{title}</h3>
      <ul className="space-y-2">
        {slots[side].map((slot, i) => {
          const sp = info(slot.spellId);
          const remaining = slot.readyAt ? Math.ceil((slot.readyAt - now) / 1000) : 0;
          const cooling = remaining > 0;
          const soon = cooling && remaining <= 10;
          return (
            <li key={i} className={`flex items-center gap-2.5 p-2 border transition ${soon ? 'border-warning/70 bg-warning/10' : cooling ? 'border-border bg-background/60' : 'border-border bg-background/30'}`}>
              <button onClick={() => (cooling ? update(side, i, { readyAt: undefined }) : use(side, i))} className="relative" title={cooling ? 'Cancelar recarga' : 'Marcar como usado'}>
                <SpellIcon url={sp.url} name={sp.name} dim={cooling} />
                <kbd className="keycap !h-5 !min-w-[1.25rem] !text-[10px] absolute -bottom-1.5 -right-1.5">{KEYS[side][i]}</kbd>
              </button>
              <div className="flex-1 min-w-0">
                <select
                  aria-label={`Feitiço ${i + 1} (${title})`}
                  value={slot.spellId}
                  onChange={(e) => update(side, i, { spellId: e.target.value, readyAt: undefined })}
                  className="w-full bg-transparent text-sm font-medium text-foreground outline-none cursor-pointer truncate"
                >
                  {SPELLS.map((s) => (
                    <option key={s.id} value={s.id} className="bg-card">{info(s.id).name}</option>
                  ))}
                </select>
                <div className="text-[11px] text-muted-foreground tabular">recarga {formatClock(sp.cooldown)}</div>
              </div>
              <span className={`num text-xl min-w-[3.5rem] text-right ${soon ? 'text-warning' : cooling ? 'text-foreground' : side === 'player' ? 'text-accent' : 'text-destructive'}`}>
                {cooling ? formatClock(remaining) : 'Pronto'}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <section className={`panel ${compact ? 'p-3' : 'p-5'}`} aria-labelledby="titulo-feiticos">
      <h2 id="titulo-feiticos" className="panel-title">Feitiços de invocador</h2>
      {!compact && <p className="text-xs text-muted-foreground mt-1">Clique no ícone (ou use a tecla) quando o feitiço for usado. Troque o feitiço pelo nome.</p>}
      <div className={`mt-4 grid gap-4 ${compact ? '' : 'md:grid-cols-2'}`}>
        {renderColumn('player', 'Seus', 'text-accent')}
        {renderColumn('enemy', 'Do adversário de rota', 'text-destructive')}
      </div>
    </section>
  );
}
