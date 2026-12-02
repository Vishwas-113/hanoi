import React from 'react';
import {
  Code2,
  Cpu,
  Layers,
  Clock,
  HardDrive,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
} from 'lucide-react';
import type { EngineState } from '../core/ExecutionEngine';
import type { DiskCount } from '../core/types';
import { StackBucketDiagram } from './StackBucketDiagram';
import { MathTex } from './MathTex';

interface CodeAndStackViewProps {
  diskCount: DiskCount;
  isPlaying: boolean;
  recursiveState: EngineState;
  iterativeState: EngineState;
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onReset: () => void;
  onDiskCountChange: (n: DiskCount) => void;
}

const RECURSIVE_CPP_CODE: readonly { line: number; code: string; eventMap?: number[] }[] = [
  { line: 1, code: 'void towerOfHanoi(int n, char src, char aux, char dest) {', eventMap: [1] },
  { line: 2, code: '    if (n == 1) {' },
  { line: 3, code: '        cout << "Move disk 1: " << src << " -> " << dest << endl;', eventMap: [3] },
  { line: 4, code: '        return; // Pop frame from Call Stack', eventMap: [4] },
  { line: 5, code: '    }' },
  { line: 6, code: '    towerOfHanoi(n - 1, src, dest, aux);  // Push subproblem 1', eventMap: [5] },
  { line: 7, code: '    cout << "Move disk " << n << ": " << src << " -> " << dest << endl;', eventMap: [6] },
  { line: 8, code: '    towerOfHanoi(n - 1, aux, src, dest);  // Push subproblem 2', eventMap: [7] },
  { line: 9, code: '    return; // Pop frame from Call Stack', eventMap: [8] },
  { line: 10, code: '}' },
];

const ITERATIVE_CPP_CODE: readonly { line: number; code: string; eventMap?: number[] }[] = [
  { line: 1, code: 'struct Frame { int n; char src, aux, dest; int phase; };' },
  { line: 2, code: 'void towerOfHanoiIterative(int n) {' },
  { line: 3, code: "    stack<Frame> st; st.push({n, 'A', 'B', 'C', 0});", eventMap: [1] },
  { line: 4, code: '    while (!st.empty()) {' },
  { line: 5, code: '        Frame& f = st.top(); // Peek top frame' },
  { line: 6, code: '        if (f.phase == 0) {', eventMap: [5] },
  { line: 7, code: '            f.phase = 1; if (f.n > 1) st.push({f.n-1, f.src, f.dest, f.aux, 0});', eventMap: [5] },
  { line: 8, code: '        } else if (f.phase == 1) {', eventMap: [7] },
  { line: 9, code: '            f.phase = 2; cout << "Move: " << f.src << " -> " << f.dest;', eventMap: [7] },
  { line: 10, code: '        } else if (f.phase == 2) {', eventMap: [9] },
  { line: 11, code: '            f.phase = 3; if (f.n > 1) st.push({f.n-1, f.aux, f.src, f.dest, 0});', eventMap: [9] },
  { line: 12, code: '        } else {', eventMap: [11] },
  { line: 13, code: '            st.pop(); // Pop completed frame', eventMap: [11] },
  { line: 14, code: '        }' },
  { line: 15, code: '    }' },
  { line: 16, code: '}' },
];

