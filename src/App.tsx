import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getCharacterById } from './data/characters';
import {
  LINK_TAG_LABELS_BN,
  type PuzzleDomain,
} from './data/stagesAndPuzzles';
import {
  advanceToNextStage,
  clearRunState,
  createNewRun,
  getDifficultyTarget,
  getPuzzleById,
  getStartNodeById,
  loadRunState,
  saveRunState,
  type RunState,
} from './lib/gameEngine';
import { generateMazeLayout } from './lib/mazeGenerator';
import { soundEngine } from './lib/soundEngine';
import { ClueModal } from './components/game/ClueModal';
import { ControlsModal } from './components/game/ControlsModal';
import { GameHud, type AutoCluePreview } from './components/game/GameHud';
import { MazeRadar } from './components/game/MazeRadar';
import {
  MazeScene,
  type CameraViewMode,
  type NearbyTarget,
  type TouchInputState,
} from './components/game/MazeScene';
import { MusicHud } from './components/game/MusicHud';
import { PuzzleModal } from './components/game/PuzzleModal';
import { RunCompleteModal } from './components/game/RunCompleteModal';
import { SetupScreen } from './components/game/SetupScreen';
import { TouchControls } from './components/game/TouchControls';

export default function App() {
  const [savedRun, setSavedRun] = useState<RunState | null>(() =>
    loadRunState()
  );
  const [activeRun, setActiveRun] = useState<RunState | null>(null);
  const [screen, setScreen] = useState<'setup' | 'play'>('setup');
  const [viewMode, setViewMode] = useState<CameraViewMode>('chase');

  // Interactive modals & proximity state
  const [openClueIndex, setOpenClueIndex] = useState<number | null>(null);
  const [openPuzzle, setOpenPuzzle] = useState(false);
  const [openControls, setOpenControls] = useState(false);
  const [nearbyTarget, setNearbyTarget] = useState<NearbyTarget>(null);
  const [arrivalNoticeVisible, setArrivalNoticeVisible] = useState(false);

  // Prevent immediate re-open of portal modal if user explicitly closed it while standing at the gate
  const dismissedPortalRef = useRef(false);

  const [viewport, setViewport] = useState<{ width: number; height: number }>(() => {
    if (typeof window === 'undefined') return { width: 1280, height: 720 };
    return { width: window.innerWidth, height: window.innerHeight };
  });

  useEffect(() => {
    const syncViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', syncViewport);
    window.addEventListener('orientationchange', syncViewport);
    return () => {
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('orientationchange', syncViewport);
    };
  }, []);

  const isMobileViewport = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const hasTouch = (navigator.maxTouchPoints ?? 0) > 0;
    return coarse || hasTouch || Math.min(viewport.width, viewport.height) < 640;
  }, [viewport.width, viewport.height]);

  // Touch controls (auto-enabled on touch/mobile devices, manually toggleable)
  const [touchEnabled, setTouchEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const hasTouch = (navigator.maxTouchPoints ?? 0) > 0;
    return coarse || hasTouch || window.innerWidth < 850;
  });
  const [jumpNonce, setJumpNonce] = useState(0);
  const [interactNonce, setInteractNonce] = useState(0);

  const touchInputRef = useRef<TouchInputState>({
    moveX: 0,
    moveY: 0,
    lookX: 0,
    lookY: 0,
    sprint: false,
  });
  const playerPosRef = useRef({ x: 0, z: 0, yaw: 0 });

  const isRotatedLandscape =
    screen === 'play' && isMobileViewport && viewport.height > viewport.width;

  // Try native landscape orientation lock on mobile during gameplay, unlock when returning to menu
  useEffect(() => {
    const orientationApi = window.screen?.orientation as
      | (ScreenOrientation & { lock?: (orientation: string) => Promise<void>; unlock?: () => void })
      | undefined;

    if (!orientationApi) return;

    if (screen === 'play' && isMobileViewport) {
      orientationApi.lock?.('landscape')?.catch(() => {});
    } else {
      try {
        orientationApi.unlock?.();
      } catch {
        // Ignore browsers that disallow unlock
      }
    }
  }, [screen, isMobileViewport]);

  // Derive active stage entities
  const currentCharacter = useMemo(
    () => getCharacterById(activeRun?.characterId ?? ''),
    [activeRun?.characterId]
  );

  const currentStartNode = useMemo(
    () =>
      activeRun ? getStartNodeById(activeRun.currentStartId) : null,
    [activeRun]
  );

  const currentPuzzle = useMemo(
    () =>
      activeRun ? getPuzzleById(activeRun.currentPuzzleId) : null,
    [activeRun]
  );

  const currentMaze = useMemo(() => {
    if (!activeRun || !currentStartNode || !currentPuzzle) return null;
    return generateMazeLayout(
      activeRun.currentStage,
      currentStartNode.seedOffset,
      currentStartNode.theme,
      currentPuzzle.clues.length
    );
  }, [activeRun?.currentStage, currentStartNode, currentPuzzle]);

  // Brief arrival notice whenever stage changes
  useEffect(() => {
    if (screen !== 'play' || !activeRun) return;
    setArrivalNoticeVisible(true);
    const timer = window.setTimeout(() => {
      setArrivalNoticeVisible(false);
    }, 5200);
    return () => clearTimeout(timer);
  }, [screen, activeRun?.currentStage, activeRun?.currentStartId]);

  // Automatically record clue as viewed + play soft chime when walking in front of a Clue Board
  useEffect(() => {
    if (
      screen !== 'play' ||
      !activeRun ||
      nearbyTarget?.kind !== 'clue'
    ) {
      return;
    }
    const idx = nearbyTarget.clueIndex;
    if (!activeRun.viewedClueIndices.includes(idx)) {
      soundEngine.playClueChime();
      const updated: RunState = {
        ...activeRun,
        viewedClueIndices: [...activeRun.viewedClueIndices, idx],
        totalCluesViewed: activeRun.totalCluesViewed + 1,
      };
      saveRunState(updated);
      setActiveRun(updated);
      setSavedRun(updated);
    }
  }, [screen, nearbyTarget, activeRun]);

  // Automatically open gate challenge / completion popup when reaching the Exit Gate (no [E] press needed)
  useEffect(() => {
    if (screen !== 'play' || !activeRun || activeRun.completedRun) return;

    if (nearbyTarget?.kind !== 'portal') {
      dismissedPortalRef.current = false;
      return;
    }

    if (!openPuzzle && !dismissedPortalRef.current) {
      setOpenPuzzle(true);
    }
  }, [screen, nearbyTarget, openPuzzle, activeRun]);

  const handleToggleViewMode = useCallback(() => {
    setViewMode((prev) => (prev === 'chase' ? 'pov' : 'chase'));
  }, []);

  const handleStartNewRun = (
    characterId: string,
    priorityDomain: PuzzleDomain,
    playerName: string
  ) => {
    const fresh = createNewRun(characterId, priorityDomain, playerName);
    dismissedPortalRef.current = false;
    setSavedRun(fresh);
    setActiveRun(fresh);
    setOpenClueIndex(null);
    setOpenPuzzle(false);
    setScreen('play');
  };

  const handleContinueRun = () => {
    const latest = loadRunState() ?? savedRun;
    if (!latest) return;
    dismissedPortalRef.current = false;
    setActiveRun(latest);
    setOpenClueIndex(null);
    setOpenPuzzle(false);
    setScreen('play');
  };

  const handleResetRun = () => {
    clearRunState();
    dismissedPortalRef.current = false;
    setSavedRun(null);
    setActiveRun(null);
    setOpenClueIndex(null);
    setOpenPuzzle(false);
    setScreen('setup');
  };

  const handleInteractClue = useCallback(
    (clueIndex: number) => {
      if (!activeRun) return;
      soundEngine.playClueChime();
      setOpenClueIndex(clueIndex);

      if (!activeRun.viewedClueIndices.includes(clueIndex)) {
        const updated: RunState = {
          ...activeRun,
          viewedClueIndices: [...activeRun.viewedClueIndices, clueIndex],
          totalCluesViewed: activeRun.totalCluesViewed + 1,
        };
        saveRunState(updated);
        setActiveRun(updated);
        setSavedRun(updated);
      }
    },
    [activeRun]
  );

  const handleInteractPortal = useCallback(() => {
    dismissedPortalRef.current = false;
    setOpenPuzzle(true);
  }, []);

  const handleSolvePuzzle = useCallback(() => {
    if (!activeRun) return;
    const updated: RunState = {
      ...activeRun,
      gateUnlocked: true,
    };
    saveRunState(updated);
    setActiveRun(updated);
    setSavedRun(updated);
  }, [activeRun]);

  const handleEnterNextStage = useCallback(() => {
    if (!activeRun) return;
    dismissedPortalRef.current = false;
    setOpenPuzzle(false);
    setOpenClueIndex(null);
    const next = advanceToNextStage(activeRun);
    setActiveRun(next);
    setSavedRun(next);
  }, [activeRun]);

  const handlePlayerMoveReport = useCallback(
    (x: number, z: number, yaw: number) => {
      playerPosRef.current.x = x;
      playerPosRef.current.z = z;
      playerPosRef.current.yaw = yaw;
    },
    []
  );

  if (screen === 'setup' || !activeRun || !currentMaze || !currentStartNode || !currentPuzzle) {
    return (
      <SetupScreen
        savedRun={savedRun}
        onContinueRun={handleContinueRun}
        onStartNewRun={handleStartNewRun}
        onResetSavedRun={handleResetRun}
      />
    );
  }

  const isAnyModalOpen =
    openClueIndex !== null ||
    openPuzzle ||
    openControls ||
    activeRun.completedRun;

  const autoClue: AutoCluePreview | null =
    nearbyTarget?.kind === 'clue' && !isAnyModalOpen
      ? {
          index: nearbyTarget.clueIndex,
          label: nearbyTarget.label,
          text: currentPuzzle.clues[nearbyTarget.clueIndex] ?? currentPuzzle.clues[0],
        }
      : null;

  const difficultyMeta = getDifficultyTarget(activeRun.currentStage);

  const touchInteractLabel =
    nearbyTarget?.kind === 'clue'
      ? `বিস্তারিত: ${nearbyTarget.label}`
      : nearbyTarget?.kind === 'portal'
      ? nearbyTarget.unlocked
        ? 'পরের ধাপে প্রবেশ'
        : 'গেট খুলুন'
      : 'পরীক্ষা';

  const mainStyle: React.CSSProperties | undefined = isRotatedLandscape
    ? {
        position: 'fixed',
        top: '50%',
        left: '50%',
        width: `${viewport.height}px`,
        height: `${viewport.width}px`,
        transform: 'translate(-50%, -50%) rotate(90deg)',
        transformOrigin: 'center center',
      }
    : undefined;

  return (
    <main
      style={mainStyle}
      className="relative h-full w-full overflow-hidden bg-[#0e131a]"
    >
      {/* 3D World Viewport */}
      <MazeScene
        maze={currentMaze}
        character={currentCharacter}
        clueTexts={currentPuzzle.clues}
        viewedClueIndices={activeRun.viewedClueIndices}
        gateUnlocked={activeRun.gateUnlocked}
        isModalOpen={isAnyModalOpen}
        isRotatedLandscape={isRotatedLandscape}
        viewMode={viewMode}
        touchInputRef={touchInputRef}
        onNearbyChange={setNearbyTarget}
        onInteractClue={handleInteractClue}
        onInteractPortal={handleInteractPortal}
        onEnterUnlockedPortal={handleEnterNextStage}
        onPlayerMoveReport={handlePlayerMoveReport}
        onToggleViewMode={handleToggleViewMode}
        triggerJumpNonce={jumpNonce}
        triggerInteractNonce={interactNonce}
      />

      {/* Compact Top-Down Minimap Radar */}
      <MazeRadar
        maze={currentMaze}
        playerPosRef={playerPosRef}
        viewedClueIndices={activeRun.viewedClueIndices}
        gateUnlocked={activeRun.gateUnlocked}
      />

      {/* Main Top HUD & Auto-Appearing Clue Card */}
      <GameHud
        runState={activeRun}
        character={currentCharacter}
        startNode={currentStartNode}
        puzzle={currentPuzzle}
        nearbyTarget={nearbyTarget}
        autoClue={autoClue}
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
        onOpenControls={() => setOpenControls(true)}
        onReturnToMenu={() => {
          setSavedRun(loadRunState());
          setScreen('setup');
        }}
        onResetRun={handleResetRun}
        onTriggerInteract={() => setInteractNonce((n) => n + 1)}
      />

      {/* Brief Stage Arrival Toast */}
      {arrivalNoticeVisible && !isAnyModalOpen && !autoClue && (
        <div className="pointer-events-none fixed inset-x-0 top-14 z-20 flex justify-center px-4 sm:top-24">
          <div className="max-w-xs rounded-xl border border-slate-700/80 bg-[#121822]/94 px-3.5 py-2 text-center shadow-xl sm:max-w-md sm:px-5 sm:py-3">
            <p className="text-[11px] text-amber-400 sm:text-xs">
              {activeRun.lastLinkTag
                ? `সংযুক্ত সূত্র: ${LINK_TAG_LABELS_BN[activeRun.lastLinkTag]} · `
                : ''}
              {difficultyMeta.phaseLabel}
            </p>
            <p className="mt-0.5 font-display text-sm font-semibold text-slate-100 sm:text-base">
              {currentStartNode.title}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-300 sm:text-xs">
              {currentStartNode.arrivalNote}
            </p>
          </div>
        </div>
      )}

      {/* Optional Mobile Touch Controls */}
      {touchEnabled && !isAnyModalOpen && (
        <TouchControls
          touchInputRef={touchInputRef}
          isRotatedLandscape={isRotatedLandscape}
          canInteract={nearbyTarget !== null}
          interactLabel={touchInteractLabel}
          onJump={() => setJumpNonce((n) => n + 1)}
          onInteract={() => setInteractNonce((n) => n + 1)}
        />
      )}

      {/* Minimal Bottom Music Bar */}
      <MusicHud />

      {/* Clue Board Modal (Optional detailed view via [E] or click) */}
      {openClueIndex !== null && (
        <ClueModal
          clueIndex={openClueIndex}
          puzzle={currentPuzzle}
          startNode={currentStartNode}
          viewedClueIndices={activeRun.viewedClueIndices}
          onClose={() => setOpenClueIndex(null)}
        />
      )}

      {/* Exit Portal Puzzle & Stage Completion Popup (Auto-opens on reaching Gate) */}
      {openPuzzle && (
        <PuzzleModal
          stage={activeRun.currentStage}
          puzzle={currentPuzzle}
          viewedClueIndices={activeRun.viewedClueIndices}
          alreadyUnlocked={activeRun.gateUnlocked}
          onSolve={handleSolvePuzzle}
          onEnterNextStage={handleEnterNextStage}
          onClose={() => {
            if (nearbyTarget?.kind === 'portal') {
              dismissedPortalRef.current = true;
            }
            setOpenPuzzle(false);
          }}
        />
      )}

      {/* Controls & Touch Toggle Modal */}
      {openControls && (
        <ControlsModal
          touchEnabled={touchEnabled}
          onToggleTouch={() => setTouchEnabled((t) => !t)}
          onClose={() => setOpenControls(false)}
        />
      )}

      {/* Stage 100 / Full Run Completion */}
      {activeRun.completedRun && (
        <RunCompleteModal
          runState={activeRun}
          character={currentCharacter}
          onStartNewRun={handleResetRun}
        />
      )}
    </main>
  );
}
