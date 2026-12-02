import React from 'react';
import type { EngineState } from '../core/ExecutionEngine';
import type { AlgorithmType } from '../core/types';

interface StatisticsPanelProps {
  engineState: EngineState;
  algorithm: AlgorithmType;
  events?: readonly { eventType: string }[];
}

export const StatisticsPanel: React.FC<StatisticsPanelProps> = ({
  engineState,
  algorithm,
  events = [],
}) => {
  const { metrics } = engineState;
  const remainingMoves = metrics.minimumMoves - engineState.completedMoves;

  const returnsSoFar = React.useMemo(() => {
    if (engineState.eventIndex < 0 || events.length === 0) return 0;
    let count = 0;
    for (let i = 0; i <= engineState.eventIndex && i < events.length; i++) {
      if (events[i]?.eventType === 'RETURN') {
        count += 1;
      }
    }
    return count;
  }, [engineState.eventIndex, events]);

  const rows = [
    { label: 'Disk / Pallet Count (n)', value: String(metrics.diskCount) },
    { label: 'Minimum Transfers (2^n - 1)', value: String(metrics.minimumMoves) },
    { label: 'Completed Physical Transfers', value: `${engineState.completedMoves} / ${metrics.minimumMoves}` },
    { label: 'Remaining Transfers', value: String(remainingMoves) },
    {
      label: algorithm === 'recursive' ? 'Function Calls (2^n - 1, base n=1)' : 'Frame Activations',
      value: `${engineState.callsSoFar} / ${metrics.recursiveCalls}`,
    },
    {
      label: 'Function / Frame Returns',
      value: `${returnsSoFar} / ${metrics.recursiveCalls}`,
    },
    { label: 'Stack Pushes', value: `${engineState.stackPushesSoFar} / ${metrics.stackPushes}` },
    { label: 'Stack Pops', value: `${engineState.stackPopsSoFar} / ${metrics.stackPops}` },
    { label: 'Current Execution Depth', value: String(engineState.currentDepth) },
    { label: 'Maximum Execution Depth', value: String(metrics.maxDepth) },
    {
      label: 'Execution Events',
      value: `${engineState.eventIndex + 1} / ${engineState.totalEvents}`,
    },
    { label: 'Solver Generation Time', value: `${metrics.generationTimeMs} ms` },
  ];

  return (
    <div className="flex flex-col gap-3.5">
      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 grid grid-cols-3 gap-2 text-xs">
        <div>
          <div className="text-slate-500 text-[11px]">Recurrence</div>
          <div className="mono font-semibold text-slate-100">{metrics.recurrenceRelation}</div>
        </div>
        <div>
          <div className="text-slate-500 text-[11px]">Time Complexity</div>
          <div className="mono font-semibold text-blue-400">{metrics.timeComplexity}</div>
        </div>
        <div>
          <div className="text-slate-500 text-[11px]">Aux Space</div>
          <div className="mono font-semibold text-emerald-400">{metrics.spaceComplexity}</div>
        </div>
      </div>

      <table className="w-full border-collapse text-xs">
        <tbody className="divide-y divide-slate-800/80">
          {rows.map((row) => (
            <tr key={row.label} className="hover:bg-slate-800/30">
              <td className="py-2 px-1 text-slate-400">{row.label}</td>
              <td className="py-2 px-1 text-right mono font-semibold text-slate-100">
                {row.value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
