export type PegId = 'A' | 'B' | 'C';

export type DiskCount = 3 | 4 | 5 | 6 | 7;

export type AlgorithmType = 'recursive' | 'iterative';

export type WorkspaceMode = 'learn' | 'visualize' | 'practice';

export type VisualizationSubMode = 'recursive' | 'iterative' | 'comparison';

export type EventType = 'CALL' | 'MOVE' | 'RETURN';

export type StackOperation = 'NONE' | 'PUSH' | 'POP' | 'PEEK_UPDATE';

export interface Move {
  readonly moveNumber: number;
  readonly diskId: string;
  readonly diskSize: number;
  readonly sourcePeg: PegId;
  readonly destinationPeg: PegId;
  readonly eventType: 'MOVE';
  readonly executionDepth: number;
  readonly activeFrameId: string;
}

export interface ExecutionFrameSnapshot {
  readonly frameId: string;
  readonly parentFrameId: string | null;
  readonly functionName: string;
  readonly n: number;
  readonly source: PegId;
  readonly auxiliary: PegId;
  readonly destination: PegId;
  readonly depth: number;
  readonly phase?: 0 | 1 | 2 | 3;
}

export interface ExecutionEvent {
  readonly id: string;
  readonly index: number;
  readonly algorithm: AlgorithmType;
  readonly eventType: EventType;
  readonly description: string;
  readonly pseudocodeLine: number;
  readonly executionDepth: number;
  readonly activeFrameId: string;
  readonly stackOperation: StackOperation;
  readonly stackSnapshot: readonly ExecutionFrameSnapshot[];
  readonly move?: Move;
  readonly treeNodeId: string;
  readonly frameMeta: ExecutionFrameSnapshot;
}

export interface ComplexityMetrics {
  readonly diskCount: number;
  readonly minimumMoves: number;
  readonly timeComplexity: string;
  readonly spaceComplexity: string;
  readonly recurrenceRelation: string;
  readonly recursiveCalls: number;
  readonly maxDepth: number;
  readonly stackPushes: number;
  readonly stackPops: number;
  readonly totalEvents: number;
  readonly generationTimeMs: number;
}

export interface RecursionTreeNode {
  readonly id: string;
  readonly parentId: string | null;
  readonly n: number;
  readonly source: PegId;
  readonly auxiliary: PegId;
  readonly destination: PegId;
  readonly depth: number;
  readonly callIndex: number;
  readonly children: readonly RecursionTreeNode[];
}
