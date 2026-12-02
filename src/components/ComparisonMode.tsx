import React from 'react';
import { GitCompare, Cpu, Layers } from 'lucide-react';
import type { EngineState } from '../core/ExecutionEngine';
import type { DiskCount } from '../core/types';
import { PuzzleBoard } from './PuzzleBoard';
import { StackVisualizer } from './StackVisualizer';

interface ComparisonModeProps {
  diskCount: DiskCount;
  recursiveState: EngineState;
  iterativeState: EngineState;
  animationDurationSec: number;
}

export const ComparisonMode: React.FC<ComparisonModeProps> = ({
  diskCount,
  recursiveState,
  iterativeState,
  animationDurationSec,
}) => {
  const recMetrics = recursiveState.metrics;
  const iterMetrics = iterativeState.metrics;

  const rows = [
    {
      metric: 'Total Physical Moves (2^n - 1)',
      rec: String(recMetrics.minimumMoves),
      iter: String(iterMetrics.minimumMoves),
    },
    {
      metric: 'Completed Moves',
      rec: String(recursiveState.completedMoves),
      iter: String(iterativeState.completedMoves),
    },
    {
      metric: 'Recursive Calls / Frame Activations',
      rec: String(recMetrics.recursiveCalls),
      iter: String(iterMetrics.recursiveCalls),
    },
    {
      metric: 'Stack Pushes',
      rec: String(recMetrics.stackPushes),
      iter: String(iterMetrics.stackPushes),
    },
    {
      metric: 'Stack Pops',
      rec: String(recMetrics.stackPops),
      iter: String(iterMetrics.stackPops),
    },
    {
      metric: 'Maximum Stack Depth',
      rec: String(recMetrics.maxDepth),
      iter: String(iterMetrics.maxDepth),
    },
    {
      metric: 'Solver Generation Time',
      rec: `${recMetrics.generationTimeMs} ms`,
      iter: `${iterMetrics.generationTimeMs} ms`,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Side-by-Side Independent Solvers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="lab-card p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <span className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-400" />
              1. Recursive Solver
            </span>
            <span className="mono text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
              {recursiveState.currentEvent?.eventType ?? 'READY'}
            </span>
          </div>
          <PuzzleBoard
            pegs={recursiveState.pegs}
            diskCount={diskCount}
            activeMove={recursiveState.currentEvent?.move}
            animationDurationSec={animationDurationSec}
            compact
          />
          <div className="pt-3 border-t border-slate-800">
            <StackVisualizer
              algorithm="recursive"
              pegs={recursiveState.pegs}
              executionStack={recursiveState.executionStack}
              currentEvent={recursiveState.currentEvent}
            />
          </div>
        </section>

        <section className="lab-card p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <span className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              2. Iterative Explicit-Stack Solver
            </span>
            <span className="mono text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              {iterativeState.currentEvent?.eventType ?? 'READY'}
            </span>
          </div>
          <PuzzleBoard
            pegs={iterativeState.pegs}
            diskCount={diskCount}
            activeMove={iterativeState.currentEvent?.move}
            animationDurationSec={animationDurationSec}
            compact
          />
          <div className="pt-3 border-t border-slate-800">
            <StackVisualizer
              algorithm="iterative"
              pegs={iterativeState.pegs}
              executionStack={iterativeState.executionStack}
              currentEvent={iterativeState.currentEvent}
            />
          </div>
        </section>
      </div>

      {/* Comparison Metrics Table */}
      <section className="lab-card overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-900/70 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-blue-400" />
            Algorithmic Comparison &amp; Complexity Equivalence
          </span>
          <span className="mono text-xs text-slate-400">Identical Move Sequences</span>
        </div>

        <div className="p-4 overflow-x-auto">
          <table className="w-full text-sm border-collapse mb-4">
            <thead>
              <tr className="border-b border-slate-800 text-left text-xs uppercase tracking-wider text-slate-400">
                <th className="py-2 px-3">Metric</th>
                <th className="py-2 px-3 text-blue-400">Recursive Solver</th>
                <th className="py-2 px-3 text-emerald-400">Iterative Explicit-Stack</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.map((row) => (
                <tr key={row.metric} className="hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 font-medium text-slate-300">{row.metric}</td>
                  <td className="py-2.5 px-3 mono text-slate-100">{row.rec}</td>
                  <td className="py-2.5 px-3 mono text-slate-100">{row.iter}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">Asymptotic Equivalence:</strong> Both algorithms
            produce the exact same ordered physical disk-move sequence and share identical asymptotic
            complexity: <code className="mono text-blue-300">Θ(2^n)</code> time and{' '}
            <code className="mono text-emerald-300">O(n)</code> auxiliary space.
          </div>
        </div>
      </section>
    </div>
  );
};
