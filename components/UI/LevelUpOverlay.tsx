import React from 'react';

interface LevelUpOverlayProps {
  level: number;
  visible: boolean;
}

export const LevelUpOverlay: React.FC<LevelUpOverlayProps> = ({ level, visible }) => {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95">
      {/* White Flash Effect */}
      <div className="absolute inset-0 bg-white animate-flash pointer-events-none z-50" />
      
      {/* Particles Container */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
         {[...Array(25)].map((_, i) => (
             <div 
               key={i}
               className="absolute w-2 h-2 bg-system-purple rounded-full shadow-[0_0_10px_#b026ff]"
               style={{
                 left: `${Math.random() * 100}%`,
                 top: '100%',
                 animation: `floatUp ${1.5 + Math.random() * 1.5}s linear forwards`,
                 animationDelay: `${Math.random() * 0.5}s`
               }}
             />
         ))}
      </div>

      <div className="relative z-10 text-center flex flex-col items-center gap-6 animate-scale-in">
        <h2 className="text-xl md:text-2xl text-system-blue tracking-[0.5em] font-bold uppercase drop-shadow-[0_0_10px_#00f0ff]">
          System Alert
        </h2>
        
        <div className="relative">
          <h1 className="text-6xl md:text-9xl font-black italic text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-yellow-400 to-yellow-600 filter drop-shadow-[0_0_25px_rgba(234,179,8,0.8)] tracking-tighter">
            LEVEL UP!
          </h1>
          {/* Duplicate for glow intensity */}
          <h1 className="absolute inset-0 text-6xl md:text-9xl font-black italic text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-yellow-400 to-yellow-600 blur-lg opacity-50 tracking-tighter pointer-events-none">
            LEVEL UP!
          </h1>
        </div>

        <div className="flex items-center gap-6 mt-4">
           <div className="h-[2px] w-16 md:w-32 bg-system-blue shadow-[0_0_10px_#00f0ff]" />
           <span className="text-5xl md:text-6xl font-mono font-bold text-white drop-shadow-[0_0_15px_#fff]">
             {level}
           </span>
           <div className="h-[2px] w-16 md:w-32 bg-system-blue shadow-[0_0_10px_#00f0ff]" />
        </div>
      </div>
    </div>
  );
};