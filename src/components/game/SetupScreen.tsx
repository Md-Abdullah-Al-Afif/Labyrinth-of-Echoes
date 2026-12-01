import { useEffect, useMemo, useState } from 'react';
import { Music, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CHARACTERS, getCharacterById } from '../../data/characters';
import {
  DOMAIN_LABELS_BN,
  PRIORITY_DOMAINS,
  START_NODES,
  THEME_LABELS,
  type PuzzleDomain,
} from '../../data/stagesAndPuzzles';
import { getCharacterThumbnails } from '../../lib/characterMesh';
import { MAX_STAGES, type RunState } from '../../lib/gameEngine';
import { AMBIENT_TRACKS, soundEngine } from '../../lib/soundEngine';
import { CharacterPreview } from './CharacterPreview';

interface SetupScreenProps {
  savedRun: RunState | null;
  onContinueRun: () => void;
  onStartNewRun: (
    characterId: string,
    priorityDomain: PuzzleDomain,
    playerName: string
  ) => void;
  onResetSavedRun: () => void;
}

export function SetupScreen({
  savedRun,
  onContinueRun,
  onStartNewRun,
  onResetSavedRun,
}: SetupScreenProps) {
  const [playerName, setPlayerName] = useState<string>(
    savedRun?.playerName ?? ''
  );
  const [selectedCharId, setSelectedCharId] = useState<string>(
    savedRun?.characterId ?? CHARACTERS[0].id
  );
  const [selectedDomain, setSelectedDomain] = useState<PuzzleDomain>(
    savedRun?.priorityDomain ?? 'Science'
  );
  const [audioState, setAudioState] = useState(() => soundEngine.getState());

  // Render exact 3D portrait snapshots of the actual in-game sculpted avatars
  const thumbnails = useMemo(() => getCharacterThumbnails(CHARACTERS), []);

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setAudioState(soundEngine.getState());
    });
  }, []);

  const selectedCharacter = useMemo(
    () => getCharacterById(selectedCharId),
    [selectedCharId]
  );

  const savedStartNode = savedRun
    ? START_NODES.find((s) => s.id === savedRun.currentStartId)
    : null;

  const handleBegin = () => {
    onStartNewRun(selectedCharId, selectedDomain, playerName);
  };

  const previewLabel = playerName.trim() || 'user123';

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto bg-[#0e131a] lg:flex-row lg:overflow-hidden custom-scroll">
      {/* Left: Scenic 3D Avatar Turntable Showcase */}
      <section className="relative h-[250px] w-full shrink-0 border-b border-slate-800 bg-[#1a2838] sm:h-[340px] lg:h-full lg:w-[44%] lg:border-b-0 lg:border-r">
        <CharacterPreview character={selectedCharacter} />

        {/* Overlay (Bottom-Left of 3D Stage) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0f17]/95 via-[#0b0f17]/65 to-transparent p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-300 sm:text-xs">
            <span>
              {selectedCharacter.gender === 'female' ? 'নারী · Female' : 'পুরুষ · Male'}
            </span>
            <span aria-hidden="true">·</span>
            <span>ঘুরিয়ে দেখতে ড্র্যাগ করুন (Drag to rotate)</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
            {previewLabel}
          </h2>
        </div>
      </section>

      {/* Right: Expedition Setup Controls */}
      <section className="flex-1 p-4 sm:p-8 lg:overflow-y-auto lg:p-10 custom-scroll">
        <div className="mx-auto max-w-2xl space-y-5 sm:space-y-6">
          {/* Brand Title */}
          <div>
            <p className="text-[11px] font-medium text-amber-400 sm:text-xs">
              ১০০ ধাপের ৩ডি প্রকৃতি ও ধাঁধা অভিযান · 100-Stage 3D Adventure
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-100 sm:text-4xl">
              মায়া-গোলকধাঁধা · Labyrinth of Echoes
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
              উন্মুক্ত আকাশ, অরণ্য ও প্রাচীন স্থাপত্যের ভেতর দিয়ে পথ খুঁজুন, ক্লু বোর্ডের সামনে গিয়ে সূত্র দেখুন এবং গেটে পৌঁছে ধাঁধা সমাধান করে পরের ধাপে প্রবেশ করুন।
            </p>
          </div>

          {/* Saved Run Resume Card */}
          {savedRun && !savedRun.completedRun && (
            <div className="rounded-xl border border-amber-500/40 bg-[#161e2b] p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono font-semibold text-amber-400 tabular-nums">
                      ধাপ {savedRun.currentStage} / {MAX_STAGES}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{savedRun.playerName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{DOMAIN_LABELS_BN[savedRun.priorityDomain]}</span>
                  </div>
                  <p className="mt-1 font-display text-base font-semibold text-slate-100">
                    {savedStartNode?.title ?? 'সংরক্ষিত অভিযান (Saved Run)'}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                    {savedStartNode ? THEME_LABELS[savedStartNode.theme] : ''} ·{' '}
                    {savedRun.usedPuzzleIds.length}টি ধাপ অতিক্রান্ত ·{' '}
                    {savedRun.totalCluesViewed}টি ক্লু সংগৃহীত
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={onResetSavedRun}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-700 hover:text-white whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>মুছে ফেলুন</span>
                  </button>
                  <button
                    type="button"
                    onClick={onContinueRun}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 whitespace-nowrap"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>চালিয়ে যান (Continue)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 1. Custom Player Name */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="player-name-input"
                className="font-display text-base font-semibold text-slate-100"
              >
                ১. আপনার নাম (Player Name)
              </label>
              <span className="text-xs text-slate-400">
                খালি রাখলে user123 / maze123 সেট হবে
              </span>
            </div>
            <input
              id="player-name-input"
              type="text"
              maxLength={28}
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="আপনার নাম লিখুন (অথবা খালি রাখুন)..."
              className="mt-2.5 w-full rounded-xl border border-slate-700/90 bg-[#141a24] px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
            />
          </div>

          {/* 2. Avatar Selection (Exact 3D Avatar Thumbnails, no names/roles) */}
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-slate-100">
                ২. অ্যাভাতার বেছে নিন (Choose Avatar)
              </h2>
              <span className="text-xs text-slate-400">৬টি অ্যাভাতার</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {CHARACTERS.map((char, index) => {
                const active = char.id === selectedCharId;
                const thumbSrc = thumbnails[char.id];
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => setSelectedCharId(char.id)}
                    aria-label={`Avatar ${index + 1}`}
                    className={`group relative overflow-hidden rounded-xl border bg-[#182334] transition-all ${
                      active
                        ? 'border-amber-400 ring-2 ring-amber-400/35'
                        : 'border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {thumbSrc ? (
                      <img
                        src={thumbSrc}
                        alt={`Avatar ${index + 1}`}
                        className="aspect-square w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="aspect-square w-full"
                        style={{
                          background: `linear-gradient(135deg, ${char.palette.primary} 0%, ${char.palette.accent} 100%)`,
                        }}
                      />
                    )}
                    <div
                      className={`px-1.5 py-1 text-center text-[11px] font-medium ${
                        active
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-[#121822]/90 text-slate-300'
                      }`}
                    >
                      {char.gender === 'female' ? 'নারী' : 'পুরুষ'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Priority Domain */}
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              ৩. পছন্দের বিষয় (Priority Domain)
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {PRIORITY_DOMAINS.map((domain) => {
                const active = domain === selectedDomain;
                return (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => setSelectedDomain(domain)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-amber-400 bg-amber-500 text-slate-950'
                        : 'border-slate-800 bg-[#141a24] text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    {DOMAIN_LABELS_BN[domain]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Compact Background Music Selector (Track 1 - Track 4) */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Music className="h-4 w-4 text-amber-400" />
                <h2 className="font-display text-base font-semibold text-slate-100">
                  ৪. আবহ সংগীত (Music)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => soundEngine.togglePlay()}
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-slate-700 bg-[#141a24] px-3 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 whitespace-nowrap"
                >
                  {audioState.isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 text-amber-400" />
                      <span>বিরতি</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 text-amber-400" />
                      <span>শুনুন</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => soundEngine.toggleMute()}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-[#141a24] text-slate-300 hover:border-slate-500"
                  aria-label="মিউট টগল"
                >
                  {audioState.isMuted ? (
                    <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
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
                    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-amber-400 bg-amber-500 text-slate-950'
                        : 'border-slate-800 bg-[#141a24] text-slate-300 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    Track {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Action */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-400">
              <span className="hidden sm:inline">
                W/S: সামনে-পেছনে · A/D: দিক ঘোরানো · V: POV বদল
              </span>
              <span className="sm:hidden">
                মোবাইলে খেলা শুরু হলে ল্যান্ডস্কেপ মোড ও ডুয়াল স্ক্রলার চালু হবে
              </span>
            </div>
            <button
              type="button"
              onClick={handleBegin}
              className="w-full rounded-lg bg-amber-500 px-6 py-3 font-display text-sm font-bold text-slate-950 shadow-lg transition-colors hover:bg-amber-400 whitespace-nowrap sm:w-auto sm:shrink-0"
            >
              {savedRun
                ? 'নতুন অভিযান শুরু করুন (New Run)'
                : 'অভিযান শুরু করুন (Enter Stage 1)'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
