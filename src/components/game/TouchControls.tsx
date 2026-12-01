import { useRef, useState } from 'react';
import type { TouchInputState } from './MazeScene';

interface TouchControlsProps {
  touchInputRef: React.MutableRefObject<TouchInputState>;
  canInteract: boolean;
  interactLabel: string;
  onJump: () => void;
  onInteract: () => void;
}

export function TouchControls({
  touchInputRef,
  canInteract,
  interactLabel,
  onJump,
  onInteract,
}: TouchControlsProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [sprinting, setSprinting] = useState(false);
  const activePointerRef = useRef<number | null>(null);

  const maxRadius = 40;

  const updateStick = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });
    touchInputRef.current.moveX = dx / maxRadius;
    touchInputRef.current.moveY = -dy / maxRadius;
  };

  const resetStick = () => {
    activePointerRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    touchInputRef.current.moveX = 0;
    touchInputRef.current.moveY = 0;
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-20 flex items-end justify-between px-5 sm:bottom-24">
      {/* Virtual Thumbstick */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          e.currentTarget.setPointerCapture(e.pointerId);
          activePointerRef.current = e.pointerId;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerRef.current === e.pointerId) {
            updateStick(e.clientX, e.clientY);
          }
        }}
        onPointerUp={(e) => {
          if (activePointerRef.current === e.pointerId) {
            resetStick();
          }
        }}
        onPointerCancel={resetStick}
        className="pointer-events-auto relative flex h-28 w-28 touch-none items-center justify-center rounded-full border border-slate-600/80 bg-[#121822]/85 shadow-lg"
      >
        <div
          className="h-11 w-11 rounded-full border border-amber-400/70 bg-amber-500/85 shadow-md"
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Right Action Buttons */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5">
        {canInteract && (
          <button
            type="button"
            onClick={onInteract}
            className="min-h-[44px] rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg active:bg-amber-400 whitespace-nowrap"
          >
            {interactLabel}
          </button>
        )}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              const next = !sprinting;
              setSprinting(next);
              touchInputRef.current.sprint = next;
            }}
            className={`min-h-[44px] min-w-[68px] rounded-lg border px-3 py-2 text-xs font-semibold shadow-lg transition-colors whitespace-nowrap ${
              sprinting
                ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                : 'border-slate-600 bg-[#121822]/90 text-slate-200'
            }`}
          >
            {sprinting ? 'দৌড় চালু' : 'দৌড়'}
          </button>
          <button
            type="button"
            onClick={onJump}
            className="min-h-[44px] min-w-[68px] rounded-lg border border-slate-600 bg-[#121822]/90 px-4 py-2 text-xs font-semibold text-slate-100 shadow-lg active:bg-slate-700 whitespace-nowrap"
          >
            লাফ
          </button>
        </div>
      </div>
    </div>
  );
}
