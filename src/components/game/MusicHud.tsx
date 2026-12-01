import { useEffect, useState } from 'react';
import {
  Music,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AMBIENT_TRACKS, soundEngine } from '../../lib/soundEngine';

export function MusicHud() {
  const [audioState, setAudioState] = useState(() => soundEngine.getState());

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setAudioState(soundEngine.getState());
    });
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-2 z-20 flex justify-center px-2 sm:bottom-3 sm:px-3">
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#121822]/92 px-2 py-1.5 shadow-xl sm:gap-2.5 sm:px-3.5 sm:py-2">
        <div className="hidden items-center gap-1.5 text-xs font-medium text-slate-300 md:flex">
          <Music className="h-3.5 w-3.5 text-amber-400" />
          <span>Music</span>
        </div>

        {/* Simple Track 1 - 4 Selector */}
        <div className="flex items-center gap-1">
          {AMBIENT_TRACKS.map((track, idx) => {
            const active = audioState.trackIndex === idx;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => {
                  soundEngine.setTrack(idx);
                  if (!audioState.isPlaying) soundEngine.play();
                }}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap sm:px-2.5 sm:text-xs ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <span className="sm:hidden">T{idx + 1}</span>
                <span className="hidden sm:inline">Track {idx + 1}</span>
              </button>
            );
          })}
        </div>

        {/* Play/Pause */}
        <button
          type="button"
          onClick={() => soundEngine.togglePlay()}
          className="flex h-7 items-center gap-1 rounded-md border border-slate-600 bg-slate-800 px-2 text-[11px] font-semibold text-slate-100 transition-colors hover:bg-slate-700 whitespace-nowrap sm:px-2.5 sm:text-xs"
          aria-label={audioState.isPlaying ? 'সংগীত থামান' : 'সংগীত চালান'}
        >
          {audioState.isPlaying ? (
            <>
              <Pause className="h-3 w-3 fill-current text-amber-400" />
              <span className="hidden sm:inline">বিরতি</span>
            </>
          ) : (
            <>
              <Play className="h-3 w-3 fill-current text-amber-400" />
              <span className="hidden sm:inline">বাজান</span>
            </>
          )}
        </button>

        {/* Volume & Mute */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => soundEngine.toggleMute()}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-800/80 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
            aria-label={audioState.isMuted ? 'শব্দ চালু' : 'নিঃশব্দ'}
          >
            {audioState.isMuted || audioState.volume === 0 ? (
              <VolumeX className="h-3.5 w-3.5 text-rose-400" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={audioState.isMuted ? 0 : Math.round(audioState.volume * 100)}
            onChange={(e) => {
              const val = Number(e.target.value) / 100;
              if (audioState.isMuted && val > 0) soundEngine.toggleMute();
              soundEngine.setVolume(val);
            }}
            aria-label="ভলিউম"
            className="hidden h-1.5 w-16 cursor-pointer accent-amber-500 md:block"
          />
        </div>
      </div>
    </div>
  );
}
