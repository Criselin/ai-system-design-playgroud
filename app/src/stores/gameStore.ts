import { create } from 'zustand';
import type { Node, Edge } from '@xyflow/react';
import type { GameMode, Challenge, ReviewResult, UserProgress, Grade, BugReport } from '@/types';
import { componentDefs } from '@/data/components';

interface GameState {
  // Current game session
  currentChallenge: Challenge | null;
  currentMode: GameMode | null;
  nodes: Node[];
  edges: Edge[];
  selectedNodeId: string | null;
  hintsUsed: number;
  startTime: number | null;
  reviewResult: ReviewResult | null;

  // Fix the gap mode
  gapSlots: Map<string, string>; // slotId -> filledComponentId
  
  // Debug mode
  bugReports: BugReport[];

  // Actions
  setChallenge: (challenge: Challenge, mode: GameMode) => void;
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (node: Node) => void;
  removeNode: (nodeId: string) => void;
  updateNodeConfig: (nodeId: string, config: Record<string, unknown>) => void;
  setSelectedNodeId: (id: string | null) => void;
  useHint: () => void;
  setReviewResult: (result: ReviewResult) => void;
  fillGapSlot: (slotId: string, componentId: string) => void;
  addBugReport: (report: BugReport) => void;
  removeBugReport: (componentNodeId: string | null) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  currentChallenge: null,
  currentMode: null,
  nodes: [],
  edges: [],
  selectedNodeId: null,
  hintsUsed: 0,
  startTime: null,
  reviewResult: null,
  gapSlots: new Map(),
  bugReports: [],

  setChallenge: (challenge, mode) => set({
    currentChallenge: challenge,
    currentMode: mode,
    nodes: [],
    edges: [],
    selectedNodeId: null,
    hintsUsed: 0,
    startTime: Date.now(),
    reviewResult: null,
    gapSlots: new Map(),
    bugReports: [],
  }),

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  addNode: (node) => set((state) => ({
    nodes: [...state.nodes, node],
  })),

  removeNode: (nodeId) => set((state) => ({
    nodes: state.nodes.filter(n => n.id !== nodeId),
    edges: state.edges.filter(e => e.source !== nodeId && e.target !== nodeId),
    selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
  })),

  updateNodeConfig: (nodeId, config) => set((state) => ({
    nodes: state.nodes.map(n =>
      n.id === nodeId
        ? { ...n, data: { ...n.data, config: { ...(n.data.config as Record<string, unknown>), ...config } } }
        : n
    ),
  })),

  setSelectedNodeId: (id) => set({ selectedNodeId: id }),

  useHint: () => set((state) => ({
    hintsUsed: Math.min(state.hintsUsed + 1, state.currentChallenge?.hints.length ?? 0),
  })),

  setReviewResult: (result) => set({ reviewResult: result }),

  fillGapSlot: (slotId, componentId) => set((state) => {
    const newSlots = new Map(state.gapSlots);
    newSlots.set(slotId, componentId);
    return { gapSlots: newSlots };
  }),

  addBugReport: (report) => set((state) => ({
    bugReports: [...state.bugReports, report],
  })),

  removeBugReport: (componentNodeId) => set((state) => ({
    bugReports: state.bugReports.filter(r => r.componentNodeId !== componentNodeId),
  })),

  resetGame: () => set({
    currentChallenge: null,
    currentMode: null,
    nodes: [],
    edges: [],
    selectedNodeId: null,
    hintsUsed: 0,
    startTime: null,
    reviewResult: null,
    gapSlots: new Map(),
    bugReports: [],
  }),
}));

// User progress store
interface UserProgressState {
  progress: UserProgress;
  updateProgress: (challengeId: string, mode: GameMode, score: number, grade: Grade) => void;
  markCardRead: (cardId: string) => void;
  addXp: (amount: number) => void;
}

function loadProgress(): UserProgress {
  try {
    const saved = localStorage.getItem('ai-design-game-progress');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // ignore
  }
  return {
    level: 1,
    xp: 0,
    completedChallenges: {},
    cardReads: [],
  };
}

function saveProgress(progress: UserProgress) {
  localStorage.setItem('ai-design-game-progress', JSON.stringify(progress));
}

function calculateLevel(xp: number): number {
  if (xp >= 2000) return 5;
  if (xp >= 1200) return 4;
  if (xp >= 600) return 3;
  if (xp >= 200) return 2;
  return 1;
}

export const useProgressStore = create<UserProgressState>((set) => ({
  progress: loadProgress(),

  updateProgress: (challengeId, mode, score, grade) => set((state) => {
    const key = `${challengeId}-${mode}`;
    const existing = state.progress.completedChallenges[key];
    const isBetter = !existing || score > existing.bestScore;
    
    const newProgress: UserProgress = {
      ...state.progress,
      completedChallenges: {
        ...state.progress.completedChallenges,
        [key]: {
          mode,
          bestScore: isBetter ? score : existing?.bestScore ?? score,
          bestGrade: isBetter ? grade : existing?.bestGrade ?? grade,
          attempts: (existing?.attempts ?? 0) + 1,
          completedAt: new Date().toISOString(),
        },
      },
    };
    
    // Add XP
    const xpGain = isBetter ? Math.floor(score / 2) : 10;
    newProgress.xp = state.progress.xp + xpGain;
    newProgress.level = calculateLevel(newProgress.xp);
    
    saveProgress(newProgress);
    return { progress: newProgress };
  }),

  markCardRead: (cardId) => set((state) => {
    if (state.progress.cardReads.includes(cardId)) return state;
    const newProgress: UserProgress = {
      ...state.progress,
      cardReads: [...state.progress.cardReads, cardId],
      xp: state.progress.xp + 5,
    };
    newProgress.level = calculateLevel(newProgress.xp);
    saveProgress(newProgress);
    return { progress: newProgress };
  }),

  addXp: (amount) => set((state) => {
    const newProgress: UserProgress = {
      ...state.progress,
      xp: state.progress.xp + amount,
    };
    newProgress.level = calculateLevel(newProgress.xp);
    saveProgress(newProgress);
    return { progress: newProgress };
  }),
}));

// Helper to get component def from node
export function getNodeComponentDef(node: Node) {
  const componentId = node.data.componentId as string;
  return componentDefs.find(c => c.id === componentId);
}
