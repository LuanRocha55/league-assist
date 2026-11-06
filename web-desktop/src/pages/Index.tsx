import { ObjectiveTimer } from "@/components/ObjectiveTimer";
import { SummonerSpells } from "@/components/SummonerSpells";
import { QuickBuilds } from "@/components/QuickBuilds";
import { GameStats } from "@/components/GameStats";
import { GameTimer } from "@/components/GameTimer";
import { OverlayManager } from "@/components/OverlayManager";

const Index = () => {
  const renderFullPage = () => (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              LoL Pro Assistant
            </h1>
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Your ultimate League companion
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="space-y-6">
          {/* Game Timer & Stats */}
          <div className="grid lg:grid-cols-3 gap-4">
            <GameTimer />
            <div className="lg:col-span-2">
              <GameStats />
            </div>
          </div>
          
          {/* Timers Row */}
          <div className="grid lg:grid-cols-2 gap-4">
            <ObjectiveTimer />
            <SummonerSpells />
          </div>
          
          {/* Builds */}
          <QuickBuilds />
        </div>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-border/50 bg-card/30 mt-12">
        <div className="container mx-auto px-6 py-6">
          <div className="text-center text-muted-foreground">
            <p className="text-sm">
              Built for League of Legends players • Keep track of everything that matters
            </p>
          </div>
        </div>
      </footer>
    </div>
  );

  const renderOverlayContent = (compact = false) => (
    <div className={compact ? "space-y-2" : "space-y-4"}>
      <GameTimer />
      <ObjectiveTimer />
      <SummonerSpells />
      {!compact && <QuickBuilds compact />}
    </div>
  );

  return (
    <OverlayManager
      renderContent={(compact) => compact ? renderOverlayContent(compact) : renderFullPage()}
    />
  );
};

export default Index;
