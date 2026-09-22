import { Point } from './reward';

export interface Platform {
  icon: string;
  bannerSrc?: string;
  background_color: string;
  platform_key: string;
  display_name: string;
  template_variables: {
    app_name: string;
    data_type: string;
  };
  data_page_description: string;
  description: string;
  states?: { [id: string]: string };
  connection_type: string;
  connection_state?: { key: string; value: string };
  order: number;
  bonus_points: number;
  active_bonus: number;
  last_updated?: string;
  is_active?: boolean;
  has_insights?: boolean;
  insights?: Insight[];
}

export interface Category {
  display_name?: string;
  icon?: string;
  order?: number;
  platforms?: Platform[];
}

export interface PlatformDetails {
  points?: Point;
  sub_platforms?: SubPlatfom;
  accounts?: {
    connected_accounts?: Account[];
    max_accounts?: number;
  };
  timer?: {
    last_sync?: string;
    next_sync?: string;
  };

  sync: {
    timer_scroll?: boolean;
    button_visibility?: boolean;
    should_consent?: boolean;
  };

  history?: {
    result: Record[];
    has_pending_jobs: boolean;
  };
}

export interface SubPlatfom {
  has_pending_jobs: boolean;
  platform_items: PlatformItem[];
}

export interface PlatformItem {
  platform?: string;
  icon?: string;
  display_name?: string;
  records?: number;
}

export interface Account {
  identifier: string;
  last_rewards_updated?: string;
  last_sync: string;
  is_active: boolean;
  pending_job_count: number;
}

export interface Record {
  icon: string;
  title: string;
  subtitle: string;
  date: string;
  weight: number;
}

export interface Insight {
  text: string;
  subtext: string;
  labels: string[];
  data: number[];
  data_found: boolean;
  type: string;
  x_axis_label?: string;
  y_axis_label?: string;
}
