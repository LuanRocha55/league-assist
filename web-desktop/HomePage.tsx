import React from 'react';

const HomePage: React.FC = () => {
  const handleLaunchOverlay = () => {
    // Esta função irá se comunicar com o Electron para abrir a janela de overlay
    // @ts-ignore - A API do Electron será injetada pelo preload.ts
    window.electronAPI.launchOverlay();
  };

  return (
    <div style={{ padding: '2rem', textAlign: 'center', color: 'white', background: '#1e2124', height: '100vh' }}>
      <h1>Bem-vindo ao LoL Pro Assistant</h1>
      <p>Seu assistente completo para dominar o Rift.</p>
      <button
        onClick={handleLaunchOverlay}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          cursor: 'pointer',
          background: '#0BC4E2',
          color: 'white',
          border: 'none',
          borderRadius: '5px'
        }}>
        Iniciar Assistente no Jogo (Overlay)
      </button>
    </div>
  );
};

export default HomePage;