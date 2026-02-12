import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Header } from './components/Dashboard/Header';
import { TimerPanel } from './components/Dashboard/TimerPanel';
import { QuestList } from './components/Dashboard/QuestList';
import { StatusSummary } from './components/Dashboard/StatusSummary';
import { StatusRadar } from './components/Dashboard/StatusRadar';
import { SystemPanel } from './components/UI/SystemPanel';
import { LevelUpOverlay } from './components/UI/LevelUpOverlay';
import { SettingsModal } from './components/UI/SettingsModal';
import { AddTaskForm } from './components/Dashboard/AddTaskForm';
import { AnalyticsPanel } from './components/Dashboard/AnalyticsPanel';
import { BottomTabs } from './components/Navigation/BottomTabs';
import { SystemButton } from './components/UI/SystemButton';
import { PlayerStats, Quest, QuestRewards, StudySession, SystemView } from './types';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { playSystemSound } from './utils/audio';

// --- INITIAL DATA ---
const INITIAL_STATS: PlayerStats = {
  level: 1,
  exp: 0,
  requiredExp: 100,
  job: 'STUDENT',
  title: 'NOVICE SCHOLAR',
  hp: 2150,
  maxHp: 2150,
  mp: 380,
  maxMp: 380,
  fatigue: 0,
  attributes: { strength: 10, agility: 15, perception: 25, vitality: 20, intelligence: 35 }
};

const INITIAL_QUESTS: Quest[] = [
  {
    id: '1',
    title: 'DEEP READING',
    description: '[DAILY] Read 20 pages of material',
    target: 20,
    current: 0,
    completed: false,
    type: 'DAILY',
    rewards: { exp: 30, stat: 'intelligence', statValue: 2 }
  }
];

const STORAGE_KEY = 'sys_interface_data_v6';

