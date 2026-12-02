import { Stack } from '../Stack';
import type {
  DiskCount,
  ExecutionEvent,
  ExecutionFrameSnapshot,
  Move,
  PegId,
  RecursionTreeNode,
} from '../types';
import type { SolverInterface, SolverOutput } from './SolverInterface';

export const RECURSIVE_PSEUDOCODE: readonly string[] = [
  'HANOI(n, source, auxiliary, destination):',
  '  IF n == 1:',
  '    MOVE source TO destination',
  '    RETURN',
  '  HANOI(n - 1, source, destination, auxiliary)',
  '  MOVE source TO destination',
  '  HANOI(n - 1, auxiliary, source, destination)',
  '  RETURN',
];

interface MutableTreeNode {
  id: string;
  parentId: string | null;
  n: number;
  source: PegId;
  auxiliary: PegId;
  destination: PegId;
  depth: number;
  callIndex: number;
  children: MutableTreeNode[];
}

/**
 * Standard recursive Tower of Hanoi solver.
 * Instruments actual recursive function calls with a visual mirror stack
 * to emit deterministic CALL, MOVE, and RETURN execution events.
 */
export class RecursiveSolver implements SolverInterface {
  public readonly algorithm = 'recursive' as const;

  public solve(diskCount: DiskCount): SolverOutput {
    const startTime = performance.now();

    const events: ExecutionEvent[] = [];
    const moves: Move[] = [];
    const callStack = new Stack<ExecutionFrameSnapshot>();

    // Track current top disk size on each peg to stamp accurate diskId on moves
    const pegDisks: Record<PegId, number[]> = {
      A: Array.from({ length: diskCount }, (_, idx) => diskCount - idx),
      B: [],
      C: [],
    };

    let callCounter = 0;
    let moveCounter = 0;
    let maxDepth = 0;
    let stackPushes = 0;
    let stackPops = 0;

    const executeHanoi = (
      n: number,
      source: PegId,
      auxiliary: PegId,
      destination: PegId,
      depth: number,
      parentFrameId: string | null,
      parentTreeId: string | null
    ): MutableTreeNode => {
      callCounter += 1;
      maxDepth = Math.max(maxDepth, depth);

      const frameId = `rec-frame-${callCounter}`;
      const treeNodeId = `tree-node-${callCounter}`;

      const frame: ExecutionFrameSnapshot = {
        frameId,
        parentFrameId,
        functionName: 'HANOI',
        n,
        source,
        auxiliary,
        destination,
        depth,
      };

      const treeNode: MutableTreeNode = {
        id: treeNodeId,
        parentId: parentTreeId,
        n,
        source,
        auxiliary,
        destination,
        depth,
        callIndex: callCounter,
        children: [],
      };

      callStack.push(frame);
      stackPushes += 1;

      events.push({
        id: `rec-evt-${events.length}`,
        index: events.length,
        algorithm: 'recursive',
        eventType: 'CALL',
        description: `Call HANOI(n=${n}, ${source} → ${destination}, aux=${auxiliary})`,
        pseudocodeLine: 1,
        executionDepth: depth,
        activeFrameId: frameId,
        stackOperation: 'PUSH',
        stackSnapshot: callStack.toArray(),
        treeNodeId,
        frameMeta: frame,
      });

      if (n === 1) {
        const movedDiskSize = pegDisks[source].pop();
        if (movedDiskSize === undefined) {
          throw new Error(`RecursiveSolver invariant failed: Peg ${source} is empty.`);
        }
        pegDisks[destination].push(movedDiskSize);

        moveCounter += 1;
        const move: Move = {
          moveNumber: moveCounter,
          diskId: `disk-${movedDiskSize}`,
          diskSize: movedDiskSize,
          sourcePeg: source,
          destinationPeg: destination,
          eventType: 'MOVE',
          executionDepth: depth,
          activeFrameId: frameId,
        };
        moves.push(move);

        events.push({
          id: `rec-evt-${events.length}`,
          index: events.length,
          algorithm: 'recursive',
          eventType: 'MOVE',
          description: `Base case (n=1): Move Disk ${movedDiskSize} from ${source} to ${destination}`,
          pseudocodeLine: 3,
          executionDepth: depth,
          activeFrameId: frameId,
          stackOperation: 'NONE',
          stackSnapshot: callStack.toArray(),
          move,
          treeNodeId,
          frameMeta: frame,
        });

        callStack.pop();
        stackPops += 1;

        events.push({
          id: `rec-evt-${events.length}`,
          index: events.length,
          algorithm: 'recursive',
          eventType: 'RETURN',
          description: `Return from HANOI(n=1, ${source} → ${destination})`,
          pseudocodeLine: 4,
          executionDepth: depth,
          activeFrameId: frameId,
          stackOperation: 'POP',
          stackSnapshot: callStack.toArray(),
          treeNodeId,
          frameMeta: frame,
        });

        return treeNode;
      }

      const leftChild = executeHanoi(
        n - 1,
        source,
        destination,
        auxiliary,
        depth + 1,
        frameId,
        treeNodeId
      );
      treeNode.children.push(leftChild);

      const movedDiskSize = pegDisks[source].pop();
      if (movedDiskSize === undefined) {
        throw new Error(`RecursiveSolver invariant failed: Peg ${source} is empty.`);
      }
      pegDisks[destination].push(movedDiskSize);

      moveCounter += 1;
      const move: Move = {
        moveNumber: moveCounter,
        diskId: `disk-${movedDiskSize}`,
        diskSize: movedDiskSize,
        sourcePeg: source,
        destinationPeg: destination,
        eventType: 'MOVE',
        executionDepth: depth,
        activeFrameId: frameId,
      };
      moves.push(move);

      events.push({
        id: `rec-evt-${events.length}`,
        index: events.length,
        algorithm: 'recursive',
        eventType: 'MOVE',
        description: `Move Disk ${movedDiskSize} from ${source} to ${destination} (n=${n})`,
        pseudocodeLine: 6,
        executionDepth: depth,
        activeFrameId: frameId,
        stackOperation: 'NONE',
        stackSnapshot: callStack.toArray(),
        move,
        treeNodeId,
        frameMeta: frame,
      });

      const rightChild = executeHanoi(
        n - 1,
        auxiliary,
        source,
        destination,
        depth + 1,
        frameId,
        treeNodeId
      );
      treeNode.children.push(rightChild);

      callStack.pop();
      stackPops += 1;

      events.push({
        id: `rec-evt-${events.length}`,
        index: events.length,
        algorithm: 'recursive',
        eventType: 'RETURN',
        description: `Return from HANOI(n=${n}, ${source} → ${destination})`,
        pseudocodeLine: 8,
        executionDepth: depth,
        activeFrameId: frameId,
        stackOperation: 'POP',
        stackSnapshot: callStack.toArray(),
        treeNodeId,
        frameMeta: frame,
      });

      return treeNode;
    };

    const recursionTree: RecursionTreeNode = executeHanoi(
      diskCount,
      'A',
      'B',
      'C',
      1,
      null,
      null
    );

    const generationTimeMs = Math.max(0.01, Number((performance.now() - startTime).toFixed(3)));

    return {
      algorithm: 'recursive',
      diskCount,
      events,
      moves,
      recursionTree,
      recursiveCalls: callCounter,
      stackPushes,
      stackPops,
      maxDepth,
      generationTimeMs,
    };
  }
}
