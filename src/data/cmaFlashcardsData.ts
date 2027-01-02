import { Flashcard } from './flashcards';

interface RawCmaCard {
  id: string;
  subjectId: Flashcard['subjectId'];
  category: string;
  statutoryRef: string;
  examImportance: 'High' | 'Critical' | 'Medium';
  question: string;
  answerHtml: string;
  summaryClean: string;
}

const RAW_CMA_CONCEPT_FLASHCARDS: RawCmaCard[] = [
  // ============================================================================
  // CMA INTERMEDIATE GROUP 2 - PAPER 9: OPERATIONS MANAGEMENT & STRATEGIC MANAGEMENT (CMAInterOMSM)
  // ============================================================================
  {
    id: 'fc-cma-omsm-1',
    subjectId: 'CMAInterOMSM',
    category: '1. Operations Management Introduction',
    statutoryRef: 'Paper 9 · Study Note 1 · Production Systems',
    examImportance: 'Critical',
    question: 'Compare Job Shop, Batch, Mass, and Continuous Production Systems on Volume, Variety, Equipment, and Layout.',
    answerHtml: `<div class="space-y-2.5 text-xs">
      <p class="font-bold text-amber-400">Production System Classification Matrix:</p>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse border border-slate-700 text-left">
          <thead>
            <tr class="bg-slate-800/90 text-slate-200">
              <th class="p-1.5 border border-slate-700">Dimension</th>
              <th class="p-1.5 border border-slate-700">Job Shop</th>
              <th class="p-1.5 border border-slate-700">Batch</th>
              <th class="p-1.5 border border-slate-700">Mass / Flow</th>
              <th class="p-1.5 border border-slate-700">Continuous</th>
            </tr>
          </thead>
          <tbody class="text-slate-300">
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Output Volume</td><td class="p-1.5 border border-slate-800">Very Low (Custom)</td><td class="p-1.5 border border-slate-800">Moderate (Lots)</td><td class="p-1.5 border border-slate-800">High (Standardized)</td><td class="p-1.5 border border-slate-800">Very High (24×7 Bulk)</td></tr>
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Product Variety</td><td class="p-1.5 border border-slate-800">Very High</td><td class="p-1.5 border border-slate-800">Moderate–High</td><td class="p-1.5 border border-slate-800">Low (Fixed family)</td><td class="p-1.5 border border-slate-800">Single / Homogeneous</td></tr>
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Plant Layout</td><td class="p-1.5 border border-slate-800">Process / Functional</td><td class="p-1.5 border border-slate-800">Process / Cellular</td><td class="p-1.5 border border-slate-800">Product / Line</td><td class="p-1.5 border border-slate-800">Dedicated Process Plant</td></tr>
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Machinery</td><td class="p-1.5 border border-slate-800">General Purpose (GPM)</td><td class="p-1.5 border border-slate-800">GPM + Jigs/Fixtures</td><td class="p-1.5 border border-slate-800">Special Purpose (SPM)</td><td class="p-1.5 border border-slate-800">Automated Transfer Line</td></tr>
            <tr><td class="p-1.5 border border-slate-800 font-semibold">WIP Inventory</td><td class="p-1.5 border border-slate-800">High</td><td class="p-1.5 border border-slate-800">High between batches</td><td class="p-1.5 border border-slate-800">Low</td><td class="p-1.5 border border-slate-800">Minimal / Nil</td></tr>
          </tbody>
        </table>
      </div>
    </div>`,
    summaryClean: 'Job shop has highest variety/lowest volume with process layout; Continuous has highest volume/single variety with dedicated product layout.'
  },
  {
    id: 'fc-cma-omsm-2',
    subjectId: 'CMAInterOMSM',
    category: '1. Operations Management Introduction',
    statutoryRef: 'Paper 9 · Study Note 1 · Operating System Objectives',
    examImportance: 'High',
    question: 'What are the twin primary objectives of an Operating System and the core Operations Trade-off?',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">1. Customer Service Objective:</span> Deliver the right product/service matching <span class="text-white font-semibold">Specification, Cost, and Timing</span> requirements.</li>
        <li><span class="font-bold text-sky-400">2. Resource Utilization Objective:</span> Maximize productive efficiency of Men, Machines, Materials, and Space by minimizing idle capacity, waste, and bottlenecks.</li>
        <li><span class="font-bold text-emerald-400">Fundamental Operations Trade-Off:</span> Maximizing customer service (instant delivery + high customization) requires buffer capacity/inventory, which conflicts with 100% resource utilization.</li>
      </ul>
    </div>`,
    summaryClean: 'Operations management balances twin objectives: Customer Service (Specification, Cost, Timing) vs Resource Utilization.'
  },
  {
    id: 'fc-cma-omsm-3',
    subjectId: 'CMAInterOMSM',
    category: '2. Operations Planning',
    statutoryRef: 'Paper 9 · Study Note 2 · Demand Forecasting & Error Metrics',
    examImportance: 'Critical',
    question: 'State the exact formulas for Exponential Smoothing, MAD, MSE, MAPE, Standard Error, and Tracking Signal.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Simple Exponential Smoothing:</span> <code>F<sub>t</sub> = F<sub>t-1</sub> + α(A<sub>t-1</sub> - F<sub>t-1</sub>) = αA<sub>t-1</sub> + (1 - α)F<sub>t-1</sub></code> (where <code>0 ≤ α ≤ 1</code>)</li>
        <li><span class="font-bold text-sky-400">Mean Absolute Deviation (MAD):</span> <code>Σ |A<sub>t</sub> - F<sub>t</sub>| / n</code></li>
        <li><span class="font-bold text-sky-400">Mean Squared Error (MSE):</span> <code>Σ (A<sub>t</sub> - F<sub>t</sub>)<sup>2</sup> / n</code></li>
        <li><span class="font-bold text-sky-400">Mean Absolute Percentage Error (MAPE):</span> <code>[Σ (|A<sub>t</sub> - F<sub>t</sub>| / A<sub>t</sub>) × 100] / n</code></li>
        <li><span class="font-bold text-emerald-400">Standard Error of Forecast (σ<sub>e</sub>):</span> <code>≈ 1.25 × MAD</code></li>
        <li><span class="font-bold text-rose-400">Tracking Signal (Forecast Bias Check):</span> <code>Running Sum of Forecast Errors (RSFE) / MAD</code></li>
      </ul>
    </div>`,
    summaryClean: 'Ft = F(t-1) + α[A(t-1) - F(t-1)]; MAD = Σ|A-F|/n; σe ≈ 1.25 × MAD; Tracking Signal = RSFE / MAD.'
  },
  {
    id: 'fc-cma-omsm-4',
    subjectId: 'CMAInterOMSM',
    category: '2. Operations Planning',
    statutoryRef: 'Paper 9 · Study Note 2 · Capacity Planning & Line Balancing',
    examImportance: 'Critical',
    question: 'State the formulas for Capacity Utilization, Efficiency, Assembly Line Cycle Time, Minimum Workstations, and Balance Delay.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. Capacity Planning Metrics:</p>
      <ul class="list-disc list-inside space-y-1 text-slate-300">
        <li><span class="font-semibold text-white">Capacity Utilization:</span> <code>(Actual Output / Design Capacity) × 100</code></li>
        <li><span class="font-semibold text-white">Capacity Efficiency:</span> <code>(Actual Output / Effective Capacity) × 100</code></li>
        <li><span class="font-semibold text-white">Expected Output:</span> <code>Design Capacity × Effective Ratio × Efficiency</code></li>
      </ul>
      <p class="font-bold text-sky-400 pt-1">2. Assembly Line Balancing:</p>
      <ul class="list-disc list-inside space-y-1 text-slate-300">
        <li><span class="font-semibold text-white">Maximum Cycle Time (C):</span> <code>Available Production Time per Day / Required Daily Output</code></li>
        <li><span class="font-semibold text-white">Theoretical Min. Workstations (N<sub>min</sub>):</span> <code>Σ t<sub>i</sub> / Cycle Time (C)</code> (rounded up to next integer)</li>
        <li><span class="font-semibold text-white">Line Efficiency (%):</span> <code>[Σ t<sub>i</sub> / (N<sub>actual</sub> × C)] × 100</code></li>
        <li><span class="font-semibold text-white">Balance Delay (% Idle Time):</span> <code>100% - Line Efficiency (%)</code></li>
      </ul>
    </div>`,
    summaryClean: 'Utilization = Actual/Design; Efficiency = Actual/Effective; Cycle Time C = Available Time/Output; Line Efficiency = Σt / (N × C).'
  },
  {
    id: 'fc-cma-omsm-5',
    subjectId: 'CMAInterOMSM',
    category: '2. Operations Planning',
    statutoryRef: 'Paper 9 · Study Note 2 · Facility Location & Layout',
    examImportance: 'High',
    question: 'How are Locational Break-Even Volume, Center-of-Gravity Coordinates, and Load-Distance Scores calculated?',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Locational Break-Even Cross-over Volume (Q*):</span> <code>Q* = (Fixed Cost<sub>B</sub> - Fixed Cost<sub>A</sub>) / (Variable Cost<sub>A</sub> - Variable Cost<sub>B</sub>)</code></li>
        <li><span class="font-bold text-sky-400">Center-of-Gravity (Centroid) Coordinates:</span>
          <code>X* = Σ(x<sub>i</sub> × W<sub>i</sub>) / ΣW<sub>i</sub></code> and <code>Y* = Σ(y<sub>i</sub> × W<sub>i</sub>) / ΣW<sub>i</sub></code> (where <code>W<sub>i</sub></code> = load/volume shipped to site <code>i</code>).</li>
        <li><span class="font-bold text-emerald-400">REL (Relationship) Chart in Process Layout:</span> Uses Muther’s closeness ratings <span class="text-white font-semibold">A (Absolutely Necessary), E (Especially Important), I (Important), O (Ordinary), U (Unimportant), X (Undesirable)</span>.</li>
      </ul>
    </div>`,
    summaryClean: 'Locational cross-over Q* = ΔFC / Δv; Centroid coordinates weight (x, y) by shipment load Wi.'
  },
  {
    id: 'fc-cma-omsm-6',
    subjectId: 'CMAInterOMSM',
    category: '3. Designing of Operational Systems and Control',
    statutoryRef: 'Paper 9 · Study Note 3 · Product Design & Value Engineering',
    examImportance: 'High',
    question: 'Define Concurrent Engineering, Value Analysis (VA/VE) Ratio, Design for Manufacturability (DFM), and Process Capability Index (Cp).',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Value Analysis / Engineering (VA/VE):</span> <code>Value = Function (Utility) / Cost</code>. Eliminates non-value-adding cost elements without reducing product reliability or performance.</li>
        <li><span class="font-bold text-sky-400">Concurrent (Simultaneous) Engineering:</span> Parallel cross-functional integration of R&amp;D, Design, Manufacturing, and Procurement to compress time-to-market and reduce engineering design changes.</li>
        <li><span class="font-bold text-emerald-400">Process Capability Ratio (C<sub>p</sub>):</span> <code>(USL - LSL) / (6σ)</code>. Process is capable if <code>C<sub>p</sub> ≥ 1.00</code> (World-class benchmark: <code>C<sub>p</sub> ≥ 1.33</code>).</li>
      </ul>
    </div>`,
    summaryClean: 'Value = Function/Cost; Process Capability Cp = (USL - LSL) / 6σ (capable when Cp ≥ 1.0, benchmark ≥ 1.33).'
  },
  {
    id: 'fc-cma-omsm-7',
    subjectId: 'CMAInterOMSM',
    category: '4. Production Planning and Control',
    statutoryRef: 'Paper 9 · Study Note 4 · PPC, Dispatching & Johnson’s Sequencing',
    examImportance: 'Critical',
    question: 'List the 4 stages of PPC, Single-Machine Dispatching Rules (SPT, EDD, CR), and Johnson’s 2-Machine Algorithm.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">4 Sequential Stages of PPC:</span> (1) Routing (Path/Where) → (2) Scheduling (Timing/When) → (3) Dispatching (Order release) → (4) Follow-up / Expediting (Control).</li>
        <li><span class="font-bold text-sky-400">Priority Sequencing Rules:</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">SPT (Shortest Processing Time):</span> Minimizes mean job flow time, average lateness, and average WIP jobs.</li>
            <li><span class="text-white font-semibold">EDD (Earliest Due Date):</span> Minimizes maximum job tardiness.</li>
            <li><span class="text-white font-semibold">Critical Ratio (CR):</span> <code>(Due Date - Today) / Remaining Lead Time</code> (CR &lt; 1 = Behind schedule; CR = 1 = On schedule).</li>
          </ul>
        </li>
        <li><span class="font-bold text-emerald-400">Johnson’s Algorithm (n Jobs on 2 Machines M1 → M2):</span> Find minimum processing time across unscheduled jobs; if on <span class="text-white font-semibold">M1 → schedule earliest (left)</span>; if on <span class="text-white font-semibold">M2 → schedule latest (right)</span>.</li>
      </ul>
    </div>`,
    summaryClean: 'SPT minimizes mean flow time & WIP; EDD minimizes max tardiness; Johnson’s rule places M1 minimums first and M2 minimums last.'
  },
  {
    id: 'fc-cma-omsm-8',
    subjectId: 'CMAInterOMSM',
    category: '4. Production Planning and Control',
    statutoryRef: 'Paper 9 · Study Note 4 · EOQ, EBQ & M/M/1 Queuing Theory',
    examImportance: 'Critical',
    question: 'State the exact formulas for EOQ, Economic Batch Quantity (EBQ), and M/M/1 Single-Server Queuing metrics.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. Inventory &amp; Production Lot Sizing:</p>
      <ul class="list-disc list-inside space-y-1 text-slate-300">
        <li><span class="text-white font-semibold">Basic EOQ:</span> <code>√[(2 × D × C<sub>o</sub>) / C<sub>h</sub>]</code></li>
        <li><span class="text-white font-semibold">Economic Batch Quantity (EBQ):</span> <code>√[(2 × D × C<sub>o</sub>) / (C<sub>h</sub> × (1 - d/p))]</code> (where <code>d</code> = daily demand rate, <code>p</code> = daily production rate)</li>
      </ul>
      <p class="font-bold text-sky-400 pt-1">2. M/M/1 Poisson-Exponential Queue (Arrival λ, Service μ, μ &gt; λ):</p>
      <ul class="list-disc list-inside space-y-1 text-slate-300">
        <li><span class="text-white font-semibold">Utilization / Traffic Intensity (ρ):</span> <code>λ / μ</code> | <span class="text-white font-semibold">Idle Prob (P<sub>0</sub>):</span> <code>1 - (λ / μ)</code></li>
        <li><span class="text-white font-semibold">Avg. Customers in System (L<sub>s</sub>):</span> <code>λ / (μ - λ)</code></li>
        <li><span class="text-white font-semibold">Avg. Customers in Queue (L<sub>q</sub>):</span> <code>λ<sup>2</sup> / [μ(μ - λ)] = ρ × L<sub>s</sub></code></li>
        <li><span class="text-white font-semibold">Avg. Time in System (W<sub>s</sub>):</span> <code>1 / (μ - λ)</code> | <span class="text-white font-semibold">Avg. Wait in Queue (W<sub>q</sub>):</span> <code>λ / [μ(μ - λ)]</code></li>
      </ul>
    </div>`,
    summaryClean: 'EBQ adjusts holding cost by (1 - d/p); M/M/1 queue has Ls = λ/(μ-λ), Lq = λ²/[μ(μ-λ)], Ws = 1/(μ-λ), Wq = λ/[μ(μ-λ)].'
  },
  {
    id: 'fc-cma-omsm-9',
    subjectId: 'CMAInterOMSM',
    category: '4. Production Planning and Control',
    statutoryRef: 'Paper 9 · Study Note 4 · Assignment, Transportation & LPP',
    examImportance: 'Critical',
    question: 'State the Non-Degeneracy and Optimality conditions in Transportation (MODI) and Hungarian Assignment problems.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Transportation Non-Degeneracy Rule (m × n):</span> Number of independent occupied basic cells MUST equal <code>m + n - 1</code>. If fewer, introduce an infinitesimal allocation <code>ε (epsilon)</code> in an independent lowest-cost cell.</li>
        <li><span class="font-bold text-sky-400">Vogel’s Approximation Method (VAM):</span> Computes row/column penalty = difference between the two lowest unit costs in each row/column; allocates maximum feasible units to lowest cost cell in the highest-penalty row/column.</li>
        <li><span class="font-bold text-emerald-400">MODI (u-v) Optimality Test:</span> For occupied cells <code>u<sub>i</sub> + v<sub>j</sub> = c<sub>ij</sub></code>; for unoccupied cells Opportunity Cost <code>Δ<sub>ij</sub> = c<sub>ij</sub> - (u<sub>i</sub> + v<sub>j</sub>)</code>. Optimal when all <code>Δ<sub>ij</sub> ≥ 0</code>.</li>
        <li><span class="font-bold text-purple-400">Hungarian Assignment Optimality:</span> Minimum number of lines covering all zeros equals the matrix order <code>n</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'Transportation requires m + n - 1 occupied cells and Δij = cij - (ui + vj) ≥ 0; Hungarian assignment is optimal when minimum lines covering zeros = n.'
  },
  {
    id: 'fc-cma-omsm-10',
    subjectId: 'CMAInterOMSM',
    category: '5. Productivity Management and Quality Management',
    statutoryRef: 'Paper 9 · Study Note 5 · Productivity, TQM, Six Sigma & ISO',
    examImportance: 'High',
    question: 'Summarize Total vs Partial Productivity, 7 QC Tools, Six Sigma (DPMO), and ISO 9000 / 14000 standards.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Productivity Formulas:</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">Partial Productivity:</span> <code>Total Output / Single Input (e.g., Labour Hours or Machine Hours)</code></li>
            <li><span class="text-white font-semibold">Total Factor Productivity:</span> <code>Net Output / (Labour + Capital Input)</code></li>
            <li><span class="text-white font-semibold">Total Productivity:</span> <code>Total Output / Σ(Labour + Material + Capital + Energy + Other Expenses)</code></li>
          </ul>
        </li>
        <li><span class="font-bold text-sky-400">TQM &amp; Six Sigma Benchmarks:</span> Six Sigma allows maximum <span class="text-white font-semibold">3.4 Defects Per Million Opportunities (DPMO)</span> (99.99966% defect-free yield) using <span class="text-white font-semibold">DMAIC</span> (Define, Measure, Analyze, Improve, Control).</li>
        <li><span class="font-bold text-emerald-400">ISO Standards:</span> <span class="text-white font-semibold">ISO 9001</span> = Quality Management System (QMS) Requirements; <span class="text-white font-semibold">ISO 14001</span> = Environmental Management System (EMS).</li>
      </ul>
    </div>`,
    summaryClean: 'Total Productivity = Output / All Inputs; Six Sigma = 3.4 DPMO via DMAIC; ISO 9001 governs QMS and ISO 14001 governs EMS.'
  },
  {
    id: 'fc-cma-omsm-11',
    subjectId: 'CMAInterOMSM',
    category: '6. Project Management',
    statutoryRef: 'Paper 9 · Study Note 6 · PERT, CPM & Crashing',
    examImportance: 'Critical',
    question: 'State all PERT Expected Time, Variance, Z-Score, Activity Float, and CPM Crashing Cost Slope formulas.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. PERT 3-Time Estimates (Beta Distribution):</p>
      <ul class="list-disc list-inside space-y-1 text-slate-300">
        <li><span class="text-white font-semibold">Expected Time (t<sub>e</sub>):</span> <code>(t<sub>o</sub> + 4t<sub>m</sub> + t<sub>p</sub>) / 6</code></li>
        <li><span class="text-white font-semibold">Activity SD (σ):</span> <code>(t<sub>p</sub> - t<sub>o</sub>) / 6</code> | <span class="text-white font-semibold">Variance (σ<sup>2</sup>):</span> <code>[(t<sub>p</sub> - t<sub>o</sub>) / 6]<sup>2</sup></code></li>
        <li><span class="text-white font-semibold">Project SD (σ<sub>cp</sub>):</span> <code>√(Σ Variances along Critical Path)</code></li>
        <li><span class="text-white font-semibold">Probability Z-Variate:</span> <code>Z = (Specified Due Date - Expected Critical Path Time) / σ<sub>cp</sub></code></li>
      </ul>
      <p class="font-bold text-sky-400 pt-1">2. Activity Floats &amp; CPM Crashing:</p>
      <ul class="list-disc list-inside space-y-1 text-slate-300">
        <li><span class="text-white font-semibold">Total Float (TF):</span> <code>LS - ES = LF - EF</code> (Critical Path has TF = 0)</li>
        <li><span class="text-white font-semibold">Free Float (FF):</span> <code>TF - Head Event Slack</code> | <span class="text-white font-semibold">Independent Float:</span> <code>FF - Tail Event Slack</code></li>
        <li><span class="text-white font-semibold">Crash Cost Slope:</span> <code>(Crash Cost - Normal Cost) / (Normal Time - Crash Time)</code> (Crash critical activity with lowest cost slope first).</li>
      </ul>
    </div>`,
    summaryClean: 'PERT te = (to + 4tm + tp)/6, σ = (tp - to)/6; Total Float = LS - ES; Crash Cost Slope = (Crash Cost - Normal Cost)/(Normal Time - Crash Time).'
  },
  {
    id: 'fc-cma-omsm-12',
    subjectId: 'CMAInterOMSM',
    category: '7. Economics of Maintenance and Spares Management',
    statutoryRef: 'Paper 9 · Study Note 7 · Preventive Maintenance, TPM & OEE',
    examImportance: 'High',
    question: 'State the formulas for MTBF, MTTR, Availability, Overall Equipment Effectiveness (OEE), and VED/FSN Spares Matrix.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Reliability &amp; Availability:</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">MTBF (Mean Time Between Failures):</span> <code>Total Operating Hours / Number of Breakdowns</code></li>
            <li><span class="text-white font-semibold">MTTR (Mean Time To Repair):</span> <code>Total Repair Downtime Hours / Number of Breakdowns</code></li>
            <li><span class="text-white font-semibold">Equipment Availability:</span> <code>MTBF / (MTBF + MTTR)</code></li>
          </ul>
        </li>
        <li><span class="font-bold text-sky-400">Total Productive Maintenance (TPM) — OEE Formula:</span>
          <code>OEE = Availability (%) × Performance Efficiency (%) × Rate of Quality Products (%)</code> (World-class OEE ≥ 85%).</li>
        <li><span class="font-bold text-emerald-400">Spares Control Classifications:</span> <span class="text-white font-semibold">VED</span> = Vital, Essential, Desirable (criticality); <span class="text-white font-semibold">FSN</span> = Fast-moving, Slow-moving, Non-moving (consumption rate).</li>
      </ul>
    </div>`,
    summaryClean: 'Availability = MTBF / (MTBF + MTTR); OEE = Availability × Performance Rate × Quality Yield; VED classifies spares by criticality.'
  },
  {
    id: 'fc-cma-omsm-13',
    subjectId: 'CMAInterOMSM',
    category: '8. Strategic Management Introduction',
    statutoryRef: 'Paper 9 · Study Note 8 · Strategic Intent, Porter’s 5 Forces & Value Chain',
    examImportance: 'High',
    question: 'Summarize Vision vs Mission, Porter’s 5 Competitive Forces, VRIO Framework, and Value Chain Primary vs Support Activities.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Vision vs Mission:</span> <span class="text-white font-semibold">Vision</span> is future-oriented ("What we aspire to become"); <span class="text-white font-semibold">Mission</span> is present-oriented ("Who we are, what we do, and whom we serve").</li>
        <li><span class="font-bold text-sky-400">Porter’s 5 Forces of Industry Profitability:</span> (1) Threat of New Entrants, (2) Bargaining Power of Suppliers, (3) Bargaining Power of Buyers, (4) Threat of Substitutes, (5) Rivalry Among Existing Firms.</li>
        <li><span class="font-bold text-emerald-400">Barney’s VRIO Framework:</span> Valuable → Rare → Inimitable → Organized (All 4 yield Sustained Competitive Advantage).</li>
        <li><span class="font-bold text-purple-400">Porter’s Value Chain:</span>
          <span class="text-white font-semibold">Primary:</span> Inbound Logistics, Operations, Outbound Logistics, Marketing &amp; Sales, Service.
          <span class="text-white font-semibold">Support:</span> Firm Infrastructure, HRM, Technology Development, Procurement.</li>
      </ul>
    </div>`,
    summaryClean: 'Vision defines future aspiration while Mission defines current business scope; VRIO and Porter’s Value Chain diagnose internal competitive advantage.'
  },
  {
    id: 'fc-cma-omsm-14',
    subjectId: 'CMAInterOMSM',
    category: '9. Strategic Analysis and Strategic Planning',
    statutoryRef: 'Paper 9 · Study Note 9 · BCG, Ansoff, ADL & Generic Strategies',
    examImportance: 'Critical',
    question: 'Compare the BCG Growth-Share Matrix, Ansoff’s Product-Market Grid, and Porter’s Generic Business Strategies.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. BCG Portfolio Matrix (Market Growth Rate vs Relative Market Share):</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">Stars (High Growth, High Share):</span> Heavy capital investment (Build/Hold).</li>
        <li><span class="text-white font-semibold">Cash Cows (Low Growth, High Share):</span> Cash generators funding Stars/R&amp;D (Harvest/Hold).</li>
        <li><span class="text-white font-semibold">Question Marks / Problem Child (High Growth, Low Share):</span> Cash absorbers requiring selective Build or Divest decision.</li>
        <li><span class="text-white font-semibold">Dogs (Low Growth, Low Share):</span> Divest or Liquidate.</li>
      </ul>
      <p class="font-bold text-sky-400 pt-1">2. Ansoff’s Product-Market Growth Matrix:</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li>Existing Product + Existing Market = <span class="text-white font-semibold">Market Penetration</span> | Existing Product + New Market = <span class="text-white font-semibold">Market Development</span></li>
        <li>New Product + Existing Market = <span class="text-white font-semibold">Product Development</span> | New Product + New Market = <span class="text-white font-semibold">Diversification</span></li>
      </ul>
    </div>`,
    summaryClean: 'BCG classifies SBUs into Stars, Cash Cows, Question Marks, and Dogs; Ansoff maps growth via Penetration, Market/Product Development, and Diversification.'
  },
  {
    id: 'fc-cma-omsm-15',
    subjectId: 'CMAInterOMSM',
    category: '10. Formulation and Implementation of Strategy',
    statutoryRef: 'Paper 9 · Study Note 10 · McKinsey 7S, BPR & Balanced Scorecard',
    examImportance: 'High',
    question: 'Differentiate McKinsey’s 3 Hard S vs 4 Soft S elements, BPR vs Kaizen, and the 4 Balanced Scorecard Perspectives.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">McKinsey 7-S Framework:</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">3 Hard S’s (Tangible &amp; Formal):</span> Strategy, Structure, Systems.</li>
            <li><span class="text-white font-semibold">4 Soft S’s (Cultural &amp; Behavioural):</span> Shared Values (central core), Skills, Style, Staff.</li>
          </ul>
        </li>
        <li><span class="font-bold text-sky-400">Business Process Reengineering (Hammer &amp; Champy):</span> Fundamental rethinking and radical clean-slate redesign of business processes for dramatic breakthrough gains in cost, quality, service, and speed (contrasted with incremental Kaizen).</li>
        <li><span class="font-bold text-emerald-400">Balanced Scorecard (Kaplan &amp; Norton — 4 Perspectives):</span> Financial, Customer, Internal Business Processes, and Learning &amp; Growth.</li>
      </ul>
    </div>`,
    summaryClean: 'McKinsey 7S splits into 3 Hard S (Strategy, Structure, Systems) and 4 Soft S (Shared Values, Skills, Style, Staff); BPR is radical redesign.'
  },

  // ============================================================================
  // CMA INTERMEDIATE GROUP 2 - PAPER 10: CORPORATE ACCOUNTING AND AUDITING (CMAInterCAA)
  // ============================================================================
  {
    id: 'fc-cma-caa-1',
    subjectId: 'CMAInterCAA',
    category: '1. Accounting for Shares and Debentures',
    statutoryRef: 'Companies Act, 2013 · Sections 52, 53, 54 & Share Forfeiture',
    examImportance: 'Critical',
    question: 'List the 5 statutory uses of Securities Premium (Sec 52), Sweat Equity limits (Sec 54), and Share Forfeiture Re-issue rules.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. Section 52(2) — 5 Permitted Uses of Securities Premium:</p>
      <ol class="list-decimal list-inside space-y-0.5 text-slate-300">
        <li>Issuing fully paid-up <span class="text-white font-semibold">Bonus Shares</span> to members;</li>
        <li>Writing off <span class="text-white font-semibold">Preliminary Expenses</span> of the company;</li>
        <li>Writing off expenses, commission, or discount on issue of shares or debentures;</li>
        <li>Providing for premium payable on redemption of redeemable preference shares or debentures (Note: Not permitted for Sec 133 prescribed companies using Ind AS);</li>
        <li>Purchasing own shares or securities (<span class="text-white font-semibold">Buy-Back u/s 68</span>).</li>
      </ol>
      <p class="font-bold text-sky-400 pt-1">2. Sweat Equity (Sec 54) &amp; Forfeiture Re-issue:</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li>Sweat equity lock-in period = <span class="text-white font-semibold">3 years</span> from allotment; annual cap = higher of 15% of existing paid-up equity or ₹5 Cr (overall cap 25% of paid-up equity; 50% for Start-ups).</li>
        <li>Max discount on re-issue of forfeited shares = Amount forfeited per share; remaining surplus on re-issued shares transfers to <span class="text-emerald-400 font-semibold">Capital Reserve A/c</span>.</li>
      </ul>
    </div>`,
    summaryClean: 'Sec 52 restricts Securities Premium to 5 uses (Bonus shares, preliminary expenses, issue expenses/discount, redemption premium, Sec 68 buy-back).'
  },
  {
    id: 'fc-cma-caa-2',
    subjectId: 'CMAInterCAA',
    category: '1. Accounting for Shares and Debentures',
    statutoryRef: 'Companies Act, 2013 · Sections 55, 68 & 71 (CRR, Buy-Back & DRR/DRI)',
    examImportance: 'Critical',
    question: 'State the statutory limits for Preference Share Redemption (Sec 55), Equity Buy-Back (Sec 68), and Debenture DRR/DRI (Sec 71).',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Preference Share Redemption (Sec 55):</span> Only fully paid shares can be redeemed. Max tenure = <span class="text-white font-semibold">20 years</span> (30 years for Infrastructure projects). If redeemed out of divisible profits, nominal value transfers to <span class="text-white font-semibold">CRR A/c</span> (usable only for fully paid bonus shares).</li>
        <li><span class="font-bold text-sky-400">Buy-Back of Shares (Sec 68):</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">Board Resolution:</span> Up to <span class="text-white font-semibold">10%</span> of (Paid-up Equity Capital + Free Reserves).</li>
            <li><span class="text-white font-semibold">Special Resolution:</span> Up to <span class="text-white font-semibold">25%</span> of (Total Paid-up Capital + Free Reserves) and ≤ 25% of total equity shares in a FY.</li>
            <li><span class="text-white font-semibold">Post Buy-Back Debt-Equity Ratio:</span> Secured + Unsecured Debt ≤ <span class="text-white font-semibold">2 : 1</span> of (Paid-up Capital + Free Reserves).</li>
          </ul>
        </li>
        <li><span class="font-bold text-emerald-400">Debenture Redemption Reserve &amp; Investment (Rule 18):</span> <span class="text-white font-semibold">DRR = 10%</span> of outstanding debentures for Unlisted Non-NBFC/HFC companies (0% for Listed Co/Banks). <span class="text-white font-semibold">DRI = 15%</span> of debentures maturing during the year invested on or before <span class="text-white font-semibold">30th April</span>.</li>
      </ul>
    </div>`,
    summaryClean: 'Buy-back cap is 10% (Board) or 25% (SR) with 2:1 debt-equity limit; DRR is 10% for unlisted companies and DRI is 15% by 30th April.'
  },
  {
    id: 'fc-cma-caa-3',
    subjectId: 'CMAInterCAA',
    category: '2. Preparation of the Statement of Profit and Loss and Balance Sheet',
    statutoryRef: 'Companies Act, 2013 · Schedule III & Section 197 Managerial Remuneration',
    examImportance: 'Critical',
    question: 'Summarize Schedule III Current/Non-Current criteria and Section 197 / Schedule V Managerial Remuneration limits.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. Section 197 Managerial Remuneration Ceilings (% of Net Profits u/s 198):</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">Overall Limit (All Directors + Manager):</span> <span class="text-amber-300 font-bold">11%</span> of Net Profits.</li>
        <li><span class="text-white font-semibold">Single MD / WTD / Manager:</span> <span class="text-white font-bold">5%</span> | <span class="text-white font-semibold">More than one MD/WTD:</span> <span class="text-white font-bold">10%</span>.</li>
        <li><span class="text-white font-semibold">Non-Executive Directors:</span> <span class="text-white font-bold">1%</span> (if MD/WTD/Manager exists) or <span class="text-white font-bold">3%</span> (if no MD/WTD/Manager).</li>
      </ul>
      <p class="font-bold text-sky-400 pt-1">2. Schedule V Limits in Case of No/Inadequate Profits (by Effective Capital):</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li>Negative or &lt; ₹5 Cr → <span class="text-white font-semibold">₹60 Lakhs</span> | ₹5 Cr to &lt; ₹100 Cr → <span class="text-white font-semibold">₹84 Lakhs</span></li>
        <li>₹100 Cr to &lt; ₹250 Cr → <span class="text-white font-semibold">₹120 Lakhs</span> | ≥ ₹250 Cr → <span class="text-white font-semibold">₹120 Lakhs + 0.01% of excess over ₹250 Cr</span></li>
      </ul>
    </div>`,
    summaryClean: 'Sec 197 caps total managerial remuneration at 11% of net profits (5% for 1 MD/WTD, 10% for >1 MD/WTD, 1%/3% for non-executive directors).'
  },
  {
    id: 'fc-cma-caa-4',
    subjectId: 'CMAInterCAA',
    category: '3. Cash Flow Statement',
    statutoryRef: 'Ind AS 7 / AS 3 · Cash Flow Classification Rules',
    examImportance: 'High',
    question: 'Classify Interest, Dividend, Taxes, Extraordinary items, and Foreign Currency Unrealized Gains under Ind AS 7 / AS 3.',
    answerHtml: `<div class="space-y-2 text-xs">
      <div class="overflow-x-auto">
        <table class="w-full border-collapse border border-slate-700 text-left">
          <thead>
            <tr class="bg-slate-800/90 text-slate-200">
              <th class="p-1.5 border border-slate-700">Cash Flow Item</th>
              <th class="p-1.5 border border-slate-700">Non-Financial Company</th>
              <th class="p-1.5 border border-slate-700">Financial Enterprise (Bank/NBFC)</th>
            </tr>
          </thead>
          <tbody class="text-slate-300">
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Interest Paid</td><td class="p-1.5 border border-slate-800">Financing Activity</td><td class="p-1.5 border border-slate-800">Operating Activity</td></tr>
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Interest &amp; Dividend Received</td><td class="p-1.5 border border-slate-800">Investing Activity</td><td class="p-1.5 border border-slate-800">Operating Activity</td></tr>
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Dividend Paid</td><td class="p-1.5 border border-slate-800">Financing Activity</td><td class="p-1.5 border border-slate-800">Financing Activity</td></tr>
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Income Taxes Paid</td><td class="p-1.5 border border-slate-800">Operating (unless specifically Investing/Financing)</td><td class="p-1.5 border border-slate-800">Operating Activity</td></tr>
          </tbody>
        </table>
      </div>
      <p class="text-slate-300"><span class="font-bold text-emerald-400">Cash Equivalents Rule:</span> Short-term, highly liquid investments with original maturity of <span class="text-white font-semibold">≤ 3 months</span> from date of acquisition. Unrealized foreign exchange gains/losses are non-cash adjustments.</p>
    </div>`,
    summaryClean: 'For non-financial companies, Interest/Dividend received is Investing and Interest/Dividend paid is Financing; Dividend paid is always Financing.'
  },
  {
    id: 'fc-cma-caa-5',
    subjectId: 'CMAInterCAA',
    category: '4. Accounts of Banking, Electricity and Insurance Companies',
    statutoryRef: 'Banking Regulation Act, 1949 & IRDAI Regulations',
    examImportance: 'Critical',
    question: 'State the RBI NPA Provisioning Rates for Banking Companies and Unexpired Risk Reserve (URR) Norms for General Insurance.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. Banking Asset Classification &amp; Provisioning Norms:</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">Standard Asset:</span> General = <span class="text-white font-bold">0.40%</span> (Direct Agriculture &amp; SME = <span class="text-white font-bold">0.25%</span>; Commercial Real Estate = <span class="text-white font-bold">1.00%</span>).</li>
        <li><span class="text-white font-semibold">Sub-Standard Asset (NPA ≤ 12 months):</span> <span class="text-white font-bold">15%</span> on Secured + <span class="text-white font-bold">25%</span> on Unsecured exposure (20% if infrastructure escrow available).</li>
        <li><span class="text-white font-semibold">Doubtful Asset (NPA &gt; 12 months):</span> Unsecured = <span class="text-white font-bold">100%</span>; Secured portion: Up to 1 yr (D1) = <span class="text-white font-bold">25%</span>, 1–3 yrs (D2) = <span class="text-white font-bold">40%</span>, &gt; 3 yrs (D3) = <span class="text-white font-bold">100%</span>.</li>
        <li><span class="text-white font-semibold">Loss Asset:</span> <span class="text-white font-bold">100%</span> provision.</li>
      </ul>
      <p class="font-bold text-sky-400 pt-1">2. General Insurance Unexpired Risk Reserve (URR):</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">Fire &amp; Miscellaneous Business:</span> <span class="text-white font-bold">50%</span> of Net Premium | <span class="text-white font-semibold">Marine Hull Business:</span> <span class="text-white font-bold">100%</span> of Net Premium.</li>
      </ul>
    </div>`,
    summaryClean: 'Bank NPA provisioning: Sub-standard 15% (25% unsecured); Doubtful secured 25%/40%/100% (100% unsecured); Insurance URR: Fire/Misc 50%, Marine 100%.'
  },
  {
    id: 'fc-cma-caa-6',
    subjectId: 'CMAInterCAA',
    category: '5. Accounting Standards',
    statutoryRef: 'Ind AS 1, 2, 10, 16, 19, 21, 23, 33, 36, 37 & 38',
    examImportance: 'Critical',
    question: 'Summarize key measurement rules across Ind AS 2 (Inventory), Ind AS 23 (Borrowing Costs), Ind AS 33 (EPS), Ind AS 36 (Impairment), and Ind AS 37.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Ind AS 2 (Inventories):</span> Lower of Cost and NRV. Cost formula: <span class="text-white font-semibold">FIFO or Weighted Average</span> (LIFO banned). Raw materials not written down if finished product sells at or above cost.</li>
        <li><span class="font-bold text-sky-400">Ind AS 23 (Borrowing Costs):</span> Capitalize borrowing costs directly attributable to a <span class="text-white font-semibold">Qualifying Asset</span>. Specific borrowing = Actual Interest less temporary investment income; General borrowing = Capitalization Rate × Weighted avg expenditure.</li>
        <li><span class="font-bold text-emerald-400">Ind AS 36 (Impairment of Assets):</span> Impairment Loss = <code>Carrying Amount - Recoverable Amount</code>, where Recoverable Amount = <span class="text-white font-semibold">Higher of Fair Value Less Costs of Disposal (FVLCOD) and Value in Use (VIU)</span>. Goodwill impairment can NEVER be reversed.</li>
        <li><span class="font-bold text-purple-400">Ind AS 10 &amp; Ind AS 37:</span> Adjusting events provide evidence of conditions existing at reporting date; Dividends proposed after reporting date are <span class="text-white font-semibold">Non-Adjusting</span> (disclosed in notes).</li>
      </ul>
    </div>`,
    summaryClean: 'Ind AS 2 uses FIFO/Weighted Avg at lower of Cost or NRV; Ind AS 36 Recoverable Amount is higher of FVLCOD and VIU; Goodwill impairment never reverses.'
  },
  {
    id: 'fc-cma-caa-7',
    subjectId: 'CMAInterCAA',
    category: '6. Basic Concepts of Auditing',
    statutoryRef: 'SA 200, SA 230, SA 315, SA 500 & Companies Act Sec 138',
    examImportance: 'Critical',
    question: 'State the Audit Risk Equation, Working Paper Retention Rules (SA 230), and Mandatory Internal Audit Thresholds (Sec 138).',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Audit Risk Formula (SA 200):</span> <code>Audit Risk = Inherent Risk × Control Risk × Detection Risk = RMM × DR</code>. Detection Risk varies inversely with assessed Risk of Material Misstatement (RMM).</li>
        <li><span class="font-bold text-sky-400">Audit Documentation (SA 230 &amp; SQC 1):</span> Exclusive property of the Auditor. Final audit file assembly within <span class="text-white font-semibold">60 days</span> of audit report; minimum retention = <span class="text-white font-semibold">7 years</span> from date of audit report.</li>
        <li><span class="font-bold text-emerald-400">Mandatory Internal Audit (Section 138 + Rule 13):</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">Every Listed Company</span> (irrespective of capital/turnover).</li>
            <li><span class="text-white font-semibold">Unlisted Public Co:</span> Paid-up capital ≥ <span class="text-white font-bold">₹50 Cr</span> OR Turnover ≥ <span class="text-white font-bold">₹200 Cr</span> OR Loans/Borrowings ≥ <span class="text-white font-bold">₹100 Cr</span> OR Outstanding Deposits ≥ <span class="text-white font-bold">₹25 Cr</span>.</li>
            <li><span class="text-white font-semibold">Private Co:</span> Turnover ≥ <span class="text-white font-bold">₹200 Cr</span> OR Loans/Borrowings ≥ <span class="text-white font-bold">₹100 Cr</span>.</li>
          </ul>
        </li>
      </ul>
    </div>`,
    summaryClean: 'Audit Risk = IR × CR × DR; SA 230 requires 60-day assembly and 7-year retention; Sec 138 mandates Internal Audit at ₹200 Cr turnover or ₹100 Cr borrowings.'
  },
  {
    id: 'fc-cma-caa-8',
    subjectId: 'CMAInterCAA',
    category: '7. Provision Relating to Audit under Companies Act, 2013',
    statutoryRef: 'Companies Act, 2013 · Sections 139, 140, 141 & 143(12)',
    examImportance: 'Critical',
    question: 'Summarize Statutory Auditor Appointment Timelines (Sec 139), Rotation Thresholds, Disqualifications (Sec 141), and Fraud Reporting (Sec 143(12)).',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">First &amp; Subsequent Auditor Timelines (Sec 139):</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">First Auditor (Non-Govt Co — Sec 139(6)):</span> Board within <span class="text-white font-bold">30 days</span> → Members at EGM within <span class="text-white font-bold">90 days</span>.</li>
            <li><span class="text-white font-semibold">First Auditor (Govt Co — Sec 139(7)):</span> C&amp;AG within <span class="text-white font-bold">60 days</span> → Board within next <span class="text-white font-bold">30 days</span> → Members within <span class="text-white font-bold">60 days</span>.</li>
            <li><span class="text-white font-semibold">Subsequent Govt Co Auditor (Sec 139(5)):</span> C&amp;AG within <span class="text-white font-bold">180 days</span> from commencement of FY.</li>
            <li><span class="text-white font-semibold">ADT-1:</span> Within 15 days of AGM | <span class="text-white font-semibold">ADT-2:</span> Central Govt approval for removal | <span class="text-white font-semibold">ADT-3:</span> Resignation within 30 days.</li>
          </ul>
        </li>
        <li><span class="font-bold text-sky-400">Auditor Rotation (Sec 139(2)):</span> Listed Co + Unlisted Public (Paid-up ≥ ₹10 Cr) + Private (Paid-up ≥ ₹50 Cr) + Any Co with Borrowings/Deposits ≥ ₹50 Cr. Term = 1×5 yrs (Individual) or 2×5 yrs (Firm); Cooling-off = <span class="text-white font-bold">5 years</span>.</li>
        <li><span class="font-bold text-emerald-400">Disqualifications (Sec 141(3)) &amp; Fraud (Sec 143(12)):</span> Relative security face value ≤ <span class="text-white font-bold">₹1 Lakh</span>; Indebtedness &gt; <span class="text-white font-bold">₹5 Lakhs</span>; Guarantee &gt; <span class="text-white font-bold">₹1 Lakh</span>; Max <span class="text-white font-bold">20 audits</span> per partner. Fraud ≥ <span class="text-white font-bold">₹1 Crore</span> reported to Central Govt in <span class="text-white font-semibold">Form ADT-4</span>.</li>
      </ul>
    </div>`,
    summaryClean: 'First auditor: Non-Govt 30/90 days, Govt 60/30/60 days; Rotation applies at ₹10 Cr (Public) / ₹50 Cr (Private/Debt); Fraud ≥ ₹1 Cr goes to CG in ADT-4.'
  },
  {
    id: 'fc-cma-caa-9',
    subjectId: 'CMAInterCAA',
    category: '7. Provision Relating to Audit under Companies Act, 2013',
    statutoryRef: 'Companies Act, 2013 · Section 148 (Cost Audit) & Section 204 (Secretarial Audit)',
    examImportance: 'Critical',
    question: 'State the exact turnover thresholds and CRA forms for Cost Records & Cost Audit (Sec 148) and Secretarial Audit (Sec 204).',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. Cost Records &amp; Cost Audit (Sec 148 &amp; CCRA Rules, 2014):</p>
      <ul class="list-disc list-inside space-y-1 text-slate-300">
        <li><span class="text-white font-semibold">Cost Records Maintenance (Form CRA-1):</span> Overall annual turnover from all products/services ≥ <span class="text-amber-300 font-bold">₹35 Crore</span> in preceding FY.</li>
        <li><span class="text-white font-semibold">Cost Audit — Regulated Sectors (Table A):</span> Overall turnover ≥ <span class="text-white font-bold">₹50 Crore</span> AND aggregate product turnover ≥ <span class="text-white font-bold">₹25 Crore</span>.</li>
        <li><span class="text-white font-semibold">Cost Audit — Non-Regulated Sectors (Table B):</span> Overall turnover ≥ <span class="text-white font-bold">₹100 Crore</span> AND aggregate product turnover ≥ <span class="text-white font-bold">₹35 Crore</span>.</li>
        <li><span class="text-white font-semibold">CRA Forms:</span> <span class="text-sky-300 font-semibold">CRA-1</span> (Cost Records) → <span class="text-sky-300 font-semibold">CRA-2</span> (Appointment intimation within 180 days of FY) → <span class="text-sky-300 font-semibold">CRA-3</span> (Cost Audit Report within 180 days of FY close) → <span class="text-sky-300 font-semibold">CRA-4</span> (Filing with Central Govt within 30 days).</li>
      </ul>
      <p class="font-bold text-emerald-400 pt-1">2. Secretarial Audit (Sec 204 — Form MR-3):</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li>Mandatory for Listed Companies + Public Co with Paid-up Capital ≥ <span class="text-white font-bold">₹50 Cr</span> or Turnover ≥ <span class="text-white font-bold">₹250 Cr</span> + Any Co with outstanding loans/borrowings ≥ <span class="text-white font-bold">₹100 Cr</span>.</li>
      </ul>
    </div>`,
    summaryClean: 'Cost records apply at ₹35 Cr turnover; Cost Audit applies at ₹50 Cr/₹25 Cr (Regulated) and ₹100 Cr/₹35 Cr (Non-Regulated) via Forms CRA-1 to CRA-4.'
  },
  {
    id: 'fc-cma-caa-10',
    subjectId: 'CMAInterCAA',
    category: '8. Audit Report',
    statutoryRef: 'SA 700, SA 701, SA 705, SA 706 & CARO 2020',
    examImportance: 'Critical',
    question: 'Compare Qualified, Adverse, and Disclaimer of Opinion under SA 705 and state CARO 2020 applicability exemptions.',
    answerHtml: `<div class="space-y-2 text-xs">
      <div class="overflow-x-auto">
        <table class="w-full border-collapse border border-slate-700 text-left">
          <thead>
            <tr class="bg-slate-800/90 text-slate-200">
              <th class="p-1.5 border border-slate-700">Reason for Modification (SA 705)</th>
              <th class="p-1.5 border border-slate-700">Material but NOT Pervasive</th>
              <th class="p-1.5 border border-slate-700">Material AND Pervasive</th>
            </tr>
          </thead>
          <tbody class="text-slate-300">
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Financial Statements Materially Misstated</td><td class="p-1.5 border border-slate-800 text-amber-300 font-bold">Qualified Opinion ("Except for")</td><td class="p-1.5 border border-slate-800 text-rose-400 font-bold">Adverse Opinion</td></tr>
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Inability to Obtain Sufficient Appropriate Audit Evidence</td><td class="p-1.5 border border-slate-800 text-amber-300 font-bold">Qualified Opinion ("Except for")</td><td class="p-1.5 border border-slate-800 text-purple-400 font-bold">Disclaimer of Opinion</td></tr>
          </tbody>
        </table>
      </div>
      <p class="text-slate-300"><span class="font-bold text-emerald-400">CARO 2020 Exemptions:</span> Banking, Insurance, Section 8, OPC, Small Company, and Private Company (not holding/subsidiary of public co) having Paid-up Capital + Reserves ≤ <span class="text-white font-bold">₹1 Cr</span>, Total Borrowings ≤ <span class="text-white font-bold">₹1 Cr</span>, AND Total Revenue ≤ <span class="text-white font-bold">₹10 Cr</span>.</p>
    </div>`,
    summaryClean: 'SA 705 issues Qualified (material not pervasive), Adverse (misstatement material & pervasive), or Disclaimer (scope limitation material & pervasive).'
  },
  {
    id: 'fc-cma-caa-11',
    subjectId: 'CMAInterCAA',
    category: '9. Audit of Different Types of Undertakings',
    statutoryRef: 'Co-operative Societies Act, 1912 · Local Bodies, Hospitals & Educational Institutions',
    examImportance: 'High',
    question: 'What are the statutory shareholding limits, reserve transfers, and audit verification rules for Co-operative Societies and Special Undertakings?',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Co-operative Society Statutory Limits (Co-operative Societies Act, 1912):</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">Individual Shareholding Ceiling (Sec 5):</span> Max <span class="text-white font-bold">20% (1/5th)</span> of total share capital or ₹1,000 in face value.</li>
            <li><span class="text-white font-semibold">Transfer to Reserve Fund:</span> Minimum <span class="text-white font-bold">25%</span> of annual net profits must be transferred to Statutory Reserve Fund before dividend declaration.</li>
            <li><span class="text-white font-semibold">Charitable Contribution:</span> Up to <span class="text-white font-bold">10%</span> of remaining net profits after reserve transfer (with Registrar approval).</li>
            <li><span class="text-white font-semibold">Overdue Interest:</span> Must be excluded from P&amp;L income until actually realized in cash.</li>
          </ul>
        </li>
        <li><span class="font-bold text-sky-400">Local Bodies &amp; Municipalities Audit:</span> Focuses on sanction compliance, budget grant utilization, property tax assessment registers, and separation of capital vs revenue expenditure.</li>
      </ul>
    </div>`,
    summaryClean: 'Co-operative societies cap individual shareholding at 20%, mandate 25% profit transfer to Reserve Fund, and exclude unrealized overdue interest from income.'
  },

  // ============================================================================
  // CMA INTERMEDIATE GROUP 2 - PAPER 11: FINANCIAL MANAGEMENT AND BUSINESS DATA ANALYTICS (CMAInterFMDA)
  // ============================================================================
  {
    id: 'fc-cma-fmda-1',
    subjectId: 'CMAInterFMDA',
    category: '1. Fundamentals of Financial Management',
    statutoryRef: 'Paper 11 · Study Note 1 · Time Value of Money & Risk-Return',
    examImportance: 'Critical',
    question: 'State the formulas for Effective Annual Rate (EAR), Perpetuity, Growing Perpetuity, Sinking Fund Factor, and CAPM.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Effective Annual Rate (EAR):</span> <code>EAR = [1 + (r / m)]<sup>m</sup> - 1</code> (where <code>r</code> = nominal rate, <code>m</code> = compounding periods per year).</li>
        <li><span class="font-bold text-sky-400">Perpetuity &amp; Growing Perpetuity PV:</span>
          <code>PV<sub>constant</sub> = A / r</code> | <code>PV<sub>growing</sub> = CF<sub>1</sub> / (r - g)</code> (for <code>r &gt; g</code>).</li>
        <li><span class="font-bold text-emerald-400">Rule of 72 &amp; Rule of 69 (Doubling Period):</span> <code>Years ≈ 72 / r%</code> or <code>0.35 + (69 / r%)</code>.</li>
        <li><span class="font-bold text-purple-400">CAPM &amp; Beta:</span> <code>E(R<sub>i</sub>) = R<sub>f</sub> + β<sub>i</sub>(R<sub>m</sub> - R<sub>f</sub>)</code>, where <code>β<sub>i</sub> = Cov(i, m) / σ<sub>m</sub><sup>2</sup> = r<sub>im</sub> × (σ<sub>i</sub> / σ<sub>m</sub>)</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'EAR = (1 + r/m)^m - 1; Growing Perpetuity PV = CF1 / (r - g); CAPM E(Ri) = Rf + βi(Rm - Rf).'
  },
  {
    id: 'fc-cma-fmda-2',
    subjectId: 'CMAInterFMDA',
    category: '2. Institutions and Instruments in Financial Markets',
    statutoryRef: 'Paper 11 · Study Note 2 · Money Market & Capital Market Instruments',
    examImportance: 'High',
    question: 'Compare Call/Notice Money, Treasury Bills, Commercial Paper (CP), Certificate of Deposit (CD), and Treasury Bill Yield Formula.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Call / Notice / Term Money:</span> Call Money = <span class="text-white font-semibold">1 day (Overnight)</span>; Notice Money = <span class="text-white font-semibold">2 to 14 days</span>; Term Money = <span class="text-white font-semibold">15 days to 1 year</span>.</li>
        <li><span class="font-bold text-sky-400">Treasury Bills (T-Bills):</span> Issued by Central Govt via RBI in <span class="text-white font-semibold">91-day, 182-day, and 364-day</span> tenors (min ₹25,000) at discount, redeemed at par.
          <br/><code>Implicit Annualized Yield = [(Face Value - Issue Price) / Issue Price] × (365 / Tenure in Days) × 100</code>.</li>
        <li><span class="font-bold text-emerald-400">Commercial Paper (CP) vs Certificate of Deposit (CD):</span> Both issued in multiples of <span class="text-white font-semibold">₹5 Lakhs</span> with minimum maturity of <span class="text-white font-semibold">7 days</span> up to 1 year (FIs can issue CDs for 1–3 years). CP is an unsecured corporate promissory note requiring credit rating.</li>
      </ul>
    </div>`,
    summaryClean: 'T-Bills (91/182/364 days, min ₹25k), CP and CD (7 days to 1 yr, multiples of ₹5L) are zero-coupon money market instruments.'
  },
  {
    id: 'fc-cma-fmda-3',
    subjectId: 'CMAInterFMDA',
    category: '3. Tools for Financial Analyses',
    statutoryRef: 'Paper 11 · Study Note 3 · Financial Ratios, DuPont & Altman Z-Score',
    examImportance: 'Critical',
    question: 'State the 3-Factor DuPont ROE equation, DSCR, Fixed Charges Coverage, Stock Velocity, and Altman Z-Score thresholds.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">DuPont Return on Equity (ROE) Breakdown:</span>
          <code>ROE = Net Profit Margin (PAT / Sales) × Total Asset Turnover (Sales / Total Assets) × Equity Multiplier (Total Assets / Net Worth)</code>.</li>
        <li><span class="font-bold text-sky-400">Debt Service Coverage Ratio (DSCR):</span>
          <code>(PAT + Depreciation + Non-Cash Amortizations + Interest on Term Loan) / (Interest on Term Loan + Principal Instalment)</code>.</li>
        <li><span class="font-bold text-emerald-400">Cash Conversion Cycle (Operating Cycle):</span>
          <code>Raw Material Holding Days + WIP Conversion Days + Finished Goods Days + Debtors Collection Period - Creditors Deferral Period</code>.</li>
        <li><span class="font-bold text-purple-400">Altman Z-Score (Manufacturing):</span> <code>Z = 1.2X<sub>1</sub> + 1.4X<sub>2</sub> + 3.3X<sub>3</sub> + 0.6X<sub>4</sub> + 1.0X<sub>5</sub></code> (Z &gt; 2.99 = Safe; 1.81–2.99 = Grey; Z &lt; 1.81 = Bankruptcy Distress).</li>
      </ul>
    </div>`,
    summaryClean: 'DuPont ROE = Net Margin × Asset Turnover × Equity Multiplier; DSCR divides cash profit before interest by (Interest + Principal instalment).'
  },
  {
    id: 'fc-cma-fmda-4',
    subjectId: 'CMAInterFMDA',
    category: '4. Sources of Finance and Cost of Capital',
    statutoryRef: 'Paper 11 · Study Note 4 · Cost of Debt, Preference, Equity & WACC',
    examImportance: 'Critical',
    question: 'Write the exact formulas for Cost of Redeemable Debt (Kd), Preference Shares (Kp), Equity (Gordon & CAPM), and Marginal WACC.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Cost of Redeemable Debt (K<sub>d</sub>):</span>
          <code>[I(1 - t) + ((RV - NP) / n)] / [(RV + NP) / 2]</code> (where <code>I</code> = Annual Interest, <code>RV</code> = Redemption Value, <code>NP</code> = Net Proceeds).</li>
        <li><span class="font-bold text-sky-400">Cost of Redeemable Preference Capital (K<sub>p</sub>):</span>
          <code>[PD + ((RV - NP) / n)] / [(RV + NP) / 2]</code> (Preference dividend is not tax-deductible).</li>
        <li><span class="font-bold text-emerald-400">Cost of Equity (K<sub>e</sub>):</span>
          <code>K<sub>e</sub> = [D<sub>1</sub> / P<sub>0</sub>(1 - f)] + g</code> (where <code>g = Retention Ratio b × ROE r</code>).</li>
        <li><span class="font-bold text-purple-400">Market Value vs Book Value Weights in WACC:</span> Market Value weights are theoretically superior because they reflect current investor opportunity costs in capital markets.</li>
      </ul>
    </div>`,
    summaryClean: 'Redeemable Kd = [I(1-t) + (RV-NP)/n] / [(RV+NP)/2]; Ke = D1/[P0(1-f)] + g where g = b × r.'
  },
  {
    id: 'fc-cma-fmda-5',
    subjectId: 'CMAInterFMDA',
    category: '5. Capital Budgeting',
    statutoryRef: 'Paper 11 · Study Note 5 · NPV, IRR, MIRR, PI & Capital Rationing',
    examImportance: 'Critical',
    question: 'Compare NPV vs IRR Reinvestment Assumptions, state the Equivalent Annual Cost (EAC) and Fisher’s Intersection Rate rules.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Reinvestment Rate Conflict (NPV vs IRR):</span>
          <span class="text-white font-semibold">NPV</span> assumes intermediate cash inflows are reinvested at the firm’s <span class="text-white font-semibold">Cost of Capital (k)</span>; <span class="text-white font-semibold">IRR</span> assumes reinvestment at the <span class="text-white font-semibold">IRR itself</span>. In mutually exclusive conflicts, always select the project with higher <span class="text-emerald-400 font-bold">NPV</span>.</li>
        <li><span class="font-bold text-sky-400">Unequal Life Projects — Equivalent Annual NPV / EAC:</span>
          <code>EANPV (or EAC) = NPV (or PV of Costs) / PVIFA(k, n)</code>.</li>
        <li><span class="font-bold text-emerald-400">Capital Rationing Decision Rule:</span>
          For <span class="text-white font-semibold">Divisible Projects</span> → Rank by <span class="text-white font-semibold">Profitability Index (PI = PV of Inflows / Initial Outlay)</span>.
          For <span class="text-white font-semibold">Indivisible Projects</span> → Maximize combined absolute <span class="text-white font-semibold">NPV</span>.</li>
      </ul>
    </div>`,
    summaryClean: 'NPV reinvests at Cost of Capital (k) while IRR reinvests at IRR; Divisible capital rationing ranks by PI, Indivisible by aggregate NPV.'
  },
  {
    id: 'fc-cma-fmda-6',
    subjectId: 'CMAInterFMDA',
    category: '6. Working Capital Management',
    statutoryRef: 'Paper 11 · Study Note 6 · Tandon Committee MPBF, Baumol & Miller-Orr Models',
    examImportance: 'Critical',
    question: 'State the 3 Tandon Committee MPBF Norms, Baumol’s Optimal Cash Formula, and Miller-Orr Cash Control Limits.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. Tandon Committee Maximum Permissible Bank Finance (MPBF):</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">Method I:</span> <code>0.75 × (CA - CL<sub>other than bank</sub>)</code> (Current Ratio = 1.17:1)</li>
        <li><span class="text-white font-semibold">Method II:</span> <code>(0.75 × CA) - CL<sub>other than bank</sub></code> (Minimum Current Ratio = <span class="text-white font-bold">1.33 : 1</span>)</li>
        <li><span class="text-white font-semibold">Method III:</span> <code>[0.75 × (CA - Core CA)] - CL<sub>other than bank</sub></code></li>
      </ul>
      <p class="font-bold text-sky-400 pt-1">2. Cash Management Models:</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">Baumol Model (Certainty):</span> <code>C* = √[(2 × Annual Cash Demand A × Transaction Cost T) / Opportunity Interest Rate i]</code></li>
        <li><span class="text-white font-semibold">Miller-Orr Model (Uncertain Cash Flows):</span> <code>Spread = 3 × [(3 × T × σ<sup>2</sup>) / (4 × i)]<sup>1/3</sup></code>; Return Point <code>Z = L + (Spread / 3)</code>; Upper Limit <code>H = L + Spread = 3Z - 2L</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'Tandon Method II MPBF = 0.75(CA) - CL (min CR 1.33:1); Baumol C* = √(2AT/i); Miller-Orr Upper Limit H = 3Z - 2L.'
  },
  {
    id: 'fc-cma-fmda-7',
    subjectId: 'CMAInterFMDA',
    category: '7. Financing Decisions of a Firm',
    statutoryRef: 'Paper 11 · Study Note 7 · Leverage, Capital Structure & Dividend Theories',
    examImportance: 'Critical',
    question: 'State the formulas for DOL, DFL, DCL, EBIT-EPS Indifference Point, MM Proposition with Taxes, and Walter/Gordon Dividend Models.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Degrees of Leverage:</span>
          <code>DOL = Contribution / EBIT</code> | <code>DFL = EBIT / [EBT - (PD / (1 - t))]</code> | <code>DCL = DOL × DFL</code>.</li>
        <li><span class="font-bold text-sky-400">Modigliani-Miller (MM) Theorem with Taxes:</span>
          <code>Value of Levered Firm (V<sub>L</sub>) = Value of Unlevered Firm (V<sub>U</sub>) + (Debt × Tax Rate t)</code>, where <code>V<sub>U</sub> = EBIT(1 - t) / K<sub>eu</sub></code>.</li>
        <li><span class="font-bold text-emerald-400">Walter’s Dividend Model:</span>
          <code>P = [D + (r / K<sub>e</sub>)(E - D)] / K<sub>e</sub></code>
          <br/>• <span class="text-white font-semibold">Growth Firm (r &gt; K<sub>e</sub>):</span> Optimal Payout = <span class="text-white font-bold">0%</span> (Retain 100%).
          <br/>• <span class="text-white font-semibold">Declining Firm (r &lt; K<sub>e</sub>):</span> Optimal Payout = <span class="text-white font-bold">100%</span>.
          <br/>• <span class="text-white font-semibold">Normal Firm (r = K<sub>e</sub>):</span> Market price is indifferent to payout ratio.</li>
      </ul>
    </div>`,
    summaryClean: 'DOL = C/EBIT, DFL = EBIT/[EBT - PD/(1-t)]; MM with tax VL = VU + Debt×t; Walter growth firm (r > Ke) optimal payout is 0%.'
  },
  {
    id: 'fc-cma-fmda-8',
    subjectId: 'CMAInterFMDA',
    category: '8. Introduction to Data Science for Business Decision-Making',
    statutoryRef: 'Paper 11 · Study Note 8 · Measurement Scales, 5Vs & Analytics Tiers',
    examImportance: 'High',
    question: 'Compare Nominal, Ordinal, Interval, and Ratio Measurement Scales and the 4 Tiers of Business Data Analytics.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. Stevens’ Four Levels of Data Measurement:</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">Nominal Scale:</span> Categorical labels without rank order (e.g., PAN, Gender, Industry Code). Measure of location: <span class="text-white font-semibold">Mode</span>.</li>
        <li><span class="text-white font-semibold">Ordinal Scale:</span> Ordered ranks without equal intervals (e.g., Credit Rating AAA/AA/A). Measure of location: <span class="text-white font-semibold">Median</span>.</li>
        <li><span class="text-white font-semibold">Interval Scale:</span> Equal numeric intervals, no true absolute zero (e.g., Celsius/Fahrenheit temperature).</li>
        <li><span class="text-white font-semibold">Ratio Scale:</span> Equal intervals AND true absolute zero (e.g., Sales, Profit, Asset Cost, Age). Supports all parametric ratios.</li>
      </ul>
      <p class="font-bold text-sky-400 pt-1">2. Four Analytics Tiers:</p>
      <p class="text-slate-300"><span class="text-white font-semibold">Descriptive</span> (What happened?) → <span class="text-white font-semibold">Diagnostic</span> (Why did it happen?) → <span class="text-white font-semibold">Predictive</span> (What will happen?) → <span class="text-white font-semibold">Prescriptive</span> (What should we do?).</p>
    </div>`,
    summaryClean: 'Nominal (labels), Ordinal (rank), Interval (no true zero), Ratio (true zero); Analytics progresses from Descriptive to Diagnostic, Predictive, and Prescriptive.'
  },
  {
    id: 'fc-cma-fmda-9',
    subjectId: 'CMAInterFMDA',
    category: '9. Data Processing, Organization, Cleaning and Validation',
    statutoryRef: 'Paper 11 · Study Note 9 · ETL vs ELT, Data Cleansing & Outlier Detection',
    examImportance: 'High',
    question: 'Compare ETL vs ELT pipelines, OLTP vs OLAP architectures, and Min-Max vs Z-Score Normalization.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">ETL vs ELT Architecture:</span>
          <span class="text-white font-semibold">ETL (Extract-Transform-Load)</span> transforms data on a staging server prior to loading into a structured Data Warehouse; <span class="text-white font-semibold">ELT (Extract-Load-Transform)</span> loads raw structured/unstructured data directly into a Cloud Data Lake and transforms on-query.</li>
        <li><span class="font-bold text-sky-400">Feature Scaling &amp; Normalization Formulas:</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">Min-Max Normalization (scales to [0, 1]):</span> <code>X<sub>norm</sub> = (X - X<sub>min</sub>) / (X<sub>max</sub> - X<sub>min</sub>)</code></li>
            <li><span class="text-white font-semibold">Z-Score Standardization (Mean 0, SD 1):</span> <code>Z = (X - μ) / σ</code></li>
          </ul>
        </li>
        <li><span class="font-bold text-emerald-400">IQR Outlier Rule:</span> Observation is an outlier if <code>&lt; Q<sub>1</sub> - 1.5(IQR)</code> or <code>&gt; Q<sub>3</sub> + 1.5(IQR)</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'ETL transforms before warehouse load while ELT loads raw into data lakes; Min-Max scales to [0,1] and Z-score standardizes to mean 0, SD 1.'
  },
  {
    id: 'fc-cma-fmda-10',
    subjectId: 'CMAInterFMDA',
    category: '10. Data Presentation: Visualisation and Graphical Presentation',
    statutoryRef: 'Paper 11 · Study Note 10 · Data Visualization Principles',
    examImportance: 'Medium',
    question: 'Match each financial analytics objective to its optimal visualization chart (Waterfall, Box Plot, Treemap, Scatter, Pareto).',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1 text-slate-300">
        <li><span class="font-bold text-amber-400">Waterfall Chart:</span> Visualizes sequential positive and negative variance contributions bridging an opening value (e.g., Gross Revenue) to a closing value (Net Profit).</li>
        <li><span class="font-bold text-sky-400">Box-and-Whisker Plot:</span> Displays 5-number summary (<span class="text-white font-semibold">Min, Q1, Median, Q3, Max</span>), skewness, and extreme outliers.</li>
        <li><span class="font-bold text-emerald-400">Treemap / Sunburst Chart:</span> Displays hierarchical part-to-whole proportions using nested rectangles/rings sized by value.</li>
        <li><span class="font-bold text-purple-400">Pareto Chart:</span> Combines descending bar chart with cumulative percentage line to isolate the vital 20% causes generating 80% of defects/costs.</li>
      </ul>
    </div>`,
    summaryClean: 'Waterfall charts bridge sequential variances; Box plots show 5-number quartile dispersion; Treemaps show hierarchical part-to-whole composition.'
  },
  {
    id: 'fc-cma-fmda-11',
    subjectId: 'CMAInterFMDA',
    category: '11. Data Analysis and Modelling',
    statutoryRef: 'Paper 11 · Study Note 11 · XBRL, Machine Learning & Cloud Computing',
    examImportance: 'High',
    question: 'Differentiate Supervised vs Unsupervised Machine Learning and explain XBRL Taxonomy vs Instance Documents.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Machine Learning Classification:</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">Supervised Learning (Labeled Target Y):</span> Linear/Multiple Regression (continuous forecast), Logistic Regression, Decision Trees, SVM, Random Forest (credit default / fraud classification).</li>
            <li><span class="text-white font-semibold">Unsupervised Learning (Unlabeled Data):</span> K-Means &amp; Hierarchical Clustering (customer segmentation), Principal Component Analysis (dimensionality reduction), Apriori Association Rules.</li>
          </ul>
        </li>
        <li><span class="font-bold text-sky-400">XBRL (eXtensible Business Reporting Language):</span>
          <span class="text-white font-semibold">Taxonomy</span> defines the dictionary of financial reporting tags and linkbases (Presentation, Calculation, Definition, Label); <span class="text-white font-semibold">Instance Document</span> contains the actual entity-specific reported financial numbers and contexts.</li>
      </ul>
    </div>`,
    summaryClean: 'Supervised ML uses labeled targets (Regression/Classification); Unsupervised ML finds hidden patterns (K-Means/PCA); XBRL pairs Taxonomy with Instance Document.'
  },

  // ============================================================================
  // CMA INTERMEDIATE GROUP 2 - PAPER 12: MANAGEMENT ACCOUNTING (CMAInterMA)
  // ============================================================================
  {
    id: 'fc-cma-ma-1',
    subjectId: 'CMAInterMA',
    category: '1. Introduction to Management Accounting',
    statutoryRef: 'Paper 12 · Study Note 1 · Management vs Cost vs Financial Accounting',
    examImportance: 'High',
    question: 'Compare Financial Accounting, Cost Accounting, and Management Accounting on Users, Statutory Mandate, GAAP, and Focus.',
    answerHtml: `<div class="space-y-2 text-xs">
      <div class="overflow-x-auto">
        <table class="w-full border-collapse border border-slate-700 text-left">
          <thead>
            <tr class="bg-slate-800/90 text-slate-200">
              <th class="p-1.5 border border-slate-700">Dimension</th>
              <th class="p-1.5 border border-slate-700">Financial Accounting</th>
              <th class="p-1.5 border border-slate-700">Cost Accounting</th>
              <th class="p-1.5 border border-slate-700">Management Accounting</th>
            </tr>
          </thead>
          <tbody class="text-slate-300">
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Target Users</td><td class="p-1.5 border border-slate-800">External &amp; Internal</td><td class="p-1.5 border border-slate-800">Operational Managers</td><td class="p-1.5 border border-slate-800">Internal Top/Middle Management</td></tr>
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Statutory Requirement</td><td class="p-1.5 border border-slate-800">Mandatory u/s 128</td><td class="p-1.5 border border-slate-800">Mandatory for Sec 148 sectors</td><td class="p-1.5 border border-slate-800">Purely Optional / Discretional</td></tr>
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Governing Standards</td><td class="p-1.5 border border-slate-800">Ind AS / AS &amp; Schedule III</td><td class="p-1.5 border border-slate-800">CAS 1 to 24 &amp; GACAP</td><td class="p-1.5 border border-slate-800">No rigid format; decision-focused</td></tr>
            <tr><td class="p-1.5 border border-slate-800 font-semibold">Time Horizon</td><td class="p-1.5 border border-slate-800">Historical (Stewardship)</td><td class="p-1.5 border border-slate-800">Historical &amp; Current Control</td><td class="p-1.5 border border-slate-800">Future-oriented Planning &amp; Control</td></tr>
          </tbody>
        </table>
      </div>
    </div>`,
    summaryClean: 'Management Accounting is future-oriented, internal, and non-statutory, integrating Cost Accounting data with financial and quantitative decision tools.'
  },
  {
    id: 'fc-cma-ma-2',
    subjectId: 'CMAInterMA',
    category: '2. Activity Based Costing',
    statutoryRef: 'Paper 12 · Study Note 2 · ABC Hierarchy & Cost Drivers',
    examImportance: 'Critical',
    question: 'Explain the 4-Tier Cooper & Kaplan ABC Cost Hierarchy and the Volume-Based Cost Distortion Rule.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. Four-Level ABC Cost Hierarchy:</p>
      <ol class="list-decimal list-inside space-y-1 text-slate-300">
        <li><span class="text-white font-semibold">Unit-Level Costs:</span> Vary directly with every single unit produced (e.g., Direct machine power, drill bits).</li>
        <li><span class="text-white font-semibold">Batch-Level Costs:</span> Incurred per batch/production run regardless of batch size (e.g., Machine Setups, Purchase Orders, First-piece Inspection, Material Movements).</li>
        <li><span class="text-white font-semibold">Product-Sustaining Costs:</span> Incurred to support an individual product line (e.g., Product Design, Engineering Change Notices, Product Testing).</li>
        <li><span class="text-white font-semibold">Facility-Sustaining Costs:</span> Support overall factory infrastructure (e.g., Plant Security, Factory Rent, General Plant Management).</li>
      </ol>
      <p class="text-slate-300 pt-1"><span class="font-bold text-sky-400">Cross-Subsidization Rule:</span> Traditional volume-hour absorption <span class="text-rose-400 font-semibold">over-costs high-volume simple products</span> and <span class="text-emerald-400 font-semibold">under-costs low-volume complex products</span>.</p>
    </div>`,
    summaryClean: 'ABC categorizes activities into Unit, Batch, Product-Sustaining, and Facility-Sustaining levels to eliminate volume-based cost cross-subsidization.'
  },
  {
    id: 'fc-cma-ma-3',
    subjectId: 'CMAInterMA',
    category: '3. Marginal Costing',
    statutoryRef: 'Paper 12 · Study Note 3 · CVP Analysis, BEP, MOS & Profit Reconciliation',
    examImportance: 'Critical',
    question: 'State all Marginal Costing CVP formulas, Cash BEP, Composite Multi-Product BEP, and Absorption Profit Reconciliation.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Core CVP Equations:</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">P/V Ratio:</span> <code>(Contribution / Sales) × 100 = (Change in Profit / Change in Sales) × 100</code></li>
            <li><span class="text-white font-semibold">Break-Even Point (BEP):</span> <code>Fixed Cost / Contribution per unit</code> (in Units) | <code>Fixed Cost / P/V Ratio</code> (in ₹)</li>
            <li><span class="text-white font-semibold">Cash BEP (Units):</span> <code>(Total Fixed Cost - Non-Cash Fixed Costs like Depreciation) / Cash Contribution per unit</code></li>
            <li><span class="text-white font-semibold">Margin of Safety (MOS):</span> <code>Actual Sales - BEP Sales = Profit / P/V Ratio</code></li>
            <li><span class="text-white font-semibold">Net Profit Ratio (%):</span> <code>P/V Ratio (%) × Margin of Safety (%)</code></li>
          </ul>
        </li>
        <li><span class="font-bold text-sky-400">Absorption vs Marginal Profit Reconciliation:</span>
          <code>Absorption Profit - Marginal Profit = Fixed Factory OH per unit × (Closing Finished Stock Units - Opening Finished Stock Units)</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'P/V = ΔProfit/ΔSales; BEP = FC / P/V; MOS = Profit / P/V; Absorption exceeds Marginal profit when Closing Stock > Opening Stock.'
  },
  {
    id: 'fc-cma-ma-4',
    subjectId: 'CMAInterMA',
    category: '4. Applications of Marginal Costing in Short Term Decision Making',
    statutoryRef: 'Paper 12 · Study Note 4 · Key Factor, Make-or-Buy & Shut-Down Point',
    examImportance: 'Critical',
    question: 'State the exact decision rules for Limiting Factor Ranking, Make-or-Buy, Cost Indifference Point, and Shut-Down Point.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Key / Limiting Factor Product Mix:</span> Rank products in descending order of <span class="text-white font-semibold">Contribution per Unit of Limiting Resource</span> (e.g., Contribution per Kg of scarce material or per Machine Hour).</li>
        <li><span class="font-bold text-sky-400">Make or Buy Decision:</span> Manufacture in-house if <code>External Purchase Price &gt; (Variable Manufacturing Cost + Avoidable Specific Fixed Cost per unit + Opportunity Cost per unit)</code>.</li>
        <li><span class="font-bold text-emerald-400">Cost Indifference Point (Machine A vs Machine B):</span>
          <code>Q* = (Fixed Cost<sub>B</sub> - Fixed Cost<sub>A</sub>) / (Variable Cost per unit<sub>A</sub> - Variable Cost per unit<sub>B</sub>)</code>.</li>
        <li><span class="font-bold text-rose-400">Shut-Down Point (Units):</span>
          <code>(Total Fixed Cost - Unavoidable Shut-Down Fixed Cost) / Contribution per Unit = Avoidable Fixed Cost / Contribution per Unit</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'Rank scarce resources by Contribution per Limiting Factor unit; Shut-Down Point = Avoidable Fixed Cost / Contribution per unit.'
  },
  {
    id: 'fc-cma-ma-5',
    subjectId: 'CMAInterMA',
    category: '5. Transfer Pricing',
    statutoryRef: 'Paper 12 · Study Note 5 · Goal Congruence & Minimum/Maximum Transfer Price',
    examImportance: 'Critical',
    question: 'State the General Transfer Pricing Formula (Minimum Floor vs Maximum Ceiling) under Spare Capacity and Full Capacity.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Supplying Division Minimum Transfer Price (Floor):</span>
          <code>Min TP = Incremental / Marginal Cost per unit + Opportunity Cost per unit of internal transfer</code>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">When Spare Capacity Exists:</span> Opportunity Cost = 0 → <code>Min TP = Marginal / Variable Cost per unit</code>.</li>
            <li><span class="text-white font-semibold">At 100% Capacity (Displacing External Sales):</span> <code>Min TP = External Market Price - Selling &amp; Distribution Expenses Saved on Internal Transfer</code>.</li>
          </ul>
        </li>
        <li><span class="font-bold text-sky-400">Buying Division Maximum Transfer Price (Ceiling):</span>
          Lower of: (1) <span class="text-white font-semibold">External Market Purchase Price</span>, OR (2) <span class="text-white font-semibold">Net Realizable Value</span> of final product (<code>Final Selling Price - Further Processing Cost in Buying Division</code>).</li>
      </ul>
    </div>`,
    summaryClean: 'Minimum Transfer Price = Marginal Cost + Opportunity Cost (Lost External Contribution); Maximum Transfer Price = Lower of Market Price or Net Realizable Value.'
  },
  {
    id: 'fc-cma-ma-6',
    subjectId: 'CMAInterMA',
    category: '6. Standard Costing and Variance Analysis',
    statutoryRef: 'Paper 12 · Study Note 6 · Material, Labour & Overhead Variance Formulas',
    examImportance: 'Critical',
    question: 'State all Direct Material, Direct Labour (with Idle Time), and Fixed Overhead Variance formulas.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. Direct Material Variances (SQ = Standard Qty for Actual Output):</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">MCV:</span> <code>(SQ × SP) - (AQ × AP)</code> | <span class="text-white font-semibold">MPV:</span> <code>(SP - AP) × AQ</code> | <span class="text-white font-semibold">MUV:</span> <code>(SQ - AQ) × SP</code></li>
        <li><span class="text-white font-semibold">Material Mix Variance (MMV):</span> <code>(RSQ - AQ) × SP</code> | <span class="text-white font-semibold">Material Yield Variance (MYV):</span> <code>(SQ - RSQ) × SP</code></li>
      </ul>
      <p class="font-bold text-sky-400 pt-1">2. Direct Labour Variances (with Idle Hours = AH<sub>paid</sub> - AH<sub>worked</sub>):</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">LCV:</span> <code>(SH × SR) - (AH<sub>paid</sub> × AR)</code> | <span class="text-white font-semibold">LRV:</span> <code>(SR - AR) × AH<sub>paid</sub></code></li>
        <li><span class="text-white font-semibold">Idle Time Variance:</span> <code>Idle Hours × SR</code> (Always Adverse) | <span class="text-white font-semibold">LEV:</span> <code>(SH - AH<sub>worked</sub>) × SR</code></li>
      </ul>
      <p class="font-bold text-emerald-400 pt-1">3. Fixed Overhead Variances:</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">FOH Cost:</span> <code>Absorbed FOH - Actual FOH</code> | <span class="text-white font-semibold">Expenditure:</span> <code>Budgeted FOH - Actual FOH</code> | <span class="text-white font-semibold">Volume:</span> <code>Absorbed FOH - Budgeted FOH</code></li>
      </ul>
    </div>`,
    summaryClean: 'LRV uses AH(paid), LEV uses AH(worked), and Idle Time Variance = Idle Hours × SR (always Adverse); FOH Volume = Absorbed FOH - Budgeted FOH.'
  },
  {
    id: 'fc-cma-ma-7',
    subjectId: 'CMAInterMA',
    category: '7. Forecasting, Budgeting and Budgetary Control',
    statutoryRef: 'Paper 12 · Study Note 7 · Budget Control Ratios, Flexible Budgets & ZBB',
    examImportance: 'Critical',
    question: 'State the formulas for Efficiency, Activity, Capacity, and Calendar Ratios and their multiplicative identity.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Efficiency Ratio:</span> <code>(Standard Hours for Actual Output / Actual Hours Worked) × 100</code></li>
        <li><span class="font-bold text-sky-400">Activity (Volume) Ratio:</span> <code>(Standard Hours for Actual Output / Budgeted Hours) × 100</code></li>
        <li><span class="font-bold text-emerald-400">Actual Usage of Budgeted Capacity Ratio:</span> <code>(Actual Hours Worked / Budgeted Hours) × 100</code></li>
        <li><span class="font-bold text-purple-400">Standard Capacity Usage Ratio:</span> <code>(Budgeted Hours / Maximum Possible Hours in Period) × 100</code></li>
        <li><span class="font-bold text-rose-400">Calendar Ratio:</span> <code>(Actual Working Days / Budgeted Working Days) × 100</code></li>
        <li><span class="font-bold text-white">Core Budget Ratio Identity:</span> <code>Activity Ratio = (Efficiency Ratio × Actual Capacity Usage Ratio) / 100</code></li>
      </ul>
    </div>`,
    summaryClean: 'Efficiency = SH/AH, Activity = SH/BH, Capacity = AH/BH; Activity Ratio = (Efficiency Ratio × Capacity Ratio) / 100.'
  },
  {
    id: 'fc-cma-ma-8',
    subjectId: 'CMAInterMA',
    category: '8. Divisional Performance Measurement',
    statutoryRef: 'Paper 12 · Study Note 8 · ROI, Residual Income (RI) & EVA',
    examImportance: 'Critical',
    question: 'Compare Return on Investment (ROI), Residual Income (RI), and Economic Value Added (EVA) and explain why RI cures ROI sub-optimization.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Return on Investment (DuPont ROI):</span>
          <code>ROI = (Divisional EBIT / Capital Employed) × 100 = Operating Profit Margin (EBIT/Sales) × Capital Turnover (Sales/Capital Employed)</code>.</li>
        <li><span class="font-bold text-sky-400">Residual Income (RI):</span>
          <code>RI = Divisional Operating Profit - (Imputed Cost of Capital % × Divisional Capital Employed)</code>.</li>
        <li><span class="font-bold text-emerald-400">Economic Value Added (EVA — Stern Stewart):</span>
          <code>EVA = NOPAT - (WACC × Adjusted Invested Capital)</code>.</li>
        <li><span class="font-bold text-purple-400">Goal Congruence Superiority of RI:</span> High-ROI divisions often reject projects whose return exceeds corporate WACC but is below the division’s existing ROI. <span class="text-white font-semibold">Residual Income (RI)</span> eliminates this sub-optimization because any project earning above WACC generates positive RI.</li>
      </ul>
    </div>`,
    summaryClean: 'RI = EBIT - (k × Capital Employed) and EVA = NOPAT - (WACC × Invested Capital); RI prevents high-ROI divisions from rejecting projects earning above WACC.'
  },
  {
    id: 'fc-cma-ma-9',
    subjectId: 'CMAInterMA',
    category: '9. Responsibility Accounting',
    statutoryRef: 'Paper 12 · Study Note 9 · Responsibility Centres & Controllability Principle',
    examImportance: 'High',
    question: 'Compare Cost, Revenue, Profit, and Investment Responsibility Centres and Engineered vs Discretionary Cost Centres.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">4 Responsibility Centres:</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">Cost Centre:</span> Manager controls costs/inputs only. Divided into <span class="text-white font-semibold">Engineered Cost Centres</span> (measurable input-output ratio, e.g., Shop Floor) and <span class="text-white font-semibold">Discretionary Expense Centres</span> (no direct output ratio, e.g., R&amp;D, Legal, HR).</li>
            <li><span class="text-white font-semibold">Revenue Centre:</span> Manager responsible for sales revenue realization only.</li>
            <li><span class="text-white font-semibold">Profit Centre:</span> Manager controls both costs and revenues (evaluated on Controllable Segment Margin).</li>
            <li><span class="text-white font-semibold">Investment Centre:</span> Manager controls costs, revenues, AND capital assets employed (evaluated on ROI, RI, EVA).</li>
          </ul>
        </li>
      </ul>
    </div>`,
    summaryClean: 'Responsibility Centres progress from Cost (Engineered/Discretionary) and Revenue to Profit (Controllable Margin) and Investment (ROI/RI/EVA).'
  },
  {
    id: 'fc-cma-ma-10',
    subjectId: 'CMAInterMA',
    category: '10. Decision Theory',
    statutoryRef: 'Paper 12 · Study Note 10 · Decision Under Risk (EMV/EVPI) & Uncertainty',
    examImportance: 'Critical',
    question: 'State the formulas for Expected Monetary Value (EMV), Expected Value of Perfect Information (EVPI), and the 5 Uncertainty Criteria.',
    answerHtml: `<div class="space-y-2 text-xs">
      <p class="font-bold text-amber-400">1. Decision Making Under Risk (Known Probabilities p<sub>i</sub>):</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">Expected Monetary Value (EMV):</span> <code>Σ (Payoff<sub>ij</sub> × p<sub>i</sub>)</code></li>
        <li><span class="text-white font-semibold">Expected Value With Perfect Information (EVWPI):</span> <code>Σ (Maximum Payoff in State i × p<sub>i</sub>)</code></li>
        <li><span class="text-white font-semibold">Expected Value of Perfect Information (EVPI):</span> <code>EVWPI - Maximum EMV = Minimum Expected Opportunity Loss (EOL)</code></li>
      </ul>
      <p class="font-bold text-sky-400 pt-1">2. Decision Making Under Uncertainty (No Probabilities):</p>
      <ul class="list-disc list-inside space-y-0.5 text-slate-300">
        <li><span class="text-white font-semibold">Maximax (Optimistic):</span> Max of maximum payoffs | <span class="text-white font-semibold">Maximin (Wald Pessimistic):</span> Max of minimum payoffs</li>
        <li><span class="text-white font-semibold">Minimax Regret (Savage):</span> Minimize maximum Opportunity Loss | <span class="text-white font-semibold">Laplace:</span> Equal probability <code>1/n</code></li>
        <li><span class="text-white font-semibold">Hurwicz (Coefficient of Optimism α):</span> <code>H = α(Max Payoff) + (1 - α)(Min Payoff)</code></li>
      </ul>
    </div>`,
    summaryClean: 'EVPI = EVWPI - Max EMV = Min EOL; Uncertainty criteria are Maximax, Maximin (Wald), Minimax Regret (Savage), Hurwicz (α), and Laplace (1/n).'
  },

  // ============================================================================
  // CMA INTERMEDIATE GROUP 1, FOUNDATION & FINAL CONCEPT FLASHCARDS
  // ============================================================================
  {
    id: 'fc-cma-law-1',
    subjectId: 'CMAInterLaw',
    category: 'Commercial & Industrial Laws',
    statutoryRef: 'Paper 5 · Indian Contract Act, SOGA & Labour Codes',
    examImportance: 'Critical',
    question: 'Summarize Quasi-Contracts (Sec 68–72), Bonus Limits (8.33%–20%), and Gratuity Calculation (15/26 rule).',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1 text-slate-300">
        <li><span class="font-bold text-amber-400">Quasi-Contracts (Sec 68–72 of Contract Act):</span> Sec 68 (Necessaries to incapable person — property liable only), Sec 69 (Payment by interested person), Sec 70 (Non-gratuitous act), Sec 71 (Finder of goods = Bailee), Sec 72 (Money paid by mistake/coercion).</li>
        <li><span class="font-bold text-sky-400">Payment of Bonus (Code on Wages):</span> Minimum Bonus = <span class="text-white font-bold">8.33%</span> of wages; Maximum Bonus = <span class="text-white font-bold">20%</span> of wages; Set-on/Set-off carried forward for <span class="text-white font-bold">4 accounting years</span>.</li>
        <li><span class="font-bold text-emerald-400">Payment of Gratuity Act, 1972:</span> <code>Gratuity = (Last Drawn Basic + DA) × (15 / 26) × Completed Years of Service</code> (min 5 years continuous service; tax-free ceiling ₹20 Lakhs).</li>
      </ul>
    </div>`,
    summaryClean: 'Quasi-contracts are governed by Sec 68–72; Statutory bonus ranges from 8.33% to 20% with 4-year set-on/set-off; Gratuity uses 15/26 × Last Drawn Basic+DA.'
  },
  {
    id: 'fc-cma-fa-1',
    subjectId: 'CMAInterFA',
    category: 'Financial Accounting Core Rules',
    statutoryRef: 'Paper 6 · Insurance Claims, Branch & Partnership Dissolution',
    examImportance: 'Critical',
    question: 'State the Insurance Loss of Stock Average Clause, Consequential Loss GP Ratio, and Garner vs Murray Dissolution Rule.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Insurance Claim Average Clause:</span> <code>Admissible Claim = Actual Loss of Stock × (Policy Value / Insurable Stock on Date of Fire)</code>.</li>
        <li><span class="font-bold text-sky-400">Loss of Profit Policy GP Rate:</span> <code>GP % = [(Net Profit + Insured Standing Charges) / Previous Year Turnover] × 100</code>.</li>
        <li><span class="font-bold text-emerald-400">Garner vs Murray Rule (Partnership Insolvency):</span> Solvent partners bring in cash equal to their share of Realization Loss, and bear the insolvent partner’s capital deficiency in the ratio of their <span class="text-white font-semibold">Last Agreed Capitals</span> prior to dissolution.</li>
      </ul>
    </div>`,
    summaryClean: 'Average clause reduces fire claims proportionally; Garner vs Murray shares insolvent partner deficiency in Last Agreed Capital ratio.'
  },
  {
    id: 'fc-cma-tax-1',
    subjectId: 'CMAInterTax',
    category: 'Indirect Taxation (GST)',
    statutoryRef: 'Paper 7B · GST Registration Thresholds (Sec 22 CGST Act)',
    examImportance: 'Critical',
    question: 'Summarize GST Registration aggregate turnover threshold limits under Section 22 of the CGST Act, 2017.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-sky-400">GST Registration Thresholds (Sec 22 CGST Act):</span> <span class="text-white font-bold">₹10 Lakhs</span> (Manipur, Mizoram, Nagaland, Tripura); <span class="text-white font-bold">₹20 Lakhs</span> (Services &amp; 6 special states); <span class="text-white font-bold">₹40 Lakhs</span> (Exclusive Goods in normal states).</li>
      </ul>
    </div>`,
    summaryClean: 'GST registration aggregate turnover thresholds under Sec 22 CGST Act are ₹10L (4 special category states), ₹20L (services & 6 special states), and ₹40L (exclusive goods in normal states).'
  },
  {
    id: 'fc-cma-cost-1',
    subjectId: 'CMAInterCost',
    category: 'Cost Accounting Standards & Methods',
    statutoryRef: 'Paper 8 · CAS 1 to 24, Contract Costing & Joint Products',
    examImportance: 'Critical',
    question: 'List key ICMAI Cost Accounting Standards (CAS 1–10) and Contract Costing Profit Recognition rules.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Core Cost Accounting Standards (CAS):</span>
          CAS-1 (Classification of Cost), CAS-2 (Capacity Determination), CAS-3 (Production &amp; Operation Overheads), CAS-4 (Captive Consumption = Cost of Production + 10%), CAS-6 (Material Cost), CAS-7 (Employee Cost), CAS-8 (Utilities), CAS-9 (Packing Material), CAS-10 (Direct Expenses).</li>
        <li><span class="font-bold text-sky-400">Contract Costing Notional Profit:</span>
          <code>Notional Profit = Value of Work Certified + Cost of Work Uncertified - Total Contract Cost to Date</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'CAS-1 to CAS-24 standardize cost measurement (CAS-4 values captive consumption at 110% of COP); Notional Profit = Work Certified + Uncertified - Cost to date.'
  },
  {
    id: 'fc-cma-found-1',
    subjectId: 'CMAFoundLaw',
    category: 'Business Laws & Communication',
    statutoryRef: 'CMA Foundation Paper 1 · Contract Act, SOGA & NI Act',
    examImportance: 'High',
    question: 'Distinguish Sale vs Agreement to Sell (Sec 4 SOGA) and Promissory Note vs Bill of Exchange vs Cheque (NI Act).',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Sale vs Agreement to Sell (Sec 4 of SOGA, 1930):</span> Sale is an executed contract transferring immediate ownership and risk (<em>jus in rem</em>); Agreement to Sell is executory with ownership/risk passing at a future date (<em>jus in personam</em>).</li>
        <li><span class="font-bold text-sky-400">Negotiable Instruments Act, 1881:</span> Sec 4 (Promissory Note — unconditional promise to pay), Sec 5 (Bill of Exchange — unconditional order to pay), Sec 6 (Cheque — bill drawn on a specified banker payable on demand).</li>
      </ul>
    </div>`,
    summaryClean: 'Sale passes immediate property and risk (jus in rem) whereas Agreement to Sell is executory (jus in personam).'
  },
  {
    id: 'fc-cma-found-2',
    subjectId: 'CMAFoundAcc',
    category: 'Financial & Cost Accounting Fundamentals',
    statutoryRef: 'CMA Foundation Paper 2 · Cost Sheet & Depreciation',
    examImportance: 'High',
    question: 'State the complete ICMAI Cost Sheet Waterfall from Direct Material to Cost of Sales.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1 text-slate-300">
        <li><span class="font-bold text-amber-400">Prime Cost:</span> <code>Direct Material Consumed + Direct Wages + Direct Expenses</code></li>
        <li><span class="font-bold text-sky-400">Works / Factory Cost:</span> <code>Prime Cost + Factory Overheads + Opening WIP - Closing WIP</code></li>
        <li><span class="font-bold text-emerald-400">Cost of Production:</span> <code>Works Cost + Quality Control + R&amp;D + Admin (Production) + Primary Packing - Scrap Credit</code></li>
        <li><span class="font-bold text-purple-400">Cost of Goods Sold &amp; Cost of Sales:</span> <code>COP + Opening FG - Closing FG = COGS</code>; <code>COGS + General Admin + S&amp;D Overheads = Cost of Sales</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'Cost Sheet Waterfall: Prime Cost → Works Cost (adj WIP) → Cost of Production (adj QC/R&D/Primary Packing) → COGS (adj FG) → Cost of Sales.'
  },
  {
    id: 'fc-cma-found-3',
    subjectId: 'CMAFoundMath',
    category: 'Business Mathematics & Statistics',
    statutoryRef: 'CMA Foundation Paper 3 · Dispersion, Correlation & Probability',
    examImportance: 'High',
    question: 'State the formulas for Coefficient of Variation (CV), Karl Pearson Skewness, and Regression Coefficient identities.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Coefficient of Variation (CV):</span> <code>(Standard Deviation σ / Arithmetic Mean X̄) × 100</code> (Lower CV indicates higher consistency).</li>
        <li><span class="font-bold text-sky-400">Karl Pearson’s Coefficient of Skewness:</span> <code>(Mean - Mode) / σ = 3(Mean - Median) / σ</code>.</li>
        <li><span class="font-bold text-emerald-400">Correlation &amp; Regression Identity:</span> <code>r = ± √(b<sub>yx</sub> × b<sub>xy</sub>)</code>; both regression lines always intersect at <code>(X̄, Ȳ)</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'CV = (σ/Mean)×100; r = ±√(byx × bxy); regression lines intersect at the mean point (X̄, Ȳ).'
  },
  {
    id: 'fc-cma-found-4',
    subjectId: 'CMAFoundEcon',
    category: 'Business Economics & Management',
    statutoryRef: 'CMA Foundation Paper 4 · Market Equilibrium & Elasticity',
    examImportance: 'High',
    question: 'Summarize Profit-Maximization Equilibrium conditions across Perfect Competition, Monopoly, and Oligopoly.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Universal Equilibrium Conditions:</span> (1) <code>Marginal Revenue (MR) = Marginal Cost (MC)</code>, AND (2) <code>MC curve cuts MR curve from below</code>.</li>
        <li><span class="font-bold text-sky-400">Perfect Competition vs Monopoly:</span> In Perfect Competition <code>Price = AR = MR = MC</code> (horizontal demand, <code>e = ∞</code>). In Monopoly <code>MR = AR × [(e - 1) / e]</code> and Learner’s Degree of Monopoly Power = <code>(P - MC) / P = 1 / e</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'Firm equilibrium requires MR = MC with MC cutting MR from below; Learner’s Monopoly Power Index = (P - MC)/P = 1/e.'
  },
  {
    id: 'fc-cma-final-1',
    subjectId: 'CMAFinalLaw',
    category: 'Corporate and Economic Laws',
    statutoryRef: 'CMA Final Paper 13 · IBC 2016, SEBI & FEMA 1999',
    examImportance: 'Critical',
    question: 'State the CIRP Default Threshold, Timeline (180/270/330 days), and CoC Voting Thresholds under IBC, 2016.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">CIRP Initiation &amp; Timelines (IBC, 2016):</span> Minimum default = <span class="text-white font-bold">₹1 Crore</span> (₹10 Lakhs for MSME Pre-pack). Standard CIRP period = <span class="text-white font-bold">180 days</span> + one-time extension up to <span class="text-white font-bold">90 days</span> (Mandatory outer limit = <span class="text-white font-bold">330 days</span>).</li>
        <li><span class="font-bold text-sky-400">Committee of Creditors (CoC) Voting Thresholds:</span> <span class="text-white font-bold">66%</span> for Resolution Plan approval, RP replacement, and CIRP extension; <span class="text-white font-bold">90%</span> for withdrawal of CIRP application u/s 12A.</li>
      </ul>
    </div>`,
    summaryClean: 'IBC CIRP requires ₹1 Cr minimum default, 180+90 (max 330) days completion, 66% CoC vote for Resolution Plan, and 90% CoC vote for Sec 12A withdrawal.'
  },
  {
    id: 'fc-cma-final-2',
    subjectId: 'CMAFinalSFM',
    category: 'Strategic Financial Management',
    statutoryRef: 'CMA Final Paper 14 · Forex Parity, Derivatives & Portfolio Evaluation',
    examImportance: 'Critical',
    question: 'State the formulas for Interest Rate Parity (IRP), Put-Call Parity, and Sharpe, Treynor, and Jensen Portfolio Ratios.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Interest Rate Parity (IRP):</span> <code>Forward Rate (F) / Spot Rate (S) = (1 + R<sub>domestic</sub>) / (1 + R<sub>foreign</sub>)</code>.</li>
        <li><span class="font-bold text-sky-400">European Put-Call Parity:</span> <code>C + X·e<sup>-rt</sup> = P + S<sub>0</sub></code>.</li>
        <li><span class="font-bold text-emerald-400">Portfolio Evaluation Metrics:</span>
          <code>Sharpe = (R<sub>p</sub> - R<sub>f</sub>) / σ<sub>p</sub></code> (Total Risk) | <code>Treynor = (R<sub>p</sub> - R<sub>f</sub>) / β<sub>p</sub></code> (Systematic Risk) | <code>Jensen Alpha = R<sub>p</sub> - [R<sub>f</sub> + β<sub>p</sub>(R<sub>m</sub> - R<sub>f</sub>)]</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'IRP relates F/S to (1+Rd)/(1+Rf); Put-Call Parity is C + PV(X) = P + S0; Sharpe divides excess return by σp while Treynor divides by βp.'
  },
  {
    id: 'fc-cma-final-4',
    subjectId: 'CMAFinalSCM',
    category: 'Strategic Cost Management',
    statutoryRef: 'CMA Final Paper 16 · Throughput Accounting, Target Costing & Lean',
    examImportance: 'Critical',
    question: 'State Goldratt’s Theory of Constraints (TOC) Throughput Accounting Ratios and Target Costing equation.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Throughput Contribution:</span> <code>Sales Revenue - Direct Material Cost (Totally Variable Cost)</code></li>
        <li><span class="font-bold text-sky-400">Return per Factory/Bottleneck Hour:</span> <code>Throughput Contribution per Unit / Bottleneck Time per Unit</code></li>
        <li><span class="font-bold text-emerald-400">Cost per Factory/Bottleneck Hour:</span> <code>Total Operational Expense (Conversion Cost: Labour + All Overheads) / Total Bottleneck Resource Hours</code></li>
        <li><span class="font-bold text-purple-400">Throughput Accounting (TA) Ratio:</span> <code>Return per Factory Hour / Cost per Factory Hour</code> (Must exceed <span class="text-white font-bold">1.0</span>).</li>
      </ul>
    </div>`,
    summaryClean: 'Throughput = Sales - Direct Material; TA Ratio = (Throughput per Bottleneck Hour) / (Total Conversion Cost per Bottleneck Hour) > 1.0.'
  },
  {
    id: 'fc-cma-final-5',
    subjectId: 'CMAFinalCMA',
    category: 'Cost and Management Audit',
    statutoryRef: 'CMA Final Paper 17 · Cost Auditing Standards (CAS 101–104) & CRA-3',
    examImportance: 'Critical',
    question: 'List the 4 ICMAI Cost Auditing Standards (CAS 101–104) and CRA-3 Value Addition formula.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">4 Mandatory Cost Auditing Standards u/s 148(3):</span>
          <ul class="pl-4 list-disc space-y-0.5 mt-1">
            <li><span class="text-white font-semibold">CAS-101:</span> Planning an Audit of Cost Statements</li>
            <li><span class="text-white font-semibold">CAS-102:</span> Cost Audit Documentation</li>
            <li><span class="text-white font-semibold">CAS-103:</span> Overall Objectives of the Independent Cost Auditor &amp; Conduct of Audit</li>
            <li><span class="text-white font-semibold">CAS-104:</span> Knowledge of Business, its Processes and the Business Environment</li>
          </ul>
        </li>
        <li><span class="font-bold text-sky-400">Value Addition (CRA-3 Part D-3):</span> <code>Net Sales + Export Incentives ± Stock Adjustments - Cost of Bought-Out Materials, Utilities &amp; Services</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'CAS 101 (Planning), CAS 102 (Documentation), CAS 103 (Objectives), and CAS 104 (Knowledge of Business) govern statutory cost audits u/s 148(3).'
  },
  {
    id: 'fc-cma-final-6',
    subjectId: 'CMAFinalCFR',
    category: 'Corporate Financial Reporting',
    statutoryRef: 'CMA Final Paper 18 · Ind AS 103 (Business Combinations) & Ind AS 110',
    examImportance: 'Critical',
    question: 'State the Goodwill / Bargain Purchase Formula under Ind AS 103 and NCI Measurement Options.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Ind AS 103 Goodwill / Capital Reserve Formula:</span>
          <code>Goodwill = Consideration Transferred (FV) + Non-Controlling Interest (NCI) + FV of Previously Held Equity Interest - Acquisition-Date Fair Value of Identifiable Net Assets</code>.</li>
        <li><span class="font-bold text-sky-400">NCI Measurement Choice on Acquisition Date:</span> Either at <span class="text-white font-semibold">Fair Value (Full Goodwill Method)</span> OR at <span class="text-white font-semibold">Proportionate Share of Identifiable Net Assets (Partial Goodwill Method)</span>.</li>
        <li><span class="font-bold text-emerald-400">Gain on Bargain Purchase:</span> Credited directly to <span class="text-white font-semibold">Capital Reserve</span> through OCI / Equity after reassessing net assets.</li>
      </ul>
    </div>`,
    summaryClean: 'Ind AS 103 Goodwill = Consideration + NCI (FV or Proportionate Net Assets) + Previous Equity FV - Identifiable Net Assets FV.'
  },
  {
    id: 'fc-cma-final-7',
    subjectId: 'CMAFinalIDT',
    category: 'Indirect Tax Laws and Practice',
    statutoryRef: 'CMA Final Paper 19 · Customs Valuation, Drawback & GST Refund',
    examImportance: 'Critical',
    question: 'Summarize the Customs Import Duty Waterfall (CIF, BCD, SWS, IGST) and Duty Drawback Limits (Sec 74 & 75).',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Customs Import Duty Waterfall:</span>
          <code>Assessable Value (CIF)</code> → <code>BCD = AV × BCD%</code> → <code>SWS = 10% of BCD</code> → <code>Sub-total for IGST = AV + BCD + SWS</code> → <code>IGST = (AV + BCD + SWS) × IGST%</code>.</li>
        <li><span class="font-bold text-sky-400">Duty Drawback on Re-Export (Customs Act):</span>
          <span class="text-white font-semibold">Sec 74 (Re-export of duty-paid goods without manufacture):</span> <span class="text-white font-bold">98%</span> if re-exported without use; sliding scale if used.
          <span class="text-white font-semibold">Sec 75 (Goods manufactured in India exported):</span> No drawback if export value is less than value of imported materials or if market price is less than drawback amount.</li>
      </ul>
    </div>`,
    summaryClean: 'Customs IGST is levied on (AV + BCD + 10% SWS); Sec 74 grants 98% drawback on unused re-exports while Sec 75 governs drawback on manufactured exports.'
  },
  {
    id: 'fc-cma-final-8',
    subjectId: 'CMAFinalSPBV',
    category: 'Strategic Performance Management and Business Valuation',
    statutoryRef: 'CMA Final Paper 20A · FCFF/FCFE Valuation, EVA & Distress Prediction',
    examImportance: 'Critical',
    question: 'State the FCFF vs FCFE Enterprise Valuation equations, Altman Z-Score, and Beneish M-Score threshold.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">Free Cash Flow to Firm (FCFF — Discounted at WACC):</span>
          <code>FCFF = EBIT(1 - t) + Depreciation - Capital Expenditure - Δ Non-Cash Working Capital</code>.</li>
        <li><span class="font-bold text-sky-400">Free Cash Flow to Equity (FCFE — Discounted at K<sub>e</sub>):</span>
          <code>FCFE = FCFF - Interest(1 - t) + Net Borrowing = Net Income + Depreciation - Capex - ΔWC + Net Debt Issued</code>.</li>
        <li><span class="font-bold text-emerald-400">Beneish M-Score (Earnings Manipulation Detection):</span> 8-variable probit model (DSRI, GMI, AQI, SGI, DEPI, SGAI, LVGI, TATA); if <code>M-Score &gt; -1.78</code>, high probability of earnings manipulation.</li>
      </ul>
    </div>`,
    summaryClean: 'FCFF is discounted at WACC to find Enterprise Value; FCFE is discounted at Ke to find Equity Value; Beneish M-Score > -1.78 flags earnings manipulation.'
  },
  {
    id: 'fc-cma-final-9',
    subjectId: 'CMAFinalRMBI',
    category: 'Risk Management in Banking and Insurance',
    statutoryRef: 'CMA Final Paper 20B · RBI Basel III CRAR, LCR & IRDAI Solvency Margin',
    examImportance: 'Critical',
    question: 'Summarize RBI Basel III Capital Adequacy (CRAR) thresholds, Liquidity Coverage Ratio (LCR), and IRDAI Insurance Solvency Ratio.',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">RBI Basel III Capital Ratios:</span>
          Minimum Total CRAR = <span class="text-white font-bold">9.0%</span> (+ <span class="text-white font-bold">2.5%</span> Capital Conservation Buffer = <span class="text-white font-bold">11.5%</span>); Minimum CET1 = <span class="text-white font-bold">5.5%</span> (8.0% with CCB); Tier 1 = <span class="text-white font-bold">7.0%</span>.</li>
        <li><span class="font-bold text-sky-400">Liquidity Risk (LCR &amp; NSFR):</span>
          <code>LCR = HQLA / Total Net Cash Outflows (30 days) ≥ 100%</code>; <code>NSFR = Available Stable Funding / Required Stable Funding ≥ 100%</code>.</li>
        <li><span class="font-bold text-emerald-400">IRDAI Solvency Ratio (Sec 64VA):</span>
          <code>Solvency Ratio = Available Solvency Margin (ASM) / Required Solvency Margin (RSM) ≥ 1.50</code> (150% control level).</li>
      </ul>
    </div>`,
    summaryClean: 'RBI Basel III mandates 11.5% CRAR (incl. 2.5% CCB) and LCR/NSFR ≥ 100%; IRDAI requires insurers to maintain Solvency Ratio (ASM/RSM) ≥ 1.50.'
  },
  {
    id: 'fc-cma-final-10',
    subjectId: 'CMAFinalES',
    category: 'Entrepreneurship and Start Up',
    statutoryRef: 'CMA Final Paper 20C · DPIIT Startup Criteria, Burn Rate, Runway & Pre/Post-Money Valuation',
    examImportance: 'Critical',
    question: 'State DPIIT Startup Recognition limits and key Startup Financing equations (Pre-Money vs Post-Money Valuation, Dilution, and Runway).',
    answerHtml: `<div class="space-y-2 text-xs">
      <ul class="list-disc list-inside space-y-1.5 text-slate-300">
        <li><span class="font-bold text-amber-400">DPIIT Recognition Thresholds:</span>
          Age ≤ <span class="text-white font-bold">10 years</span> from incorporation (Pvt Ltd, Partnership, or LLP) and turnover ≤ <span class="text-white font-bold">₹100 Crore</span> in any financial year; eligible for 3-year consecutive tax holiday under <span class="text-white font-bold">Sec 80-IAC</span>.</li>
        <li><span class="font-bold text-sky-400">Pre-Money vs Post-Money Valuation:</span>
          <code>Post-Money Valuation = Pre-Money Valuation + New Investment</code>; <code>Investor Equity % = Investment / Post-Money Valuation</code>.</li>
        <li><span class="font-bold text-emerald-400">Unit Economics &amp; Cash Runway:</span>
          <code>Cash Runway (Months) = Cash Balance / Net Monthly Burn Rate</code>; healthy SaaS/startup benchmark targets <code>LTV : CAC ≥ 3 : 1</code>.</li>
      </ul>
    </div>`,
    summaryClean: 'DPIIT Startups require age ≤ 10 yrs and turnover ≤ ₹100 Cr; Post-Money = Pre-Money + Investment; Runway = Cash Balance / Net Monthly Burn.'
  }
];

export const CMA_CONCEPT_FLASHCARDS: Flashcard[] = RAW_CMA_CONCEPT_FLASHCARDS;
