import { Keyboard, Mouse, Smartphone, X } from 'lucide-react';

interface ControlsModalProps {
  touchEnabled: boolean;
  onToggleTouch: () => void;
  onClose: () => void;
}

export function ControlsModal({
  touchEnabled,
  onToggleTouch,
  onClose,
}: ControlsModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="controls-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-700 bg-[#121822] p-6 shadow-2xl custom-scroll">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="controls-modal-title"
              className="font-display text-xl font-semibold text-slate-100"
            >
              নিয়ন্ত্রণ ও খেলার নির্দেশিকা (Controls)
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              চরিত্রের মুখের দিক অনুযায়ী ক্যামেরা ঘোরে — আপনার গতিতেই অন্বেষণ করুন।
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
            aria-label="নির্দেশিকা বন্ধ করুন"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="rounded-lg border border-slate-800 bg-[#171f2c] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Keyboard className="h-4 w-4 text-amber-400" />
              <span>কিবোর্ড নিয়ন্ত্রণ (Keyboard)</span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
              <div className="flex items-center justify-between gap-2 text-slate-300">
                <span>সামনে / পেছনে</span>
                <span className="font-mono text-xs text-slate-400">W / S বা ↑ / ↓</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-slate-300">
                <span>ডানে-বামে ঘোরা</span>
                <span className="font-mono text-xs text-slate-400">A / D বা ← / →</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-slate-300">
                <span>দ্রুত দৌড় (Sprint)</span>
                <span className="font-mono text-xs text-slate-400">Shift ধরে রাখুন</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-slate-300">
                <span>লাফ (Jump)</span>
                <span className="font-mono text-xs text-slate-400">Space</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-slate-300 sm:col-span-2">
                <span>ক্যামেরা ভিউ বদল</span>
                <span className="font-mono text-xs text-amber-300">V (Chase / POV)</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#171f2c] p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Mouse className="h-4 w-4 text-sky-400" />
              <span>স্বয়ংক্রিয় ক্লু ও গেট পাজল</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              ক্লু বোর্ড বা গেটের কাছে গেলেই সেগুলো স্বয়ংক্রিয়ভাবে চালু হবে — আলাদা করে E চাপতে হবে না। গেটের ধাঁধা সমাধান করে পরের ধাপে এগিয়ে যান, আর নিচের বার থেকে যেকোনো সময় সংগীত বদলান।
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#171f2c] p-4">
            <div className="flex items-center gap-2.5">
              <Smartphone className="h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="text-sm font-semibold text-slate-100">
                  মোবাইল টাচ স্ক্রলার ও ল্যান্ডস্কেপ মোড
                </p>
                <p className="text-xs text-slate-400">
                  ডান পাশে চলাচলের স্ক্রলার, বাম পাশে ভিউ অ্যাঙ্গেল স্ক্রলার এবং মোবাইলে খেলা অবস্থায় অটো-ল্যান্ডস্কেপ ভিউ।
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleTouch}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                touchEnabled
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  : 'border border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {touchEnabled ? 'চালু (On)' : 'বন্ধ (Off)'}
            </button>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap"
          >
            বুঝেছি (Got It)
          </button>
        </div>
      </div>
    </div>
  );
}
