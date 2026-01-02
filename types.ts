
export type MatchStatus = 'LIVE' | 'UPCOMING' | 'FINISHED';
export type MatchFormat = 'TEST' | 'ODI' | 'T20' | 'T10' | 'FIRST-CLASS';

export interface Team {
  name: string;
  flagUrl?: string;
}

export interface ScoreInnings {
  r: number; // runs
  w: number; // wickets
  o: number; // overs
  inning: string;
}

export interface Match {
  id: string;
  name?: string;
  teams: {
    home: string;
    away: string;
    homeFlag?: string;
    awayFlag?: string;
  };
  tournament: string;
  format: MatchFormat;
  status: string;
  startTime: string; 
  venue: string;
  score?: {
    home?: string;
    away?: string;
    summary?: string;
    innings?: ScoreInnings[];
  };
  isGeminiAnalyzed?: boolean;
}

export interface Series {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  odi: number;
  t20: number;
  test: number;
  squads: number;
  matches: number;
}

export interface Player {
  id: string;
  name: string;
  country: string;
}

export interface PlayerDetail extends Player {
  dateOfBirth: string;
  role: string;
  battingStyle: string;
  bowlingStyle: string;
  placeOfBirth: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface MatchDetails {
  matchId: string;
  prediction: string;
  keyPlayers: string[];
  historicalContext: string;
  weatherReport?: string;
  groundingSources: GroundingSource[];
  rawMatchInfo?: any;
}
