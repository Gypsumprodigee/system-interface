import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, PolarRadiusAxis } from 'recharts';
import { PlayerStats } from '../../types';
import { Zap, Shield, Activity, Eye, Brain } from 'lucide-react';

interface StatusRadarProps {
  stats: PlayerStats;
}

export const StatusRadar = React.memo<StatusRadarProps>(({ stats }) => {
  const data = [
    { subject: 'STR', A: stats.attributes.strength, fullMark: 100 },
    { subject: 'AGI', A: stats.attributes.agility, fullMark: 100 },
    { subject: 'PER', A: stats.attributes.perception, fullMark: 100 },
    { subject: 'VIT', A: stats.attributes.vitality, fullMark: 100 },
    { subject: 'INT', A: stats.attributes.intelligence, fullMark: 100 },
  ];

  const attributeList = [
    { id: 'strength', label: 'STRENGTH', value: stats.attributes.strength, icon: Zap, color: 'text-red-400', bar: 'bg-red-500' },
    { id: 'agility', label: 'AGILITY', value: stats.attributes.agility, icon: Activity, color: 'text-green-400', bar: 'bg-green-500' },
    { id: 'perception', label: 'PERCEPTION', value: stats.attributes.perception, icon: Eye, color: 'text-purple-400', bar: 'bg-purple-500' },
    { id: 'vitality', label: 'VITALITY', value: stats.attributes.vitality, icon: Shield, color: 'text-yellow-400', bar: 'bg-yellow-500' },
    { id: 'intelligence', label: 'INTELLIGENCE', value: stats.attributes.intelligence, icon: Brain, color: 'text-blue-400', bar: 'bg-blue-500' },
  ];

  return (
    <div className="flex flex-col gap-6 w-full h-auto">
      
      {/* Chart Section - Fixed Height */}
      <div className="w-full h-[220px] relative shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
            <PolarGrid stroke="#1a3a5a" />
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ fill: '#00f0ff', fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 'bold' }} 
            />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Player"
              dataKey="A"
              stroke="#b026ff"
              strokeWidth={2}
              fill="#b026ff"
              fillOpacity={0.4}
            />
          </RadarChart>
        </ResponsiveContainer>
        {/* Center Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-white rounded-full shadow-[0_0_15px_#fff]" />
      </div>

      <div className="h-[1px] w-full bg-system-blue/20" />

      {/* Attribute List Section - Auto Height */}
      <div className="flex flex-col gap-3 pb-2">
        {attributeList.map((attr) => (
          <div key={attr.id} className="flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <div className={`flex items-center gap-2 ${attr.color}`}>
                <attr.icon size={14} />
                <span className="text-xs font-bold tracking-wider">{attr.label}</span>
              </div>
              <span className="text-sm font-mono font-bold text-white">{attr.value}</span>
            </div>
            
            <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
              <div 
                className={`h-full ${attr.bar} shadow-[0_0_8px_currentColor] transition-all duration-500`}
                style={{ width: `${Math.min(attr.value, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="text-center text-[10px] text-gray-500 font-mono tracking-widest mt-2 uppercase">
        Available Points: 0
      </div>
    </div>
  );
});