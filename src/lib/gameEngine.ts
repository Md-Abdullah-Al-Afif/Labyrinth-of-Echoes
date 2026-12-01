import {
  PUZZLES,
  START_NODES,
  type DifficultyTier,
  type LinkTag,
  type PuzzleDomain,
  type PuzzleItem,
  type StartNode,
} from '../data/stagesAndPuzzles';

export const MAX_STAGES = 100;
const STORAGE_KEY = 'labyrinth_of_echoes_run_v2';

export interface RunState {
  characterId: string;
  playerName: string;
  priorityDomain: PuzzleDomain;
  currentStage: number;
  currentStartId: string;
  currentPuzzleId: string;
  usedStartIds: string[];
  usedPuzzleIds: string[];
  viewedClueIndices: number[];
  totalCluesViewed: number;
  gateUnlocked: boolean;
  completedRun: boolean;
  stage1Options: string[];
  lastLinkTag: LinkTag | null;
}

export function getStage10RandomOptions(seedRandom = Math.random): StartNode[] {
  const byTag = new Map<LinkTag, StartNode[]>();
  for (const node of START_NODES) {
    const list = byTag.get(node.linkTag) ?? [];
    list.push(node);
    byTag.set(node.linkTag, list);
  }
  const picked: StartNode[] = [];
  for (const [, list] of byTag) {
    const idx = Math.floor(seedRandom() * list.length);
    picked.push(list[idx]);
  }
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(seedRandom() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked.slice(0, 10);
}

export function getDifficultyTarget(stage: number): {
  target: DifficultyTier;
  priorityWeight: number;
  phaseLabel: string;
} {
  if (stage <= 25) {
    const target: DifficultyTier = stage <= 10 ? 1 : 2;
    return {
      target,
      priorityWeight: 0.78,
      phaseLabel: 'প্রারম্ভিক অধ্যায় · পছন্দের বিষয় অগ্রাধিকার',
    };
  }
  if (stage <= 65) {
    const target: DifficultyTier = stage <= 38 ? 2 : stage <= 52 ? 3 : 4;
    return {
      target,
      priorityWeight: 0.45,
      phaseLabel: 'মধ্য অধ্যায় · সুষম মিশ্রণ',
    };
  }
  const target: DifficultyTier = stage <= 82 ? 4 : 5;
  return {
    target,
    priorityWeight: 0.22,
    phaseLabel: 'উচ্চতর অধ্যায় · সর্বজনীন চ্যালেঞ্জ',
  };
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function selectNextPuzzle(
  stage: number,
  priorityDomain: PuzzleDomain,
  usedPuzzleIds: string[],
  preferredLinkTag: LinkTag | null
): PuzzleItem | null {
  const unused = PUZZLES.filter((p) => !usedPuzzleIds.includes(p.id));
  if (unused.length === 0) return null;

  const { target, priorityWeight } = getDifficultyTarget(stage);
  const usePriority =
    priorityDomain !== 'General' && Math.random() < priorityWeight;

  const preferTag = (list: PuzzleItem[]): PuzzleItem => {
    if (preferredLinkTag) {
      const tagged = list.filter((p) => p.linkTag === preferredLinkTag);
      if (tagged.length > 0) return pickRandom(tagged);
    }
    return pickRandom(list);
  };

  if (usePriority) {
    const exactPriority = unused.filter(
      (p) => p.domain === priorityDomain && p.difficulty === target
    );
    if (exactPriority.length > 0) return preferTag(exactPriority);

    const nearPriority = unused.filter(
      (p) =>
        p.domain === priorityDomain && Math.abs(p.difficulty - target) <= 1
    );
    if (nearPriority.length > 0) return preferTag(nearPriority);
  }

  const otherDomains =
    !usePriority && priorityDomain !== 'General'
      ? unused.filter((p) => p.domain !== priorityDomain)
      : unused;

  const exactPool = (otherDomains.length > 0 ? otherDomains : unused).filter(
    (p) => p.difficulty === target
  );
  if (exactPool.length > 0) return preferTag(exactPool);

  for (let delta = 1; delta <= 4; delta++) {
    const widened = unused.filter(
      (p) => Math.abs(p.difficulty - target) <= delta
    );
    if (widened.length > 0) {
      if (usePriority) {
        const pMatch = widened.filter((p) => p.domain === priorityDomain);
        if (pMatch.length > 0) return preferTag(pMatch);
      }
      return preferTag(widened);
    }
  }

  return preferTag(unused);
}

export function selectNextStartNode(
  usedStartIds: string[],
  preferredLinkTag: LinkTag | null
): StartNode | null {
  const unused = START_NODES.filter((s) => !usedStartIds.includes(s.id));
  if (unused.length === 0) return null;

  if (preferredLinkTag) {
    const linked = unused.filter((s) => s.linkTag === preferredLinkTag);
    if (linked.length > 0) {
      return pickRandom(linked);
    }
  }
  return pickRandom(unused);
}

const DEFAULT_PLAYER_NAMES = ['user', 'user123', 'maze', 'maze123'];

// Automatically picks a random start node from a 10-option pool (no manual start selection)
export function createNewRun(
  characterId: string,
  priorityDomain: PuzzleDomain,
  playerName: string
): RunState {
  const pool = getStage10RandomOptions();
  const chosenStart = pickRandom(pool);
  const puzzle =
    selectNextPuzzle(1, priorityDomain, [], chosenStart.linkTag) ?? PUZZLES[0];
  const fallbackName = pickRandom(DEFAULT_PLAYER_NAMES);

  const state: RunState = {
    characterId,
    playerName: playerName.trim() || fallbackName,
    priorityDomain,
    currentStage: 1,
    currentStartId: chosenStart.id,
    currentPuzzleId: puzzle.id,
    usedStartIds: [chosenStart.id],
    usedPuzzleIds: [puzzle.id],
    viewedClueIndices: [],
    totalCluesViewed: 0,
    gateUnlocked: false,
    completedRun: false,
    stage1Options: pool.map((n) => n.id),
    lastLinkTag: null,
  };

  saveRunState(state);
  return state;
}

export function advanceToNextStage(state: RunState): RunState {
  if (state.currentStage >= MAX_STAGES) {
    const finished: RunState = {
      ...state,
      completedRun: true,
    };
    saveRunState(finished);
    return finished;
  }

  const currentPuzzle = getPuzzleById(state.currentPuzzleId);
  const linkTag = currentPuzzle?.linkTag ?? null;
  const nextStageNum = state.currentStage + 1;

  const nextStart = selectNextStartNode(state.usedStartIds, linkTag);
  const nextPuzzle = selectNextPuzzle(
    nextStageNum,
    state.priorityDomain,
    state.usedPuzzleIds,
    nextStart?.linkTag ?? linkTag
  );

  if (!nextStart || !nextPuzzle) {
    const completed: RunState = {
      ...state,
      completedRun: true,
    };
    saveRunState(completed);
    return completed;
  }

  const updated: RunState = {
    ...state,
    currentStage: nextStageNum,
    currentStartId: nextStart.id,
    currentPuzzleId: nextPuzzle.id,
    usedStartIds: [...state.usedStartIds, nextStart.id],
    usedPuzzleIds: [...state.usedPuzzleIds, nextPuzzle.id],
    viewedClueIndices: [],
    gateUnlocked: false,
    lastLinkTag: linkTag,
  };

  saveRunState(updated);
  return updated;
}

export function getStartNodeById(id: string): StartNode {
  return START_NODES.find((s) => s.id === id) ?? START_NODES[0];
}

export function getPuzzleById(id: string): PuzzleItem {
  return PUZZLES.find((p) => p.id === id) ?? PUZZLES[0];
}

export function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/^["'""'']+|["'""'']+$/g, '')
    .replace(/^(a|an|the)\s+/i, '')
    .replace(/[.,!?।]/g, '')
    .replace(/\s+/g, ' ');
}

export function isPuzzleAnswerCorrect(
  puzzle: PuzzleItem,
  userInput: string
): boolean {
  if (puzzle.type === 'multiple-choice') {
    return userInput === puzzle.answer;
  }
  const normalized = normalizeAnswer(userInput);
  if (!normalized) return false;
  if (normalized === normalizeAnswer(puzzle.answer)) return true;
  if (puzzle.acceptedAnswers) {
    return puzzle.acceptedAnswers.some(
      (acc) => normalizeAnswer(acc) === normalized
    );
  }
  return false;
}

export function saveRunState(state: RunState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadRunState(): RunState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RunState;
    if (
      !parsed ||
      typeof parsed.currentStage !== 'number' ||
      !parsed.currentStartId ||
      !parsed.currentPuzzleId ||
      !Array.isArray(parsed.usedStartIds) ||
      !Array.isArray(parsed.usedPuzzleIds)
    ) {
      return null;
    }
    if (!parsed.playerName) {
      parsed.playerName = 'user123';
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearRunState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
