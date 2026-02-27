// Port types for component connections
export type PortType = 'text' | 'embedding' | 'structured' | 'stream' | 'signal' | 'documents' | 'metrics';

export interface Port {
  id: string;
  type: PortType;
  label: string;
  position: 'top' | 'bottom' | 'left' | 'right';
}

export interface ComponentConfig {
  key: string;
  label: string;
  type: 'select' | 'slider' | 'number' | 'toggle' | 'text';
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
  defaultValue: string | number | boolean;
  hint?: string;
}

export interface ComponentDef {
  id: string;
  name: string;
  icon: string;
  category: ComponentCategory;
  description: string;
  inputs: Port[];
  outputs: Port[];
  configs: ComponentConfig[];
  impactHints?: {
    latency?: string;
    cost?: string;
    quality?: string;
  };
}

export type ComponentCategory =
  | 'entry_routing'
  | 'knowledge_retrieval'
  | 'generation_orchestration'
  | 'safety_quality'
  | 'human_ai'
  | 'state_memory'
  | 'observability'
  | 'infrastructure';

export interface CategoryInfo {
  id: ComponentCategory;
  label: string;
  labelEn: string;
  icon: string;
}

// Challenge types
export type GameMode = 'free_design' | 'fix_the_gap' | 'debug';
export type DifficultyLevel = 1 | 2 | 3;
export type Grade = 'S' | 'A' | 'B' | 'C' | 'D';

export interface Challenge {
  id: string;
  title: string;
  scenario: number;
  scenario_name: string;
  level: DifficultyLevel;
  mode_support: GameMode[];
  description: {
    background: string;
    functional_requirements: string[];
    non_functional_requirements: Record<string, string>;
    constraints: string[];
  };
  key_dimensions: string[];
  reference_architecture: {
    components: Array<{
      id: string;
      x: number;
      y: number;
      config: Record<string, unknown>;
    }>;
    connections: Array<{
      from: string;
      to: string;
      label?: string;
    }>;
  };
  scoring_rules: {
    functional_completeness: ScoringSection;
    architecture_quality: ScoringSection;
    tradeoff_awareness: ScoringSection;
    scalability: ScoringSection;
    observability: ScoringSection;
  };
  fix_the_gap_config?: {
    removed_slots: string[];
    distractors: string[];
  };
  debug_config?: {
    bugs: Array<{
      component: string | null;
      issue: string;
      fix: string;
      category: 'config_error' | 'missing_component' | 'wrong_connection';
    }>;
  };
  hints: string[];
  knowledge_cards: string[];
}

export interface ScoringSection {
  weight: number;
  checklist: Array<{
    item: string;
    points: number;
  }>;
}

// Knowledge card types
export interface KnowledgeCard {
  id: string;
  dimension: string;
  title: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  content: {
    summary: string;
    comparison_table?: {
      columns: string[];
      rows: string[][];
    };
    decision_guide: string;
    common_mistakes: string[];
  };
  related_cards: string[];
  related_challenges: string[];
}

// Game state types
export interface PlacedComponent {
  nodeId: string;
  componentId: string;
  x: number;
  y: number;
  config: Record<string, unknown>;
}

export interface Connection {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
  label?: string;
}

// Review types
export interface ReviewResult {
  totalScore: number;
  grade: Grade;
  scores: {
    functional_completeness: number;
    architecture_quality: number;
    tradeoff_awareness: number;
    scalability: number;
    observability: number;
  };
  maxScores: {
    functional_completeness: number;
    architecture_quality: number;
    tradeoff_awareness: number;
    scalability: number;
    observability: number;
  };
  highlights: string[];
  improvements: Array<{
    what: string;
    why: string;
    how: string;
  }>;
  missedPoints: string[];
  ruleEngineErrors: string[];
  ruleEngineWarnings: string[];
}

// User progress
export interface UserProgress {
  level: number;
  xp: number;
  completedChallenges: Record<string, {
    mode: GameMode;
    bestScore: number;
    bestGrade: Grade;
    attempts: number;
    completedAt: string;
  }>;
  cardReads: string[];
}

// Fix the gap slot
export interface GapSlot {
  slotId: string;
  correctComponentId: string;
  x: number;
  y: number;
  filledComponentId?: string;
}

// Debug mode bug report
export interface BugReport {
  componentNodeId: string | null;
  issueType: 'config_error' | 'missing_component' | 'wrong_connection' | 'normal';
  description: string;
  fix: string;
}
