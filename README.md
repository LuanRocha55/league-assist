# League Assist

Assistente para League of Legends: overlay com timers de objetivos, feitiços de invocador, builds rápidas e estatísticas da partida.

**Abrir no navegador:** https://luanrocha55.github.io/league-assist/#/dashboard (no navegador funciona o painel com timers manuais; o overlay é só na versão de desktop)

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