export const CodeAndStackView: React.FC<CodeAndStackViewProps> = ({
  diskCount,
  isPlaying,
  recursiveState,
  iterativeState,
  onPlayPause,
  onPrev,
  onNext,
  onReset,
  onDiskCountChange,
}) => {
  const recLastPopped =
    recursiveState.currentEvent?.eventType === 'RETURN'
      ? recursiveState.currentEvent.frameMeta
      : null;

  const iterLastPopped =
    iterativeState.currentEvent?.eventType === 'RETURN'
      ? iterativeState.currentEvent.frameMeta
      : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Control Bar */}
      <div className="lab-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-blue-400" />
            Standard C++ Implementations &amp; LIFO Stack Visualization
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Synchronized step-by-step execution showing <code className="text-emerald-400">Push</code>,{' '}
            <code className="text-violet-400">Pop</code>, <code className="text-slate-200">Top →</code>, and Time &amp; Space Complexity for both methods.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-slate-900 p-0.5 rounded-lg border border-slate-700 mr-1">
            {([3, 4, 5, 6, 7] as DiskCount[]).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => onDiskCountChange(n)}
                className={`mono px-2.5 py-1 text-xs font-semibold rounded-md transition ${
                  diskCount === n
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                n={n}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="lab-btn"
            onClick={onPrev}
            disabled={recursiveState.eventIndex <= -1}
          >
            <SkipBack className="w-3.5 h-3.5" />
            Prev
          </button>
          <button
            type="button"
            className="lab-btn lab-btn-primary min-w-[5.25rem]"
            onClick={onPlayPause}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            className="lab-btn"
            onClick={onNext}
            disabled={recursiveState.eventIndex >= recursiveState.totalEvents - 1}
          >
            Next
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <button type="button" className="lab-btn" onClick={onReset}>
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Side-by-Side C++ Code + Stack Bucket Diagram */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Method 1: Recursive C++ */}
        <section className="lab-card overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/70 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-400" />
              1. Recursive Method (C++)
            </span>
            <span className="mono text-xs px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
              {recursiveState.currentEvent?.eventType ?? 'READY'}
            </span>
          </div>

          {/* C++ Source */}
          <div className="p-3 bg-[#090d16] border-b border-slate-800 overflow-x-auto text-xs leading-relaxed">
            {RECURSIVE_CPP_CODE.map((item) => {
              const active =
                recursiveState.activePseudocodeLine !== null &&
                item.eventMap?.includes(recursiveState.activePseudocodeLine);
              return (
                <div
                  key={item.line}
                  className={`flex items-baseline gap-3 px-2 py-0.5 rounded ${
                    active ? 'bg-blue-600/25 border-l-2 border-blue-400' : 'border-l-2 border-transparent'
                  }`}
                >
                  <span className="mono text-slate-600 w-4 text-right select-none">{item.line}</span>
                  <pre className="mono whitespace-pre text-slate-200">{item.code}</pre>
                </div>
              );
            })}
          </div>

          {/* Classic Stack Bucket Diagram */}
          <div className="p-4 flex flex-col items-center justify-center bg-[#0d1322]">
            <StackBucketDiagram
              frames={recursiveState.executionStack}
              operation={recursiveState.currentEvent?.stackOperation ?? 'NONE'}
              lastPoppedFrame={recLastPopped}
              accentColor="#10b981"
              label="Call Stack"
            />
          </div>

          {/* Time & Space Complexity for Recursive */}
          <div className="p-4 border-t border-slate-800 bg-slate-900/50 grid grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-slate-400 flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                Time Complexity
              </div>
              <div className="text-slate-100 font-semibold">
                <MathTex math={`\\Theta(2^n) = ${recursiveState.totalMoves} \\text{ moves}`} />
              </div>
              <div className="mono text-[11px] text-slate-400 mt-1">
                Calls: {recursiveState.callsSoFar} / {recursiveState.metrics.recursiveCalls}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-slate-400 flex items-center gap-1.5 mb-1">
                <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
                Auxiliary Space
              </div>
              <div className="text-slate-100 font-semibold">
                <MathTex math={`O(n) = ${diskCount} \\text{ max frames}`} />
              </div>
              <div className="mono text-[11px] text-slate-400 mt-1">
                Depth: {recursiveState.currentDepth} / {recursiveState.metrics.maxDepth}
              </div>
            </div>
          </div>
        </section>

        {/* Method 2: Iterative Explicit-Stack C++ */}
        <section className="lab-card overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/70 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              2. Iterative Explicit-Stack Method (C++)
            </span>
            <span className="mono text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {iterativeState.currentEvent?.eventType ?? 'READY'}
            </span>
          </div>

          {/* C++ Source */}
          <div className="p-3 bg-[#090d16] border-b border-slate-800 overflow-x-auto text-xs leading-relaxed">
            {ITERATIVE_CPP_CODE.map((item) => {
              const active =
                iterativeState.activePseudocodeLine !== null &&
                item.eventMap?.includes(iterativeState.activePseudocodeLine);
              return (
                <div
                  key={item.line}
                  className={`flex items-baseline gap-3 px-2 py-0.5 rounded ${
                    active ? 'bg-emerald-600/25 border-l-2 border-emerald-400' : 'border-l-2 border-transparent'
                  }`}
                >
                  <span className="mono text-slate-600 w-4 text-right select-none">{item.line}</span>
                  <pre className="mono whitespace-pre text-slate-200">{item.code}</pre>
                </div>
              );
            })}
          </div>

          {/* Classic Stack Bucket Diagram */}
          <div className="p-4 flex flex-col items-center justify-center bg-[#0d1322]">
            <StackBucketDiagram
              frames={iterativeState.executionStack}
              operation={iterativeState.currentEvent?.stackOperation ?? 'NONE'}
              lastPoppedFrame={iterLastPopped}
              accentColor="#10b981"
              label="Explicit Stack<Frame>"
            />
          </div>

          {/* Time & Space Complexity for Iterative */}
          <div className="p-4 border-t border-slate-800 bg-slate-900/50 grid grid-cols-2 gap-3 text-xs">
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-slate-400 flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                Time Complexity
              </div>
              <div className="text-slate-100 font-semibold">
                <MathTex math={`\\Theta(2^n) = ${iterativeState.totalMoves} \\text{ moves}`} />
              </div>
              <div className="mono text-[11px] text-slate-400 mt-1">
                Pushes: {iterativeState.stackPushesSoFar} · Pops: {iterativeState.stackPopsSoFar}
              </div>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-slate-400 flex items-center gap-1.5 mb-1">
                <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
                Auxiliary Space
              </div>
              <div className="text-slate-100 font-semibold">
                <MathTex math={`O(n) = ${diskCount} \\text{ max frames}`} />
              </div>
              <div className="mono text-[11px] text-slate-400 mt-1">
                Depth: {iterativeState.currentDepth} / {iterativeState.metrics.maxDepth}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
