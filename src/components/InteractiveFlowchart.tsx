import React, { useState } from 'react';
import { 
  Network, 
  HelpCircle, 
  CheckCircle2, 
  AlertTriangle,
  ArrowRight,
  Sparkles,
  ShieldAlert,
  ArrowDown,
  GitBranch,
  FileText,
  Settings,
  RotateCcw
} from 'lucide-react';
import { motion } from 'motion/react';

interface InteractiveFlowchartProps {
  title: string;
}

export default function InteractiveFlowchart({ title }: InteractiveFlowchartProps) {
  const [activeRegisterTab, setActiveRegisterTab] = useState<'aadhaar' | 'amendment'>('aadhaar');

  // 1. GST Supply Determination Flow Chart (IDT Ch 1)
  const renderGstSupplyFlow = () => {
    return (
      <div className="space-y-6">
        {/* Step 1 */}
        <div className="flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-4 rounded-xl border border-indigo-500/20 bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-slate-900 text-center max-w-md w-full shadow-xs"
          >
            <span className="text-[10px] font-mono uppercase bg-indigo-100 dark:bg-indigo-950 text-white text-white px-2 py-0.5 rounded font-bold">Step 1: Core Ambit Screening</span>
            <h5 className="text-xs font-bold mt-2 text-white dark:text-white">Supply of "Goods" u/s 2(52) or "Services" u/s 2(102)?</h5>
            <p className="text-[10px] text-white mt-1">Must represent transferable movable property or activities related to money conversion/use.</p>
          </motion.div>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 my-1"></div>
        </div>

        {/* Step 2 */}
        <div className="flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="p-4 rounded-xl border border-indigo-500/20 bg-white dark:bg-slate-900 text-center max-w-md w-full shadow-xs"
          >
            <span className="text-[10px] font-mono uppercase bg-indigo-100 dark:bg-indigo-950 text-white text-white px-2 py-0.5 rounded font-bold">Step 2: Consideration & Deeming Test</span>
            <h5 className="text-xs font-bold mt-2 text-white dark:text-white">Is a contractual Consideration charged?</h5>
            
            <div className="grid grid-cols-2 gap-3 mt-3 pt-2.5 border-t dark:border-slate-800 border-slate-100">
              <div className="bg-emerald-500/5 p-2 rounded-lg border border-emerald-500/10">
                <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 block">YES</span>
                <span className="text-[9px] text-white">Taxable u/s 7(1)(a) or 7(1)(b)</span>
              </div>
              <div className="bg-amber-500/5 p-2 rounded-lg border border-amber-500/10">
                <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400 block">NO</span>
                <span className="text-[9px] text-white">Only if covered by Schedule I</span>
              </div>
            </div>
          </motion.div>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 my-1"></div>
        </div>

        {/* Step 3 */}
        <div className="flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="p-4 rounded-xl border border-indigo-500/20 bg-white dark:bg-slate-900 text-center max-w-md w-full shadow-xs"
          >
            <span className="text-[10px] font-mono uppercase bg-indigo-100 dark:bg-indigo-950 text-white text-white px-2 py-0.5 rounded font-bold">Step 3: Commercial Intent</span>
            <h5 className="text-xs font-bold mt-2 text-white dark:text-white">In Course or Furtherance of Business?</h5>
            <p className="text-[10px] text-white mt-1">Exception: Importation of services for consideration u/s 7(1)(b) is Always Taxable.</p>
          </motion.div>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 my-1"></div>
        </div>

        {/* Step 4 & Final Verdict */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/15"
          >
            <div className="flex items-center gap-2 mb-2 text-rose-600 dark:text-rose-450">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <h6 className="text-xs font-bold uppercase tracking-wider">Schedule III Negative List</h6>
            </div>
            <p className="text-[11px] text-white dark:text-white leading-relaxed font-sans">
              If the transaction is listed under Schedule III (e.g. employee duty, sale of land, funeral services), it is treated as a <strong>Non-Supply</strong>. No GST levy ever.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/15"
          >
            <div className="flex items-center gap-2 mb-2 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <h6 className="text-xs font-bold uppercase tracking-wider">Fully Taxable Supply</h6>
            </div>
            <p className="text-[11px] text-white dark:text-white leading-relaxed font-sans">
              Fulfills all criteria of Section 7(1), falls outside negative limits. Subject to CGST + SGST (Intra-state) or IGST (Inter-state) u/s 9.
            </p>
          </motion.div>
        </div>
      </div>
    );
  };

  const renderCompositionFlow = () => {
    return (
      <div className="space-y-6">
        {/* Step 1 */}
        <div className="flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-4 rounded-xl border border-indigo-500/20 bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-slate-900 text-center max-w-md w-full shadow-xs"
          >
            <span className="text-[10px] font-mono uppercase bg-indigo-100 dark:bg-indigo-950 text-white text-white px-2 py-0.5 rounded font-bold">Step 1: Preceding FY Aggregate Turnover Limit</span>
            <h5 className="text-xs font-bold mt-2 text-white dark:text-white">Does aggregate domestic turnover u/s 10(1) exceed threshold?</h5>
            <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t dark:border-slate-800 border-slate-200 text-[10px]">
              <div className="text-left font-semibold text-white dark:text-white">
                <span className="font-extrabold text-white text-white block">General States:</span>
                Limit: ≤ ₹1.5 Crore
              </div>
              <div className="text-left font-semibold text-white dark:text-white">
                <span className="font-extrabold text-white text-white block">8 Special States*:</span>
                Limit: ≤ ₹75 Lakh
              </div>
            </div>
          </motion.div>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 my-1"></div>
        </div>

        {/* Step 2 */}
        <div className="flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="p-4 rounded-xl border border-indigo-500/20 bg-white dark:bg-slate-900 text-center max-w-md w-full shadow-xs"
          >
            <span className="text-[10px] font-mono uppercase bg-indigo-100 dark:bg-indigo-950 text-white text-white px-2 py-0.5 rounded font-bold">Step 2: Scheme and Rate selection u/s 10</span>
            <div className="grid grid-cols-1 divide-y dark:divide-slate-800 divide-slate-200 text-[10px] font-semibold text-white dark:text-white mt-2 text-left">
              <div className="py-1.5 flex justify-between">
                <span>Manufacturers u/s 10(1):</span>
                <span className="text-white text-white font-extrabold">1% of State Turnover</span>
              </div>
              <div className="py-1.5 flex justify-between">
                <span>Restaurant Service:</span>
                <span className="text-white text-white font-extrabold">5% of State Turnover</span>
              </div>
              <div className="py-1.5 flex justify-between">
                <span>Traders (taxable supply only):</span>
                <span className="text-white text-white font-extrabold">1% of Taxable Supplies</span>
              </div>
              <div className="py-1.5 flex justify-between">
                <span>Services Composition u/s 10(2A):</span>
                <span className="text-white text-white font-extrabold">6% (Limit ≤ ₹50L Preceding FY)</span>
              </div>
            </div>
          </motion.div>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 my-1"></div>
        </div>

        {/* Step 3 & Restrictions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/15"
          >
            <div className="flex items-center gap-2 mb-2 text-amber-600 dark:text-amber-450">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <h6 className="text-xs font-bold uppercase tracking-wider">Marginal Services Proviso</h6>
            </div>
            <p className="text-[11px] text-white dark:text-white leading-relaxed font-sans font-semibold">
              Goods composition supplier can provide services up to <strong>10% of state turnover in preceding FY</strong> or <strong>₹5 Lakh</strong> (whichever is higher). Passive interest from bank FD must be completely excluded from calculating this threshold.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/15"
          >
            <div className="flex items-center gap-2 mb-2 text-rose-600 dark:text-rose-455">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <h6 className="text-xs font-bold uppercase tracking-wider">Strict Restrictions Checklist</h6>
            </div>
            <p className="text-[11px] text-white dark:text-white leading-relaxed font-sans font-semibold">
              <strong>Forbidden:</strong> Cannot collect tax from customers, cannot claim any Input Tax Credit (ITC), cannot perform Inter-State outward supplies, and cannot list on ECOs unless exempt u/s 52.
            </p>
          </motion.div>
        </div>
      </div>
    );
  };

  const renderAadhaarFlow = () => {
    return (
      <div className="space-y-6">
        {/* Step 1: Decision Point */}
        <div className="flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="p-4 rounded-xl border border-indigo-500/20 bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-slate-900 text-center max-w-lg w-full shadow-xs"
          >
            <span className="text-[10px] font-mono uppercase bg-indigo-100 dark:bg-indigo-950 text-white text-white px-2 py-0.5 rounded font-bold">Aadhaar Authentication Pathways [Section 25]</span>
            <h5 className="text-xs font-bold mt-2 text-white dark:text-white">Does the applicant undergo Aadhaar Verification?</h5>
            <p className="text-[10px] text-white mt-1">Required for GST registration u/s 25(6A)/(6B)/(6C). Rule 10B applies this to refunds/revocations.</p>
          </motion.div>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 my-1"></div>
        </div>

        {/* The 3 Parallel Channels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Path A: Opted & Succeeded */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-2 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <h6 className="text-[11px] font-extrabold uppercase tracking-wider">Path A: Succeeded</h6>
              </div>
              <p className="text-[11px] text-white dark:text-white leading-relaxed font-sans">
                Applicant successfully authenticates using Aadhaar (OTP verification on portal is completed inside Part B).
              </p>
              <div className="mt-3 space-y-1.5 text-[10px] text-white font-mono">
                <div className="flex justify-between border-b dark:border-slate-900 border-slate-100 pb-1">
                  <span>SCN Inspection:</span>
                  <span className="font-bold text-white">Not Done</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>Physical verification:</span>
                  <span className="font-bold text-white">Exempted</span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t dark:border-slate-900 border-slate-100 bg-emerald-500/5 -mx-4 -mb-4 p-3 rounded-b-2xl">
              <span className="text-[10px] font-bold text-emerald-600 block">⚡ Statutory Timeline:</span>
              <span className="text-[11px] font-extrabold text-white dark:text-white">Approval within 30 days</span>
            </div>
          </motion.div>

          {/* Path B: Fails or Not Opted */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/20 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-2 text-rose-600 dark:text-rose-400">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <h6 className="text-[11px] font-extrabold uppercase tracking-wider">Path B: Failed / Not Opted</h6>
              </div>
              <p className="text-[11px] text-white dark:text-white leading-relaxed font-sans">
                Applicant explicitly opts out, fails Aadhaar validation, or is determined as "High-risk profile" globally.
              </p>
              <div className="mt-3 space-y-1.5 text-[10px] text-white font-mono">
                <div className="flex justify-between border-b dark:border-slate-900 border-slate-100 pb-1">
                  <span>Biometric:</span>
                  <span className="font-bold text-rose-600">Mandatory with Photo</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>GST Center:</span>
                  <span className="font-bold text-white">GSK / Desk audit</span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t dark:border-slate-900 border-slate-100 bg-rose-500/5 -mx-4 -mb-4 p-3 rounded-b-2xl">
              <span className="text-[10px] font-bold text-rose-600 block">⏳ Statutory Timeline:</span>
              <span className="text-[11px] font-extrabold text-white dark:text-white">Approval within 30 days</span>
            </div>
          </motion.div>

          {/* Path C: Physical Verification (Rule 25) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-2 mb-2 text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <h6 className="text-[11px] font-extrabold uppercase tracking-wider">Path C: Rule 25 Audit</h6>
              </div>
              <p className="text-[11px] text-white dark:text-white leading-relaxed font-sans">
                If physical check of site is deemed necessary due to failed Aadhaar or zero authentication, officer conducts inspections.
              </p>
              <div className="mt-3 space-y-1.5 text-[10px] text-white font-mono">
                <div className="flex justify-between border-b dark:border-slate-900 border-slate-100 pb-1">
                  <span>REG-30 Report:</span>
                  <span className="font-bold text-amber-600">Within 15 days</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>Condition:</span>
                  <span className="font-bold text-white">GPS Photos + Site verified</span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t dark:border-slate-900 border-slate-100 bg-amber-500/5 -mx-4 -mb-4 p-3 rounded-b-2xl">
              <span className="text-[10px] font-bold text-amber-605 block">📸 Verification Mandate:</span>
              <span className="text-[11px] font-extrabold text-white dark:text-white">Upload REG-30 form with photos</span>
            </div>
          </motion.div>

        </div>
      </div>
    );
  };

  const renderAmendmentFlow = () => {
    return (
      <div className="space-y-6">
        {/* Title Node */}
        <div className="flex flex-col items-center">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl border border-indigo-500/20 bg-gradient-to-r from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-slate-900 text-center max-w-lg w-full shadow-xs"
          >
            <span className="text-[10px] font-mono uppercase bg-indigo-100 dark:bg-indigo-950 text-white text-white px-2 py-0.5 rounded font-bold">Section 28 / Rule 19</span>
            <h5 className="text-xs font-bold mt-2 text-white dark:text-white">Amendment of Registration Block Diagram</h5>
            <p className="text-[10px] text-white mt-1">Regulates modifications to existing GSTIN details. Classifies updates into three pathways.</p>
          </motion.div>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 my-1"></div>
        </div>

        {/* 3 Columns/Branches */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Column 1: Core Fields */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-1.5 mb-2 text-white text-white font-extrabold text-xs">
                <Settings className="h-4 w-4 shrink-0" />
                <span>1. Core Fields Amendment</span>
              </div>
              <p className="text-[11px] text-white dark:text-white leading-relaxed mt-1">
                Updates to high-stakes legal information that require Proper Officer verification and approval.
              </p>
              
              <div className="mt-3 p-2 bg-indigo-500/5 rounded-lg border border-indigo-500/10 space-y-1.5">
                <span className="text-[9px] font-bold text-white text-white uppercase tracking-wider block">Fields Covered:</span>
                <ul className="text-[10.5px] text-white dark:text-white space-y-1 pl-3 list-disc">
                  <li>Legal name of business</li>
                  <li>Principal place of business address</li>
                  <li>Additional place of business address</li>
                  <li>Constitution (Partners/Directors scale)</li>
                </ul>
              </div>

              <div className="mt-3 space-y-1.5 text-[10px] font-mono text-white">
                <div className="flex justify-between border-b border-indigo-500/10 pb-1">
                  <span>Approval Window:</span>
                  <span className="font-bold text-white dark:text-white">15 Working days</span>
                </div>
                <div className="flex justify-between border-b border-indigo-500/10 pb-1">
                  <span>Form Issued:</span>
                  <span className="font-bold text-white dark:text-indigo-450">GST REG-15</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>Deficiencies (SCN):</span>
                  <span className="font-bold text-rose-500">REG-03 (15 days)</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>Taxpayer Response:</span>
                  <span className="font-bold text-amber-500">REG-04 (7 days)</span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t dark:border-slate-900 border-slate-100 bg-indigo-500/5 -mx-4 -mb-4 p-3 rounded-b-2xl">
              <span className="text-[10px] font-bold text-white block">📊 Verification Pipeline:</span>
              <span className="text-[10px] text-white dark:text-white">Requires officer approval; rejected u/s REG-05 if unsatisfied.</span>
            </div>
          </motion.div>

          {/* Column 2: Non-Core Fields */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-1.5 mb-2 text-emerald-600 dark:text-emerald-400 font-extrabold text-xs">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>2. Non-Core Fields</span>
              </div>
              <p className="text-[11px] text-white dark:text-white leading-relaxed mt-1">
                Updates to contact and minor information that does not impact the fundamental tax framework.
              </p>
              
              <div className="mt-3 p-2 bg-emerald-500/5 rounded-lg border border-emerald-500/10 space-y-1.5">
                <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">Fields Covered:</span>
                <ul className="text-[10.5px] text-white dark:text-white space-y-1 pl-3 list-disc">
                  <li>Authorized email IDs</li>
                  <li>Primary mobile numbers</li>
                  <li>Website URLs / branding names</li>
                  <li>Minor business description details</li>
                </ul>
              </div>

              <div className="mt-4 p-2 bg-blue-500/5 border border-blue-500/10 rounded-lg text-[10px] text-white leading-normal">
                <span className="font-extrabold text-white text-white block pb-1">⚡ Instant Execution:</span>
                No physical evaluation or Proper Officer approval required. Auto-applied on the portal instantly.
              </div>
            </div>
            <div className="mt-4 pt-3 border-t dark:border-slate-900 border-slate-100 bg-emerald-500/5 -mx-4 -mb-4 p-3 rounded-b-2xl animate-pulse">
              <span className="text-[10px] font-bold text-emerald-600 block">⚡ Statutory Timeline:</span>
              <span className="text-[11px] font-extrabold text-white dark:text-white">Approved instantly on portal</span>
            </div>
          </motion.div>

          {/* Column 3: PAN Modification */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/20 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-1.5 mb-2 text-rose-600 dark:text-rose-400 font-extrabold text-xs">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>3. Change of PAN (Strict Exception)</span>
              </div>
              <p className="text-[11px] text-white dark:text-white leading-relaxed mt-1">
                If the fundamental permanent account number (PAN) of the tax entity changes due to constitutional shifts.
              </p>
              
              <div className="mt-3 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-1.5 text-center">
                <AlertTriangle className="h-5 w-5 text-rose-550 mx-auto" />
                <span className="text-[10px] font-bold text-rose-600 block uppercase tracking-wider">No Amendment Permitted u/s 28</span>
                <p className="text-[10px] text-white dark:text-white leading-relaxed">
                  A change in PAN represents a completely distinct legal entity. You cannot amend u/s 28.
                </p>
              </div>

              <div className="mt-3 text-[10px] text-center font-bold text-white bg-slate-500/5 p-2 rounded-lg border border-slate-500/10 font-mono">
                Mandatory: Apply for a Fresh Registration u/s 25
              </div>
            </div>
            <div className="mt-4 pt-3 border-t dark:border-slate-900 border-slate-100 bg-rose-500/5 -mx-4 -mb-4 p-3 rounded-b-2xl">
              <span className="text-[10px] font-bold text-rose-600 block">🛑 Critical Directives:</span>
              <span className="text-[11.5px] font-extrabold text-white dark:text-white">Surrender old / Apply fresh GSTN</span>
            </div>
          </motion.div>
        </div>
      </div>
    );
  };

  const chooseRenderer = () => {
    switch (title) {
      case 'GST Supply Determination Flow':
        return renderGstSupplyFlow();
      case 'GST Composition Levy & RCM Logic Flow':
        return renderCompositionFlow();
      case 'GST Aadhaar Authentication & Verification pathways':
        return (
          <div className="space-y-4">
            {/* Tab Swapper */}
            <div className="flex gap-2 p-1.5 bg-slate-100 dark:bg-slate-950 rounded-xl max-w-sm border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveRegisterTab('aadhaar')}
                className={`flex-1 py-1 px-2.5 rounded-lg text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeRegisterTab === 'aadhaar'
                    ? 'bg-white dark:bg-slate-900 text-white text-white shadow-xs border border-indigo-500/10'
                    : 'text-white dark:text-white hover:text-white'
                }`}
              >
                <GitBranch className="h-3.5 w-3.5" />
                Aadhaar Pathways (Rule 10B/25)
              </button>
              <button
                type="button"
                onClick={() => setActiveRegisterTab('amendment')}
                className={`flex-1 py-1 px-2.5 rounded-lg text-[10.5px] font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeRegisterTab === 'amendment'
                    ? 'bg-white dark:bg-slate-900 text-white text-white shadow-xs border border-indigo-500/10'
                    : 'text-white dark:text-white hover:text-white'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Amendment Diagram (Sec 28)
              </button>
            </div>

            {/* Render the selected flowchart */}
            {activeRegisterTab === 'aadhaar' ? renderAadhaarFlow() : renderAmendmentFlow()}
          </div>
        );
      default:
        return (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 text-center text-xs text-white border dark:border-slate-805 border-slate-200">
            Awaiting syllabus schematic data for this chapter.
          </div>
        );
    }
  };

  return (
    <div id="diagram-static-root" className="space-y-4 pt-1">
      <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900 border dark:border-slate-805 border-slate-200 p-3 rounded-xl shadow-xs">
        <span className="text-[11px] font-sans font-extrabold text-white dark:text-white uppercase tracking-wider flex items-center gap-1.5">
          <Network className="h-4 w-4 text-white" /> Statutory flow chart
        </span>
        <span className="text-[10px] font-mono text-white font-bold bg-indigo-500/5 px-2 py-0.5 rounded-full">
          Static Guide
        </span>
      </div>

      {chooseRenderer()}
    </div>
  );
}
