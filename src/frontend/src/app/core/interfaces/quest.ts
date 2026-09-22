export interface Quest {
  id: string;
  bannerSrc?: string;
  points?: number;
  img?: string;
  info?: string;
  completedTasks?: number;
  totalTasks?: number;
  handle?: string;
  platform?: string;
  actions?: Action[];
}

export interface Action {
  quest_action_id: string;
  action_display_text: string;
  icon: string;
  action_text: string;
  completed_text: string;
  completed: boolean;
  points: number;
}

export interface Campaign {
  id: string;
  logo: string;
  name: string;
  about?: string;
  questsCount?: number;
  links?: [{ url?: string; icon?: string }];
  quests?: Quest[];
  totalPoints?: number;
  earnedPoints?: number;
}
