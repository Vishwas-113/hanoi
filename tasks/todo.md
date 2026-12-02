# HanoiLab — Premium Visual Redesign & Enterprise Simulation Upgrade

## Phase 1: Inspect & Document
- [x] Inspect existing `src/core/`, `src/state/`, `src/components/`, `src/styles/`
- [x] Preserve all core OOP classes, solvers, `ExecutionEngine`, and 11 existing tests

## Phase 2: Application Shell & Visual System Redesign
- [ ] Update `src/styles/tokens.css` & `src/styles/global.css` (warm white canvas, no dot-grid, minimal borders, restrained cobalt-blue)
- [ ] Redesign `src/App.tsx` header (`Visualize`, `Learn`, `Practice`, `Enterprise Simulation`), main toolbar, central workspace, and tabbed analysis panel
- [ ] Refine `src/components/PlaybackControls.tsx`

## Phase 3: Classical Tower of Hanoi Refinement
- [ ] Refine `src/components/PuzzleBoard.tsx` with physical disk styling, clean pegs, and 3-stage animation

## Phase 4: Supporting Analysis Panels (Tabbed)
- [ ] Create `src/components/AnalysisTabs.tsx` (Execution Stack, Pseudocode, Recursion Tree, Statistics, Execution Trace)
- [ ] Create `src/components/ExecutionTracePanel.tsx`
- [ ] Refine `src/components/StatisticsPanel.tsx` (clean tabular telemetry, separate calls/returns/pushes/pops/transfers)
- [ ] Refine `src/components/StackVisualizer.tsx`, `src/components/PseudocodePanel.tsx`, `src/components/RecursionTree.tsx`

## Phase 5 & 6: Enterprise Warehouse Relocation Simulator
- [ ] Create `src/core/warehouseAdapter.ts` (translates `EngineState` to warehouse zones, pallets, and forklift transfers)
- [ ] Create `src/components/WarehouseBoard.tsx` (2D/2.5D warehouse floor plan, Zones A/B/C, pallet stacks, animated forklift, telemetry)
- [ ] Connect `Enterprise Simulation` mode in `src/App.tsx` to shared `ExecutionEngine`

## Phase 7: Learn, Practice & Responsive Polish
- [ ] Refine `src/components/LearnMode.tsx` & `src/components/PracticeMode.tsx`
- [ ] Verify desktop, tablet, and mobile responsive layouts

## Phase 8: Tests & Regression Verification
- [ ] Add `warehouseAdapter` tests to `src/core/__tests__/hanoi.test.ts`
- [ ] Run `npx vitest run` and `npm run build`
