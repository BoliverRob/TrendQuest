
export enum KeywordType {
  SHORT_TAIL = 'Short Tail',
  LONG_TAIL = 'Long Tail'
}

export type SearchPlatform = 'Google' | 'YouTube' | 'Both';
export type AppTab = 'explorer' | 'optimizer';
export type OptimizationObjective = 'Informative' | 'Viral' | 'Auto';

export interface KeywordResult {
  term: string;
  type: KeywordType;
  platform: 'Google' | 'YouTube' | 'Both';
  popularityRank: number;
  searchVolume: 'High' | 'Medium' | 'Low';
  trendStatus: 'Rising' | 'Stable' | 'Breakout' | 'Declining';
  intent: 'Informational' | 'Transactional' | 'Commercial' | 'Navigational';
  description: string;
}

export interface TitleOptimization {
  text: string;
  style: 'Curiosity' | 'Benefit' | 'Contrarian' | 'How-to';
  reason: string;
  ctrScore: number;
  marketMatch: string;
  description: string;
}

export interface VideoOptimizationResult {
  originalTitleEvaluation?: {
    score: number;
    critique: string;
    improvementPotential: string;
  };
  titles: TitleOptimization[];
  tags: string[];
  longTailTags: string[];
  explanation: string;
  puloDoGato: string; // The "little extra" feature
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface AnalysisState {
  isAnalyzing: boolean;
  results: KeywordResult[] | null;
  videoResults: VideoOptimizationResult | null;
  sources: GroundingSource[];
  error: string | null;
}
