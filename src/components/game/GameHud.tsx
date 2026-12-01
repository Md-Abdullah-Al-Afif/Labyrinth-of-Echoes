import { useState } from 'react';
import { BookOpen, CheckCircle2, Eye, HelpCircle, Home, RotateCcw } from 'lucide-react';
import type { CharacterDefinition } from '../../data/characters';
import {
  DOMAIN_LABELS_BN,
  THEME_LABELS,
  type PuzzleItem,
  type StartNode,
} from '../../data/stagesAndPuzzles';
import { MAX_STAGES, type RunState } from '../../lib/gameEngine';
import type { CameraViewMode, NearbyTarget } from './MazeScene';

export interface AutoCluePreview {
  index: number;
  label: string;
  text: string;
}

interface GameHudProps {
  runState: RunState;
  character: CharacterDefinition;
  startNode: StartNode;
  puzzle: PuzzleItem;
  nearbyTarget: NearbyTarget;
  autoClue: AutoCluePreview | null;
  viewMode: CameraViewMode;
  onToggleViewMode: () => void;
  onOpenControls: () => void;
  onReturnToMenu: () => void;
  onResetRun: () => void;
  onTriggerInteract: () => void;
}

export function GameHud({
  runState,
  character,
  startNode,
  puzzle,
  nearbyTarget,
  autoClue,
  viewMode,
  onToggleViewMode,
  onOpenControls,
  onReturnToMenu,
  onResetRun,
  onTriggerInteract,
}: GameHudProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const displayName = runState.playerName || character.name;

  return (
    <>
      {/* Top HUD Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-2 p-2 sm:gap-3 sm:p-4">
        {/* Top-Left Stage & Context Strip */}
        <div className="pointer-events-auto max-w-full rounded-xl border border-slate-700/80 bg-[#121822]/92 px-2.5 py-1.5 shadow-lg sm:px-4 sm:py-2.5">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400 sm:gap-2 sm:text-xs">
            <span className="font-mono font-semibold text-amber-400 tabular-nums">
              ধাপ {runState.currentStage}/{MAX_STAGES}
            </span>
            <span aria-hidden="true">·</span>
            <span className="max-w-[140px] truncate font-medium text-slate-200 sm:max-w-none">
              {startNode.title}
            </span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline">{THEME_LABELS[startNode.theme]}</span>
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-300 sm:mt-1 sm:gap-2 sm:text-xs">
            <span className="max-w-[95px] truncate font-medium text-slate-100 sm:max-w-none">
              {displayName}
            </span>
            <span aria-hidden="true">·</span>
            <span className="hidden md:inline">{DOMAIN_LABELS_BN[runState.priorityDomain]}</span>
            <span className="hidden md:inline" aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              ক্লু {runState.viewedClueIndices.length}/{puzzle.clues.length}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={
                runState.gateUnlocked ? 'font-medium text-emerald-400' : 'text-amber-300'
              }
            >
              {runState.gateUnlocked ? 'পোর্টাল উন্মুক্ত' : 'পোর্টাল বন্ধ'}
            </span>
          </div>
        </div>

        {/* Top-Right Compact Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 shrink-0 sm:gap-2">
          <button
            type="button"
            onClick={onToggleViewMode}
            className="flex h-8 items-center gap-1 rounded-lg border border-amber-500/45 bg-[#121822]/92 px-2 text-[11px] font-medium text-amber-200 shadow-lg transition-colors hover:border-amber-400 hover:text-white whitespace-nowrap shrink-0 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs"
            title="ক্যামেরা ভিউ বদলান [V]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="sm:hidden">{viewMode === 'pov' ? 'POV' : 'Chase'}</span>
            <span className="hidden sm:inline">
              [V] {viewMode === 'pov' ? 'ফার্স্ট-পারসন POV' : 'ফলো ভিউ (Chase)'}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenControls}
            className="flex h-8 items-center gap-1 rounded-lg border border-slate-700/80 bg-[#121822]/92 px-2 text-[11px] font-medium text-slate-200 shadow-lg transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs"
            aria-label="নিয়ন্ত্রণ (Controls)"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span className="hidden md:inline">নিয়ন্ত্রণ (Controls)</span>
          </button>
          <button
            type="button"
            onClick={onReturnToMenu}
            className="flex h-8 items-center gap-1 rounded-lg border border-slate-700/80 bg-[#121822]/92 px-2 text-[11px] font-medium text-slate-200 shadow-lg transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs"
            aria-label="মেনু (Setup)"
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">মেনু</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex h-8 items-center gap-1 rounded-lg border border-slate-700/80 bg-[#121822]/92 px-2 text-[11px] font-medium text-rose-300 shadow-lg transition-colors hover:border-rose-500/60 hover:text-rose-200 whitespace-nowrap shrink-0 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-xs"
            aria-label="রিসেট"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">রিসেট</span>
          </button>
        </div>
      </header>

      {/* Auto-Appearing Clue Card when standing near a Clue Board */}
      {autoClue && (
        <div className="pointer-events-none fixed inset-x-0 bottom-16 z-20 flex justify-center px-3 sm:bottom-24 sm:px-4">
          <div className="pointer-events-auto w-full max-w-sm rounded-xl border border-amber-400/65 bg-[#121822]/96 p-3 shadow-2xl sm:max-w-lg sm:p-4">
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-amber-400">
                <BookOpen className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span>{autoClue.label}</span>
              </div>
              <span className="flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>সংগৃহীত</span>
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-100 sm:mt-2 sm:text-base">
              {autoClue.text}
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 sm:mt-2.5 sm:text-xs">
              <span className="truncate pr-2">সরে গেলে কার্ডটি বন্ধ হবে</span>
              <button
                type="button"
                onClick={onTriggerInteract}
                className="font-medium text-amber-300 hover:text-amber-200 whitespace-nowrap"
              >
                বিস্তারিত দেখুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional Re-open Gate Button only if player dismissed the auto popup while standing near the gate */}
      {!autoClue && nearbyTarget && nearbyTarget.kind === 'portal' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-16 z-20 flex justify-center px-4 sm:bottom-24">
          <button
            type="button"
            onClick={onTriggerInteract}
            className="pointer-events-auto rounded-lg border border-amber-400/70 bg-[#141b26]/95 px-4 py-2 text-xs font-medium text-slate-100 shadow-xl transition-colors hover:border-amber-300 hover:bg-[#1a2332] sm:px-5 sm:py-2.5 sm:text-sm"
          >
            {nearbyTarget.unlocked
              ? `পরের ধাপে (ধাপ ${runState.currentStage + 1}) যান`
              : 'গেট পাজল ওপেন করুন'}
          </button>
        </div>
      )}

      {/* Non-native Reset Confirmation Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-xl border border-slate-700 bg-[#121822] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-semibold text-slate-100">
              বর্তমান অভিযান রিসেট করবেন?
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              এটি করলে ধাপ {runState.currentStage}-এর সংরক্ষিত অগ্রগতি মুছে যাবে এবং আপনি শুরু থেকে নাম, অ্যাভাতার ও বিষয় বেছে নিতে পারবেন।
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap"
              >
                বাতিল (Cancel)
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetRun();
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 whitespace-nowrap"
              >
                রিসেট করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
