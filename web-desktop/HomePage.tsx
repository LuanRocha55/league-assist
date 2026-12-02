import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, Flame, Swords, Timer, UserSearch } from 'lucide-react';
import { SiteFooter } from '@/components/SiteFooter';

type KeyDef = { k: string; label?: string; tone?: 'gold' | 'teal' | 'red' };

const ROWS: { title: string; keys: KeyDef[] }[] = [
  { title: 'Objetivo morreu', keys: [{ k: 'F1', label: 'Barão', tone: 'gold' }, { k: 'F2', label: 'Dragão', tone: 'gold' }] },
  {
    title: 'Abate no inimigo',
    keys: [
      { k: '1', label: 'Topo', tone: 'red' },
      { k: '2', label: 'Selva', tone: 'red' },
      { k: '3', label: 'Meio', tone: 'red' },
      { k: '4', label: 'Atirador', tone: 'red' },
      { k: '5', label: 'Suporte', tone: 'red' },
    ],
  },
  { title: 'Seus feitiços', keys: [{ k: 'Q', label: 'Flash', tone: 'teal' }, { k: 'W', label: 'Teleporte', tone: 'teal' }] },
  { title: 'Feitiços do adversário', keys: [{ k: 'A', label: 'Flash', tone: 'red' }, { k: 'S', label: 'Incendiar', tone: 'red' }] },
];

const TONE: Record<NonNullable<KeyDef['tone']>, string> = {
  gold: 'border-primary/70 text-primary',
  teal: 'border-accent/70 text-accent',
  red: 'border-destructive/70 text-destructive',
};

const FEATURES = [
  { icon: Timer, title: 'Relógio da partida', text: 'Comece junto com o jogo e veja quando nascem Dragão, Arauto e Barão. Ajuste em ±10 s se atrasar.' },
  { icon: Crown, title: 'Renascimento', text: 'Marcou a morte do objetivo, o painel conta até ele voltar e avisa nos últimos 30 segundos.' },
  { icon: Flame, title: 'Feitiços', text: 'Flash do adversário gasto? Uma tecla e você sabe exatamente quando ele volta.' },
  { icon: UserSearch, title: 'Recargas de campeão', text: 'Busque qualquer campeão e veja as recargas de Q, W, E e R do patch atual, em português.' },
];

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  // @ts-ignore - A API do Electron é injetada pelo preload.ts
  const electronAPI = window.electronAPI;

  const handleStart = () => {
    if (electronAPI) electronAPI.launchOverlay();
    else navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="max-w-6xl w-full mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <span className="font-display text-xl text-primary">League Assist</span>
        <a href="https://github.com/LuanRocha55/league-assist" className="text-sm text-muted-foreground hover:text-foreground transition">Código no GitHub</a>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-16 grid lg:grid-cols-[1.05fr_1fr] gap-12 items-center">
          <div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] text-foreground">
              Os tempos da partida num painel ao lado do jogo.
            </h1>
            <p className="mt-5 text-lg text-muted-foreground max-w-xl leading-relaxed">
              Conte o renascimento do Dragão e do Barão, marque os feitiços do adversário e consulte recargas de campeões. Tudo por atalhos de teclado, sem tirar o olho da rota.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={handleStart} className="btn-gold">
                <Swords className="w-4 h-4" />
                {electronAPI ? 'Iniciar sobre o jogo' : 'Abrir o painel'}
              </button>
              <a href="#recursos" className="btn-ghost-gold">O que ele faz</a>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Funciona no navegador, num segundo monitor ou no celular. A versão desktop (Electron) abre como janela sobre o jogo.
            </p>
          </div>

          <div className="panel p-6 sm:p-7" aria-label="Mapa de atalhos do teclado">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg">Atalhos durante a partida</h2>
              <span className="text-xs text-muted-foreground">uma tecla por evento</span>
            </div>
            <dl className="mt-5 space-y-5">
              {ROWS.map((row) => (
                <div key={row.title}>
                  <dt className="text-xs text-muted-foreground mb-2">{row.title}</dt>
                  <dd className="flex flex-wrap gap-2">
                    {row.keys.map((key) => (
                      <div key={key.k} className="flex flex-col items-center gap-1 min-w-[3.25rem]">
                        <kbd className={`keycap !h-11 !min-w-[2.75rem] !text-base ${key.tone ? TONE[key.tone] : ''}`}>{key.k}</kbd>
                        {key.label && <span className="text-[11px] text-muted-foreground">{key.label}</span>}
                      </div>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="recursos" className="border-t border-border/70 bg-card/30">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <Icon className="w-6 h-6 text-primary" aria-hidden />
                <h3 className="mt-3 text-lg">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
};

export default HomePage;
