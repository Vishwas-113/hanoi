import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, CheckCircle2 } from 'lucide-react';
import type { EngineState } from '../core/ExecutionEngine';
import type { AlgorithmType, DiskCount } from '../core/types';
import {
  buildGrowthTable,
  buildRecurrenceExpansion,
  computeClosedFormMoves,
  computeRecursiveCalls,
} from '../core/mathAnalysis';
import { MathTex } from './MathTex';

interface MathTheoryPanelProps {
  diskCount: DiskCount;
  algorithm: AlgorithmType;
  recursiveState: EngineState;
  iterativeState: EngineState;
  onSelectDiskCount?: (n: DiskCount) => void;
}

type SectionKey =
  | 'formulation'
  | 'derivation'
  | 'induction'
  | 'time'
  | 'space'
  | 'calls'
  | 'iterative'
  | 'comparative'
  | 'growth'
  | 'warehouse';

export const MathTheoryPanel: React.FC<MathTheoryPanelProps> = ({
  diskCount,
  algorithm,
  recursiveState,
  iterativeState,
  onSelectDiskCount,
}) => {
  const [openSection, setOpenSection] = useState<SectionKey>('derivation');
  const [derivationStepIdx, setDerivationStepIdx] = useState<number>(0);

  const n = diskCount;
  const closedFormMoves = computeClosedFormMoves(n);
  const nextNMoves = computeClosedFormMoves(n + 1);
  const theoreticalCallsBase1 = computeRecursiveCalls(n, 1);
  const theoreticalCallsBase0 = computeRecursiveCalls(n, 0);

  const expansionSteps = useMemo(() => buildRecurrenceExpansion(n), [n]);
  const safeStepIdx = Math.min(derivationStepIdx, expansionSteps.length - 1);
  const currentStep = expansionSteps[safeStepIdx]!;

  const growthRows = useMemo(() => buildGrowthTable(n), [n]);
  const chartNs = [3, 4, 5, 6, 7] as const;

  const recMetrics = recursiveState.metrics;
  const iterMetrics = iterativeState.metrics;

  const renderAccordionHeader = (key: SectionKey, num: string, title: string, summary: string) => {
    const isOpen = openSection === key;
    return (
      <button
        type="button"
        onClick={() => setOpenSection(key)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left transition ${
          isOpen ? 'bg-slate-800/70' : 'bg-[#0d1322] hover:bg-slate-800/40'
        }`}
      >
        <div className="flex items-center gap-2">
          {isOpen ? (
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
          )}
          <span className="mono text-[11px] text-blue-400 font-semibold">{num}</span>
          <span className="text-xs font-semibold text-slate-200">{title}</span>
        </div>
        <span className="mono text-[11px] text-slate-400">{summary}</span>
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Live Verification Strip */}
      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex flex-col gap-2">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Live Verification (n = {n})
          </span>
          {onSelectDiskCount && (
            <div className="inline-flex gap-1">
              {([3, 4, 5, 6, 7] as DiskCount[]).map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    onSelectDiskCount(val);
                    setDerivationStepIdx(0);
                  }}
                  className={`mono px-1.5 py-0.5 text-[11px] font-semibold rounded border transition ${
                    val === n
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-100'
                  }`}
                >
                  n={val}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3 text-xs items-center text-slate-200">
          <MathTex math={`T(${n}) = 2^{${n}} - 1 = ${closedFormMoves}`} />
          <span className="mono text-emerald-400 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Solver: {algorithm === 'recursive' ? recMetrics.minimumMoves : iterMetrics.minimumMoves} moves
          </span>
          <span className="mono text-slate-400">
            Calls: {recMetrics.recursiveCalls} · Depth: {recMetrics.maxDepth}
          </span>
        </div>
      </div>

      {/* Accordion Sections */}
      <div className="border border-slate-800 rounded-lg overflow-hidden divide-y divide-slate-800">
        {/* 01 */}
        <div>
          {renderAccordionHeader('formulation', '01', 'Problem Formulation & Recurrence', `T(${n}) = 2T(${n - 1}) + 1`)}
          {openSection === 'formulation' && (
            <div className="p-3 text-xs text-slate-300 flex flex-col gap-2 bg-[#090d16]">
              <p>
                Let <MathTex math="n" /> be disks, <MathTex math="A" /> source, <MathTex math="B" /> auxiliary,{' '}
                <MathTex math="C" /> destination, and <MathTex math="T(n)" /> minimum moves.
              </p>
              <div className="p-2 rounded bg-slate-900 border border-slate-800">
                <MathTex display math={`T(n) = 2T(n-1) + 1, \\quad T(0) = 0 \\;\\text{or}\\; T(1) = 1`} />
              </div>
              <p className="text-slate-400 text-[11px]">
                Solvers stop at <MathTex math="n = 1" /> (<MathTex math="T(1) = 1" />), matching <MathTex math="2^n - 1" />.
              </p>
            </div>
          )}
        </div>

        {/* 02 */}
        <div>
          {renderAccordionHeader('derivation', '02', 'Closed-Form Derivation', `2^${n} - 1 = ${closedFormMoves}`)}
          {openSection === 'derivation' && (
            <div className="p-3 text-xs text-slate-300 flex flex-col gap-2.5 bg-[#090d16]">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Step {safeStepIdx + 1} / {expansionSteps.length}</span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    className="lab-btn py-1 px-2 text-[11px]"
                    disabled={safeStepIdx === 0}
                    onClick={() => setDerivationStepIdx((i) => Math.max(0, i - 1))}
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    className="lab-btn lab-btn-primary py-1 px-2 text-[11px]"
                    disabled={safeStepIdx >= expansionSteps.length - 1}
                    onClick={() => setDerivationStepIdx((i) => Math.min(expansionSteps.length - 1, i + 1))}
                  >
                    Next
                  </button>
                </div>
              </div>

              <div className="p-2 rounded bg-blue-500/10 border border-blue-500/30">
                <div className="text-[10px] font-semibold text-blue-400 uppercase">Substituted Term</div>
                <MathTex display math={currentStep.substitutedLatex} />
              </div>

              <div className="p-2 rounded bg-slate-900 border border-slate-800">
                <div className="text-[10px] font-semibold text-slate-400 uppercase">Resulting Expression</div>
                <MathTex display math={currentStep.resultLatex} />
              </div>

              <p className="text-[11px] text-slate-400">{currentStep.explanation}</p>
            </div>
          )}
        </div>

        {/* 03 */}
        <div>
          {renderAccordionHeader('induction', '03', 'Mathematical Induction Proof', `P(${n}) verified`)}
          {openSection === 'induction' && (
            <div className="p-3 text-xs text-slate-300 flex flex-col gap-2 bg-[#090d16]">
              <div><strong className="text-white">Base (<MathTex math="n=0" />):</strong> <MathTex math="T(0) = 0 = 2^0 - 1" />.</div>
              <div><strong className="text-white">Hypothesis:</strong> Assume <MathTex math="T(k) = 2^k - 1" />.</div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800">
                <MathTex display math="T(k+1) = 2(2^k - 1) + 1 = 2^{k+1} - 1" />
              </div>
              <div className="text-emerald-400 text-[11px]">
                <strong>Check (<MathTex math={`k=${n - 1}\\to${n}`} />):</strong>{' '}
                <MathTex math={`T(${n}) = 2(${computeClosedFormMoves(n - 1)}) + 1 = ${closedFormMoves}`} />.
              </div>
            </div>
          )}
        </div>

        {/* 04 */}
        <div>
          {renderAccordionHeader('time', '04', 'Time Complexity & Bounds', 'Θ(2^n)')}
          {openSection === 'time' && (
            <div className="p-3 text-xs text-slate-300 flex flex-col gap-2 bg-[#090d16]">
              <p>
                <MathTex math="O(2^n)" /> (upper), <MathTex math="\Omega(2^n)" /> (lower),{' '}
                <MathTex math="\Theta(2^n)" /> (tight bound).
              </p>
              <div className="max-h-[175px] overflow-y-auto border border-slate-800 rounded">
                <table className="w-full text-[11px] border-collapse">
                  <thead>
                    <tr className="bg-slate-900 border-b border-slate-800 text-slate-400">
                      <th className="py-1.5 px-2 text-left">n</th>
                      <th className="py-1.5 px-2 text-right">Moves (2^n - 1)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {growthRows.map((row) => (
                      <tr key={row.n} className={row.isSelected ? 'bg-blue-600/20 text-white font-semibold' : ''}>
                        <td className="mono py-1 px-2">{row.n}</td>
                        <td className="mono py-1 px-2 text-right">{row.moves.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* 05 */}
        <div>
          {renderAccordionHeader('space', '05', 'Space Complexity Analysis', `Aux O(${n}) vs Timeline O(2^n)`)}
          {openSection === 'space' && (
            <div className="p-3 text-xs text-slate-300 flex flex-col gap-2 bg-[#090d16]">
              <p>
                <strong className="text-white">Auxiliary Stack Space (<MathTex math="O(n)" />):</strong> Max <MathTex math={`n=${n}`} /> active frames.
              </p>
              <p className="text-slate-400">
                <strong className="text-slate-200">Timeline Storage (<MathTex math="O(2^n)" />):</strong> Precomputed <code className="mono">{recMetrics.totalEvents}</code> event snapshots for reverse playback.
              </p>
            </div>
          )}
        </div>

        {/* 06 */}
        <div>
          {renderAccordionHeader('calls', '06', 'Recursive Call Analysis', `C(${n}) = ${theoreticalCallsBase1}`)}
          {openSection === 'calls' && (
            <div className="p-3 text-xs text-slate-300 flex flex-col gap-1.5 bg-[#090d16]">
              <p>
                Base <MathTex math="n=1" />: <MathTex math={`C(${n}) = 2^{${n}} - 1 = ${theoreticalCallsBase1}`} /> (matches actual <strong>{recMetrics.recursiveCalls}</strong> calls).
              </p>
              <p className="text-[11px] text-slate-400">
                (Base <MathTex math="n=0" /> would yield <MathTex math={`2^{n+1}-1 = ${theoreticalCallsBase0}`} />.)
              </p>
            </div>
          )}
        </div>

        {/* 07 */}
        <div>
          {renderAccordionHeader('iterative', '07', 'Iterative Stack Operations', `${iterMetrics.stackPushes} pushes / pops`)}
          {openSection === 'iterative' && (
            <div className="p-3 text-xs text-slate-300 flex flex-col gap-1.5 bg-[#090d16]">
              <div className="mono p-2 rounded bg-slate-900 border border-slate-800 text-[11px]">
                Pushes: {iterMetrics.stackPushes} · Pops: {iterMetrics.stackPops} · Max Depth: {iterMetrics.maxDepth}
              </div>
              <p className="text-[11px] text-slate-400">
                Active stack size: {iterativeState.executionStack.length}
              </p>
            </div>
          )}
        </div>

        {/* 08 */}
        <div>
          {renderAccordionHeader('comparative', '08', 'Comparative Analysis', 'Θ(2^n) / O(n)')}
          {openSection === 'comparative' && (
            <div className="p-3 text-[11px] bg-[#090d16]">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-left">
                    <th className="py-1">Property</th>
                    <th className="py-1">Recursive</th>
                    <th className="py-1">Iterative</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-200">
                  <tr><td className="py-1 text-slate-400">Moves</td><td className="mono">2^n - 1</td><td className="mono">2^n - 1</td></tr>
                  <tr><td className="py-1 text-slate-400">Time</td><td className="mono">Θ(2^n)</td><td className="mono">Θ(2^n)</td></tr>
                  <tr><td className="py-1 text-slate-400">Aux Space</td><td className="mono">O(n)</td><td className="mono">O(n)</td></tr>
                  <tr><td className="py-1 text-slate-400">Stack</td><td>Runtime</td><td>Explicit</td></tr>
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 09 */}
        <div>
          {renderAccordionHeader('growth', '09', 'Growth & Doubling Explorer', `T(${n + 1}) = ${nextNMoves}`)}
          {openSection === 'growth' && (
            <div className="p-3 text-xs text-slate-300 flex flex-col gap-2.5 bg-[#090d16]">
              <MathTex math={`T(${n + 1}) = 2T(${n}) + 1 = ${nextNMoves}`} />
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-[10px] font-semibold text-slate-400 mb-1.5">Exponential Moves</div>
                  <div className="grid grid-cols-5 gap-1 items-end h-16">
                    {chartNs.map((val) => {
                      const mv = computeClosedFormMoves(val);
                      const pct = Math.max(10, Math.round((mv / 127) * 100));
                      return (
                        <div key={val} className="flex flex-col items-center h-full justify-end">
                          <span className="mono text-[9px] text-slate-400">{mv}</span>
                          <div className="w-full rounded-xs" style={{ height: `${pct}%`, background: val === n ? '#3b82f6' : '#334155' }} />
                          <span className="mono text-[9px] text-slate-500">n={val}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-[10px] font-semibold text-slate-400 mb-1.5">Linear Stack Depth</div>
                  <div className="grid grid-cols-5 gap-1 items-end h-16">
                    {chartNs.map((val) => {
                      const pct = Math.round((val / 7) * 100);
                      return (
                        <div key={val} className="flex flex-col items-center h-full justify-end">
                          <span className="mono text-[9px] text-slate-400">{val}</span>
                          <div className="w-full rounded-xs" style={{ height: `${pct}%`, background: val === n ? '#10b981' : '#334155' }} />
                          <span className="mono text-[9px] text-slate-500">n={val}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 10 */}
        <div>
          {renderAccordionHeader('warehouse', '10', 'Warehouse Mathematical Mapping', `${n} pallets → ${closedFormMoves}`)}
          {openSection === 'warehouse' && (
            <div className="p-3 text-xs text-slate-300 bg-[#090d16]">
              <ul className="list-disc pl-4 flex flex-col gap-1">
                <li><strong><MathTex math={`n = ${n}`} /> pallets</strong> ↔ <MathTex math={`${n}`} /> disks</li>
                <li><strong>Zones A, B, C</strong> ↔ Pegs A (Source), B (Buffer), C (Destination)</li>
                <li><strong>Transfers</strong> ↔ Physical <code className="mono">MOVE</code> events (<MathTex math={`${closedFormMoves}`} />)</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
