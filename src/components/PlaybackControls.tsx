import React from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Gauge,
  Disc,
} from 'lucide-react';
import type { DiskCount } from '../core/types';
import type { PlaybackSpeed } from '../state/hanoiReducer';

interface PlaybackControlsProps {
  isPlaying: boolean;
  speed: PlaybackSpeed;
  diskCount: DiskCount;
  eventIndex: number;
  totalEvents: number;
  completedMoves: number;
  totalMoves: number;
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onJumpToEvent: (eventIndex: number) => void;
  onReset: () => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  onDiskCountChange: (count: DiskCount) => void;
}

const DISK_OPTIONS: readonly DiskCount[] = [3, 4, 5, 6, 7];
const SPEED_OPTIONS: readonly PlaybackSpeed[] = [0.5, 1, 2, 4, 8];

export const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  isPlaying,
  speed,
  diskCount,
  eventIndex,
  totalEvents,
  completedMoves,
  totalMoves,
  onPlayPause,
  onPrev,
  onNext,
  onJumpToEvent,
  onReset,
  onSpeedChange,
  onDiskCountChange,
}) => {
  const progressPct =
    totalEvents > 0 ? Math.round(((eventIndex + 1) / totalEvents) * 100) : 0;

  return (
    <div className="lab-card p-3.5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Transport Controls */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            className="lab-btn"
            onClick={onPrev}
            disabled={eventIndex <= -1}
            title="Previous Execution Event"
          >
            <SkipBack className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            className="lab-btn lab-btn-primary min-w-[5.5rem]"
            onClick={onPlayPause}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            className="lab-btn"
            onClick={onNext}
            disabled={eventIndex >= totalEvents - 1}
            title="Next Execution Event"
          >
            <span>Next</span>
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            className="lab-btn"
            onClick={onReset}
            title="Reset Execution"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* Counters */}
        <div className="flex items-center gap-2 mono text-xs">
          <span className="px-2.5 py-1 rounded-md bg-slate-900 text-slate-300 border border-slate-800">
            Event <strong className="text-white">{eventIndex + 1}/{totalEvents}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-blue-500/15 text-blue-300 border border-blue-500/30">
            Moves <strong>{completedMoves}/{totalMoves}</strong>
          </span>
        </div>

        {/* Disk & Speed Selectors */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Disc className="w-3.5 h-3.5 text-slate-400" />
            <div className="inline-flex bg-slate-900 p-0.5 rounded-md border border-slate-800">
              {DISK_OPTIONS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onDiskCountChange(n)}
                  className={`mono px-2 py-0.5 text-xs font-semibold rounded transition ${
                    diskCount === n
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-slate-400" />
            <div className="inline-flex bg-slate-900 p-0.5 rounded-md border border-slate-800">
              {SPEED_OPTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onSpeedChange(s)}
                  className={`mono px-2 py-0.5 text-xs font-medium rounded transition ${
                    speed === s
                      ? 'bg-slate-800 text-blue-300 font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scrubbable Timeline */}
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={-1}
          max={Math.max(-1, totalEvents - 1)}
          value={eventIndex}
          onChange={(e) => onJumpToEvent(Number(e.target.value))}
          aria-label="Execution timeline scrubber"
          className="flex-1 h-1.5 accent-blue-500 cursor-pointer"
        />
        <span className="mono text-xs text-slate-400 w-10 text-right">{progressPct}%</span>
      </div>
    </div>
  );
};
