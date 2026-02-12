import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { StudySession } from '../../types';
import { Trophy, Flame, Calendar, Clock } from 'lucide-react';

interface AnalyticsPanelProps {
  history: StudySession[];
}

export const AnalyticsPanel = React.memo<AnalyticsPanelProps>(({ history }) => {
  // --- DATA PROCESSING ---
  const analyticsData = useMemo(() => {
    const today = new Date();
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(today.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    // Chart Data
    const chartData = last7Days.map(dateStr => {
      const dayMinutes = history
        .filter(h => h.date === dateStr)
        .reduce((sum, session) => sum + session.minutes, 0);
      
      const dateObj = new Date(dateStr);
      return {
        date: dateStr,
        day: dateObj.toLocaleDateString('en-US', { weekday: 'short' }), // Mon, Tue
        minutes: dayMinutes
      };
    });

    // Stats
    const totalWeeklyMinutes = chartData.reduce((sum, d) => sum + d.minutes, 0);
    const dailyAverage = Math.round(totalWeeklyMinutes / 7);
    const bestDay = Math.max(...chartData.map(d => d.minutes));
    const totalSessions = history.length;

    // Streak Calculation
    let streak = 0;
    const sortedHistoryDates = [...new Set(history.map(h => h.date))].sort().reverse();
    
    // Check if studied today
    const todayStr = today.toISOString().split('T')[0];
    let checkDate = new Date();
    
    // Simple streak logic: check backwards day by day
    for (let i = 0; i < 365; i++) {
        const dStr = checkDate.toISOString().split('T')[0];
        if (sortedHistoryDates.includes(dStr)) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else if (i === 0 && !sortedHistoryDates.includes(todayStr)) {
            // Allow streak to persist if today just started and we haven't studied yet, 
            // but we studied yesterday.
            checkDate.setDate(checkDate.getDate() - 1);
            if (!sortedHistoryDates.includes(checkDate.toISOString().split('T')[0])) {
                break;
            }
        } else {
            break;
        }
    }

    return { chartData, totalWeeklyMinutes, dailyAverage, bestDay, totalSessions, streak };
  }, [history]);

  // --- BADGES ---
  const badges = [
    {
      id: 'streak',
      label: 'CONSISTENT HUNTER',
      active: analyticsData.streak >= 5,
      icon: <Flame size={14} />,
      color: 'text-orange-500 border-orange-500/50 bg-orange-500/10'
    },
    {
      id: 'elite',
      label: 'ELITE FOCUS',
      active: analyticsData.totalWeeklyMinutes >= 600,
      icon: <Trophy size={14} />,
      color: 'text-system-purple border-system-purple/50 bg-system-purple/10'
    }
  ];

  return (
    <div className="flex flex-col gap-4 h-full">
        {/* Top Row Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <StatBox label="WEEKLY TOTAL" value={`${Math.floor(analyticsData.totalWeeklyMinutes / 60)}h ${analyticsData.totalWeeklyMinutes % 60}m`} icon={<Clock size={12}/>} />
            <StatBox label="DAILY AVG" value={`${analyticsData.dailyAverage}m`} icon={<Calendar size={12}/>} />
            <StatBox label="BEST DAY" value={`${analyticsData.bestDay}m`} color="text-system-blue" />
            <StatBox label="TOTAL RAIDS" value={analyticsData.totalSessions} color="text-system-purple" />
        </div>

        {/* Chart */}
        <div className="flex-grow min-h-[150px] w-full bg-black/20 rounded border border-system-blue/10 p-2 relative">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsData.chartData}>
                    <XAxis 
                        dataKey="day" 
                        tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'Rajdhani' }} 
                        axisLine={false}
                        tickLine={false}
                    />
                    <Tooltip 
                        cursor={{ fill: 'rgba(0, 240, 255, 0.1)' }}
                        contentStyle={{ backgroundColor: '#050508', borderColor: '#1a3a5a', fontSize: '12px' }}
                        itemStyle={{ color: '#00f0ff' }}
                    />
                    <Bar dataKey="minutes" radius={[2, 2, 0, 0]}>
                        {analyticsData.chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.minutes > 0 ? '#00f0ff' : '#1a3a5a'} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
            
            {/* Grid Overlay Effect */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(0,240,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,240,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px]" />
        </div>

        {/* Badges */}
        <div className="flex gap-2 min-h-[2rem]">
            {badges.map(badge => badge.active && (
                <div key={badge.id} className={`flex items-center gap-1.5 px-3 py-1 rounded border text-[10px] font-bold tracking-wider animate-scale-in ${badge.color}`}>
                    {badge.icon}
                    <span>{badge.label}</span>
                </div>
            ))}
            {badges.every(b => !b.active) && (
                <span className="text-xs text-gray-600 font-mono self-center">NO ACTIVE BADGES</span>
            )}
        </div>
    </div>
  );
});

const StatBox = ({ label, value, icon, color = "text-white" }: any) => (
    <div className="bg-system-blue/5 border border-system-blue/20 rounded p-2 flex flex-col justify-between">
        <div className="flex justify-between items-start">
            <span className="text-[10px] text-gray-500 font-bold tracking-wider">{label}</span>
            {icon && <span className="text-system-blue/50">{icon}</span>}
        </div>
        <span className={`text-lg font-mono font-bold leading-none mt-1 ${color}`}>{value}</span>
    </div>
);