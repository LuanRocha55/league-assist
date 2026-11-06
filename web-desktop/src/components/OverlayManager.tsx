import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Monitor, Settings, X, Move, Minimize2, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OverlayManagerProps {
  renderContent: (compact?: boolean) => React.ReactNode;
  className?: string;
}

type OverlayMode = 'normal' | 'overlay' | 'compact' | 'minimal';

export function OverlayManager({ renderContent, className }: OverlayManagerProps) {
  const [mode, setMode] = useState<OverlayMode>('normal');
  const [position, setPosition] = useState({ x: 20, y: 20 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: 400, height: 600 });

  // Save settings to localStorage with debounce
  useEffect(() => {
    const saved = localStorage.getItem('overlay-settings');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        if (settings.mode && ['normal', 'overlay', 'compact', 'minimal'].includes(settings.mode)) {
          setMode(settings.mode);
        }
        if (settings.position && typeof settings.position.x === 'number') {
          setPosition(settings.position);
        }
        if (settings.size && typeof settings.size.width === 'number') {
          setSize(settings.size);
        }
      } catch (e) {
        console.warn('Invalid overlay settings in localStorage');
      }
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const settings = { mode, position, size };
      localStorage.setItem('overlay-settings', JSON.stringify(settings));
    }, 300);
    
    return () => clearTimeout(timeoutId);
  }, [mode, position, size]);

  // Handle dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    if (mode !== 'overlay') return;
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const newPos = constrainPosition(
        e.clientX - dragStart.x,
        e.clientY - dragStart.y
      );
      setPosition(newPos);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart]);

  // Constrain position to viewport
  const constrainPosition = (x: number, y: number) => {
    const maxX = window.innerWidth - size.width - 20;
    const maxY = window.innerHeight - size.height - 20;
    return {
      x: Math.max(20, Math.min(x, maxX)),
      y: Math.max(20, Math.min(y, maxY))
    };
  };

  const OverlayControls = () => (
    <div className="flex items-center justify-between p-2 bg-muted/50 border-b border-border">
      <div 
        className="flex items-center gap-2 cursor-move select-none"
        onMouseDown={handleMouseDown}
      >
        <Move className="w-4 h-4 text-muted-foreground" />
        <Badge variant="outline" className="text-xs">
          LoL Pro Assistant
        </Badge>
      </div>
      
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => setMode(mode === 'minimal' ? 'overlay' : 'minimal')}
          title={mode === 'minimal' ? 'Expand' : 'Minimize'}
        >
          {mode === 'minimal' ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => setMode('normal')}
          title="Exit overlay"
        >
          <X className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );

  const ModeToggle = () => (
    <div className="fixed top-4 right-4 z-50">
      <Card className="p-2 bg-card/95 backdrop-blur-md border shadow-lg">
        <div className="flex gap-2">
          <Button
            variant={mode === 'normal' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMode('normal')}
          >
            <Monitor className="w-4 h-4 mr-1" />
            Normal
          </Button>
          <Button
            variant={mode === 'overlay' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMode('overlay')}
          >
            <Settings className="w-4 h-4 mr-1" />
            Overlay
          </Button>
        </div>
      </Card>
    </div>
  );

  // Render normal mode (full page layout)
  if (mode === 'normal') {
    return (
      <>
        <ModeToggle />
        {renderContent(false)}
      </>
    );
  }

  // Render overlay modes
  return (
    <>
      <div
        className={cn(
          'fixed bg-card/95 backdrop-blur-md border border-border shadow-xl rounded-lg overflow-hidden transition-all duration-200',
          className
        )}
        style={{ 
          left: position.x, 
          top: position.y, 
          width: size.width, 
          height: mode === 'minimal' ? 'auto' : size.height,
          zIndex: 9999,
          maxHeight: mode === 'minimal' ? '200px' : size.height
        }}
      >
        <OverlayControls />
        
        <div className={cn(
          'overflow-y-auto',
          mode === 'minimal' ? 'p-2 max-h-32' : 'p-4'
        )}>
          {renderContent(true)}
        </div>
      </div>
    </>
  );
}