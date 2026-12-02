/**
 * Tempos de objetivos do Summoner's Rift usados pelo painel.
 * Temporada 2026 (patch 26.x): Atakhan saiu do jogo e o Barão voltou a nascer aos 20:00.
 * Os tempos mudam com os patches; ajuste aqui quando a Riot alterar.
 */
export const FIRST_SPAWNS = [
  { id: 'dragon', name: 'Dragão', at: 5 * 60 },
  { id: 'herald', name: 'Arauto', at: 15 * 60 },
  { id: 'baron', name: 'Barão', at: 20 * 60 },
] as const;

export const RESPAWNS = [
  { id: 'dragon', name: 'Dragão', respawn: 5 * 60, key: 'F2' },
  { id: 'baron', name: 'Barão', respawn: 6 * 60, key: 'F1' },
] as const;
