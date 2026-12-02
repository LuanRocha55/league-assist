/** Dados oficiais de campeões via Data Dragon (CDN público da Riot), em português. */

const CDN = 'https://ddragon.leagueoflegends.com/cdn';
const LOCALE = 'pt_BR';
const DAY = 24 * 60 * 60 * 1000;

export interface ChampionSummary {
  id: string;
  name: string;
  title: string;
  image: string;
  tags: string[];
}

export interface Ability {
  key: 'P' | 'Q' | 'W' | 'E' | 'R';
  name: string;
  image: string;
  /** Recarga por nível, ex.: "12/11/10/9/8" (vazio na passiva) */
  cooldown: string;
}

export interface ChampionDetail extends ChampionSummary {
  abilities: Ability[];
  patch: string;
}

const TAGS_PT: Record<string, string> = {
  Assassin: 'Assassino',
  Fighter: 'Lutador',
  Mage: 'Mago',
  Marksman: 'Atirador',
  Support: 'Suporte',
  Tank: 'Tanque',
};

function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(`league-assist:${key}`);
    if (!raw) return null;
    const { data, expiry } = JSON.parse(raw);
    return Date.now() < expiry ? (data as T) : null;
  } catch {
    return null;
  }
}

function writeCache(key: string, data: unknown, ttl = DAY) {
  try {
    localStorage.setItem(`league-assist:${key}`, JSON.stringify({ data, expiry: Date.now() + ttl }));
  } catch {
    /* armazenamento cheio: segue sem cache */
  }
}

let patchPromise: Promise<string> | null = null;

export function getPatch(): Promise<string> {
  if (!patchPromise) {
    const cached = readCache<string>('patch');
    patchPromise = cached
      ? Promise.resolve(cached)
      : fetch('https://ddragon.leagueoflegends.com/api/versions.json')
          .then((r) => r.json())
          .then((v: string[]) => {
            writeCache('patch', v[0], 6 * 60 * 60 * 1000);
            return v[0];
          });
    patchPromise.catch(() => { patchPromise = null; });
  }
  return patchPromise;
}

export const translateTag = (t: string) => TAGS_PT[t] ?? t;

export async function getChampions(): Promise<ChampionSummary[]> {
  const patch = await getPatch();
  const key = `campeoes-${patch}`;
  const cached = readCache<ChampionSummary[]>(key);
  if (cached) return cached;
  const res = await fetch(`${CDN}/${patch}/data/${LOCALE}/champion.json`);
  const json = await res.json();
  const list: ChampionSummary[] = Object.values<any>(json.data)
    .map((c) => ({
      id: c.id,
      name: c.name,
      title: c.title,
      image: `${CDN}/${patch}/img/champion/${c.image.full}`,
      tags: c.tags,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  writeCache(key, list);
  return list;
}

export async function getChampion(id: string): Promise<ChampionDetail> {
  const patch = await getPatch();
  const key = `campeao-${patch}-${id}`;
  const cached = readCache<ChampionDetail>(key);
  if (cached) return cached;
  const res = await fetch(`${CDN}/${patch}/data/${LOCALE}/champion/${encodeURIComponent(id)}.json`);
  const c = (await res.json()).data[id];
  const keys = ['Q', 'W', 'E', 'R'] as const;
  const detail: ChampionDetail = {
    id: c.id,
    name: c.name,
    title: c.title,
    image: `${CDN}/${patch}/img/champion/${c.image.full}`,
    tags: c.tags,
    patch,
    abilities: [
      { key: 'P', name: c.passive.name, image: `${CDN}/${patch}/img/passive/${c.passive.image.full}`, cooldown: '' },
      ...c.spells.map((s: any, i: number) => ({
        key: keys[i],
        name: s.name,
        image: `${CDN}/${patch}/img/spell/${s.image.full}`,
        cooldown: s.cooldownBurn,
      })),
    ],
  };
  writeCache(key, detail);
  return detail;
}
