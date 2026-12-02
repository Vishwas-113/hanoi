import type { ComplexityMetrics, DiskCount } from './types';
import type { SolverOutput } from './solvers/SolverInterface';

export class ComplexityAnalyzer {
  public static computeMinimumMoves(diskCount: DiskCount | number): number {
    return Math.pow(2, diskCount) - 1;
  }

  public static analyze(output: SolverOutput): ComplexityMetrics {
    return {
      diskCount: output.diskCount,
      minimumMoves: ComplexityAnalyzer.computeMinimumMoves(output.diskCount),
      timeComplexity: 'O(2^n)',
      spaceComplexity: 'O(n)',
      recurrenceRelation: 'T(n) = 2T(n - 1) + 1',
      recursiveCalls: output.recursiveCalls,
      maxDepth: output.maxDepth,
      stackPushes: output.stackPushes,
      stackPops: output.stackPops,
      totalEvents: output.events.length,
      generationTimeMs: output.generationTimeMs,
    };
  }
}
