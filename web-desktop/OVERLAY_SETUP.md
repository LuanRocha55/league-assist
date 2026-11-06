# 🎮 Setup do LoL Pro Assistant

Este projeto pode ser executado de duas maneiras: como um aplicativo de desktop com funcionalidade de overlay (recomendado para uso em jogos) ou como um site padrão para desenvolvimento.

---

## Opção 1: Executar como Overlay de Desktop (Recomendado)

Esta opção cria um aplicativo de desktop que funciona como um overlay (sempre por cima, transparente e sem bordas), ideal para usar sobre o League of Legends.

### Pré-requisitos
- Node.js e npm instalados.

### Passos para Executar

1. **Instalar Dependências:**
   Se for a primeira vez, instale todas as dependências do projeto.
   ```bash
   npm install
   ```

2. **Compilar e Sincronizar:**
   Antes de executar, você precisa compilar a versão mais recente do seu código React e sincronizá-la com o projeto Electron.
   ```bash
   npm run build
   npx cap sync @capacitor-community/electron
   ```

3. **Iniciar o Aplicativo:**
   Este comando iniciará o servidor de desenvolvimento e abrirá a janela do aplicativo em modo overlay.
   ```bash
   npx cap open @capacitor-community/electron
   ```

---

## Opção 2: Executar como Site (Para Desenvolvimento Web)
Use esta opção para desenvolver e testar a interface web do aplicativo em um navegador.
```bash
npm run dev
```
Acesse `http://localhost:8080` no seu navegador.