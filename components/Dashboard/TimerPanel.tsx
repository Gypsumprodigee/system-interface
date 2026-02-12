import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, FastForward, RotateCcw, AlertTriangle, Square, Clock } from 'lucide-react';
import { SystemButton } from '../UI/SystemButton';
import { playSystemSound } from '../../utils/audio';

type TimerMode = 'FOCUS' | 'SHORT_BREAK' | 'LONG_BREAK' | 'PENALTY';

interface TimerPanelProps {
  onComplete?: (mode: string) => void;
  isPenalty?: boolean;
  focusLockEnabled?: boolean;
  onFocusBroken?: () => void;
  todayTotal?: number;
  onStateChange?: (active: boolean) => void;
}

const CONFIG: Record<TimerMode, { duration: number; label: string; color: string }> = {
  FOCUS: { duration: 25 * 60, label: 'DUNGEON RAID (FOCUS)', color: 'purple' },
  SHORT_BREAK: { duration: 5 * 60, label: 'MANA RECOVERY', color: 'blue' },
  LONG_BREAK: { duration: 20 * 60, label: 'GUILD REST', color: 'success' },
  PENALTY: { duration: 15 * 60, label: 'PENALTY ZONE', color: 'danger' } // 15 min penalty
};

const TIMER_STORAGE_KEY = 'sys_timer_state_v1';

