import { Link } from 'react-router-dom';
import { PanelTopOpen } from 'lucide-react';
import { ObjectiveTimer } from '@/components/ObjectiveTimer';
import { SummonerSpells } from '@/components/SummonerSpells';
import { ChampionLookup } from '@/components/ChampionLookup';
import { GameStats } from '@/components/GameStats';
import { GameTimer } from '@/components/GameTimer';
import { OverlayManager } from '@/components/OverlayManager';
import { SiteFooter } from '@/components/SiteFooter';

const Index = () => {
  const renderFullPage = (enterOverlay: () => void) => (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border/70 bg-background/70 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="font-display text-xl text-primary hover:text-foreground transition">League Assist</Link>
          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-xs text-muted-foreground">
              Atalhos: <kbd className="keycap !h-6">F1</kbd> <kbd className="keycap !h-6">F2</kbd> objetivos · <kbd className="keycap !h-6">Q</kbd><kbd className="keycap !h-6">W</kbd> / <kbd className="keycap !h-6">A</kbd><kbd className="keycap !h-6">S</kbd> feitiços · <kbd className="keycap !h-6">1</kbd>–<kbd className="keycap !h-6">5</kbd> abates
            </span>
            <button onClick={enterOverlay} className="btn-ghost-gold !h-9 !px-3 !text-xs" title="Janela compacta e arrastável, para ficar sobre o jogo">
              <PanelTopOpen className="w-4 h-4" /> Modo compacto
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-4">
        <div className="grid lg:grid-cols-3 gap-4">
          <GameTimer />
          <div className="lg:col-span-2">
            <GameStats />
          </div>
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <ObjectiveTimer />
          <SummonerSpells />
        </div>
        <ChampionLookup />
      </main>

      <SiteFooter />
    </div>
  );

  const renderOverlayContent = () => (
    <div className="space-y-3">
      <GameTimer compact />
      <ObjectiveTimer compact />
      <SummonerSpells compact />
    </div>
  );

  return (
    <OverlayManager
      renderContent={(compact, enterOverlay) => (compact ? renderOverlayContent() : renderFullPage(enterOverlay))}
    />
  );
};

export default Index;
