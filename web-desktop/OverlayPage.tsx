import React from 'react';
import { GameTimer } from '@/components/GameTimer';
import { ObjectiveTimer } from '@/components/ObjectiveTimer';
import { SummonerSpells } from '@/components/SummonerSpells';

// Janela compacta aberta pelo app desktop (Electron) sobre o jogo
const OverlayPage: React.FC = () => (
  <div className="p-3 space-y-3 max-w-md">
    <GameTimer compact />
    <ObjectiveTimer compact />
    <SummonerSpells compact />
  </div>
);

export default OverlayPage;
