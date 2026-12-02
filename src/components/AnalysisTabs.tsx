import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Layers,
  Code2,
  GitBranch,
  Sigma,
  BarChart3,
  Activity,
} from 'lucide-react';
import type { EngineState } from '../core/ExecutionEngine';
import type { AlgorithmType, DiskCount, ExecutionEvent, RecursionTreeNode } from '../core/types';
import { StackVisualizer } from './StackVisualizer';
import { PseudocodePanel } from './PseudocodePanel';
import { RecursionTree } from './RecursionTree';
import { StatisticsPanel } from './StatisticsPanel';
import { ExecutionTracePanel } from './ExecutionTracePanel';
import { MathTheoryPanel } from './MathTheoryPanel';

export type AnalysisTabId =
  | 'stack'
  | 'pseudocode'
  | 'tree'
  | 'math'
  | 'statistics'
  | 'trace';

interface AnalysisTabsProps {
  diskCount: DiskCount;
  algorithm: AlgorithmType;
  engineState: EngineState;
  recursiveState: EngineState;
  iterativeState: EngineState;
  recursionTree: RecursionTreeNode;
  events: readonly ExecutionEvent[];
  onJumpToEvent?: (eventIndex: number) => void;
  onSelectDiskCount?: (n: DiskCount) => void;
}

const TABS: readonly { id: AnalysisTabId; label: string; icon: React.ReactNode }[] = [
  { id: 'stack', label: 'Stack', icon: <Layers className="w-3.5 h-3.5" /> },
  { id: 'pseudocode', label: 'Code', icon: <Code2 className="w-3.5 h-3.5" /> },
  { id: 'tree', label: 'Tree', icon: <GitBranch className="w-3.5 h-3.5" /> },
  { id: 'math', label: 'Math', icon: <Sigma className="w-3.5 h-3.5" /> },
  { id: 'statistics', label: 'Stats', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  { id: 'trace', label: 'Trace', icon: <Activity className="w-3.5 h-3.5" /> },
];

export const AnalysisTabs: React.FC<AnalysisTabsProps> = ({
  diskCount,
  algorithm,
  engineState,
  recursiveState,
  iterativeState,
  recursionTree,
  events,
  onJumpToEvent,
  onSelectDiskCount,
}) => {
  const [activeTab, setActiveTab] = useState<AnalysisTabId>('stack');
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className="lab-card overflow-hidden" aria-label="Supporting analysis panel">
      <div
        className={`flex items-center justify-between px-2.5 pt-1.5 bg-slate-900/70 ${
          collapsed ? '' : 'border-b border-slate-800'
        }`}
      >
        <div
          role="tablist"
          aria-label="Analysis views"
          className="flex items-center gap-0.5 overflow-x-auto"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (collapsed) setCollapsed(false);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium whitespace-nowrap border-b-2 transition ${
                  isActive
                    ? 'border-blue-500 text-blue-400 font-semibold'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand analysis panel' : 'Collapse analysis panel'}
          className="p-1.5 mb-1 text-slate-400 hover:text-slate-100 rounded"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="p-4">
          {activeTab === 'stack' && (
            <StackVisualizer
              algorithm={algorithm}
              pegs={engineState.pegs}
              executionStack={engineState.executionStack}
              currentEvent={engineState.currentEvent}
            />
          )}

          {activeTab === 'pseudocode' && (
            <PseudocodePanel
              algorithm={algorithm}
              activeLine={engineState.activePseudocodeLine}
              currentEvent={engineState.currentEvent}
            />
          )}

          {activeTab === 'tree' && (
            <RecursionTree
              root={recursionTree}
              activeNodeId={engineState.activeTreeNodeId}
              completedNodeIds={engineState.completedTreeNodeIds}
              visitedNodeIds={engineState.visitedTreeNodeIds}
            />
          )}

          {activeTab === 'math' && (
            <MathTheoryPanel
              diskCount={diskCount}
              algorithm={algorithm}
              recursiveState={recursiveState}
              iterativeState={iterativeState}
              onSelectDiskCount={onSelectDiskCount}
            />
          )}

          {activeTab === 'statistics' && (
            <StatisticsPanel
              engineState={engineState}
              algorithm={algorithm}
              events={events}
            />
          )}

          {activeTab === 'trace' && (
            <ExecutionTracePanel
              events={events}
              currentEventIndex={engineState.eventIndex}
              onJumpToEvent={onJumpToEvent}
            />
          )}
        </div>
      )}
    </aside>
  );
};
