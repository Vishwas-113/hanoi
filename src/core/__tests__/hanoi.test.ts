import { describe, expect, it } from 'vitest';
import { Disk } from '../Disk';
import { Stack } from '../Stack';
import { Peg } from '../Peg';
import { PuzzleEngine } from '../PuzzleEngine';
import { RecursiveSolver } from '../solvers/RecursiveSolver';
import { IterativeSolver } from '../solvers/IterativeSolver';
import { ExecutionEngine } from '../ExecutionEngine';
import { ComplexityAnalyzer } from '../ComplexityAnalyzer';
import { adaptEngineStateToWarehouse } from '../warehouseAdapter';
import {
  buildRecurrenceExpansion,
  computeClosedFormMoves,
  computeRecursiveCalls,
} from '../mathAnalysis';
import { createInitialHanoiState, hanoiReducer } from '../../state/hanoiReducer';
import type { DiskCount } from '../types';

const DISK_COUNTS: DiskCount[] = [3, 4, 5, 6, 7];

describe('Core OOP Abstractions', () => {
  it('Stack<T> enforces LIFO push, pop, peek, size, isEmpty, and toArray', () => {
    const stack = new Stack<number>();
    expect(stack.isEmpty()).toBe(true);
    expect(stack.size()).toBe(0);
    expect(stack.peek()).toBeUndefined();
    expect(stack.pop()).toBeUndefined();

    stack.push(10);
    stack.push(20);
    stack.push(30);

    expect(stack.isEmpty()).toBe(false);
    expect(stack.size()).toBe(3);
    expect(stack.peek()).toBe(30);
    expect(stack.toArray()).toEqual([10, 20, 30]);
    expect(stack.pop()).toBe(30);
    expect(stack.pop()).toBe(20);
    expect(stack.size()).toBe(1);
    expect(stack.pop()).toBe(10);
    expect(stack.isEmpty()).toBe(true);
  });

  it('Peg enforces larger-disk-never-on-smaller-disk invariant', () => {
    const peg = new Peg('A');
    const disk3 = new Disk(3);
    const disk2 = new Disk(2);
    const disk1 = new Disk(1);

    peg.pushDisk(disk3);
    peg.pushDisk(disk1);

    expect(peg.canAccept(disk2)).toBe(false);
    expect(() => peg.pushDisk(disk2)).toThrowError(/Illegal placement/);
    expect(peg.peekDisk()?.size).toBe(1);
    expect(peg.popDisk().size).toBe(1);
    expect(peg.canAccept(disk2)).toBe(true);
    peg.pushDisk(disk2);
    expect(peg.getDisks().map((d) => d.size)).toEqual([3, 2]);
  });

  it('PuzzleEngine validates manual moves, rejects illegal moves, and detects completion', () => {
    const engine = new PuzzleEngine(3);
    expect(engine.isSolved()).toBe(false);

    // Illegal: move from empty peg B
    expect(engine.applyMove('B', 'C').ok).toBe(false);
    // Legal: Disk 1 A -> C
    expect(engine.applyMove('A', 'C').ok).toBe(true);
    // Illegal: Disk 2 A -> C (on top of Disk 1)
    expect(engine.applyMove('A', 'C').ok).toBe(false);
    // Legal: Disk 2 A -> B
    expect(engine.applyMove('A', 'B').ok).toBe(true);
    // Undo restores Disk 2 to A
    expect(engine.undo()).toBe(true);
    expect(engine.getPeg('A').peekDisk()?.size).toBe(2);
    expect(engine.getMoveCount()).toBe(1);

    engine.reset();
    expect(engine.getMoveCount()).toBe(0);
    expect(engine.getPeg('A').size()).toBe(3);
  });
});

