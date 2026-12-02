export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 mt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row gap-2 justify-between text-xs text-muted-foreground">
        <p>
          Feito por <a className="text-primary hover:underline" href="https://luanrocha55.github.io/">Luan Rocha</a>. Ícones e dados de campeões: Data Dragon, da Riot Games.
        </p>
        <p className="max-w-xl sm:text-right">
          League Assist é um projeto de fã, sem vínculo com a Riot Games. League of Legends é marca registrada da Riot Games, Inc.
        </p>
      </div>
    </footer>
  );
}
