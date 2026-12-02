import React from 'react';
import type { ExecutionEvent } from '../core/types';

interface ExecutionTracePanelProps {
  events: readonly ExecutionEvent[];
  currentEventIndex: number;
  onJumpToEvent?: (eventIndex: number) => void;
}

export const ExecutionTracePanel: React.FC<ExecutionTracePanelProps> = ({
  events,
  currentEventIndex,
  onJumpToEvent,
}) => {
  const visibleEvents =
    currentEventIndex < 0 ? [] : events.slice(0, currentEventIndex + 1).reverse();

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex justify-between items-center text-xs text-slate-400">
        <span>Chronological event timeline (newest first)</span>
        <span className="mono text-slate-500">
          {currentEventIndex + 1} / {events.length}
        </span>
      </div>

      {visibleEvents.length === 0 ? (
        <div className="p-8 text-center text-slate-500 bg-slate-900 rounded-lg border border-slate-800 text-xs">
          No events executed yet. Step forward or press Play to inspect the trace.
        </div>
      ) : (
        <div className="max-h-[400px] overflow-y-auto border border-slate-800 rounded-lg divide-y divide-slate-800/80 bg-[#090d16]">
          {visibleEvents.map((evt, idx) => {
            const isCurrent = idx === 0;
            const typeColor =
              evt.eventType === 'MOVE'
                ? 'text-emerald-400'
                : evt.eventType === 'CALL'
                  ? 'text-blue-400'
                  : 'text-violet-400';

            return (
              <button
                key={evt.id}
                type="button"
                onClick={() => onJumpToEvent?.(evt.index)}
                className={`w-full text-left px-3 py-2 flex items-baseline gap-2.5 text-xs transition ${
                  isCurrent ? 'bg-blue-600/15' : 'hover:bg-slate-800/40'
                }`}
              >
                <span className="mono text-slate-500 w-9">#{evt.index + 1}</span>
                <span className={`mono font-semibold w-14 ${typeColor}`}>{evt.eventType}</span>
                <span className="text-slate-200 flex-1">{evt.description}</span>
                <span className="mono text-slate-500 text-[11px]">d={evt.executionDepth}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
