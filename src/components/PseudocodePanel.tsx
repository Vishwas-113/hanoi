import React from 'react';
import type { AlgorithmType, ExecutionEvent } from '../core/types';
import { RECURSIVE_PSEUDOCODE } from '../core/solvers/RecursiveSolver';
import { ITERATIVE_PSEUDOCODE } from '../core/solvers/IterativeSolver';

interface PseudocodePanelProps {
  algorithm: AlgorithmType;
  activeLine: number | null;
  currentEvent: ExecutionEvent | null;
}

export const PseudocodePanel: React.FC<PseudocodePanelProps> = ({
  algorithm,
  activeLine,
  currentEvent,
}) => {
  const lines = algorithm === 'recursive' ? RECURSIVE_PSEUDOCODE : ITERATIVE_PSEUDOCODE;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-between items-center text-xs">
        <span className="font-semibold text-slate-200">
          {algorithm === 'recursive' ? 'Recursive Algorithm' : 'Iterative Explicit-Stack Algorithm'}
        </span>
        <span className="mono text-blue-400 font-semibold">
          {currentEvent ? currentEvent.eventType : 'READY'}
        </span>
      </div>

      <div className="bg-[#090d16] border border-slate-800 rounded-lg py-2 overflow-x-auto">
        {lines.map((lineText, idx) => {
          const lineNumber = idx + 1;
          const isActive = activeLine === lineNumber;
          return (
            <div
              key={lineNumber}
              className={`flex items-baseline gap-3 px-3 py-1 transition-colors ${
                isActive
                  ? 'bg-blue-600/25 border-l-2 border-blue-400'
                  : 'border-l-2 border-transparent'
              }`}
            >
              <span
                className={`mono text-[11px] w-4 text-right select-none ${
                  isActive ? 'text-blue-400 font-semibold' : 'text-slate-600'
                }`}
              >
                {lineNumber}
              </span>
              <pre
                className={`mono text-xs leading-relaxed whitespace-pre ${
                  isActive ? 'text-white font-semibold' : 'text-slate-300'
                }`}
              >
                {lineText}
              </pre>
            </div>
          );
        })}
      </div>

      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300">
        {currentEvent
          ? currentEvent.description
          : 'Press Play or Next Event to trace pseudocode execution.'}
      </div>
    </div>
  );
};