export const TimerPanel = React.memo<TimerPanelProps>(({ 
  onComplete, 
  isPenalty = false,
  focusLockEnabled = false,
  onFocusBroken,
  todayTotal = 0,
  onStateChange
}) => {
  // --- INITIAL STATE LOADING ---
  const [initialState] = useState(() => {
    // If penalty is active on mount, force penalty state
    if (isPenalty) {
      return {
        mode: 'PENALTY' as TimerMode,
        timeLeft: CONFIG.PENALTY.duration,
        isActive: false,
        stage: 1
      };
    }

    if (typeof window === 'undefined') {
      return {
        mode: 'FOCUS' as TimerMode,
        timeLeft: CONFIG.FOCUS.duration,
        isActive: false,
        stage: 1
      };
    }

    try {
      const raw = localStorage.getItem(TIMER_STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        let { mode, timeLeft, isActive, stage, timestamp } = saved;
        
        // Calculate elapsed time if it was active
        if (isActive && timestamp) {
          const elapsedSeconds = Math.floor((Date.now() - timestamp) / 1000);
          timeLeft = timeLeft - elapsedSeconds;
          
          if (timeLeft <= 0) {
            timeLeft = 0;
            // Keep isActive true to trigger completion effect immediately on mount
          }
        }
        return { mode, timeLeft, isActive, stage };
      }
    } catch (e) {
      console.error("Failed to load timer state", e);
    }

    // Default
    return {
      mode: 'FOCUS' as TimerMode,
      timeLeft: CONFIG.FOCUS.duration,
      isActive: false,
      stage: 1
    };
  });

  const [mode, setMode] = useState<TimerMode>(initialState.mode);
  const [timeLeft, setTimeLeft] = useState(initialState.timeLeft);
  const [isActive, setIsActive] = useState(initialState.isActive);
  const [stage, setStage] = useState(initialState.stage);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // --- PERSISTENCE EFFECT ---
  useEffect(() => {
    const state = {
      mode,
      timeLeft,
      isActive,
      stage,
      timestamp: Date.now()
    };
    localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(state));
  }, [mode, timeLeft, isActive, stage]);

  // Sync active state with parent (Zen Mode)
  useEffect(() => {
    if (onStateChange) {
      onStateChange(isActive);
    }
  }, [isActive, onStateChange]);

  // --- FOCUS LOCK LOGIC ---
  useEffect(() => {
    const handleVisibilityChange = () => {
      // Only trigger if: Hidden + Timer Running + Mode is Focus + Lock Enabled
      if (document.hidden && isActive && mode === 'FOCUS' && focusLockEnabled) {
        setIsActive(false); // Pause Timer
        if (onFocusBroken) onFocusBroken(); // Notify Parent
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [isActive, mode, focusLockEnabled, onFocusBroken]);


  useEffect(() => {
    if (isPenalty) {
      setMode('PENALTY');
      setTimeLeft(CONFIG.PENALTY.duration);
      setIsActive(false);
    } else if (mode === 'PENALTY' && !isPenalty) {
      // Reset to default focus if penalty is cleared
      setMode('FOCUS');
      setTimeLeft(CONFIG.FOCUS.duration);
      setIsActive(false); 
    }
  }, [isPenalty]);

  // Extract handleTimerComplete to use in effect and skipPhase
  const handleTimerComplete = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    if (navigator.vibrate) navigator.vibrate([500, 200, 500]);
    playSystemSound('COMPLETE');

    if (Notification.permission === 'granted') {
      new Notification(isPenalty ? "PENALTY CLEARED" : "QUEST CLEAR", {
        body: isPenalty ? "Survival confirmed. System restrictions lifted." : "The System acknowledges your effort.",
      });
    }

    if (onComplete) onComplete(mode);

    if (mode === 'PENALTY') {
      setIsActive(false);
      return;
    }

    // Determine next state
    let nextMode: TimerMode = 'FOCUS';
    let nextStage = stage;
    
    if (mode === 'FOCUS') {
      if (stage >= 4) {
        nextMode = 'LONG_BREAK';
      } else {
        nextMode = 'SHORT_BREAK';
      }
    } else if (mode === 'SHORT_BREAK') {
      nextMode = 'FOCUS';
      nextStage = stage + 1;
    } else if (mode === 'LONG_BREAK') {
      nextMode = 'FOCUS';
      nextStage = 1;
    }

    setMode(nextMode);
    setStage(nextStage);
    setTimeLeft(CONFIG[nextMode].duration);
    setIsActive(true); // Auto-start next phase
  }, [mode, stage, isPenalty, onComplete]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      handleTimerComplete();
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft, handleTimerComplete]);

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  };

  const toggleTimer = useCallback(() => {
    if (!isActive) {
      requestNotificationPermission();
      playSystemSound('START');
    }
    setIsActive(prev => !prev);
  }, [isActive]);
  
  const resetTimer = useCallback(() => {
    setIsActive(false);
    setTimeLeft(CONFIG[mode].duration);
  }, [mode]);

  const skipPhase = useCallback(() => {
    handleTimerComplete();
  }, [handleTimerComplete]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = timeLeft / CONFIG[mode].duration;
  const config = CONFIG[mode];

  return (
    <div className="flex flex-col items-center justify-center py-8 gap-4 relative overflow-hidden min-h-[300px]">
      {/* Background Pulse */}
      <div className={`absolute inset-0 pointer-events-none opacity-5 transition-colors duration-1000 
        ${mode === 'PENALTY' ? 'bg-system-danger animate-pulse-fast' : (mode === 'FOCUS' ? 'bg-system-purple animate-pulse' : 'bg-system-blue')}`} 
      />

      {isPenalty && (
        <div className="flex items-center gap-2 text-system-danger animate-bounce mb-2">
          <AlertTriangle size={24} />
          <span className="font-bold tracking-widest">SURVIVE</span>
          <AlertTriangle size={24} />
        </div>
      )}

      {/* Focus Lock Indicator */}
      {focusLockEnabled && mode === 'FOCUS' && !isPenalty && (
        <div className="absolute top-2 right-2 flex items-center gap-1 text-[10px] text-system-danger border border-system-danger/30 px-2 py-0.5 rounded opacity-70">
           <div className="w-1.5 h-1.5 bg-system-danger rounded-full animate-pulse" />
           LOCK ACTIVE
        </div>
      )}

      <div className="text-center z-10">
        <div className={`text-xs font-bold tracking-[0.2em] uppercase mb-1 
          ${mode === 'PENALTY' ? 'text-system-danger' : 
            (mode === 'FOCUS' ? 'text-system-purple' : 
            (mode === 'LONG_BREAK' ? 'text-system-success' : 'text-system-blue'))
          }`}>
          {config.label}
        </div>
        
        <div 
          role="timer"
          aria-live="polite"
          aria-atomic="true"
          id="focus-timer"
          className={`text-6xl md:text-8xl font-mono font-bold tracking-widest transition-colors duration-500
          drop-shadow-[0_0_15px_rgba(255,255,255,0.15)]
          ${mode === 'PENALTY' ? 'text-system-danger drop-shadow-[0_0_20px_rgba(255,42,42,0.5)]' : 
            (mode === 'FOCUS' ? 'text-white' : 
            (mode === 'LONG_BREAK' ? 'text-system-success' : 'text-system-blue'))}
        `}>
          {formatTime(timeLeft)}
        </div>

        {!isPenalty && (
          <div className="flex flex-col items-center gap-2 mt-4">
             {/* Cycle Dots */}
             <div className="flex gap-2">
                <div className={`h-1.5 w-1.5 rounded-full ${stage >= 1 ? 'bg-system-purple shadow-[0_0_5px_#b026ff]' : 'bg-gray-800'}`} />
                <div className={`h-1.5 w-1.5 rounded-full ${stage >= 2 ? 'bg-system-purple shadow-[0_0_5px_#b026ff]' : 'bg-gray-800'}`} />
                <div className={`h-1.5 w-1.5 rounded-full ${stage >= 3 ? 'bg-system-purple shadow-[0_0_5px_#b026ff]' : 'bg-gray-800'}`} />
                <div className={`h-1.5 w-1.5 rounded-full ${stage >= 4 ? 'bg-system-purple shadow-[0_0_5px_#b026ff]' : 'bg-gray-800'}`} />
             </div>
             
             {/* Today's Total */}
             <div className="mt-2 flex items-center gap-2 text-system-blue/80 bg-system-blue/5 px-3 py-1 rounded-full border border-system-blue/20">
                <Clock size={12} />
                <span className="text-xs font-mono tracking-wider">TODAY: {todayTotal} MIN</span>
             </div>
             
             {/* Motivational Msg */}
             {todayTotal > 120 && (
                <span className="text-[10px] text-orange-400 font-bold tracking-widest animate-pulse">
                   HUNTER RANK RISING 🔥
                </span>
             )}
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-sm px-8 z-10">
        <div className={`h-1.5 w-full bg-gray-900 rounded-full overflow-hidden border border-white/10`}>
          <div 
            className={`h-full transition-all duration-1000 ease-linear 
              ${mode === 'PENALTY' ? 'bg-system-danger shadow-[0_0_10px_#ff2a2a]' :
                (mode === 'FOCUS' ? 'bg-system-purple shadow-[0_0_10px_#b026ff]' : 
                (mode === 'LONG_BREAK' ? 'bg-system-success shadow-[0_0_10px_#2aff5f]' : 'bg-system-blue shadow-[0_0_10px_#00f0ff]'))}
            `}
            style={{ width: `${progress * 100}%` }} 
          />
        </div>
      </div>

      <div className="flex gap-4 mt-4 w-full justify-center z-10">
        <SystemButton 
          onClick={toggleTimer} 
          variant={mode === 'PENALTY' ? 'danger' : (mode === 'FOCUS' ? 'primary' : 'ghost')} 
          className={`w-24 flex justify-center ${mode === 'FOCUS' && !isPenalty ? '!border-system-purple !text-system-purple' : ''}`}
          aria-label={isActive ? "Pause Focus Session" : "Start Focus Session"}
        >
          {isActive ? <Pause size={24} /> : <Play size={24} />}
        </SystemButton>
        
        {!isPenalty && (
          <>
            {/* HIDE PREVIEW/SKIP CONTROLS DURING FOCUS */}
            {mode !== 'FOCUS' && (
              <SystemButton 
                onClick={skipPhase} 
                variant="ghost" 
                className="w-20 flex justify-center hover:text-white"
                aria-label="Skip Current Phase"
              >
                <FastForward size={24} />
              </SystemButton>
            )}

            {/* END SESSION / RESET (Visible in Focus, but distinct icon) */}
            <SystemButton 
              onClick={resetTimer} 
              variant="ghost" 
              className={`w-20 flex justify-center hover:text-white ${mode === 'FOCUS' ? 'text-system-danger/80 hover:text-system-danger' : ''}`}
              aria-label={mode === 'FOCUS' ? "Stop Session" : "Reset Timer"}
            >
              {mode === 'FOCUS' ? <Square size={24} /> : <RotateCcw size={24} />}
            </SystemButton>
          </>
        )}
      </div>
    </div>
  );
});