describe('RecursiveSolver & IterativeSolver Verification (3–7 disks)', () => {
  const recursiveSolver = new RecursiveSolver();
  const iterativeSolver = new IterativeSolver();

  it.each(DISK_COUNTS)(
    'generates exact minimum 2^n - 1 moves and identical move sequences for %i disks',
    (n) => {
      const expectedMoves = Math.pow(2, n) - 1;
      expect(ComplexityAnalyzer.computeMinimumMoves(n)).toBe(expectedMoves);

      const rec = recursiveSolver.solve(n);
      const iter = iterativeSolver.solve(n);

      expect(rec.moves).toHaveLength(expectedMoves);
      expect(iter.moves).toHaveLength(expectedMoves);

      // Identical ordered physical move sequences
      const recSeq = rec.moves.map((m) => `${m.diskSize}:${m.sourcePeg}->${m.destinationPeg}`);
      const iterSeq = iter.moves.map((m) => `${m.diskSize}:${m.sourcePeg}->${m.destinationPeg}`);
      expect(iterSeq).toEqual(recSeq);

      // Replay every move through PuzzleEngine to verify legality and completion
      const puzzle = new PuzzleEngine(n);
      for (const move of rec.moves) {
        const res = puzzle.applyMove(move.sourcePeg, move.destinationPeg);
        expect(res.ok).toBe(true);
        expect(res.disk?.size).toBe(move.diskSize);

        // Verify disk ordering on all pegs after each move
        for (const pegId of ['A', 'B', 'C'] as const) {
          const sizes = puzzle.getPeg(pegId).getDisks().map((d) => d.size);
          for (let i = 1; i < sizes.length; i++) {
            expect(sizes[i]!).toBeLessThan(sizes[i - 1]!);
          }
        }
      }

      expect(puzzle.isSolved()).toBe(true);
      expect(puzzle.getPeg('C').getDisks().map((d) => d.size)).toEqual(
        Array.from({ length: n }, (_, idx) => n - idx)
      );
    }
  );

  it('ExecutionEngine supports deterministic forward, backward, and reset navigation', () => {
    const rec = recursiveSolver.solve(4);
    const engine = new ExecutionEngine(rec);

    expect(engine.isAtStart()).toBe(true);
    expect(engine.getState().completedMoves).toBe(0);

    // Step forward 10 events
    const visitedStates = [engine.getState()];
    for (let i = 0; i < 10; i++) {
      visitedStates.push(engine.next());
    }
    expect(engine.getState().eventIndex).toBe(9);

    // Step backward 10 events and verify exact state restoration
    for (let i = 9; i >= 0; i--) {
      const prev = engine.previous();
      const expected = visitedStates[i]!;
      expect(prev.eventIndex).toBe(expected.eventIndex);
      expect(prev.completedMoves).toBe(expected.completedMoves);
      expect(prev.pegs.A.map((d) => d.size)).toEqual(expected.pegs.A.map((d) => d.size));
      expect(prev.pegs.B.map((d) => d.size)).toEqual(expected.pegs.B.map((d) => d.size));
      expect(prev.pegs.C.map((d) => d.size)).toEqual(expected.pegs.C.map((d) => d.size));
      expect(prev.executionStack.length).toBe(expected.executionStack.length);
    }

    // Run to end and reset
    while (!engine.isAtEnd()) {
      engine.next();
    }
    expect(engine.getState().completedMoves).toBe(15);
    expect(engine.getState().pegs.C.length).toBe(4);
    expect(engine.getState().executionStack.length).toBe(0);

    const resetState = engine.reset();
    expect(resetState.eventIndex).toBe(-1);
    expect(resetState.completedMoves).toBe(0);
    expect(resetState.pegs.A.length).toBe(4);
    expect(resetState.pegs.C.length).toBe(0);
  });

  it('IterativeSolver balances pushes and pops and never leaves leftover frames', () => {
    for (const n of DISK_COUNTS) {
      const iter = iterativeSolver.solve(n);
      expect(iter.stackPushes).toBe(iter.stackPops);
      expect(iter.stackPushes).toBe(Math.pow(2, n) - 1);
      const lastEvent = iter.events[iter.events.length - 1]!;
      expect(lastEvent.stackSnapshot).toHaveLength(0);
    }
  });

  it('hanoiReducer resets on disk count change, avoids duplicate playback, and keeps comparison states independent', () => {
    let state = createInitialHanoiState(3);
    state = hanoiReducer(state, { type: 'SET_SUB_MODE', subMode: 'comparison' });
    state = hanoiReducer(state, { type: 'PLAY' });
    expect(state.isPlaying).toBe(true);

    // Advance 5 events
    for (let i = 0; i < 5; i++) {
      state = hanoiReducer(state, { type: 'NEXT_EVENT' });
    }
    expect(state.recursiveState.eventIndex).toBe(4);
    expect(state.iterativeState.eventIndex).toBe(4);
    // Independent puzzle snapshot objects
    expect(state.recursiveState.pegs).not.toBe(state.iterativeState.pegs);

    // Changing disk count resets entire execution and stops playback
    state = hanoiReducer(state, { type: 'SET_DISK_COUNT', diskCount: 7 });
    expect(state.diskCount).toBe(7);
    expect(state.isPlaying).toBe(false);
    expect(state.recursiveState.eventIndex).toBe(-1);
    expect(state.iterativeState.eventIndex).toBe(-1);
    expect(state.recursiveState.totalMoves).toBe(127);
    expect(state.iterativeState.totalMoves).toBe(127);
    expect(state.recursiveState.pegs.A).toHaveLength(7);
  });

  it('warehouseAdapter derives pallet zones, forklift transfers, and telemetry strictly from ExecutionEngine', () => {
    const rec = recursiveSolver.solve(4);
    const engine = new ExecutionEngine(rec);

    const initialWh = adaptEngineStateToWarehouse(engine.getState());
    expect(initialWh.zones.A.pallets).toHaveLength(4);
    expect(initialWh.zones.B.pallets).toHaveLength(0);
    expect(initialWh.zones.C.pallets).toHaveLength(0);
    expect(initialWh.activeTransfer).toBeNull();
    expect(initialWh.telemetry.minimumTransfers).toBe(15);

    const transferLog: string[] = [];
    while (!engine.isAtEnd()) {
      const s = engine.next();
      const wh = adaptEngineStateToWarehouse(s);
      if (s.currentEvent?.eventType === 'MOVE') {
        expect(wh.activeTransfer).not.toBeNull();
        transferLog.push(
          `${wh.activeTransfer!.palletId}:${wh.activeTransfer!.sourceZone}->${wh.activeTransfer!.destinationZone}`
        );
      } else {
        expect(wh.activeTransfer).toBeNull();
      }
    }

    expect(transferLog).toHaveLength(15);
    const finalWh = adaptEngineStateToWarehouse(engine.getState());
    expect(finalWh.zones.A.pallets).toHaveLength(0);
    expect(finalWh.zones.B.pallets).toHaveLength(0);
    expect(finalWh.zones.C.pallets).toHaveLength(4);
    expect(finalWh.telemetry.progressPct).toBe(100);
  });

  it.each(DISK_COUNTS)(
    'Part 9 math formulas match actual RecursiveSolver and IterativeSolver outputs for n=%i',
    (n) => {
      const rec = recursiveSolver.solve(n);
      const iter = iterativeSolver.solve(n);

      const theoreticalMoves = computeClosedFormMoves(n);
      const theoreticalCalls = computeRecursiveCalls(n, 1);

      expect(rec.moves).toHaveLength(theoreticalMoves);
      expect(iter.moves).toHaveLength(theoreticalMoves);
      expect(rec.recursiveCalls).toBe(theoreticalCalls);
      expect(iter.stackPushes).toBe(theoreticalCalls);
      expect(iter.stackPops).toBe(theoreticalCalls);
      expect(rec.maxDepth).toBe(n);
      expect(iter.maxDepth).toBe(n);
      expect(rec.events).toHaveLength(3 * theoreticalMoves);
      expect(iter.events).toHaveLength(3 * theoreticalMoves);

      const expansion = buildRecurrenceExpansion(n);
      expect(expansion.length).toBeGreaterThanOrEqual(2);
      expect(expansion[expansion.length - 1]!.resultLatex).toContain(String(theoreticalMoves));
    }
  );
});
