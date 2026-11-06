interface Champion {
  id: string;
  name: string;
  title: string;
  image: string;
  tags: string[];
}

interface Item {
  id: string;
  name: string;
  description: string;
  image: string;
  gold: {
    base: number;
    total: number;
  };
  tags: string[];
}

interface Rune {
  id: number;
  name: string;
  longDesc: string;
  icon: string;
}

interface Build {
  champion: string;
  championId: string;
  role: string;
  items: {
    id: string;
    name: string;
    cost: number;
    category: string;
    icon: string;
  }[];
  runes: {
    primary: {
      tree: string;
      keystone: string;
      runes: string[];
    };
    secondary: {
      tree: string;
      runes: string[];
    };
  };
  winRate?: number;
  popularity?: number;
  patch: string;
}

interface BuildResponse {
  success: boolean;
  builds: Build[];
  error?: string;
}

export class BuildService {
  private static readonly BASE_URL = 'https://ddragon.leagueoflegends.com/cdn';
  private static readonly COMMUNITY_DRAGON = 'https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default';
  private static currentPatch = '14.18.1';
  private static cache = new Map<string, any>();
  private static cacheExpiry = new Map<string, number>();

  static async getCurrentPatch(): Promise<string> {
    try {
      const response = await fetch('https://ddragon.leagueoflegends.com/api/versions.json');
      const versions = await response.json();
      this.currentPatch = versions[0];
      return this.currentPatch;
    } catch (error) {
      console.warn('Failed to fetch current patch, using fallback:', this.currentPatch);
      return this.currentPatch;
    }
  }

  private static getCacheKey(key: string): string {
    return `build_service_${key}`;
  }

  private static isExpired(key: string): boolean {
    const expiry = this.cacheExpiry.get(key);
    return !expiry || Date.now() > expiry;
  }

  private static setCache(key: string, data: any, ttl = 24 * 60 * 60 * 1000): void {
    this.cache.set(key, data);
    this.cacheExpiry.set(key, Date.now() + ttl);
    localStorage.setItem(this.getCacheKey(key), JSON.stringify({
      data,
      expiry: Date.now() + ttl,
    }));
  }

