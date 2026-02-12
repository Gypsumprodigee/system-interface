import React from 'react';
import { Crosshair, ListTodo, User, BarChart2 } from 'lucide-react';
import { SystemView } from '../../types';

interface BottomTabsProps {
  currentView: SystemView;
  onViewChange: (view: SystemView) => void;
  isPenaltyActive?: boolean;
}

export const BottomTabs = React.memo<BottomTabsProps>(({ currentView, onViewChange, isPenaltyActive = false }) => {
  const tabs = [
    { id: SystemView.FOCUS, label: 'FOCUS', icon: Crosshair },
    { id: SystemView.TASKS, label: 'TASKS', icon: ListTodo },
    { id: SystemView.STATS, label: 'STATUS', icon: User },
    { id: SystemView.ANALYTICS, label: 'SYSTEM', icon: BarChart2 },
  ];

  return (
    <nav 
      aria-label="Primary Navigation"
      className={`
      fixed bottom-0 left-0 w-full z-40 bg-system-dark/95 backdrop-blur-md border-t border-system-border
      pb-[env(safe-area-inset-bottom)] transition-all duration-300
      ${isPenaltyActive ? 'border-system-danger' : 'border-system-blue/30'}
    `}>
      <div className="flex justify-around items-center h-16 px-2">
        {tabs.map((tab) => {
          const isActive = currentView === tab.id;
          const Icon = tab.icon;
          
          return (
            <button
              key={tab.id}
              onClick={() => onViewChange(tab.id)}
              disabled={isPenaltyActive && tab.id !== SystemView.FOCUS}
              aria-current={isActive ? 'page' : undefined}
              className={`
                flex flex-col items-center justify-center w-full h-full gap-1
                transition-all duration-200 relative
                ${isPenaltyActive && tab.id !== SystemView.FOCUS ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              {/* Active Glow Background */}
              {isActive && (
                <div className={`absolute inset-0 bg-gradient-to-t from-system-blue/10 to-transparent ${isPenaltyActive ? 'from-system-danger/10' : ''}`} />
              )}
              
              {/* Top Indicator Line */}
              {isActive && (
                <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 shadow-[0_0_10px_currentColor] ${isPenaltyActive ? 'bg-system-danger' : 'bg-system-blue'}`} />
              )}

              <Icon 
                size={20} 
                className={`transition-all duration-300 ${
                  isActive 
                    ? (isPenaltyActive ? 'text-system-danger drop-shadow-[0_0_8px_rgba(255,42,42,0.8)]' : 'text-system-blue drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]') 
                    : 'text-gray-500'
                }`} 
              />
              
              <span className={`text-[10px] font-bold tracking-widest ${
                isActive 
                  ? (isPenaltyActive ? 'text-system-danger' : 'text-white') 
                  : 'text-gray-600'
              }`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
});