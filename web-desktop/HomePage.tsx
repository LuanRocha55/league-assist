import React from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  // @ts-ignore - A API do Electron é injetada pelo preload.ts
  const electronAPI = window.electronAPI;

  const handleLaunchOverlay = () => {
    if (electronAPI) {
      // No app de desktop: abre a janela de overlay
      electronAPI.launchOverlay();
    } else {
      // No navegador não há overlay: abre o painel
      navigate('/dashboard');
    }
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
        {electronAPI ? 'Iniciar Assistente no Jogo (Overlay)' : 'Abrir o painel'}
      </button>
    </div>
  );
};

export default HomePage;
