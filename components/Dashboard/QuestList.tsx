import React from 'react';
import { Quest } from '../../types';
import { CheckCircle, Circle, AlertTriangle, Zap, Dumbbell, Brain, Activity, Eye, Shield } from 'lucide-react';

interface QuestListProps {
  quests: Quest[];
  onComplete: (id: string) => void;
}

const StatIcon = ({ stat }: { stat: string }) => {
  switch (stat) {
    case 'strength': return <Dumbbell size={12} />;
    case 'intelligence': return <Brain size={12} />;
    case 'agility': return <Activity size={12} />;
    case 'perception': return <Eye size={12} />;
    case 'vitality': return <Shield size={12} />;
    default: return <Zap size={12} />;
  }
};

export const QuestList = React.memo<QuestListProps>(({ quests, onComplete }) => {
  return (
    <div className="flex flex-col gap-3 h-full">
      {quests.map((quest) => (
        <div 
          key={quest.id} 
          className={`
            group relative p-3 border rounded transition-all duration-200
            ${quest.type === 'PENALTY' ? 'border-system-danger/50 bg-system-danger/5 hover:bg-system-danger/10' : 'border-system-blue/30 bg-system-blue/5 hover:bg-system-blue/10'}
          `}
        >
          <div className="flex justify-between items-start mb-2">
            <div className="flex-1">
               <div className="flex items-center gap-2">
                 {quest.type === 'PENALTY' && <AlertTriangle size={14} className="text-system-danger animate-bounce" />}
                 <h4 className={`text-sm font-bold tracking-wide ${quest.completed ? 'line-through text-gray-500' : 'text-white'}`}>
                   {quest.title}
                 </h4>
               </div>
               <p className="text-xs text-gray-400 mt-1">{quest.description}</p>
               
               {/* Rewards Display */}
               {!quest.completed && (
                 <div className="flex gap-2 mt-2">
                    <div className="text-[10px] px-1.5 py-0.5 rounded bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 flex items-center gap-1">
                      <span>+{quest.rewards.exp} XP</span>
                    </div>
                    {quest.rewards.stat && (
                      <div className="text-[10px] px-1.5 py-0.5 rounded bg-system-purple/10 border border-system-purple/30 text-system-purple uppercase flex items-center gap-1">
                        <StatIcon stat={quest.rewards.stat} />
                        <span>+{quest.rewards.statValue} {quest.rewards.stat.substring(0,3)}</span>
                      </div>
                    )}
                 </div>
               )}
            </div>
            <button 
              onClick={() => onComplete(quest.id)}
              className={`transition-colors ml-2 ${quest.completed ? 'text-system-success' : 'text-gray-600 hover:text-system-blue'}`}
              aria-label={quest.completed ? `Mark ${quest.title} as incomplete` : `Mark ${quest.title} as complete`}
            >
              {quest.completed ? <CheckCircle size={20} /> : <Circle size={20} />}
            </button>
          </div>

          {/* Progress Bar */}
          <div className="flex items-center gap-2 mt-2">
             <div className="flex-grow h-1.5 bg-black/50 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${quest.completed ? 'bg-system-success' : (quest.type === 'PENALTY' ? 'bg-system-danger' : 'bg-system-blue')}`} 
                  style={{ width: `${(quest.current / quest.target) * 100}%` }}
                />
             </div>
             <span className="text-xs font-mono text-gray-400 min-w-[3rem] text-right">
               {quest.current}/{quest.target}
             </span>
          </div>
        </div>
      ))}

      {quests.length === 0 && (
        <div className="h-full flex items-center justify-center text-gray-600 text-sm">
          NO ACTIVE QUESTS
        </div>
      )}
    </div>
  );
});