import React from 'react';
import type { PuzzleSnapshot } from '../core/PuzzleEngine';
import type {
  AlgorithmType,
  ExecutionEvent,
  ExecutionFrameSnapshot,
  PegId,
} from '../core/types';
import { StackBucketDiagram } from './StackBucketDiagram';

interface StackVisualizerProps {
  algorithm: AlgorithmType;
  pegs: PuzzleSnapshot;
  executionStack: readonly ExecutionFrameSnapshot[];
  currentEvent: ExecutionEvent | null;
}

const PEG_IDS: readonly PegId[] = ['A', 'B', 'C'];

export const StackVisualizer: React.FC<StackVisualizerProps> = ({
  algorithm,
  pegs,
  executionStack,
  currentEvent,
}) => {
  const lastPoppedFrame =
    currentEvent?.eventType === 'RETURN' ? currentEvent.frameMeta : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg bg-[#0d1322] border border-slate-800 p-3">
        <StackBucketDiagram
          frames={executionStack}
          operation={currentEvent?.stackOperation ?? 'NONE'}
          lastPoppedFrame={lastPoppedFrame}
          accentColor="#10b981"
          label={algorithm === 'recursive' ? 'Call Stack' : 'Explicit Stack<HanoiFrame>'}
        />
      </div>

      {/* Physical Peg Stacks */}
      <div>
        <div className="flex justify-between items-center mb-2 text-xs">
          <span className="font-semibold text-slate-200">Peg Stacks (LIFO Disk Storage)</span>
          <span className="mono text-slate-400">Invariant: top &lt; below</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {PEG_IDS.map((pegId) => {
            const disksTopFirst = [...pegs[pegId]].reverse();
            return (
              <div
                key={pegId}
                className="bg-slate-900 border border-slate-800 rounded-lg p-2 flex flex-col gap-1"
              >
                <div className="flex justify-between text-[11px] font-semibold text-slate-300 border-b border-slate-800 pb-1">
                  <span>Peg {pegId}</span>
                  <span className="mono text-slate-400">{disksTopFirst.length}</span>
                </div>

                {disksTopFirst.length === 0 ? (
                  <div className="mono text-[11px] text-slate-500 text-center py-3">empty</div>
                ) : (
                  disksTopFirst.map((disk, idx) => (
                    <div
                      key={disk.id}
                      className="mono flex items-center justify-between px-2 py-0.5 rounded text-[11px] font-semibold text-white"
                      style={{ background: disk.color }}
                    >
                      <span>Disk {disk.size}</span>
                      {idx === 0 && <span className="text-[9px] opacity-90">TOP</span>}
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
