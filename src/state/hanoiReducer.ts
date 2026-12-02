import { ExecutionEngine, type EngineState } from '../core/ExecutionEngine';
import { RecursiveSolver } from '../core/solvers/RecursiveSolver';
import { IterativeSolver } from '../core/solvers/IterativeSolver';
import type {
  DiskCount,
  RecursionTreeNode,
  VisualizationSubMode,
  WorkspaceMode,
} from '../core/types';

export type PlaybackSpeed = 0.5 | 1 | 2 | 4 | 8;

export interface HanoiAppState {
  readonly workspaceMode: WorkspaceMode;
  readonly subMode: VisualizationSubMode;
  readonly diskCount: DiskCount;
  readonly isPlaying: boolean;
  readonly speed: PlaybackSpeed;
  readonly recursiveEngine: ExecutionEngine;
  readonly iterativeEngine: ExecutionEngine;
  readonly recursiveState: EngineState;
  readonly iterativeState: EngineState;
  readonly recursionTree: RecursionTreeNode;
}

export type HanoiAction =
  | { type: 'SET_WORKSPACE_MODE'; mode: WorkspaceMode }
  | { type: 'SET_SUB_MODE'; subMode: VisualizationSubMode }
  | { type: 'SET_DISK_COUNT'; diskCount: DiskCount }
  | { type: 'NEXT_EVENT' }
  | { type: 'PREV_EVENT' }
  | { type: 'JUMP_TO_EVENT'; eventIndex: number }
  | { type: 'RESET' }
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'TOGGLE_PLAY' }
  | { type: 'SET_SPEED'; speed: PlaybackSpeed };

const recursiveSolver = new RecursiveSolver();
const iterativeSolver = new IterativeSolver();

export function createInitialHanoiState(diskCount: DiskCount = 3): HanoiAppState {
  const recOutput = recursiveSolver.solve(diskCount);
  const iterOutput = iterativeSolver.solve(diskCount);
  const recursiveEngine = new ExecutionEngine(recOutput);
  const iterativeEngine = new ExecutionEngine(iterOutput);

  return {
    workspaceMode: 'visualize',
    subMode: 'recursive',
    diskCount,
    isPlaying: false,
    speed: 1,
    recursiveEngine,
    iterativeEngine,
    recursiveState: recursiveEngine.getState(),
    iterativeState: iterativeEngine.getState(),
    recursionTree: recOutput.recursionTree,
  };
}

export function hanoiReducer(state: HanoiAppState, action: HanoiAction): HanoiAppState {
  switch (action.type) {
    case 'SET_WORKSPACE_MODE': {
      return {
        ...state,
        workspaceMode: action.mode,
        isPlaying: false,
      };
    }

    case 'SET_SUB_MODE': {
      const recState = state.recursiveEngine.reset();
      const iterState = state.iterativeEngine.reset();
      return {
        ...state,
        subMode: action.subMode,
        isPlaying: false,
        recursiveState: recState,
        iterativeState: iterState,
      };
    }

    case 'SET_DISK_COUNT': {
      if (action.diskCount === state.diskCount) {
        return state;
      }
      const next = createInitialHanoiState(action.diskCount);
      return {
        ...next,
        workspaceMode: state.workspaceMode,
        subMode: state.subMode,
        speed: state.speed,
      };
    }

    case 'NEXT_EVENT': {
      if (state.subMode === 'recursive') {
        const nextRec = state.recursiveEngine.next();
        const atEnd = state.recursiveEngine.isAtEnd();
        return {
          ...state,
          recursiveState: nextRec,
          isPlaying: atEnd ? false : state.isPlaying,
        };
      }
      if (state.subMode === 'iterative') {
        const nextIter = state.iterativeEngine.next();
        const atEnd = state.iterativeEngine.isAtEnd();
        return {
          ...state,
          iterativeState: nextIter,
          isPlaying: atEnd ? false : state.isPlaying,
        };
      }
      // comparison mode: advance both independent engines
      const nextRec = state.recursiveEngine.next();
      const nextIter = state.iterativeEngine.next();
      const atEnd = state.recursiveEngine.isAtEnd() && state.iterativeEngine.isAtEnd();
      return {
        ...state,
        recursiveState: nextRec,
        iterativeState: nextIter,
        isPlaying: atEnd ? false : state.isPlaying,
      };
    }

    case 'PREV_EVENT': {
      if (state.subMode === 'recursive') {
        return {
          ...state,
          isPlaying: false,
          recursiveState: state.recursiveEngine.previous(),
        };
      }
      if (state.subMode === 'iterative') {
        return {
          ...state,
          isPlaying: false,
          iterativeState: state.iterativeEngine.previous(),
        };
      }
      return {
        ...state,
        isPlaying: false,
        recursiveState: state.recursiveEngine.previous(),
        iterativeState: state.iterativeEngine.previous(),
      };
    }

    case 'JUMP_TO_EVENT': {
      const target = action.eventIndex;
      if (state.subMode === 'recursive') {
        // Sync engine internal index by resetting and stepping or using getStateAt
        // Let's keep engine internal pointer synchronized:
        const engine = state.recursiveEngine;
        engine.reset();
        for (let i = -1; i < target; i++) {
          engine.next();
        }
        return {
          ...state,
          isPlaying: false,
          recursiveState: engine.getState(),
        };
      }
      if (state.subMode === 'iterative') {
        const engine = state.iterativeEngine;
        engine.reset();
        for (let i = -1; i < target; i++) {
          engine.next();
        }
        return {
          ...state,
          isPlaying: false,
          iterativeState: engine.getState(),
        };
      }
      state.recursiveEngine.reset();
      state.iterativeEngine.reset();
      for (let i = -1; i < target; i++) {
        state.recursiveEngine.next();
        state.iterativeEngine.next();
      }
      return {
        ...state,
        isPlaying: false,
        recursiveState: state.recursiveEngine.getState(),
        iterativeState: state.iterativeEngine.getState(),
      };
    }

    case 'RESET': {
      return {
        ...state,
        isPlaying: false,
        recursiveState: state.recursiveEngine.reset(),
        iterativeState: state.iterativeEngine.reset(),
      };
    }

    case 'PLAY': {
      const isAtEnd =
        state.subMode === 'recursive'
          ? state.recursiveEngine.isAtEnd()
          : state.subMode === 'iterative'
            ? state.iterativeEngine.isAtEnd()
            : state.recursiveEngine.isAtEnd() && state.iterativeEngine.isAtEnd();

      if (isAtEnd) {
        return {
          ...state,
          recursiveState: state.recursiveEngine.reset(),
          iterativeState: state.iterativeEngine.reset(),
          isPlaying: true,
        };
      }
      return { ...state, isPlaying: true };
    }

    case 'PAUSE': {
      return { ...state, isPlaying: false };
    }

    case 'TOGGLE_PLAY': {
      if (state.isPlaying) {
        return { ...state, isPlaying: false };
      }
      return hanoiReducer(state, { type: 'PLAY' });
    }

    case 'SET_SPEED': {
      return { ...state, speed: action.speed };
    }

    default:
      return state;
  }
}
