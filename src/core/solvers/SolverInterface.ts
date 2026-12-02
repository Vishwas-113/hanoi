import type {
  AlgorithmType,
  DiskCount,
  ExecutionEvent,
  Move,
  RecursionTreeNode,
} from '../types';

export interface SolverOutput {
  readonly algorithm: AlgorithmType;
  readonly diskCount: DiskCount;
  readonly events: readonly ExecutionEvent[];
  readonly moves: readonly Move[];
  readonly recursionTree: RecursionTreeNode;
  readonly recursiveCalls: number;
  readonly stackPushes: number;
  readonly stackPops: number;
  readonly maxDepth: number;
  readonly generationTimeMs: number;
}

export interface SolverInterface {
  readonly algorithm: AlgorithmType;
  solve(diskCount: DiskCount): SolverOutput;
}
