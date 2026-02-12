import React from 'react';
import { PlayerStats } from '../../types';

interface StatusSummaryProps {
  stats: PlayerStats;
}

const ProgressBar: React.FC<{ label: string; current: number; max: number; color: string; showMax?: boolean }> = ({ label, current, max, color, showMax = true }) => (
  <div className="flex flex-col gap-1">
    <div className="flex justify-between text-xs font-bold tracking-wider">
      <span className={color}>{label}</span>
      <span className="text-gray-400 font-mono">
        {current}{showMax ? `/${max}` : ''}
      </span>
    </div>
    <div className="h-2 bg-black/60 border border-gray-800 rounded-sm overflow-hidden relative">
      <div 
        className={`h-full transition-all duration-500 ${
          color.includes('danger') ? 'bg-system-danger' : 
          color.includes('blue') ? 'bg-system-blue' : 
          color.includes('purple') ? 'bg-system-purple' : 
          color.includes('yellow') ? 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.5)]' : 'bg-white'
        }`}
        style={{ width: `${Math.min((current / max) * 100, 100)}%` }}
      />
      {/* Grid lines overlay for tech effect */}
      <div className="absolute inset-0 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAIklEQVQIW2NkQAKrVq36zwjjgzhhYWGMYAEYB8RmROaABADeOQ8CXl/xfgAAAABJRU5ErkJggg==')] opacity-30" />
    </div>
  </div>
);

export const StatusSummary = React.memo<StatusSummaryProps>(({ stats }) => {
  return (
    <div className="flex flex-col gap-4 h-full justify-center">
      <div className="flex justify-between items-end border-b border-gray-800 pb-2">
         <div>
           <span className="text-xs text-gray-500 block mb-1">NAME</span>
           <span className="text-lg font-bold text-white tracking-widest">SUNG JIN-WOO</span>
         </div>
         <div className="text-right">
           <span className="text-xs text-gray-500 block mb-1">LEVEL</span>
           <span className="text-3xl font-bold text-system-blue font-mono drop-shadow-[0_0_5px_#00f0ff]">{stats.level}</span>
         </div>
      </div>
      
      <div className="space-y-3">
        <ProgressBar label="HP" current={stats.hp} max={stats.maxHp} color="text-system-danger" />
        <ProgressBar label="MP" current={stats.mp} max={stats.maxMp} color="text-system-blue" />
        <ProgressBar label="FATIGUE" current={stats.fatigue} max={100} color="text-system-purple" />
        
        {/* XP Bar */}
        <div className="mt-1">
          <ProgressBar label={`EXP [${((stats.exp / stats.requiredExp) * 100).toFixed(1)}%]`} current={stats.exp} max={stats.requiredExp} color="text-yellow-400" />
        </div>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
         <div className="bg-white/5 p-2 rounded border border-white/10">
           <span className="text-gray-500 block">JOB</span>
           <span className="text-white font-bold">{stats.job}</span>
         </div>
         <div className="bg-white/5 p-2 rounded border border-white/10">
           <span className="text-gray-500 block">TITLE</span>
           <span className="text-white font-bold truncate">{stats.title}</span>
         </div>
      </div>
    </div>
  );
});