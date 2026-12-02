import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

interface GameClockValue {
  /** Segundos de partida (0 quando parado) */
  elapsed: number;
  running: boolean;
  start: () => void;
  reset: () => void;
  /** Ajusta o relógio para bater com o tempo do jogo */
  adjust: (seconds: number) => void;
}

const GameClockContext = createContext<GameClockValue | null>(null);
const STORAGE_KEY = 'league-assist:partida-inicio';

export function GameClockProvider({ children }: { children: ReactNode }) {
  const [startedAt, setStartedAt] = useState<number | null>(() => {
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    // Recupera a partida se a página recarregar (partidas raramente passam de 1h30)
    return saved && Date.now() - saved < 90 * 60 * 1000 ? saved : null;
  });
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (startedAt) localStorage.setItem(STORAGE_KEY, String(startedAt));
    else localStorage.removeItem(STORAGE_KEY);
  }, [startedAt]);

  const value: GameClockValue = {
    elapsed: startedAt ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0,
    running: startedAt !== null,
    start: () => setStartedAt(Date.now()),
    reset: () => setStartedAt(null),
    adjust: (seconds) =>
      setStartedAt((prev) => (prev === null ? prev : Math.min(Date.now(), prev - seconds * 1000))),
  };

  return <GameClockContext.Provider value={value}>{children}</GameClockContext.Provider>;
}

export function useGameClock() {
  const ctx = useContext(GameClockContext);
  if (!ctx) throw new Error('useGameClock precisa estar dentro de GameClockProvider');
  return ctx;
}

export function formatClock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
}
