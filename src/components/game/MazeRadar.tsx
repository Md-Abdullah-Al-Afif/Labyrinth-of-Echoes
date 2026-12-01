import { useEffect, useRef } from 'react';
import { CELL_SIZE, type MazeLayout } from '../../lib/mazeGenerator';

interface MazeRadarProps {
  maze: MazeLayout;
  playerPosRef: React.MutableRefObject<{ x: number; z: number; yaw: number }>;
  viewedClueIndices: number[];
  gateUnlocked: boolean;
}

export function MazeRadar({
  maze,
  playerPosRef,
  viewedClueIndices,
  gateUnlocked,
}: MazeRadarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let rafId = 0;

    const draw = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const size = canvas.width;
          ctx.clearRect(0, 0, size, size);

          ctx.fillStyle = '#0e141d';
          ctx.fillRect(0, 0, size, size);

          const cellPx = size / maze.cols;

          // Draw maze walls & floor
          for (let r = 0; r < maze.rows; r++) {
            for (let c = 0; c < maze.cols; c++) {
              ctx.fillStyle = maze.grid[r][c] === 1 ? '#334155' : '#141c28';
              ctx.fillRect(c * cellPx, r * cellPx, cellPx + 0.5, cellPx + 0.5);
            }
          }

          const toPx = (wx: number, wz: number) => ({
            px: ((wx + maze.halfWidth) / (maze.cols * CELL_SIZE)) * size,
            py: ((wz + maze.halfDepth) / (maze.rows * CELL_SIZE)) * size,
          });

          // Draw Clue Boards
          maze.clueBoards.forEach((b) => {
            const { px, py } = toPx(b.worldX, b.worldZ);
            const viewed = viewedClueIndices.includes(b.clueIndex);
            ctx.fillStyle = viewed ? '#34d399' : '#fbbf24';
            ctx.beginPath();
            ctx.arc(px, py, 3.4, 0, Math.PI * 2);
            ctx.fill();
          });

          // Draw Exit Portal
          {
            const { px, py } = toPx(
              maze.exitPortal.worldX,
              maze.exitPortal.worldZ
            );
            ctx.strokeStyle = gateUnlocked ? '#34d399' : '#f59e0b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px, py, 4.6, 0, Math.PI * 2);
            ctx.stroke();
          }

          // Draw Player arrow
          {
            const { px, py } = toPx(
              playerPosRef.current.x,
              playerPosRef.current.z
            );
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(Math.PI - playerPosRef.current.yaw);
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.moveTo(0, -5);
            ctx.lineTo(3.6, 3.6);
            ctx.lineTo(-3.6, 3.6);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [maze, playerPosRef, viewedClueIndices, gateUnlocked]);

  return (
    <div className="pointer-events-none fixed left-2.5 top-[66px] z-20 rounded-xl border border-slate-700/80 bg-[#121822]/92 p-1.5 shadow-lg sm:left-4 sm:top-[92px] sm:p-2.5">
      <canvas
        ref={canvasRef}
        width={120}
        height={120}
        className="block h-[82px] w-[82px] rounded-md border border-slate-800 sm:h-[120px] sm:w-[120px]"
      />
      <div className="mt-1 flex items-center justify-around text-[9px] text-slate-400 sm:mt-1.5 sm:text-[10px]">
        <span className="flex items-center gap-1">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
          ক্লু
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
          গেট
        </span>
      </div>
    </div>
  );
}
