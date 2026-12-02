import { useEffect, useMemo, useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { getChampion, getChampions, translateTag, type ChampionDetail, type ChampionSummary } from '@/services/ChampionService';

const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

function Img({ src, className, label }: { src: string; className: string; label: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className={`${className} grid place-items-center bg-secondary font-display text-primary`} aria-hidden>{label[0]}</div>;
  return <img src={src} alt="" className={className} onError={() => setFailed(true)} draggable={false} />;
}

export function ChampionLookup({ compact = false }: { compact?: boolean }) {
  const [list, setList] = useState<ChampionSummary[]>([]);
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState<ChampionDetail | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'notfound'>('idle');

  useEffect(() => {
    getChampions().then(setList).catch(() => setStatus('error'));
  }, []);

  const matches = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];
    return list.filter((c) => normalize(c.name).startsWith(q)).concat(list.filter((c) => !normalize(c.name).startsWith(q) && normalize(c.name).includes(q))).slice(0, 6);
  }, [query, list]);

  const open = async (c?: ChampionSummary) => {
    const target = c ?? matches[0];
    if (!target) { setStatus(list.length ? 'notfound' : 'error'); return; }
    setQuery(target.name);
    setStatus('loading');
    try {
      setDetail(await getChampion(target.id));
      setStatus('idle');
    } catch {
      setStatus('error');
    }
  };

  const showSuggestions = matches.length > 0 && normalize(query) !== normalize(detail?.name ?? '');

  return (
    <section className={`panel ${compact ? 'p-3' : 'p-5'}`} aria-labelledby="titulo-campeao">
      <h2 id="titulo-campeao" className="panel-title">Consultar campeão</h2>
      {!compact && <p className="text-xs text-muted-foreground mt-1">Veja as recargas das habilidades do campeão inimigo, direto dos dados oficiais do patch atual.</p>}

      <form className="mt-4 relative" onSubmit={(e) => { e.preventDefault(); open(); }} role="search">
        <label htmlFor="busca-campeao" className="sr-only">Nome do campeão</label>
        <div className="flex">
          <input
            id="busca-campeao"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setStatus('idle'); }}
            placeholder="Ex.: Ahri, Lee Sin, Jinx"
            autoComplete="off"
            className="flex-1 h-11 bg-input border border-border px-3 text-sm text-foreground placeholder:text-muted-foreground/70 outline-none focus:border-primary"
          />
          <button type="submit" className="btn-gold !h-11 !px-4" aria-label="Buscar campeão">
            {status === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </button>
        </div>
        {showSuggestions && (
          <ul className="absolute z-20 left-0 right-0 mt-1 bg-card border border-border shadow-card max-h-72 overflow-auto" role="listbox">
            {matches.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => open(c)} className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-secondary focus:bg-secondary outline-none">
                  <Img src={c.image} label={c.name} className="w-8 h-8 border border-primary/30" />
                  <span className="text-sm">{c.name}</span>
                  <span className="text-xs text-muted-foreground truncate">{c.title}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>

      {status === 'error' && <p className="mt-3 text-sm text-destructive">Não consegui carregar os dados da Riot. Confira a internet e tente de novo.</p>}
      {status === 'notfound' && <p className="mt-3 text-sm text-muted-foreground">Nenhum campeão com esse nome.</p>}

      {detail && (
        <div className="mt-5">
          <div className="flex items-center gap-4">
            <Img src={detail.image} label={detail.name} className="w-16 h-16 border border-primary/50" />
            <div className="min-w-0">
              <div className="font-display text-2xl leading-tight">{detail.name}</div>
              <div className="text-sm text-muted-foreground truncate">{detail.title.charAt(0).toUpperCase() + detail.title.slice(1)}</div>
              <div className="mt-1 flex gap-1.5">
                {detail.tags.map((t) => (
                  <span key={t} className="text-[11px] px-1.5 py-0.5 border border-border text-muted-foreground">{translateTag(t)}</span>
                ))}
              </div>
            </div>
          </div>

          <ul className={`mt-4 grid gap-2 ${compact ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-5'}`}>
            {detail.abilities.map((a) => (
              <li key={a.key} className="flex lg:flex-col items-center lg:items-start gap-3 lg:gap-2 p-3 border border-border bg-background/40">
                <div className="relative shrink-0">
                  <Img src={a.image} label={a.name} className="w-11 h-11 border border-primary/40" />
                  <kbd className="keycap !h-5 !min-w-[1.25rem] !text-[10px] absolute -bottom-1.5 -right-1.5">{a.key}</kbd>
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium leading-snug">{a.name}</div>
                  <div className="text-xs text-muted-foreground tabular mt-0.5">
                    {a.cooldown ? <>Recarga <span className="text-foreground">{a.cooldown.replace(/\//g, ' / ')}</span> s</> : 'Passiva'}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-muted-foreground">Patch {detail.patch} · recargas sem redução de habilidade</p>
        </div>
      )}
    </section>
  );
}
