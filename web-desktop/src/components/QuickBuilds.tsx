import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Sword, Shield, Star, Zap, Search, RefreshCw, TrendingUp, Users } from 'lucide-react';
import { BuildService } from '@/services/BuildService';
import { useToast } from '@/components/ui/use-toast';

interface Champion {
  id: string;
  name: string;
  title: string;
  image: string;
  tags: string[];
}

interface BuildItem {
  id: string;
  name: string;
  cost: number;
  category: string;
  icon: string;
}

interface Build {
  champion: string;
  championId: string;
  role: string;
  items: BuildItem[];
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


const getCategoryColor = (category: string) => {
  switch (category) {
    case 'damage': return 'destructive';
    case 'defense': return 'secondary';
    case 'support': return 'success';
    case 'jungle': return 'accent';
    default: return 'default';
  }
};

export function QuickBuilds({ compact = false }: { compact?: boolean }) {
  const [selectedBuild, setSelectedBuild] = useState<Build | null>(null);
  const [champions, setChampions] = useState<Champion[]>([]);
  const [builds, setBuilds] = useState<Build[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChampion, setSelectedChampion] = useState<Champion | null>(null);
  const { toast } = useToast();

  // Load champions on mount
  useEffect(() => {
    const loadChampions = async () => {
      try {
        const championData = await BuildService.getChampions();
        setChampions(championData);
      } catch (error) {
        console.error('Failed to load champions:', error);
      }
    };
    loadChampions();
  }, []);

  // Search for champion builds
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsLoading(true);
    try {
      const response = await BuildService.getBuildsForChampion(searchQuery);
      if (response.success) {
        setBuilds(response.builds);
        if (response.builds.length > 0) {
          setSelectedBuild(response.builds[0]);
          const champion = champions.find(c => 
            c.name.toLowerCase() === searchQuery.toLowerCase()
          );
          setSelectedChampion(champion || null);
        }
        toast({
          title: "Builds loaded!",
          description: `Found ${response.builds.length} builds for ${searchQuery}`,
        });
      } else {
        toast({
          title: "No builds found",
          description: response.error || "Try searching for a different champion",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load builds. Check your connection.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getItemIcon = (category: string) => {
    switch (category) {
      case 'damage': return Sword;
      case 'defense': return Shield;
      case 'support': return Star;
      default: return Zap;
    }
  };

  return (
    <Card className={`shadow-card ${compact ? 'p-4' : 'p-6'}`}>
      <h2 className={`font-bold mb-4 text-primary ${compact ? 'text-lg' : 'text-2xl'}`}>
        Quick Builds
      </h2>
      
      {/* Search */}
      <div className="flex gap-2 mb-4">
        <Input
          placeholder="Search champion..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          className="flex-1"
        />
        <Button onClick={handleSearch} disabled={isLoading} variant="lol">
          {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </Button>
      </div>

      {/* Builds Grid */}
      {builds.length > 0 && (
        <div className={`grid gap-3 mb-4 ${compact ? 'grid-cols-2' : 'md:grid-cols-3'}`}>
          {builds.map((build, index) => (
            <Card
              key={index}
              className={`p-3 cursor-pointer transition-all border-2 hover:shadow-blue ${
                selectedBuild === build ? 'border-primary glow-gold' : 'border-border'
              }`}
              onClick={() => setSelectedBuild(build)}
            >
              <div className="text-center">
                <h3 className={`font-bold text-foreground ${compact ? 'text-sm' : 'text-lg'}`}>
                  {build.champion}
                </h3>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {build.role}
                  </Badge>
                  {build.winRate && (
                    <Badge variant="outline" className="text-xs bg-success/20">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {build.winRate}%
                    </Badge>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {selectedBuild && (
        <div className={compact ? 'space-y-3' : 'space-y-6'}>
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className={`font-semibold text-accent ${compact ? 'text-base' : 'text-xl'}`}>
                Core Items
              </h3>
              {selectedBuild.winRate && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <TrendingUp className="w-4 h-4" />
                  {selectedBuild.winRate}% WR
                  <Users className="w-4 h-4 ml-2" />
                  {selectedBuild.popularity}%
                </div>
              )}
            </div>
            <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
              {selectedBuild.items.map((item, index) => {
                const Icon = getItemIcon(item.category);
                return (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border"
                  >
                    <Icon className={`text-primary ${compact ? 'w-6 h-6' : 'w-8 h-8'}`} />
                    <div className="flex-1">
                      <p className={`font-medium text-foreground ${compact ? 'text-sm' : ''}`}>
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">{item.cost}g</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {item.category}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className={`font-semibold text-accent mb-3 ${compact ? 'text-base' : 'text-xl'}`}>
              Runes
            </h3>
            <div className="space-y-3">
              {/* Primary Runes */}
              <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
                <h4 className="text-sm font-medium text-primary mb-2">
                  Primary: {selectedBuild.runes.primary.tree}
                </h4>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <Star className="w-4 h-4 text-primary" />
                    {selectedBuild.runes.primary.keystone}
                  </div>
                  {selectedBuild.runes.primary.runes.map((rune, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm ml-6">
                      <div className="w-2 h-2 bg-primary/60 rounded-full" />
                      {rune}
                    </div>
                  ))}
                </div>
              </div>

              {/* Secondary Runes */}
              <div className="p-3 rounded-lg bg-secondary/10 border border-secondary/20">
                <h4 className="text-sm font-medium text-secondary mb-2">
                  Secondary: {selectedBuild.runes.secondary.tree}
                </h4>
                <div className="space-y-1">
                  {selectedBuild.runes.secondary.runes.map((rune, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 bg-secondary/60 rounded-full" />
                      {rune}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="lol" className="flex-1" size={compact ? 'sm' : 'default'}>
              Copy Build
            </Button>
            <Button variant="outline" size={compact ? 'sm' : 'default'} onClick={() => setSelectedBuild(null)}>
              Close
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}