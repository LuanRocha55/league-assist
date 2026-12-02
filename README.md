# League Assist

Painel para usar ao lado de uma partida de League of Legends, todo em português e controlado por atalhos de teclado.

**Abrir no navegador:** https://luanrocha55.github.io/league-assist/

## O que faz

- **Relógio da partida:** começa junto com o jogo, ajusta em ±10 s e mostra quando nascem Dragão (5:00), Arauto (15:00) e Barão (20:00).
- **Renascimento de objetivos:** `F1` Barão e `F2` Dragão iniciam a contagem até o objetivo voltar, com aviso nos últimos 30 s.
- **Feitiços de invocador:** `Q`/`W` para os seus e `A`/`S` para os do adversário de rota. Dá para trocar o feitiço de cada espaço; nome, ícone e recarga vêm do Data Dragon da Riot.
- **Placar:** abates, mortes, assistências, KDA e farm por minuto (calculado com o relógio da partida); `1`–`5` somam mortes por rota inimiga.
- **Consultar campeão:** busca qualquer campeão e mostra as recargas de P, Q, W, E e R do patch atual, em português.
- **Modo compacto:** janela arrastável com relógio, objetivos e feitiços. No app de desktop (Electron) ela abre sobre o jogo.

Os tempos de objetivos estão em `web-desktop/src/data/objectives.ts` (temporada 2026); ajuste ali quando a Riot mudar.

League Assist é um projeto de fã, sem vínculo com a Riot Games.

> Recuperado do backup de 27/02/2026 (SharePoint). Projeto pausado.

## Versões

| Pasta | O que é | Stack |
|---|---|---|
| `web-desktop/` | App web que vira overlay de desktop (sempre por cima, transparente) | React + Vite + TypeScript, shadcn/ui, Capacitor + Electron |
| `flutter/` | Início da mesma ideia em Flutter: só a janela de overlay (transparente, sem barra de título, sempre por cima) com o título "League Assist" | Flutter / Dart, `window_manager` |

A primeira versão do app, feita no Lovable em set/2025, está no repositório [league-ally-zen](https://github.com/LuanRocha55/league-ally-zen). A pasta `web-desktop/` é a evolução dela, refeita com Capacitor + Electron, com telas `HomePage`/`OverlayPage` e setup de Android.

## Como rodar (web-desktop)

```bash
cd web-desktop
npm install
npm run dev        # versão web
```

Para o overlay de desktop, veja [`web-desktop/OVERLAY_SETUP.md`](web-desktop/OVERLAY_SETUP.md).

## Como rodar (flutter)

```bash
cd flutter
flutter pub get
flutter run -d windows     # ou macos / linux
```

## Alterações em relação ao backup

- A pasta `web-desktop/src/components/ui` (componentes shadcn) não estava no backup e foi trazida do `league-ally-zen`. Com isso, `npm run build` volta a funcionar.
- Na versão Flutter ficaram de fora as pastas geradas `build`, `.dart_tool` e `.idea` (o `.gitignore` do próprio projeto também ignora `local.properties` e os `.iml`).
- Na versão web-desktop ficaram de fora pastas geradas: `node_modules`, `dist` e `electron/app` (recriada pelo `npx cap sync`), além do histórico `.git` antigo.
