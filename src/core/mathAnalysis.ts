export interface ExpansionStep {
  readonly stepNumber: number;
  readonly substitutedLatex: string;
  readonly resultLatex: string;
  readonly explanation: string;
}

export interface GrowthRow {
  readonly n: number;
  readonly moves: number;
  readonly callsBase1: number;
  readonly callsBase0: number;
  readonly maxDepth: number;
  readonly isSelected: boolean;
}

export function computeClosedFormMoves(n: number): number {
  return Math.pow(2, n) - 1;
}

export function computeRecursiveCalls(n: number, baseCase: 0 | 1 = 1): number {
  if (n < baseCase) return 0;
  return baseCase === 1 ? Math.pow(2, n) - 1 : Math.pow(2, n + 1) - 1;
}

/**
 * Generates step-by-step algebraic expansion of T(n) = 2T(n-1) + 1
 * dynamically parameterized for the selected n.
 */
export function buildRecurrenceExpansion(n: number): ExpansionStep[] {
  const steps: ExpansionStep[] = [
    {
      stepNumber: 0,
      substitutedLatex: `T(${n}) = 2T(${n - 1}) + 1`,
      resultLatex: `T(${n}) = 2T(${n - 1}) + 1`,
      explanation: `Start with the recurrence relation for n = ${n} disks.`,
    },
  ];

  const maxSteps = Math.min(n, 4);
  for (let k = 2; k <= maxSteps; k++) {
    const prevCoeff = Math.pow(2, k - 1);
    const currCoeff = Math.pow(2, k);
    const geoTerms = Array.from({ length: k }, (_, i) =>
      i === 0 ? '1' : i === 1 ? '2' : `2^{${i}}`
    )
      .reverse()
      .join(' + ');

    steps.push({
      stepNumber: k - 1,
      substitutedLatex: `T(${n - k + 1}) = 2T(${n - k}) + 1`,
      resultLatex: `T(${n}) = ${currCoeff}T(${n - k}) + ${geoTerms}`,
      explanation: `Substitute T(${n - k + 1}) into ${prevCoeff}T(${n - k + 1}) to expand the geometric sum.`,
    });
  }

  const totalMoves = computeClosedFormMoves(n);
  steps.push({
    stepNumber: steps.length,
    substitutedLatex: `k = ${n},\\; T(0) = 0`,
    resultLatex: `T(${n}) = 2^{${n}}T(0) + (2^{${n}} - 1) = ${totalMoves}`,
    explanation: `At k = ${n}, the geometric series 1 + 2 + \\dots + 2^{${n - 1}} sums to 2^{${n}} - 1 = ${totalMoves}.`,
  });

  return steps;
}

export function buildGrowthTable(selectedN: number): GrowthRow[] {
  const ns = [3, 4, 5, 6, 7, 8, 9, 10, 15, 20];
  return ns.map((n) => ({
    n,
    moves: computeClosedFormMoves(n),
    callsBase1: computeRecursiveCalls(n, 1),
    callsBase0: computeRecursiveCalls(n, 0),
    maxDepth: n,
    isSelected: n === selectedN,
  }));
}