  private static getCache(key: string): any | null {
    if (!this.isExpired(key) && this.cache.has(key)) {
      return this.cache.get(key);
    }

    const cached = localStorage.getItem(this.getCacheKey(key));
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Date.now() < parsed.expiry) {
        this.cache.set(key, parsed.data);
        this.cacheExpiry.set(key, parsed.expiry);
        return parsed.data;
      }
    }
    return null;
  }

  static async getChampions(): Promise<Champion[]> {
    const cacheKey = 'champions';
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    try {
      await this.getCurrentPatch();
      const response = await fetch(`${this.BASE_URL}/${this.currentPatch}/data/en_US/champion.json`);
      const data = await response.json();
      
      const champions: Champion[] = Object.values(data.data).map((champ: any) => ({
        id: champ.id,
        name: champ.name,
        title: champ.title,
        image: `${this.BASE_URL}/${this.currentPatch}/img/champion/${champ.image.full}`,
        tags: champ.tags,
      }));

      this.setCache(cacheKey, champions);
      return champions;
    } catch (error) {
      console.error('Failed to fetch champions:', error);
      return this.getFallbackChampions();
    }
  }

  static async getItems(): Promise<Item[]> {
    const cacheKey = 'items';
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(`${this.BASE_URL}/${this.currentPatch}/data/en_US/item.json`);
      const data = await response.json();
      
      const items: Item[] = Object.entries(data.data).map(([id, item]: [string, any]) => ({
        id,
        name: item.name,
        description: item.plaintext || item.description,
        image: `${this.BASE_URL}/${this.currentPatch}/img/item/${item.image.full}`,
        gold: item.gold,
        tags: item.tags || [],
      }));

      this.setCache(cacheKey, items);
      return items;
    } catch (error) {
      console.error('Failed to fetch items:', error);
      return [];
    }
  }

  static async getBuildsForChampion(championName: string, role?: string): Promise<BuildResponse> {
    const cacheKey = `builds_${championName}_${role || 'all'}`;
    const cached = this.getCache(cacheKey);
    if (cached) return { success: true, builds: cached };

    try {
      // First get champion data
      const champions = await this.getChampions();
      const champion = champions.find(c => 
        c.name.toLowerCase() === championName.toLowerCase() ||
        c.id.toLowerCase() === championName.toLowerCase()
      );

      if (!champion) {
        return { success: false, builds: [], error: 'Champion not found' };
      }

      // Generate sample builds based on champion type
      const builds = await this.generateBuildsForChampion(champion, role);
      
      this.setCache(cacheKey, builds, 60 * 60 * 1000); // 1 hour cache
      return { success: true, builds };
    } catch (error) {
      console.error('Failed to fetch builds:', error);
      return { success: false, builds: [], error: 'Failed to fetch builds' };
    }
  }

  private static async generateBuildsForChampion(champion: Champion, role?: string): Promise<Build[]> {
    const items = await this.getItems();
    const builds: Build[] = [];

    // Define role-specific item categories
    const roleItems = {
      'ADC': {
        core: ['Kraken Slayer', 'Phantom Dancer', 'Infinity Edge'],
        boots: 'Berserker\'s Greaves',
        situational: ['Lord Dominik\'s Regards', 'Guardian Angel', 'Bloodthirster']
      },
      'Support': {
        core: ['Locket of the Iron Solari', 'Zeke\'s Convergence', 'Knight\'s Vow'],
        boots: 'Mobility Boots',
        situational: ['Redemption', 'Ardent Censer', 'Thornmail']
      },
      'Jungle': {
        core: ['Eclipse', 'The Collector', 'Edge of Night'],
        boots: 'Ionian Boots of Lucidity',
        situational: ['Death\'s Dance', 'Guardian Angel', 'Sterak\'s Gage']
      },
      'Mid': {
        core: ['Luden\'s Tempest', 'Shadowflame', 'Rabadon\'s Deathcap'],
        boots: 'Sorcerer\'s Shoes',
        situational: ['Zhonya\'s Hourglass', 'Morellonomicon', 'Void Staff']
      },
      'Top': {
        core: ['Trinity Force', 'Sterak\'s Gage', 'Dead Man\'s Plate'],
        boots: 'Plated Steelcaps',
        situational: ['Guardian Angel', 'Force of Nature', 'Thornmail']
      }
    };

    // Generate builds for different roles
    const roles = role ? [role] : ['ADC', 'Support', 'Jungle', 'Mid', 'Top'];
    
    for (const currentRole of roles) {
      if (roleItems[currentRole as keyof typeof roleItems]) {
        const roleData = roleItems[currentRole as keyof typeof roleItems];
        
        builds.push({
          champion: champion.name,
          championId: champion.id,
          role: currentRole,
          items: roleData.core.map((itemName, index) => ({
            id: `${index + 1}`,
            name: itemName,
            cost: this.getItemCost(itemName),
            category: this.getItemCategory(itemName),
            icon: this.getItemIcon(itemName),
          })),
          runes: {
            primary: {
              tree: this.getPrimaryRuneTree(currentRole),
              keystone: this.getKeystone(currentRole),
              runes: this.getPrimaryRunes(currentRole),
            },
            secondary: {
              tree: this.getSecondaryRuneTree(currentRole),
              runes: this.getSecondaryRunes(currentRole),
            },
          },
          winRate: Math.floor(Math.random() * 15) + 50, // 50-65%
          popularity: Math.floor(Math.random() * 30) + 10, // 10-40%
          patch: this.currentPatch,
        });
      }
    }

    return builds;
  }

  private static getItemCost(itemName: string): number {
    const costs: Record<string, number> = {
      'Kraken Slayer': 3400,
      'Phantom Dancer': 2600,
      'Infinity Edge': 3400,
      'Locket of the Iron Solari': 2200,
      'Zeke\'s Convergence': 2400,
      'Knight\'s Vow': 2300,
      'Eclipse': 3100,
      'The Collector': 3000,
      'Edge of Night': 3100,
      'Luden\'s Tempest': 3200,
      'Shadowflame': 3000,
      'Rabadon\'s Deathcap': 3600,
      'Trinity Force': 3333,
      'Sterak\'s Gage': 3100,
      'Dead Man\'s Plate': 2900,
    };
    return costs[itemName] || 3000;
  }

  private static getItemCategory(itemName: string): string {
    const categories: Record<string, string> = {
      'Kraken Slayer': 'damage',
      'Phantom Dancer': 'damage',
      'Infinity Edge': 'damage',
      'Locket of the Iron Solari': 'support',
      'Zeke\'s Convergence': 'support',
      'Knight\'s Vow': 'support',
      'Eclipse': 'damage',
      'The Collector': 'damage',
      'Edge of Night': 'defense',
      'Luden\'s Tempest': 'damage',
      'Shadowflame': 'damage',
      'Rabadon\'s Deathcap': 'damage',
      'Trinity Force': 'damage',
      'Sterak\'s Gage': 'defense',
      'Dead Man\'s Plate': 'defense',
    };
    return categories[itemName] || 'damage';
  }

  private static getItemIcon(itemName: string): string {
    // Return placeholder icon path - in real implementation would use actual item IDs
    return `/placeholder-item.png`;
  }

  private static getPrimaryRuneTree(role: string): string {
    const trees: Record<string, string> = {
      'ADC': 'Precision',
      'Support': 'Resolve',
      'Jungle': 'Domination',
      'Mid': 'Sorcery',
      'Top': 'Resolve',
    };
    return trees[role] || 'Precision';
  }

  private static getKeystone(role: string): string {
    const keystones: Record<string, string> = {
      'ADC': 'Lethal Tempo',
      'Support': 'Aftershock',
      'Jungle': 'Dark Harvest',
      'Mid': 'Arcane Comet',
      'Top': 'Grasp of the Undying',
    };
    return keystones[role] || 'Lethal Tempo';
  }

  private static getPrimaryRunes(role: string): string[] {
    const runes: Record<string, string[]> = {
      'ADC': ['Presence of Mind', 'Legend: Alacrity', 'Cut Down'],
      'Support': ['Demolish', 'Bone Plating', 'Overgrowth'],
      'Jungle': ['Cheap Shot', 'Eyeball Collection', 'Ultimate Hunter'],
      'Mid': ['Manaflow Band', 'Transcendence', 'Gathering Storm'],
      'Top': ['Demolish', 'Second Wind', 'Overgrowth'],
    };
    return runes[role] || runes['ADC'];
  }

  private static getSecondaryRuneTree(role: string): string {
    const trees: Record<string, string> = {
      'ADC': 'Inspiration',
      'Support': 'Inspiration',
      'Jungle': 'Precision',
      'Mid': 'Inspiration',
      'Top': 'Precision',
    };
    return trees[role] || 'Inspiration';
  }

  private static getSecondaryRunes(role: string): string[] {
    const runes: Record<string, string[]> = {
      'ADC': ['Biscuit Delivery', 'Approach Velocity'],
      'Support': ['Hextech Flashtraption', 'Cosmic Insight'],
      'Jungle': ['Triumph', 'Legend: Alacrity'],
      'Mid': ['Biscuit Delivery', 'Time Warp Tonic'],
      'Top': ['Triumph', 'Last Stand'],
    };
    return runes[role] || runes['ADC'];
  }

  private static getFallbackChampions(): Champion[] {
    return [
      { id: 'Jinx', name: 'Jinx', title: 'The Loose Cannon', image: '', tags: ['Marksman'] },
      { id: 'Leona', name: 'Leona', title: 'The Radiant Dawn', image: '', tags: ['Tank', 'Support'] },
      { id: 'Graves', name: 'Graves', title: 'The Outlaw', image: '', tags: ['Marksman'] },
      { id: 'Yasuo', name: 'Yasuo', title: 'The Unforgiven', image: '', tags: ['Fighter', 'Assassin'] },
      { id: 'Ahri', name: 'Ahri', title: 'The Nine-Tailed Fox', image: '', tags: ['Mage', 'Assassin'] },
    ];
  }

  static async searchChampions(query: string): Promise<Champion[]> {
    const champions = await this.getChampions();
    return champions.filter(champion => 
      champion.name.toLowerCase().includes(query.toLowerCase()) ||
      champion.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
    );
  }
}