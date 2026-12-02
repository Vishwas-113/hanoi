import React, { useEffect, useReducer, useState } from 'react';
import {
  PlayCircle,
  Code2,
  Warehouse,
  Cpu,
  Layers,
  GitCompare,
  Terminal,
} from 'lucide-react';
import { createInitialHanoiState, hanoiReducer } from './state/hanoiReducer';
import type { VisualizationSubMode } from './core/types';
import { computeClosedFormMoves } from './core/mathAnalysis';
import { PuzzleBoard } from './components/PuzzleBoard';
import { WarehouseBoard } from './components/WarehouseBoard';
import { PlaybackControls } from './components/PlaybackControls';
import { AnalysisTabs } from './components/AnalysisTabs';
import { ComparisonMode } from './components/ComparisonMode';
import { CodeAndStackView } from './components/CodeAndStackView';
import { MathTex } from './components/MathTex';

type AppTab = 'visualize' | 'code-stack' | 'enterprise';

export const App: React.FC = () => {
  const [state, dispatch] = useReducer(hanoiReducer, 4, createInitialHanoiState);
  const [activeTab, setActiveTab] = useState<AppTab>('visualize');

  const isEnterprise = activeTab === 'enterprise';
  const effectiveSubMode: VisualizationSubMode =
    isEnterprise && state.subMode === 'comparison' ? 'recursive' : state.subMode;

  const activeAlgorithm = effectiveSubMode === 'iterative' ? 'iterative' : 'recursive';
  const activeEngine =
    activeAlgorithm === 'iterative' ? state.iterativeEngine : state.recursiveEngine;
  const activeEngineState =
    activeAlgorithm === 'iterative' ? state.iterativeState : state.recursiveState;

  const events = activeEngine.getSolverOutput().events;
  const animationDurationSec = Math.max(0.1, 0.44 / state.speed);
  const minMoves = computeClosedFormMoves(state.diskCount);
  const prevMoves = computeClosedFormMoves(state.diskCount - 1);

  useEffect(() => {
    if (!state.isPlaying) {
      return;
    }

    const isMoveEvent = activeEngineState.currentEvent?.eventType === 'MOVE';
    const baseDelayMs = isMoveEvent ? 650 : 380;
    const delayMs = Math.max(85, Math.round(baseDelayMs / state.speed));

    const timerId = window.setTimeout(() => {
      dispatch({ type: 'NEXT_EVENT' });
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [
    state.isPlaying,
    state.speed,
    activeTab,
    activeEngineState.eventIndex,
    activeEngineState.currentEvent?.eventType,
  ]);

  const handleTabChange = (tab: AppTab) => {
    setActiveTab(tab);
    dispatch({ type: 'PAUSE' });
    if (tab === 'enterprise' && state.subMode === 'comparison') {
      dispatch({ type: 'SET_SUB_MODE', subMode: 'recursive' });
    }
    if (tab === 'code-stack') {
      dispatch({ type: 'SET_SUB_MODE', subMode: 'comparison' });
    }
  };

  const navTabs: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'visualize', label: 'Visualize', icon: <PlayCircle className="w-4 h-4" /> },
    { id: 'code-stack', label: 'Code & Stack', icon: <Code2 className="w-4 h-4" /> },
    { id: 'enterprise', label: 'Enterprise Simulation', icon: <Warehouse className="w-4 h-4" /> },
  ];

  const solverOptions: { id: VisualizationSubMode; label: string; icon: React.ReactNode }[] =
    isEnterprise
      ? [
          { id: 'recursive', label: 'Recursive Solver', icon: <Cpu className="w-3.5 h-3.5" /> },
          { id: 'iterative', label: 'Iterative Solver', icon: <Layers className="w-3.5 h-3.5" /> },
        ]
      : [
          { id: 'recursive', label: 'Recursive Solver', icon: <Cpu className="w-3.5 h-3.5" /> },
          { id: 'iterative', label: 'Iterative Solver', icon: <Layers className="w-3.5 h-3.5" /> },
          { id: 'comparison', label: 'Comparison Mode', icon: <GitCompare className="w-3.5 h-3.5" /> },
        ];

  const showSimulationWorkspace = activeTab === 'visualize' || activeTab === 'enterprise';

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100">
      {/* Dark IDE Header */}
      <header className="sticky top-0 z-20 bg-[#0b0f19]/95 backdrop-blur border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-50 leading-none">
                HanoiLab
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Tower of Hanoi · Stack &amp; Recursion Laboratory
              </p>
            </div>
          </div>

          <nav
            aria-label="Primary application modes"
            className="inline-flex flex-wrap gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800"
          >
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-5">
        {activeTab === 'code-stack' && (
          <CodeAndStackView
            diskCount={state.diskCount}
            isPlaying={state.isPlaying}
            recursiveState={state.recursiveState}
            iterativeState={state.iterativeState}
            onPlayPause={() => dispatch({ type: 'TOGGLE_PLAY' })}
            onPrev={() => dispatch({ type: 'PREV_EVENT' })}
            onNext={() => dispatch({ type: 'NEXT_EVENT' })}
            onReset={() => dispatch({ type: 'RESET' })}
            onDiskCountChange={(diskCount) =>
              dispatch({ type: 'SET_DISK_COUNT', diskCount })
            }
          />
        )}

        {showSimulationWorkspace && (
          <div className="flex flex-col gap-4">
            {/* Solver Toolbar + Live KaTeX Recurrence Ribbon */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap gap-1.5">
                {solverOptions.map((opt) => {
                  const active = effectiveSubMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`lab-btn ${active ? 'lab-btn-primary' : ''}`}
                      onClick={() => dispatch({ type: 'SET_SUB_MODE', subMode: opt.id })}
                    >
                      {opt.icon}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 px-3 py-1.5 rounded-lg bg-[#111827] border border-slate-800 text-xs text-slate-300">
                <MathTex
                  math={`T(${state.diskCount}) = 2T(${state.diskCount - 1}) + 1 = 2(${prevMoves}) + 1 = ${minMoves}`}
                />
                <span className="text-slate-700">|</span>
                <MathTex math={`\\Theta(2^n),\\; \\text{Aux } O(${state.diskCount})`} />
              </div>
            </div>

            {effectiveSubMode === 'comparison' ? (
              <>
                <PlaybackControls
                  isPlaying={state.isPlaying}
                  speed={state.speed}
                  diskCount={state.diskCount}
                  eventIndex={activeEngineState.eventIndex}
                  totalEvents={activeEngineState.totalEvents}
                  completedMoves={activeEngineState.completedMoves}
                  totalMoves={activeEngineState.totalMoves}
                  onPlayPause={() => dispatch({ type: 'TOGGLE_PLAY' })}
                  onPrev={() => dispatch({ type: 'PREV_EVENT' })}
                  onNext={() => dispatch({ type: 'NEXT_EVENT' })}
                  onJumpToEvent={(idx) => dispatch({ type: 'JUMP_TO_EVENT', eventIndex: idx })}
                  onReset={() => dispatch({ type: 'RESET' })}
                  onSpeedChange={(speed) => dispatch({ type: 'SET_SPEED', speed })}
                  onDiskCountChange={(diskCount) =>
                    dispatch({ type: 'SET_DISK_COUNT', diskCount })
                  }
                />
                <ComparisonMode
                  diskCount={state.diskCount}
                  recursiveState={state.recursiveState}
                  iterativeState={state.iterativeState}
                  animationDurationSec={animationDurationSec}
                />
              </>
            ) : (
              <div className="lab-workspace-grid">
                {/* Left: Central Visualisation Stage + Docked Transport */}
                <div className="flex flex-col gap-3.5 min-w-0">
                  <section className="lab-card p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800 text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className={`mono font-bold px-2 py-0.5 rounded ${
                            activeEngineState.currentEvent?.eventType === 'MOVE'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : activeEngineState.currentEvent?.eventType === 'CALL'
                                ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                                : activeEngineState.currentEvent?.eventType === 'RETURN'
                                  ? 'bg-violet-500/15 text-violet-300 border border-violet-500/30'
                                  : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {activeEngineState.currentEvent?.eventType ?? 'READY'}
                        </span>
                        <span className="text-slate-200 font-medium">
                          {activeEngineState.currentEvent?.description ??
                            `Initialized ${state.diskCount} ${isEnterprise ? 'pallets in Zone A' : 'disks on Peg A'}.`}
                        </span>
                      </div>

                      <span className="mono text-slate-400">
                        {activeEngineState.currentEvent?.move
                          ? `Move #${activeEngineState.currentEvent.move.moveNumber}`
                          : `Depth ${activeEngineState.currentDepth}`}
                      </span>
                    </div>

                    {isEnterprise ? (
                      <WarehouseBoard
                        engineState={activeEngineState}
                        animationDurationSec={animationDurationSec}
                      />
                    ) : (
                      <PuzzleBoard
                        pegs={activeEngineState.pegs}
                        diskCount={state.diskCount}
                        activeMove={activeEngineState.currentEvent?.move}
                        currentEvent={activeEngineState.currentEvent}
                        animationDurationSec={animationDurationSec}
                      />
                    )}
                  </section>

                  <PlaybackControls
                    isPlaying={state.isPlaying}
                    speed={state.speed}
                    diskCount={state.diskCount}
                    eventIndex={activeEngineState.eventIndex}
                    totalEvents={activeEngineState.totalEvents}
                    completedMoves={activeEngineState.completedMoves}
                    totalMoves={activeEngineState.totalMoves}
                    onPlayPause={() => dispatch({ type: 'TOGGLE_PLAY' })}
                    onPrev={() => dispatch({ type: 'PREV_EVENT' })}
                    onNext={() => dispatch({ type: 'NEXT_EVENT' })}
                    onJumpToEvent={(idx) => dispatch({ type: 'JUMP_TO_EVENT', eventIndex: idx })}
                    onReset={() => dispatch({ type: 'RESET' })}
                    onSpeedChange={(speed) => dispatch({ type: 'SET_SPEED', speed })}
                    onDiskCountChange={(diskCount) =>
                      dispatch({ type: 'SET_DISK_COUNT', diskCount })
                    }
                  />
                </div>

                {/* Right: 6-Tab Inspector */}
                <AnalysisTabs
                  diskCount={state.diskCount}
                  algorithm={activeAlgorithm}
                  engineState={activeEngineState}
                  recursiveState={state.recursiveState}
                  iterativeState={state.iterativeState}
                  recursionTree={state.recursionTree}
                  events={events}
                  onJumpToEvent={(idx) => dispatch({ type: 'JUMP_TO_EVENT', eventIndex: idx })}
                  onSelectDiskCount={(diskCount) =>
                    dispatch({ type: 'SET_DISK_COUNT', diskCount })
                  }
                />
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
