
export interface SeasonStat {
  season: number;
  wins: number;
  points: number;
  podiums: number;
  team: string;
  rank: number;
}

export type MetricType = 'wins' | 'points' | 'podiums';

export interface Driver {
  id: string;
  name: string;
  nationality: string;
  currentTeam?: string;
}

export interface DriverHistory {
  driverName: string;
  stats: SeasonStat[];
  summary: string;
}
