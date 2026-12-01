import { BookOpen, X } from 'lucide-react';
import {
  LINK_TAG_LABELS_BN,
  type PuzzleItem,
  type StartNode,
} from '../../data/stagesAndPuzzles';

interface ClueModalProps {
  clueIndex: number;
  puzzle: PuzzleItem;
  startNode: StartNode;
  viewedClueIndices: number[];
  onClose: () => void;
}

export function ClueModal({
  clueIndex,
  puzzle,
  startNode,
  viewedClueIndices,
  onClose,
}: ClueModalProps) {
  const safeClue = puzzle.clues[clueIndex] ?? puzzle.clues[0];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clue-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-700 bg-[#121822] p-5 shadow-2xl sm:p-6 custom-scroll">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>ক্লু বোর্ড {clueIndex + 1}</span>
              <span aria-hidden="true">·</span>
              <span>{startNode.title}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {viewedClueIndices.length}/{puzzle.clues.length} সংগৃহীত
              </span>
            </div>
            <h2
              id="clue-modal-title"
              className="mt-1 font-display text-xl font-semibold text-slate-100"
            >
              মাঠ পর্যায়ের সূত্র (Field Clue)
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
            aria-label="ক্লু বোর্ড বন্ধ করুন"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 rounded-lg border border-amber-500/30 bg-[#19202c] p-4">
          <div className="flex items-start gap-3">
            <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <p className="text-base leading-relaxed text-slate-100">{safeClue}</p>
          </div>
        </div>

        <div className="mt-5 border-t border-slate-800 pt-4">
          <p className="text-xs font-medium text-slate-400">
            সংযুক্ত পথের ইঙ্গিত · সূত্রধারা: {LINK_TAG_LABELS_BN[puzzle.linkTag]}
          </p>
          <p className="mt-1 text-sm text-slate-300">{startNode.nextPathEcho}</p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
          >
            নোট করে এগিয়ে যান (Continue)
          </button>
        </div>
      </div>
    </div>
  );
}
