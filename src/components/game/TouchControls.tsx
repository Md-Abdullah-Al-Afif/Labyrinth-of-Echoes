import { useRef, useState } from 'react';
import type { TouchInputState } from './MazeScene';

interface TouchControlsProps {
  touchInputRef: React.MutableRefObject<TouchInputState>;
  isRotatedLandscape?: boolean;
  canInteract: boolean;
  interactLabel: string;
  onJump: () => void;
  onInteract: () => void;
}

export function TouchControls({
  touchInputRef,
  isRotatedLandscape = false,
  canInteract,
  interactLabel,
  onJump,
  onInteract,
}: TouchControlsProps) {
  const movePadRef = useRef<HTMLDivElement>(null);
  const lookPadRef = useRef<HTMLDivElement>(null);

  const [moveKnob, setMoveKnob] = useState({ x: 0, y: 0 });
  const [lookKnob, setLookKnob] = useState({ x: 0, y: 0 });
  const [sprinting, setSprinting] = useState(false);

  const movePointerRef = useRef<number | null>(null);
  const lookPointerRef = useRef<number | null>(null);

  const maxRadius = 34;

  const toLocalOffset = (
    clientX: number,
    clientY: number,
    pad: HTMLDivElement
  ) => {
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const screenDx = clientX - cx;
    const screenDy = clientY - cy;

    // If the gameplay container is CSS-rotated +90deg clockwise in portrait mode,
    // remap physical screen coordinates back into rotated local axes.
    let dx = isRotatedLandscape ? screenDy : screenDx;
    let dy = isRotatedLandscape ? -screenDx : screenDy;

    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    return { dx, dy };
  };

  const updateMoveStick = (clientX: number, clientY: number) => {
    const pad = movePadRef.current;
    if (!pad) return;
    const { dx, dy } = toLocalOffset(clientX, clientY, pad);
    setMoveKnob({ x: dx, y: dy });
    touchInputRef.current.moveX = dx / maxRadius;
    touchInputRef.current.moveY = -dy / maxRadius;
  };

  const resetMoveStick = () => {
    movePointerRef.current = null;
    setMoveKnob({ x: 0, y: 0 });
    touchInputRef.current.moveX = 0;
    touchInputRef.current.moveY = 0;
  };

  const updateLookStick = (clientX: number, clientY: number) => {
    const pad = lookPadRef.current;
    if (!pad) return;
    const { dx, dy } = toLocalOffset(clientX, clientY, pad);
    setLookKnob({ x: dx, y: dy });
    touchInputRef.current.lookX = dx / maxRadius;
    touchInputRef.current.lookY = dy / maxRadius;
  };

  const resetLookStick = () => {
    lookPointerRef.current = null;
    setLookKnob({ x: 0, y: 0 });
    touchInputRef.current.lookX = 0;
    touchInputRef.current.lookY = 0;
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex items-end justify-between px-3 sm:bottom-5 sm:px-5">
      {/* LEFT SIDE: View Angle Changer Scroller */}
      <div className="pointer-events-auto flex flex-col items-center gap-1.5">
        <span className="rounded bg-[#121822]/85 px-2 py-0.5 text-[10px] font-medium text-sky-300">
          ভিউ অ্যাঙ্গেল
        </span>
        <div
          ref={lookPadRef}
          onPointerDown={(e) => {
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            lookPointerRef.current = e.pointerId;
            updateLookStick(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (lookPointerRef.current === e.pointerId) {
              updateLookStick(e.clientX, e.clientY);
            }
          }}
          onPointerUp={(e) => {
            if (lookPointerRef.current === e.pointerId) {
              resetLookStick();
            }
          }}
          onPointerCancel={resetLookStick}
          className="relative flex h-24 w-24 touch-none items-center justify-center rounded-full border border-sky-400/55 bg-[#121822]/85 shadow-lg sm:h-28 sm:w-28"
        >
          <div
            className="h-10 w-10 rounded-full border border-sky-300/80 bg-sky-500/85 shadow-md"
            style={{
              transform: `translate(${lookKnob.x}px, ${lookKnob.y}px)`,
            }}
          />
        </div>
      </div>

      {/* RIGHT SIDE: Moving Scroller + Sprint & Jump */}
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        {canInteract && (
          <button
            type="button"
            onClick={onInteract}
            className="min-h-[38px] rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 shadow-lg active:bg-amber-400 whitespace-nowrap"
          >
            {interactLabel}
          </button>
        )}

        <div className="flex items-end gap-2.5">
          {/* Sprint & Jump stacked cleanly beside Moving Scroller */}
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                const next = !sprinting;
                setSprinting(next);
                touchInputRef.current.sprint = next;
              }}
              className={`min-h-[38px] min-w-[60px] rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold shadow-lg transition-colors whitespace-nowrap ${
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
              className="min-h-[38px] min-w-[60px] rounded-lg border border-slate-600 bg-[#121822]/90 px-2.5 py-1.5 text-[11px] font-semibold text-slate-100 shadow-lg active:bg-slate-700 whitespace-nowrap"
            >
              লাফ
            </button>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <span className="rounded bg-[#121822]/85 px-2 py-0.5 text-[10px] font-medium text-amber-300">
              চলাচল (Move)
            </span>
            <div
              ref={movePadRef}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                movePointerRef.current = e.pointerId;
                updateMoveStick(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (movePointerRef.current === e.pointerId) {
                  updateMoveStick(e.clientX, e.clientY);
                }
              }}
              onPointerUp={(e) => {
                if (movePointerRef.current === e.pointerId) {
                  resetMoveStick();
                }
              }}
              onPointerCancel={resetMoveStick}
              className="relative flex h-24 w-24 touch-none items-center justify-center rounded-full border border-amber-400/55 bg-[#121822]/85 shadow-lg sm:h-28 sm:w-28"
            >
              <div
                className="h-10 w-10 rounded-full border border-amber-300/80 bg-amber-500/85 shadow-md"
                style={{
                  transform: `translate(${moveKnob.x}px, ${moveKnob.y}px)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
