import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lock,
  Unlock,
  X,
} from 'lucide-react';
import {
  DOMAIN_LABELS_BN,
  LINK_TAG_LABELS_BN,
  type PuzzleItem,
} from '../../data/stagesAndPuzzles';
import { isPuzzleAnswerCorrect } from '../../lib/gameEngine';
import { soundEngine } from '../../lib/soundEngine';

interface PuzzleModalProps {
  stage: number;
  puzzle: PuzzleItem;
  viewedClueIndices: number[];
  alreadyUnlocked: boolean;
  onSolve: () => void;
  onEnterNextStage: () => void;
  onClose: () => void;
}

export function PuzzleModal({
  stage,
  puzzle,
  viewedClueIndices,
  alreadyUnlocked,
  onSolve,
  onEnterNextStage,
  onClose,
}: PuzzleModalProps) {
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [shortInput, setShortInput] = useState<string>('');
  const [showHint, setShowHint] = useState(false);
  const [showClues, setShowClues] = useState(viewedClueIndices.length > 0);
  const [feedback, setFeedback] = useState<'idle' | 'wrong' | 'solved'>(
    alreadyUnlocked ? 'solved' : 'idle'
  );

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (feedback === 'solved') return;

    const submission =
      puzzle.type === 'multiple-choice' ? selectedOption : shortInput;
    if (!submission.trim()) return;

    if (isPuzzleAnswerCorrect(puzzle, submission)) {
      soundEngine.playPortalUnlock();
      setFeedback('solved');
      onSolve();
    } else {
      soundEngine.playSoftError();
      setFeedback('wrong');
    }
  };

  const difficultyLabel = `কঠিনতার স্তর ${puzzle.difficulty}/৫`;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="puzzle-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-700 bg-[#121822] p-6 shadow-2xl custom-scroll">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono tabular-nums">ধাপ {stage} গেট</span>
              <span aria-hidden="true">·</span>
              <span>{DOMAIN_LABELS_BN[puzzle.domain]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{difficultyLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{LINK_TAG_LABELS_BN[puzzle.linkTag]}</span>
            </div>
            <h2
              id="puzzle-modal-title"
              className="mt-1.5 flex items-center gap-2 font-display text-xl font-semibold text-slate-100"
            >
              {feedback === 'solved' ? (
                <Unlock className="h-5 w-5 text-emerald-400" />
              ) : (
                <Lock className="h-5 w-5 text-amber-400" />
              )}
              <span>
                {feedback === 'solved'
                  ? 'পোর্টাল খুলে গেছে (Unlocked)'
                  : 'তোরণের ধাঁধা সমাধান করুন (Gate Lock)'}
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
            aria-label="ধাঁধা বন্ধ করুন"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Question */}
        <div className="mt-5 rounded-lg border border-slate-700/80 bg-[#18202c] p-4">
          <p className="whitespace-pre-line text-base leading-relaxed text-slate-100">
            {puzzle.question}
          </p>
        </div>

        {/* Collected Clues Reference Drawer */}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowClues((v) => !v)}
            className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-[#151c27] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-white"
          >
            <span>
              সংগৃহীত ক্লু বোর্ড ({viewedClueIndices.length}/{puzzle.clues.length})
            </span>
            {showClues ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showClues && (
            <div className="mt-2 space-y-2 rounded-lg border border-slate-800 bg-[#0f151e] p-3 text-sm text-slate-300">
              {viewedClueIndices.length === 0 ? (
                <p className="text-xs text-slate-400">
                  এই ধাপে এখনো কোনো ক্লু বোর্ড দেখা হয়নি। চারপাশের ক্লু বোর্ডগুলো দেখুন অথবা নিচের ইঙ্গিত (Hint) ব্যবহার করুন।
                </p>
              ) : (
                viewedClueIndices.map((idx) => (
                  <p key={idx} className="leading-relaxed">
                    <span className="font-mono text-xs text-amber-400">
                      ক্লু {idx + 1}:{' '}
                    </span>
                    {puzzle.clues[idx]}
                  </p>
                ))
              )}
            </div>
          )}
        </div>

        {/* Answer Form */}
        {feedback !== 'solved' ? (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {puzzle.type === 'multiple-choice' && puzzle.options ? (
              <div className="space-y-2">
                {puzzle.options.map((opt, idx) => {
                  const active = selectedOption === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSelectedOption(opt);
                        if (feedback === 'wrong') setFeedback('idle');
                      }}
                      className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                          : 'border-slate-700/80 bg-[#161e2b] text-slate-200 hover:border-slate-500 hover:bg-[#1c2636]'
                      }`}
                    >
                      <span className="mt-0.5 font-mono text-xs font-semibold text-slate-400">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div>
                <label
                  htmlFor="short-answer-input"
                  className="block text-xs font-medium text-slate-400"
                >
                  আপনার উত্তর লিখুন (বাংলা বা ইংরেজি গ্রহণযোগ্য)
                </label>
                <input
                  id="short-answer-input"
                  type="text"
                  value={shortInput}
                  onChange={(e) => {
                    setShortInput(e.target.value);
                    if (feedback === 'wrong') setFeedback('idle');
                  }}
                  placeholder="এখানে উত্তর টাইপ করুন..."
                  autoFocus
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0e131a] px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>
            )}

            {feedback === 'wrong' && (
              <p className="rounded-lg border border-rose-500/40 bg-rose-950/35 px-3.5 py-2.5 text-sm text-rose-200">
                উত্তরটি সঠিক হয়নি। ক্লু বোর্ড বা ইঙ্গিত (Hint) দেখে আবার চেষ্টা করুন।
              </p>
            )}

            {showHint && (
              <div className="rounded-lg border border-sky-500/35 bg-sky-950/30 px-3.5 py-2.5 text-sm text-sky-100">
                <span className="font-semibold text-sky-300">ইঙ্গিত (Hint): </span>
                {puzzle.hint}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-white whitespace-nowrap"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>{showHint ? 'ইঙ্গিত লুকান' : 'ইঙ্গিত দেখুন (Hint)'}</span>
              </button>

              <button
                type="submit"
                disabled={
                  puzzle.type === 'multiple-choice'
                    ? !selectedOption
                    : !shortInput.trim()
                }
                className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
              >
                গেট খুলুন (Unlock)
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-lg border border-emerald-500/45 bg-emerald-950/35 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <div>
                  <p className="font-display text-base font-bold text-emerald-300">
                    ধাপ {stage} সম্পন্ন হয়েছে! (Level {stage} Completed)
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-emerald-200">
                    সঠিক উত্তর · {puzzle.answer}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                    {puzzle.explanation}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700 whitespace-nowrap"
              >
                এই ধাপে থাকুন
              </button>
              <button
                type="button"
                onClick={onEnterNextStage}
                className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap"
              >
                {stage >= 100
                  ? 'অভিযান সম্পন্ন করুন'
                  : `পরের ধাপে (ধাপ ${stage + 1}) প্রবেশ করুন →`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
