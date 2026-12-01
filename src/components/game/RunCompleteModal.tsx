import { Award, RotateCcw } from 'lucide-react';
import type { CharacterDefinition } from '../../data/characters';
import { DOMAIN_LABELS_BN } from '../../data/stagesAndPuzzles';
import type { RunState } from '../../lib/gameEngine';

interface RunCompleteModalProps {
  runState: RunState;
  character: CharacterDefinition;
  onStartNewRun: () => void;
}

export function RunCompleteModal({
  runState,
  character,
  onStartNewRun,
}: RunCompleteModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-emerald-500/40 bg-[#121822] p-6 text-center shadow-2xl sm:p-7 custom-scroll">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
          <Award className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-slate-100">
          গোলকধাঁধা অভিযান সম্পন্ন!
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {runState.playerName || character.name} একটিও ধাঁধা বা প্রাঙ্গণ পুনরাবৃত্তি না করেই সব কয়টি তোরণ সাফল্যের সাথে অতিক্রম করেছেন।
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3 rounded-lg border border-slate-800 bg-[#171f2c] p-4">
          <div>
            <p className="text-xs text-slate-400">মোট ধাপ</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-slate-100 tabular-nums">
              {runState.currentStage}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">সংগৃহীত ক্লু</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-slate-100 tabular-nums">
              {runState.totalCluesViewed}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">প্রাথমিক বিষয়</p>
            <p className="mt-0.5 truncate text-xs font-semibold text-amber-300">
              {DOMAIN_LABELS_BN[runState.priorityDomain]}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onStartNewRun}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
        >
          <RotateCcw className="h-4 w-4" />
          <span>নতুন অভিযানের জন্য মেনুতে ফিরুন</span>
        </button>
      </div>
    </div>
  );
}
