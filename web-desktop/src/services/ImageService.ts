// Comprehensive service for all League of Legends images
// Handles champions, items, summoner spells, and runes with caching and fallbacks

export interface GameImageData {
  id: string;
  name: string;
  url: string;
  category: 'champion' | 'item' | 'spell' | 'rune';
}

export class ImageService {
  private static readonly DATA_DRAGON_URL = 'https://ddragon.leagueoflegends.com/cdn';
  private static readonly COMMUNITY_DRAGON_URL = 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default';
  private static currentPatch: string | null = null;
  private static cache = new Map<string, GameImageData[]>();
  private static cacheTimestamps = new Map<string, number>();
  private static readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  // Get current patch version
  private static async getCurrentPatch(): Promise<string> {
    if (this.currentPatch) return this.currentPatch;
    
    try {
      const response = await fetch('https://ddragon.leagueoflegends.com/api/versions.json');
      const versions = await response.json();
      this.currentPatch = versions[0];
      return this.currentPatch;
    } catch (error) {
      console.error('Failed to fetch patch version:', error);
      this.currentPatch = '14.19.1'; // Fallback version
      return this.currentPatch;
    }
  }

  // Cache management
  private static getCacheKey(category: string): string {
    return `images_${category}`;
  }

  private static getCache(key: string): GameImageData[] | null {
    const cached = this.cache.get(key);
    const timestamp = this.cacheTimestamps.get(key);
    
    if (cached && timestamp && Date.now() - timestamp < this.CACHE_DURATION) {
      return cached;
    }
    
    return null;
  }

  private static setCache(key: string, data: GameImageData[]): void {
    this.cache.set(key, data);
    this.cacheTimestamps.set(key, Date.now());
  }

  // Get summoner spell images
  static async getSummonerSpells(): Promise<GameImageData[]> {
    const cacheKey = this.getCacheKey('spells');
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    try {
      const patch = await this.getCurrentPatch();
      const response = await fetch(`${this.DATA_DRAGON_URL}/${patch}/data/en_US/summoner.json`);
      const data = await response.json();

      const spells: GameImageData[] = Object.values(data.data).map((spell: any) => ({
        id: spell.id,
        name: spell.name,
        url: `${this.DATA_DRAGON_URL}/${patch}/img/spell/${spell.image.full}`,
        category: 'spell' as const,
      }));

      this.setCache(cacheKey, spells);
      return spells;
    } catch (error) {
      console.error('Failed to fetch summoner spells:', error);
      return this.getFallbackSummonerSpells();
    }
  }

  // Get rune images
  static async getRunes(): Promise<GameImageData[]> {
    const cacheKey = this.getCacheKey('runes');
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    try {
      const patch = await this.getCurrentPatch();
      const response = await fetch(`${this.DATA_DRAGON_URL}/${patch}/data/en_US/runesReforged.json`);
      const data = await response.json();

      const runes: GameImageData[] = [];
      
      // Process rune trees and individual runes
      data.forEach((tree: any) => {
        // Add tree icon
        runes.push({
          id: tree.id.toString(),
          name: tree.name,
          url: `${this.DATA_DRAGON_URL}/img/${tree.icon}`,
          category: 'rune' as const,
        });

        // Add keystone runes
        tree.slots[0].runes.forEach((rune: any) => {
          runes.push({
            id: rune.id.toString(),
            name: rune.name,
            url: `${this.DATA_DRAGON_URL}/img/${rune.icon}`,
            category: 'rune' as const,
          });
        });

        // Add other runes
        tree.slots.slice(1).forEach((slot: any) => {
          slot.runes.forEach((rune: any) => {
            runes.push({
              id: rune.id.toString(),
              name: rune.name,
              url: `${this.DATA_DRAGON_URL}/img/${rune.icon}`,
              category: 'rune' as const,
            });
          });
        });
      });

      this.setCache(cacheKey, runes);
      return runes;
    } catch (error) {
      console.error('Failed to fetch runes:', error);
      return this.getFallbackRunes();
    }
  }

  // Find specific image by name or ID
  static async findImage(nameOrId: string, category: 'spell' | 'rune'): Promise<GameImageData | null> {
    let images: GameImageData[] = [];
    
    switch (category) {
      case 'spell':
        images = await this.getSummonerSpells();
        break;
      case 'rune':
        images = await this.getRunes();
        break;
    }

    // Try exact ID match first
    let found = images.find(img => img.id.toLowerCase() === nameOrId.toLowerCase());
    
    // If not found, try name match
    if (!found) {
      found = images.find(img => 
        img.name.toLowerCase() === nameOrId.toLowerCase() ||
        img.name.toLowerCase().includes(nameOrId.toLowerCase())
      );
    }

    return found || null;
  }

  // Fallback data for when API fails
  private static getFallbackSummonerSpells(): GameImageData[] {
    return [
      { id: 'SummonerFlash', name: 'Flash', url: '/placeholder.svg', category: 'spell' },
      { id: 'SummonerTeleport', name: 'Teleport', url: '/placeholder.svg', category: 'spell' },
      { id: 'SummonerIgnite', name: 'Ignite', url: '/placeholder.svg', category: 'spell' },
      { id: 'SummonerHeal', name: 'Heal', url: '/placeholder.svg', category: 'spell' },
      { id: 'SummonerBarrier', name: 'Barrier', url: '/placeholder.svg', category: 'spell' },
      { id: 'SummonerExhaust', name: 'Exhaust', url: '/placeholder.svg', category: 'spell' },
      { id: 'SummonerGhost', name: 'Ghost', url: '/placeholder.svg', category: 'spell' },
      { id: 'SummonerCleanse', name: 'Cleanse', url: '/placeholder.svg', category: 'spell' },
    ];
  }

  private static getFallbackRunes(): GameImageData[] {
    return [
      { id: '8000', name: 'Precision', url: '/placeholder.svg', category: 'rune' },
      { id: '8100', name: 'Domination', url: '/placeholder.svg', category: 'rune' },
      { id: '8200', name: 'Sorcery', url: '/placeholder.svg', category: 'rune' },
      { id: '8300', name: 'Resolve', url: '/placeholder.svg', category: 'rune' },
      { id: '8400', name: 'Inspiration', url: '/placeholder.svg', category: 'rune' },
    ];
  }

  // Preload critical images
  static async preloadCriticalImages(): Promise<void> {
    try {
      // Preload most common summoner spells
      await Promise.all([
        this.getSummonerSpells(),
        this.getRunes(),
      ]);
    } catch (error) {
      console.error('Failed to preload critical images:', error);
    }
  }
}