// Tab Order Configuration
const TAB_ORDER = [SystemView.FOCUS, SystemView.TASKS, SystemView.STATS, SystemView.ANALYTICS];

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentView, setCurrentView] = useState<SystemView>(SystemView.FOCUS);
  const [stats, setStats] = useState<PlayerStats>(INITIAL_STATS);
  const [quests, setQuests] = useState<Quest[]>(INITIAL_QUESTS);
  const [history, setHistory] = useState<StudySession[]>([]);
  const [alert, setAlert] = useState<string | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);
  
  // Settings & Focus Lock State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [focusLockEnabled, setFocusLockEnabled] = useState(false);
  const [isFocusBroken, setIsFocusBroken] = useState(false);
  
  // Timer Active State (Zen Mode)
  const [isFocusMode, setIsFocusMode] = useState(false);
  
  // Penalty State
  const [isPenaltyActive, setIsPenaltyActive] = useState(false);
  const [lastActiveDate, setLastActiveDate] = useState<string>(new Date().toDateString());

  // Swipe State
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // --- PERSISTENCE & RESET LOGIC ---
  useEffect(() => {
    // Load Data
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setStats(parsed.stats);
        setQuests(parsed.quests);
        setLastActiveDate(parsed.lastActiveDate);
        setIsPenaltyActive(parsed.isPenaltyActive || false);
        setFocusLockEnabled(parsed.focusLockEnabled || false);
        setHistory(parsed.history || []);
      } catch (e) {
        console.error('Failed to load save data', e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save Data
  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      stats,
      quests,
      lastActiveDate,
      isPenaltyActive,
      focusLockEnabled,
      history
    }));
  }, [stats, quests, lastActiveDate, isPenaltyActive, focusLockEnabled, history, isLoaded]);

  // Daily Reset & Penalty Check
  useEffect(() => {
    if (!isLoaded) return;

    const checkDailyReset = () => {
      const today = new Date().toDateString();
      if (lastActiveDate !== today) {
        const incompleteDailies = quests.filter(q => q.type === 'DAILY' && !q.completed);
        
        if (incompleteDailies.length > 0) {
          setIsPenaltyActive(true);
          setCurrentView(SystemView.FOCUS); // Force to Focus/Penalty view
        }

        setQuests(prev => prev.map(q => 
          q.type === 'DAILY' ? { ...q, current: 0, completed: false } : q
        ));

        setLastActiveDate(today);
      }
    };

    checkDailyReset();
    const interval = setInterval(checkDailyReset, 60000); 
    return () => clearInterval(interval);
  }, [isLoaded, lastActiveDate, quests]);

  // --- DERIVED DATA ---
  const todayTotal = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return history
        .filter(h => h.date === todayStr)
        .reduce((acc, curr) => acc + curr.minutes, 0);
  }, [history]);

  const currentTabIndex = TAB_ORDER.indexOf(currentView);

  // --- NAVIGATION & SWIPE LOGIC ---
  
  const handleTouchStart = (e: React.TouchEvent) => {
    if (isPenaltyActive || isFocusMode) return; // Disable swipe in penalty or focus mode
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isPenaltyActive || isFocusMode || touchStartX.current === null || touchStartY.current === null) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;

    const diffX = touchStartX.current - touchEndX;
    const diffY = touchStartY.current - touchEndY;

    // Reset
    touchStartX.current = null;
    touchStartY.current = null;

    // Check for horizontal swipe (must be significantly more horizontal than vertical)
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
      if (diffX > 0) {
        // Swipe Left -> Next Tab
        if (currentTabIndex < TAB_ORDER.length - 1) {
          setCurrentView(TAB_ORDER[currentTabIndex + 1]);
        }
      } else {
        // Swipe Right -> Prev Tab
        if (currentTabIndex > 0) {
          setCurrentView(TAB_ORDER[currentTabIndex - 1]);
        }
      }
    }
  };

  // --- GAME LOGIC ---

  const triggerAlert = useCallback((msg: string) => {
    setAlert(msg);
    setTimeout(() => setAlert(null), 3000);
  }, []);

  const applyRewards = useCallback((rewards: QuestRewards) => {
    let levelUpOccurred = false;
    let rewardMsg = `REWARDS: +${rewards.exp} EXP`;
    if (rewards.stat) rewardMsg += `\n+${rewards.statValue} ${rewards.stat.toUpperCase().substring(0,3)}`;

    setStats(prev => {
      let newExp = prev.exp + rewards.exp;
      let newLevel = prev.level;
      let newReq = prev.requiredExp;
      
      const newAttributes = { ...prev.attributes };
      if (rewards.stat && rewards.statValue) {
        newAttributes[rewards.stat] += rewards.statValue;
      }

      while (newExp >= newReq) {
        newExp -= newReq;
        newLevel++;
        newReq = Math.floor(newReq * 1.5);
        levelUpOccurred = true;
        
        // Level up bonus
        newAttributes.intelligence += 1;
        newAttributes.perception += 1;
      }

      if (levelUpOccurred) {
        setShowLevelUp(true);
        playSystemSound('LEVEL_UP');
        if (navigator.vibrate) navigator.vibrate([400, 100, 100, 100, 100, 100]);
        setTimeout(() => setShowLevelUp(false), 3000);
      }

      return {
        ...prev,
        level: newLevel,
        exp: newExp,
        requiredExp: newReq,
        attributes: newAttributes
      };
    });

    if (!levelUpOccurred) triggerAlert(rewardMsg);
  }, [triggerAlert]);

  const handleQuestUpdate = useCallback((id: string) => {
    if (isPenaltyActive || isFocusBroken || isFocusMode) return; 

    setQuests(prev => prev.map(q => {
      if (q.id === id && !q.completed) {
        const newCurrent = Math.min(q.current + 1, q.target);
        const isCompleted = newCurrent >= q.target;
        if (isCompleted) applyRewards(q.rewards);
        return { ...q, current: newCurrent, completed: isCompleted };
      }
      return q;
    }));
  }, [isPenaltyActive, isFocusBroken, isFocusMode, applyRewards]);

  const handleTimerComplete = useCallback((mode: string) => {
    if (mode === 'PENALTY') {
      setIsPenaltyActive(false);
      triggerAlert("PENALTY ZONE CLEARED.\nSYSTEM RESTORED.");
      playSystemSound('COMPLETE');
      return;
    }

    let msg = '';
    if (mode === 'FOCUS') {
      msg = 'QUEST CLEAR: FOCUS SESSION';
      
      // Track Focus Time (25 minutes per standard session)
      const sessionMinutes = 25;
      const newSession: StudySession = {
        date: new Date().toISOString().split('T')[0],
        minutes: sessionMinutes,
        timestamp: Date.now()
      };
      setHistory(prev => [...prev, newSession]);

      applyRewards({ exp: 50, stat: 'intelligence', statValue: 1 });
    }
    else if (mode === 'SHORT_BREAK') msg = 'MANA RECOVERED.';
    else if (mode === 'LONG_BREAK') msg = 'GUILD REST COMPLETE.';
    
    if (mode !== 'FOCUS') triggerAlert(msg);
  }, [applyRewards, triggerAlert]);

  const handleAddTask = useCallback((title: string) => {
    const newQuest: Quest = {
      id: Date.now().toString(),
      title: title.toUpperCase(),
      description: '[USER TASK] Custom Objective',
      target: 1,
      current: 0,
      completed: false,
      type: 'DAILY',
      rewards: {
        exp: 20,
        stat: 'intelligence',
        statValue: 1
      }
    };
    setQuests(prev => [newQuest, ...prev]);
    triggerAlert("NEW OBJECTIVE ACQUIRED");
  }, [triggerAlert]);

  const handleOpenSettings = useCallback(() => setIsSettingsOpen(true), []);

  if (!isLoaded) return null;

  return (
    <div className={`h-[100dvh] overflow-hidden font-sans flex flex-col relative transition-colors duration-500
      ${isPenaltyActive ? 'bg-black text-system-danger' : 'bg-system-dark text-white'}
    `}>
      {/* Background Grid */}
      <div className={`fixed inset-0 pointer-events-none z-0 opacity-10 transition-all duration-500
           ${isPenaltyActive || isFocusBroken ? 'bg-[linear-gradient(#ff2a2a_1px,transparent_1px),linear-gradient(90deg,#ff2a2a_1px,transparent_1px)]' : 'bg-[linear-gradient(#1a3a5a_1px,transparent_1px),linear-gradient(90deg,#1a3a5a_1px,transparent_1px)]'}`}
           style={{ backgroundSize: '40px 40px' }} 
      />
      
      {/* Global Overlays */}
      <LevelUpOverlay visible={showLevelUp} level={stats.level} />
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        focusLockEnabled={focusLockEnabled}
        onToggleFocusLock={setFocusLockEnabled}
      />

      {/* FOCUS BROKEN OVERLAY */}
      {isFocusBroken && (
        <div className="fixed inset-0 z-[100] bg-system-danger/20 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-pulse">
           <div role="alert" className="max-w-md w-full bg-black/90 border-2 border-system-danger p-8 text-center shadow-[0_0_50px_rgba(255,42,42,0.5)] flex flex-col items-center gap-6">
              <ShieldAlert size={64} className="text-system-danger animate-bounce" />
              <div>
                <h1 className="text-4xl font-black text-system-danger tracking-[0.2em] mb-2">FOCUS BROKEN</h1>
                <p className="text-white font-mono uppercase tracking-widest">You left the Gate.</p>
                <p className="text-gray-400 font-mono text-sm mt-2">Timer has been paused.</p>
              </div>
              <div className="w-full h-[1px] bg-system-danger/50 my-2" />
              <SystemButton 
                variant="danger" 
                className="w-full"
                onClick={() => setIsFocusBroken(false)}
              >
                RETURN TO DUNGEON
              </SystemButton>
           </div>
        </div>
      )}
      
      {alert && !showLevelUp && !isPenaltyActive && !isFocusBroken && !isFocusMode && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] animate-pulse-fast w-[90%] md:w-auto pointer-events-none">
          <div role="alert" className="bg-system-dark/95 border border-system-blue text-system-blue px-8 py-4 rounded shadow-[0_0_30px_rgba(0,240,255,0.3)] text-center backdrop-blur-xl whitespace-pre-wrap">
            <span className="font-bold tracking-widest text-lg font-mono">{alert}</span>
          </div>
        </div>
      )}

      {isPenaltyActive && (
        <div className="fixed top-20 left-0 right-0 z-50 flex justify-center pointer-events-none">
           <div role="alert" className="bg-black/90 border-y-2 border-system-danger text-system-danger px-12 py-4 flex flex-col items-center animate-bounce shadow-[0_0_30px_#ff2a2a]">
             <AlertTriangle size={32} />
             <h1 className="text-2xl font-black tracking-[0.5em] mt-2">PENALTY ZONE</h1>
             <p className="font-mono text-sm mt-1">COMPLETE SURVIVAL TASK</p>
           </div>
        </div>
      )}

      {/* Header - Hidden in Focus Mode */}
      <div className={`transition-all duration-500 ease-in-out ${isFocusMode ? '-translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'}`}>
        <Header onOpenSettings={handleOpenSettings} />
      </div>

      {/* Main Content Area - Swipeable Carousel */}
      <main 
        className={`flex-grow relative z-10 overflow-hidden transition-all duration-500 ${isFocusMode ? 'mt-[-3.5rem] h-[100dvh]' : ''}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div 
          className="absolute inset-0 flex h-full transition-transform duration-300 ease-out"
          style={{ 
            width: '400%', 
            transform: `translateX(-${currentTabIndex * 25}%)` 
          }}
        >
          
          {/* VIEW 1: FOCUS (TIMER) */}
          <section 
            aria-labelledby="focus-engine-heading"
            className={`w-[25%] h-full flex flex-col justify-center transition-all duration-500 ${isFocusMode ? 'p-0' : 'px-4 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))]'}`}
          >
            <h2 id="focus-engine-heading" className="sr-only">Focus Engine</h2>
            <SystemPanel 
              title={isFocusMode ? undefined : (isPenaltyActive ? "SURVIVAL TIMER" : (focusLockEnabled ? "FOCUS ENGINE [LOCKED]" : "FOCUS ENGINE"))} 
              variant={isPenaltyActive ? 'danger' : 'default'}
              transparent={isFocusMode}
              className={`${isPenaltyActive ? 'shadow-[0_0_30px_#ff2a2a]' : 'shadow-[0_0_20px_rgba(0,240,255,0.15)]'} ${isFocusMode ? '!bg-transparent !border-0 !shadow-none !p-0 backdrop-blur-none' : ''}`}
            >
              <TimerPanel 
                onComplete={handleTimerComplete} 
                isPenalty={isPenaltyActive} 
                focusLockEnabled={focusLockEnabled}
                onFocusBroken={() => setIsFocusBroken(true)}
                todayTotal={todayTotal}
                onStateChange={setIsFocusMode}
              />
            </SystemPanel>
          </section>

          {/* VIEW 2: TASKS */}
          <section 
            aria-labelledby="quest-management-heading"
            className="w-[25%] h-full overflow-y-auto px-4 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))]"
          >
            <h2 id="quest-management-heading" className="sr-only">Quest Management</h2>
            <div className="flex flex-col h-full gap-4">
              <SystemPanel title="QUEST MANAGEMENT" className="min-h-min">
                  <div className="flex flex-col gap-4">
                    <AddTaskForm onAdd={handleAddTask} disabled={isPenaltyActive} />
                    <div className="h-[1px] bg-system-blue/20 w-full" />
                    <div className="flex-grow">
                      <QuestList quests={quests} onComplete={handleQuestUpdate} />
                    </div>
                  </div>
              </SystemPanel>
            </div>
          </section>

          {/* VIEW 3: STATS */}
          <section 
            aria-labelledby="player-status-heading"
            className="w-[25%] h-full overflow-y-auto px-4 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))]"
          >
             <h2 id="player-status-heading" className="sr-only">Player Status</h2>
             <div className="flex flex-col gap-4 min-h-min">
                <SystemPanel title="PLAYER STATUS">
                  <StatusSummary stats={stats} />
                </SystemPanel>
                <SystemPanel title="ATTRIBUTES">
                  <StatusRadar stats={stats} />
                </SystemPanel>
             </div>
          </section>

          {/* VIEW 4: ANALYTICS */}
          <section 
            aria-labelledby="system-analytics-heading"
            className="w-[25%] h-full overflow-y-auto px-4 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))]"
          >
             <h2 id="system-analytics-heading" className="sr-only">System Analytics</h2>
             <div className="flex flex-col h-full min-h-min">
                <SystemPanel title="SYSTEM ANALYTICS" className="h-auto">
                    <AnalyticsPanel history={history} />
                </SystemPanel>
             </div>
          </section>

        </div>
      </main>

      {/* Bottom Navigation - Hidden in Focus Mode */}
      <div className={`fixed bottom-0 left-0 w-full z-40 transition-transform duration-500 ease-in-out ${isFocusMode ? 'translate-y-full' : 'translate-y-0'}`}>
        <BottomTabs 
          currentView={currentView} 
          onViewChange={setCurrentView} 
          isPenaltyActive={isPenaltyActive}
        />
      </div>
    </div>
  );
}