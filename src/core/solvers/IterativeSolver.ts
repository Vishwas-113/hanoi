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

export const ITERATIVE_PSEUDOCODE: readonly string[] = [
  'stack.push(Frame(n, source, aux, dest, phase=0))',
  'WHILE NOT stack.isEmpty():',
  '  frame = stack.peek()',
  '  IF frame.phase == 0:  // 1st subproblem',
  '    frame.phase = 1; IF n > 1: stack.push(n-1, src, dest, aux)',
  '  ELSE IF frame.phase == 1:  // Central disk move',
  '    frame.phase = 2; MOVE frame.source TO frame.destination',
  '  ELSE IF frame.phase == 2:  // 2nd subproblem',
  '    frame.phase = 3; IF n > 1: stack.push(n-1, aux, src, dest)',
  '  ELSE:  // phase == 3: Return & pop frame',
  '    stack.pop()',
];

export interface HanoiFrame {
  readonly frameId: string;
  readonly parentFrameId: string | null;
  readonly n: number;
  readonly source: PegId;
  readonly auxiliary: PegId;
  readonly destination: PegId;
  phase: 0 | 1 | 2 | 3;
  readonly depth: number;
  readonly treeNodeId: string;
}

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
 * Explicit stack-based iterative Tower of Hanoi solver.
 * Simulates recursive execution using Stack<HanoiFrame> and a 4-phase state machine (0..3).
 * Never invokes RecursiveSolver internally.
 */
export class IterativeSolver implements SolverInterface {
  public readonly algorithm = 'iterative' as const;

  public solve(diskCount: DiskCount): SolverOutput {
    const startTime = performance.now();

    const events: ExecutionEvent[] = [];
    const moves: Move[] = [];
    const stack = new Stack<HanoiFrame>();
    const treeNodeMap = new Map<string, MutableTreeNode>();

    const pegDisks: Record<PegId, number[]> = {
      A: Array.from({ length: diskCount }, (_, idx) => diskCount - idx),
      B: [],
      C: [],
    };

    let frameCounter = 0;
    let moveCounter = 0;
    let maxDepth = 0;
    let stackPushes = 0;
    let stackPops = 0;

    const toSnapshot = (frame: HanoiFrame): ExecutionFrameSnapshot => ({
      frameId: frame.frameId,
      parentFrameId: frame.parentFrameId,
      functionName: 'HanoiFrame',
      n: frame.n,
      source: frame.source,
      auxiliary: frame.auxiliary,
      destination: frame.destination,
      depth: frame.depth,
      phase: frame.phase,
    });

    const snapshotStack = (): ExecutionFrameSnapshot[] =>
      stack.toArray().map(toSnapshot);

    const pushFrame = (
      n: number,
      source: PegId,
      auxiliary: PegId,
      destination: PegId,
      depth: number,
      parentFrameId: string | null,
      parentTreeId: string | null,
      pseudocodeLine: number
    ): HanoiFrame => {
      frameCounter += 1;
      maxDepth = Math.max(maxDepth, depth);
      const frameId = `iter-frame-${frameCounter}`;
      const treeNodeId = `tree-node-${frameCounter}`;

      const frame: HanoiFrame = {
        frameId,
        parentFrameId,
        n,
        source,
        auxiliary,
        destination,
        phase: 0,
        depth,
        treeNodeId,
      };

      const treeNode: MutableTreeNode = {
        id: treeNodeId,
        parentId: parentTreeId,
        n,
        source,
        auxiliary,
        destination,
        depth,
        callIndex: frameCounter,
        children: [],
      };
      treeNodeMap.set(treeNodeId, treeNode);
      if (parentTreeId) {
        treeNodeMap.get(parentTreeId)?.children.push(treeNode);
      }

      stack.push(frame);
      stackPushes += 1;

      const meta = toSnapshot(frame);
      events.push({
        id: `iter-evt-${events.length}`,
        index: events.length,
        algorithm: 'iterative',
        eventType: 'CALL',
        description: `Push Frame(n=${n}, ${source} → ${destination}, aux=${auxiliary}, phase=0)`,
        pseudocodeLine,
        executionDepth: depth,
        activeFrameId: frameId,
        stackOperation: 'PUSH',
        stackSnapshot: snapshotStack(),
        treeNodeId,
        frameMeta: meta,
      });

      return frame;
    };

    const rootFrame = pushFrame(diskCount, 'A', 'B', 'C', 1, null, null, 1);

    while (!stack.isEmpty()) {
      const current = stack.peek();
      if (!current) {
        break;
      }

      if (current.phase === 0) {
        current.phase = 1;
        if (current.n > 1) {
          pushFrame(
            current.n - 1,
            current.source,
            current.destination,
            current.auxiliary,
            current.depth + 1,
            current.frameId,
            current.treeNodeId,
            5
          );
        }
      } else if (current.phase === 1) {
        current.phase = 2;
        const movedDiskSize = pegDisks[current.source].pop();
        if (movedDiskSize === undefined) {
          throw new Error(
            `IterativeSolver invariant failed: Peg ${current.source} is empty.`
          );
        }
        pegDisks[current.destination].push(movedDiskSize);

        moveCounter += 1;
        const move: Move = {
          moveNumber: moveCounter,
          diskId: `disk-${movedDiskSize}`,
          diskSize: movedDiskSize,
          sourcePeg: current.source,
          destinationPeg: current.destination,
          eventType: 'MOVE',
          executionDepth: current.depth,
          activeFrameId: current.frameId,
        };
        moves.push(move);

        const meta = toSnapshot(current);
        events.push({
          id: `iter-evt-${events.length}`,
          index: events.length,
          algorithm: 'iterative',
          eventType: 'MOVE',
          description: `Phase 1: Move Disk ${movedDiskSize} from ${current.source} to ${current.destination} (n=${current.n})`,
          pseudocodeLine: 7,
          executionDepth: current.depth,
          activeFrameId: current.frameId,
          stackOperation: 'PEEK_UPDATE',
          stackSnapshot: snapshotStack(),
          move,
          treeNodeId: current.treeNodeId,
          frameMeta: meta,
        });
      } else if (current.phase === 2) {
        current.phase = 3;
        if (current.n > 1) {
          pushFrame(
            current.n - 1,
            current.auxiliary,
            current.source,
            current.destination,
            current.depth + 1,
            current.frameId,
            current.treeNodeId,
            9
          );
        }
      } else {
        const popped = stack.pop();
        if (!popped) {
          break;
        }
        stackPops += 1;
        const meta = toSnapshot(popped);
        events.push({
          id: `iter-evt-${events.length}`,
          index: events.length,
          algorithm: 'iterative',
          eventType: 'RETURN',
          description: `Phase 3: Pop Frame(n=${popped.n}, ${popped.source} → ${popped.destination})`,
          pseudocodeLine: 11,
          executionDepth: popped.depth,
          activeFrameId: popped.frameId,
          stackOperation: 'POP',
          stackSnapshot: snapshotStack(),
          treeNodeId: popped.treeNodeId,
          frameMeta: meta,
        });
      }
    }

    const rootTreeNode = treeNodeMap.get(rootFrame.treeNodeId);
    if (!rootTreeNode) {
      throw new Error('IterativeSolver failed to construct recursion tree root.');
    }

    const generationTimeMs = Math.max(0.01, Number((performance.now() - startTime).toFixed(3)));

    return {
      algorithm: 'iterative',
      diskCount,
      events,
      moves,
      recursionTree: rootTreeNode as RecursionTreeNode,
      recursiveCalls: frameCounter,
      stackPushes,
      stackPops,
      maxDepth,
      generationTimeMs,
    };
  }
}
