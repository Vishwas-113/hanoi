import { PuzzleEngine, type PuzzleSnapshot } from './PuzzleEngine';
import type {
  ComplexityMetrics,
  DiskCount,
  ExecutionEvent,
  ExecutionFrameSnapshot,
} from './types';
import type { SolverOutput } from './solvers/SolverInterface';
import { ComplexityAnalyzer } from './ComplexityAnalyzer';

export interface EngineState {
  readonly diskCount: DiskCount;
  readonly eventIndex: number; // -1 means initial state before first event
  readonly totalEvents: number;
  readonly completedMoves: number;
  readonly totalMoves: number;
  readonly currentEvent: ExecutionEvent | null;
  readonly pegs: PuzzleSnapshot;
  readonly executionStack: readonly ExecutionFrameSnapshot[];
  readonly activePseudocodeLine: number | null;
  readonly activeTreeNodeId: string | null;
  readonly completedTreeNodeIds: ReadonlySet<string>;
  readonly visitedTreeNodeIds: ReadonlySet<string>;
  readonly currentDepth: number;
  readonly stackPushesSoFar: number;
  readonly stackPopsSoFar: number;
  readonly callsSoFar: number;
  readonly metrics: ComplexityMetrics;
}

/**
 * Deterministic ExecutionEngine that precomputes state snapshots for every event index
 * so forward, backward, and reset navigation are O(1), exact, and race-condition free.
 */
export class ExecutionEngine {
  private solverOutput: SolverOutput;
  private metrics: ComplexityMetrics;
  private snapshots: EngineState[] = [];
  private currentIndex = -1;

  constructor(solverOutput: SolverOutput) {
    this.solverOutput = solverOutput;
    this.metrics = ComplexityAnalyzer.analyze(solverOutput);
    this.buildSnapshots();
  }

  private buildSnapshots(): void {
    const puzzle = new PuzzleEngine(this.solverOutput.diskCount);
    const totalMoves = this.solverOutput.moves.length;
    const totalEvents = this.solverOutput.events.length;

    let completedMoves = 0;
    let stackPushesSoFar = 0;
    let stackPopsSoFar = 0;
    let callsSoFar = 0;

    const completedNodes = new Set<string>();
    const visitedNodes = new Set<string>();

    // Snapshot 0 corresponds to eventIndex = -1 (initial state)
    const initialSnapshot: EngineState = {
      diskCount: this.solverOutput.diskCount,
      eventIndex: -1,
      totalEvents,
      completedMoves: 0,
      totalMoves,
      currentEvent: null,
      pegs: puzzle.getSnapshot(),
      executionStack: [],
      activePseudocodeLine: null,
      activeTreeNodeId: null,
      completedTreeNodeIds: new Set<string>(),
      visitedTreeNodeIds: new Set<string>(),
      currentDepth: 0,
      stackPushesSoFar: 0,
      stackPopsSoFar: 0,
      callsSoFar: 0,
      metrics: this.metrics,
    };

    const built: EngineState[] = [initialSnapshot];

    for (let i = 0; i < totalEvents; i++) {
      const evt = this.solverOutput.events[i]!;
      visitedNodes.add(evt.treeNodeId);

      if (evt.eventType === 'CALL') {
        callsSoFar += 1;
      } else if (evt.eventType === 'MOVE' && evt.move) {
        const result = puzzle.applyMove(evt.move.sourcePeg, evt.move.destinationPeg);
        if (!result.ok) {
          throw new Error(
            `ExecutionEngine replay error at event ${i}: ${result.error ?? 'Unknown error'}`
          );
        }
        completedMoves += 1;
      } else if (evt.eventType === 'RETURN') {
        completedNodes.add(evt.treeNodeId);
      }

      if (evt.stackOperation === 'PUSH') {
        stackPushesSoFar += 1;
      } else if (evt.stackOperation === 'POP') {
        stackPopsSoFar += 1;
      }

      built.push({
        diskCount: this.solverOutput.diskCount,
        eventIndex: i,
        totalEvents,
        completedMoves,
        totalMoves,
        currentEvent: evt,
        pegs: puzzle.getSnapshot(),
        executionStack: evt.stackSnapshot,
        activePseudocodeLine: evt.pseudocodeLine,
        activeTreeNodeId: evt.treeNodeId,
        completedTreeNodeIds: new Set(completedNodes),
        visitedTreeNodeIds: new Set(visitedNodes),
        currentDepth: evt.executionDepth,
        stackPushesSoFar,
        stackPopsSoFar,
        callsSoFar,
        metrics: this.metrics,
      });
    }

    this.snapshots = built;
    this.currentIndex = -1;
  }

  public getState(): EngineState {
    // snapshots[0] is eventIndex -1, snapshots[k + 1] is eventIndex k
    const state = this.snapshots[this.currentIndex + 1];
    if (!state) {
      throw new Error(`Invalid execution index: ${this.currentIndex}`);
    }
    return state;
  }

  public getStateAt(eventIndex: number): EngineState {
    const clamped = Math.max(-1, Math.min(eventIndex, this.solverOutput.events.length - 1));
    const state = this.snapshots[clamped + 1];
    if (!state) {
      throw new Error(`Invalid execution index: ${clamped}`);
    }
    return state;
  }

  public next(): EngineState {
    if (this.currentIndex < this.solverOutput.events.length - 1) {
      this.currentIndex += 1;
    }
    return this.getState();
  }

  public previous(): EngineState {
    if (this.currentIndex > -1) {
      this.currentIndex -= 1;
    }
    return this.getState();
  }

  public reset(): EngineState {
    this.currentIndex = -1;
    return this.getState();
  }

  public isAtStart(): boolean {
    return this.currentIndex === -1;
  }

  public isAtEnd(): boolean {
    return this.currentIndex >= this.solverOutput.events.length - 1;
  }

  public getSolverOutput(): SolverOutput {
    return this.solverOutput;
  }
}
