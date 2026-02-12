export interface PlayerStats {
  level: number;
  exp: number;
  requiredExp: number;
  job: string;
  title: string;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  fatigue: number;
  attributes: {
    strength: number;
    agility: number;
    perception: number;
    vitality: number;
    intelligence: number;
  };
}

export interface QuestRewards {
  exp: number;
  stat?: keyof PlayerStats['attributes'];
  statValue?: number;
  gold?: number;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  completed: boolean;
  reward?: string; // Legacy display string, optional
  rewards: QuestRewards;
  type: 'DAILY' | 'MAIN' | 'PENALTY';
}

export interface StudySession {
  date: string; // ISO Date String (YYYY-MM-DD)
  minutes: number;
  timestamp: number;
}

export enum SystemView {
  FOCUS = 'FOCUS',
  TASKS = 'TASKS',
  STATS = 'STATS',
  ANALYTICS = 'ANALYTICS'
}