import React, { useState, useEffect } from 'react';
import { Bell, Battery, Wifi, Settings } from 'lucide-react';

interface HeaderProps {
  onOpenSettings: () => void;
}

const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    // Sync with the start of the next second for accuracy
    const now = new Date();
    const delay = 1000 - now.getMilliseconds();
    
    let timer: ReturnType<typeof setInterval>;
    
    const startTimer = () => {
      setTime(new Date());
      timer = setInterval(() => setTime(new Date()), 1000);
    };

    const initialTimeout = setTimeout(startTimer, delay);

    return () => {
      clearTimeout(initialTimeout);
      if (timer) clearInterval(timer);
    };
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return <span className="hidden md:block text-lg font-mono font-bold">{formatTime(time)}</span>;
};

export const Header = React.memo<HeaderProps>(({ onOpenSettings }) => {
  return (
    <header className="sticky top-0 shrink-0 w-full border-b border-system-blue/30 bg-system-dark/95 backdrop-blur-md z-50 pt-[env(safe-area-inset-top)] shadow-lg shadow-system-blue/5">
      <div className="h-14 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-6 bg-system-blue shadow-[0_0_8px_#00f0ff]" />
          <h1 className="text-xl font-bold tracking-widest text-white">
            SYSTEM <span className="text-system-blue text-xs align-top">STUDY OS</span>
          </h1>
        </div>

        {/* Center Alert - only visible on larger screens or essential */}
        <div className="hidden md:flex items-center px-4 py-1 bg-system-blue/5 rounded border border-system-blue/20">
          <span className="text-system-blue text-xs tracking-[0.2em] animate-pulse">FOCUS MODE ACTIVE</span>
        </div>

        <div className="flex items-center gap-4 text-system-blue/80">
          <Clock />
          <div className="hidden md:flex gap-2 text-xs">
             <Wifi size={16} />
             <Battery size={16} />
          </div>
          <button 
            onClick={onOpenSettings}
            className="text-white hover:text-system-blue cursor-pointer transition-colors p-1 hover:bg-white/5 rounded"
            aria-label="Open Settings"
          >
            <Settings size={20} />
          </button>
        </div>
      </div>
    </header>
  );
});