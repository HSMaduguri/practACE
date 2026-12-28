/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Pure Revision Planner chapter canonicalization, stage metadata, and milestone
 * revision-count helpers extracted from RevisionPlanner.tsx so heavy route views
 * can be cleanly code-split without pulling the full RevisionPlanner UI into the
 * initial bundle.
 */

import {
  SubjectId,
  FOUNDATION_SUBJECT_IDS,
  INTERMEDIATE_SUBJECT_IDS,
  FINAL_SUBJECT_IDS,
  CMA_FOUNDATION_SUBJECT_IDS,
  CMA_INTERMEDIATE_SUBJECT_IDS,
  CMA_FINAL_SUBJECT_IDS,
} from '../types';
import { CMA_CHAPTERS_MAP } from '../data/cmaSyllabusData';
import {
  CA_CURRICULUM_LEVELS,
  getSelectedCALevel,
  getLevelForSubject,
} from '../data/curriculumLevels';
import { getLevelScopedKey } from './levelStorage';

export const getSystemLocalDateString = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const ALL_KNOWN_SUBJECT_IDS: SubjectId[] = [
  ...FOUNDATION_SUBJECT_IDS,
  ...INTERMEDIATE_SUBJECT_IDS,
  ...FINAL_SUBJECT_IDS,
  ...CMA_FOUNDATION_SUBJECT_IDS,
  ...CMA_INTERMEDIATE_SUBJECT_IDS,
  ...CMA_FINAL_SUBJECT_IDS,
];

export const SUBJECT_CHAPTERS: Record<SubjectId, string[]> = {
  // CA Foundation (4 Papers)
  Accounts: CA_CURRICULUM_LEVELS.foundation.subjects.find(s => s.code === 'Accounts')?.chapters || [],
  Law: CA_CURRICULUM_LEVELS.foundation.subjects.find(s => s.code === 'Law')?.chapters || [],
  MathStats: CA_CURRICULUM_LEVELS.foundation.subjects.find(s => s.code === 'MathStats')?.chapters || [],
  Econ: CA_CURRICULUM_LEVELS.foundation.subjects.find(s => s.code === 'Econ')?.chapters || [],
  // CA Intermediate (6 Papers)
  AdvAcc: CA_CURRICULUM_LEVELS.intermediate.subjects.find(s => s.code === 'AdvAcc')?.chapters || [],
  CorpLaw: CA_CURRICULUM_LEVELS.intermediate.subjects.find(s => s.code === 'CorpLaw')?.chapters || [],
  Tax: CA_CURRICULUM_LEVELS.intermediate.subjects.find(s => s.code === 'Tax')?.chapters || [],
  Cost: CA_CURRICULUM_LEVELS.intermediate.subjects.find(s => s.code === 'Cost')?.chapters || [],
  AuditInter: CA_CURRICULUM_LEVELS.intermediate.subjects.find(s => s.code === 'AuditInter')?.chapters || [],
  FMSM: CA_CURRICULUM_LEVELS.intermediate.subjects.find(s => s.code === 'FMSM')?.chapters || [],
  // CA Final (6 Papers)
  AFM: [
    'Financial Policy and Corporate Strategy',
    'Risk Management',
    'Advanced Capital Budgeting Decisions',
    'Security Analysis',
    'Security Valuation',
    'Portfolio Management',
    'Securitization',
    'Mutual Funds',
    'Derivatives Analysis and Valuation',
    'Foreign Exchange Exposure and Risk Management',
    'International Financial Management',
    'Interest Rate Risk Management',
    'Business Valuation',
    'Mergers, Acquisitions and Corporate Restructuring',
    'Startup Finance'
  ],
  FR: [
    'Applicability of IND AS',
    'Ind AS 16 Property Plant & Equipment',
    'Ind AS 40 Investment Property',
    'Ind AS 38 Intangible Assets',
    'Ind AS 36 Impairment of Assets',
    'Ind AS 105 Non Current Assets Held For Sale',
    'Ind AS 23 Borrowing Costs',
    'Ind AS 2 Inventories',
    'Ind AS 41 Agriculture',
    'Ind AS 20 Accounting for Govt Grants',
    'Ind AS 113 Fair Value Measurement',
    'Ind AS 102 Share Based Payment',
    'Ind AS 116 Leases',
    'IND AS 37 Provisions, Contingent',
    'Ind AS 108 Operating Segments',
    'Analysis of FS',
    'Ind AS 19 Employee Benefits',
    'Financial Instruments',
    'Ind AS 33 Earnings Per Share',
    'Ind AS 34 Interim Financial Reporting',
    'Ind AS 1 Presentation of FS',
    'Ind AS 10 Events After the Reporting',
    'Ind AS 8 Acc Policies Errors',
    'Ind AS 7 Statement of Cash Flows',
    'Ind AS 12 Income Taxes',
    'Ind AS 103 Business Combination',
    'Consolidation',
    'JV & Associates',
    'Ind AS 24 Related Party Disclosures',
    'Ind AS 21 Forex',
    'Ind AS 115 Revenue',
    'Ind AS 101 First Time Adoption',
    'Conceptual Framework',
    'Professional and Ethical Duty of CA',
    'Accounting & Tech'
  ],
  Audit: [
    'Quality Control',
    'General Auditing Principles and Auditors Responsibilities',
    'Audit Planning, Strategy and Execution',
    'Materiality, Risk Assessment and Internal Control',
    'Audit Evidence',
    'Completion and Review',
    'Reporting',
    'Specialised Areas',
    'Related Services',
    'Review of Financial Information',
    'Prospective Financial Information and Other Assurance Services',
    'Digital Auditing & Assurance',
    'Group Audits',
    'Special Features of Audit of Banks & Non-Banking Financial Companies',
    'Overview of Audit of Public Sector Undertakings',
    'Internal Audit',
    'Due Diligence, Investigation & Forensic Audit',
    'Sustainable Development Goals (SDG) & Environment, Social and Governance (ESG) Assurance',
    'Professional Ethics & Liabilities of Auditors'
  ],
  DT: [],
  IDT: [
    'Supply under GST',
    'Charge of GST',
    'Place of Supply',
    'Exemptions from GST',
    'Time of Supply',
    'Value of Supply',
    'Input Tax Credit',
    'Registration',
    'Tax Invoice, Credit & Debit Notes',
    'Accounts and Records; E-way Bill',
    'Payment of Tax',
    'Electronic Commerce Transactions',
    'Returns',
    'Import and Export under GST',
    'Refunds',
    'Job Work',
    'Assessment and Audit',
    'Inspection, Search, Seizure and Arrest',
    'Demands and Recovery',
    'Liability to Pay in Certain Cases',
    'Offences and Penalties',
    'Appeals and Revision',
    'Advance Ruling',
    'Miscellaneous Provisions',
    'Levy of and Exemptions from Customs Duty',
    'Types of Duty',
    'Classification of Imported and Export Goods',
    'Valuation under the Customs Act, 1962',
    'Importation and Exportation of Goods',
    'Warehousing',
    'Customs Refunds',
    'Foreign Trade Policy'
  ],
  IBS: [
    'Financial Reporting',
    'Advanced Financial Management',
    'Auditing',
    'Direct Taxes',
    'Indirect Taxes',
    'Corporate & Economic Laws',
    'SCMPE',
    'Case Scenarios'
  ],
  ...CMA_CHAPTERS_MAP,
};

export const getCanonicalChapterKey = (subId: string, chapterKey: string): string => {
  if (!chapterKey) return chapterKey;
  const trimmed = chapterKey.trim();
  const normSub = ALL_KNOWN_SUBJECT_IDS.find(s => s.toUpperCase() === (subId || '').toUpperCase()) as SubjectId;

  // Clean tags: [FR], [AFM], [Accounts], [CMAInterLaw], etc., and common task prefixes/suffixes
  const cleanTrimmed = trimmed
    .replace(/^\[(?:AFM|FR|AUDIT|DT|IDT|IBS|ACCOUNTS|LAW|MATHSTATS|ECON|ADVACC|CORPLAW|TAX|COST|AUDITINTER|FMSM|CMA[A-Z0-9]+)\]\s*/i, '')
    .replace(/^(?:STUDY|REVISE|READ|PRACTICE|DO)\s*[:\-–]?\s*/i, '')
    .replace(/\s+(?:PRACTICE|QUESTIONS|REVISION|TEST|SESSION|PREP)$/i, '')
    .trim();

  // 0. Exact official chapter name match takes highest priority so distinct chapters of the same subject
  // (e.g., 'Refunds' vs 'Customs Refunds', or 'Risk Management' vs 'Interest Rate Risk Management') never collide
  if (normSub && SUBJECT_CHAPTERS[normSub]) {
    const officialList = SUBJECT_CHAPTERS[normSub];
    const exactRaw = officialList.find(ch => ch.toLowerCase() === trimmed.toLowerCase());
    if (exactRaw) return exactRaw;
    const exactClean = officialList.find(ch => ch.toLowerCase() === cleanTrimmed.toLowerCase());
    if (exactClean) return exactClean;
  }

  if (normSub === 'FR') {
    const frChapters = SUBJECT_CHAPTERS['FR'] || [];
    // 1. Direct Ind AS number matching (require explicit Ind AS / AS prefix or exact bare number)
    const indAsMatch = cleanTrimmed.match(/\b(?:IND\s*AS|IND-AS|AS)\s*(\d{1,3})\b/i) || cleanTrimmed.match(/^(\d{1,3})$/);
    if (indAsMatch) {
      const num = indAsMatch[1];
      const found = frChapters.find(ch => {
        const m = ch.match(/\b(?:IND\s*AS|IND-AS|AS)\s*(\d{1,3})\b/i);
        return m && m[1] === num;
      });
      if (found) return found;
    }
    if (/financial instruments/i.test(cleanTrimmed)) return 'Financial Instruments';
    if (/business combination/i.test(cleanTrimmed)) return 'Ind AS 103 Business Combination';
    if (/consolidation/i.test(cleanTrimmed)) return 'Consolidation';
    if (/jv|associates/i.test(cleanTrimmed)) return 'JV & Associates';
    if (/analysis of fs/i.test(cleanTrimmed)) return 'Analysis of FS';
    if (/conceptual framework/i.test(cleanTrimmed)) return 'Conceptual Framework';
  }

  if (normSub === 'AFM') {
    if (/capital budgeting/i.test(cleanTrimmed)) return 'Advanced Capital Budgeting Decisions';
    if (/forex|foreign exchange/i.test(cleanTrimmed)) return 'Foreign Exchange Exposure and Risk Management';
    if (/portfolio/i.test(cleanTrimmed)) return 'Portfolio Management';
    if (/security valuation/i.test(cleanTrimmed)) return 'Security Valuation';
    if (/security analysis/i.test(cleanTrimmed)) return 'Security Analysis';
    if (/derivative/i.test(cleanTrimmed)) return 'Derivatives Analysis and Valuation';
    if (/mutual fund/i.test(cleanTrimmed)) return 'Mutual Funds';
    if (/business valuation/i.test(cleanTrimmed)) return 'Business Valuation';
    if (/merger|acquisition|corporate restructuring/i.test(cleanTrimmed)) return 'Mergers, Acquisitions and Corporate Restructuring';
    if (/interest rate/i.test(cleanTrimmed)) return 'Interest Rate Risk Management';
    if (/international financial/i.test(cleanTrimmed)) return 'International Financial Management';
    if (/startup/i.test(cleanTrimmed)) return 'Startup Finance';
    if (/securitiz/i.test(cleanTrimmed)) return 'Securitization';
    if (/risk management/i.test(cleanTrimmed)) return 'Risk Management';
    if (/financial policy/i.test(cleanTrimmed)) return 'Financial Policy and Corporate Strategy';
  }

  if (normSub === 'DT') {
    if (/basic concepts/i.test(trimmed)) return 'Basic Concepts';
    if (/exempt income|incomes which do not form part/i.test(trimmed)) return 'Incomes which do not form part of Total Income';
    if (/pgbp|profits and gains/i.test(trimmed)) return 'Profits and Gains of Business or Profession';
    if (/capital gains/i.test(trimmed)) return 'Capital Gains';
    if (/other sources|ifos/i.test(trimmed)) return 'Income from Other Sources';
    if (/other persons|clubbing/i.test(trimmed)) return 'Income of Other Persons included in Assessee\'s Total Income';
    if (/set.?off|carry forward|aggregation/i.test(trimmed)) return 'Aggregation of Income, Set Off or Carry Forward of Losses';
    if (/deductions from gross|chapter vi-a/i.test(trimmed)) return 'Deductions from Gross Total Income';
    if (/various entities|miscellaneous entities|partnership|corporate entities/i.test(trimmed)) return 'Assessment of Various Entities';
    if (/trusts|institutions|political parties/i.test(trimmed)) return 'Assessment of Trusts and Institutions, Political Parties and Other Special Entities';
    if (/tax planning|tax avoidance|gaar/i.test(trimmed)) return 'Tax Planning, Tax Avoidance and Tax Evasion';
    if (/digital transactions|equalisation/i.test(trimmed)) return 'Taxation of Digital Transactions';
    if (/deduction.*collection|tds|tcs|recovery of tax|advance tax/i.test(trimmed)) return 'Deduction, Collection and Recovery of Tax';
    if (/income tax authorities/i.test(trimmed)) return 'Income Tax Authorities';
    if (/assessment procedure/i.test(trimmed)) return 'Assessment Procedure';
    if (/appeals and revision|settlement of cases/i.test(trimmed)) return 'Appeals and Revision';
    if (/dispute resolution/i.test(trimmed)) return 'Dispute Resolution';
    if (/miscellaneous provisions/i.test(trimmed)) return 'Miscellaneous Provisions';
    if (/unethical tax practices|penalties.*offences/i.test(trimmed)) return 'Provisions to Counteract Unethical Tax Practices';
    if (/tax audit/i.test(trimmed)) return 'Tax Audit and Ethical Compliances';
    if (/non.?resident/i.test(trimmed)) return 'Non Resident Taxation';
    if (/double taxation relief|dtaa/i.test(trimmed)) return 'Double Taxation Relief';
    if (/advance ruling/i.test(trimmed)) return 'Advance Rulings';
    if (/transfer pricing/i.test(trimmed)) return 'Transfer Pricing';
    if (/beps/i.test(trimmed)) return 'Fundamentals Of Beps';
    if (/tax treaties/i.test(trimmed)) return 'Application And Interpretation Of Tax Treaties';
    if (/model tax convention/i.test(trimmed)) return 'Overview Of Model Tax Conventions';
    if (/latest developments/i.test(trimmed)) return 'Latest Developments In International Taxation';
  }
  if (normSub === 'IDT') {
    if (trimmed === 'Customs Refund' || trimmed === 'Customs refund') return 'Customs Refunds';
    if (/supply under gst.*reverse charge/i.test(trimmed)) return 'Supply under GST';
    if (/place.*time.*valuation/i.test(trimmed)) return 'Place of Supply';
    if (/input tax credit.*apportionment/i.test(trimmed)) return 'Input Tax Credit';
    if (/registration.*tax invoice.*credit note/i.test(trimmed)) return 'Registration';
    if (/e-way bill.*accounts.*records/i.test(trimmed)) return 'Accounts and Records; E-way Bill';
    if (/payment of taxes.*electronic ledgers/i.test(trimmed)) return 'Payment of Tax';
    if (/returns.*assessment.*audit/i.test(trimmed)) return 'Returns';
    if (/gst refund.*export of services/i.test(trimmed)) return 'Refunds';
    if (/inspection.*search.*seizure/i.test(trimmed)) return 'Inspection, Search, Seizure and Arrest';
    if (/demand assessments.*recovery.*penalties/i.test(trimmed)) return 'Demands and Recovery';
    if (/appeals.*revisionary.*advance ruling/i.test(trimmed)) return 'Appeals and Revision';
    if (/customs importation.*warehousing.*valuation/i.test(trimmed)) return 'Importation and Exportation of Goods';
    if (/customs duty rates.*exemptions.*foreign trade/i.test(trimmed)) return 'Levy of and Exemptions from Customs Duty';
  }
  if (normSub === 'Audit') {
    if (/quality control/i.test(trimmed)) return 'Quality Control';
    if (/general auditing principles/i.test(trimmed)) return 'General Auditing Principles and Auditors Responsibilities';
    if (/audit planning/i.test(trimmed) || /audit strategy/i.test(trimmed) || /planning.*execution/i.test(trimmed)) return 'Audit Planning, Strategy and Execution';
    if (/materiality/i.test(trimmed) || /risk assessment/i.test(trimmed)) return 'Materiality, Risk Assessment and Internal Control';
    if (/audit evidence/i.test(trimmed)) return 'Audit Evidence';
    if (/completion/i.test(trimmed)) return 'Completion and Review';
    if (/^reporting$/i.test(trimmed) || /caro/i.test(trimmed) || /reporting frameworks/i.test(trimmed)) return 'Reporting';
    if (/speciali[sz]ed/i.test(trimmed)) return 'Specialised Areas';
    if (/related services/i.test(trimmed)) return 'Related Services';
    if (/review of financial/i.test(trimmed)) return 'Review of Financial Information';
    if (/prospective/i.test(trimmed)) return 'Prospective Financial Information and Other Assurance Services';
    if (!/digital\s*study\s*block/i.test(trimmed) && (/digital\s*auditing|automated/i.test(trimmed) || /^digital$/i.test(cleanTrimmed))) return 'Digital Auditing & Assurance';
    if (/group audit/i.test(trimmed)) return 'Group Audits';
    if (/bank|nbfc/i.test(trimmed)) return 'Special Features of Audit of Banks & Non-Banking Financial Companies';
    if (/public sector|psu|insurance/i.test(trimmed)) return 'Overview of Audit of Public Sector Undertakings';
    if (/internal audit/i.test(trimmed)) return 'Internal Audit';
    if (/due diligence|forensic/i.test(trimmed)) return 'Due Diligence, Investigation & Forensic Audit';
    if (/sustainable|esg|sdg/i.test(trimmed)) return 'Sustainable Development Goals (SDG) & Environment, Social and Governance (ESG) Assurance';
    if (/ethics/i.test(trimmed)) return 'Professional Ethics & Liabilities of Auditors';
  }
  if (normSub === 'IBS') {
    if (/financial reporting|\bfr\b/i.test(cleanTrimmed)) return 'Financial Reporting';
    if (/advanced financial management|\bafm\b|valuation|mergers/i.test(cleanTrimmed)) return 'Advanced Financial Management';
    if (/auditing|\baudit\b/i.test(cleanTrimmed)) return 'Auditing';
    if (/direct tax|\bdt\b|international tax/i.test(cleanTrimmed)) return 'Direct Taxes';
    if (/indirect tax|\bidt\b|gst|customs|ftp/i.test(cleanTrimmed)) return 'Indirect Taxes';
    if (/corporate.*economic.*law|fema|insolvency|\blaw\b/i.test(cleanTrimmed)) return 'Corporate & Economic Laws';
    if (/scmpe|strategic cost/i.test(cleanTrimmed)) return 'SCMPE';
    if (/case scenario|case study|multi-?disciplinary/i.test(cleanTrimmed)) return 'Case Scenarios';
  }
  // Generic fallback: match against official SUBJECT_CHAPTERS list case-insensitively
  if (normSub && SUBJECT_CHAPTERS[normSub]) {
    const list = SUBJECT_CHAPTERS[normSub];
    const directMatch = list.find(ch => ch.toLowerCase() === trimmed.toLowerCase());
    if (directMatch) return directMatch;

    const directCleanMatch = list.find(ch => ch.toLowerCase() === cleanTrimmed.toLowerCase());
    if (directCleanMatch) return directCleanMatch;

    // Partial inclusion match — sort longest chapter names first and guard short ambiguous names
    const cleanLower = cleanTrimmed.toLowerCase();
    const ambiguousShort = new Set(['refunds', 'risk management', 'reporting', 'returns', 'registration']);
    const sortedList = [...list].sort((a, b) => b.length - a.length);
    const partialMatch = sortedList.find(ch => {
      const chLow = ch.toLowerCase();
      if (chLow === cleanLower) return true;
      if (ambiguousShort.has(chLow) || ambiguousShort.has(cleanLower)) return false;
      return chLow.includes(cleanLower) || (cleanLower.length > 5 && cleanLower.includes(chLow));
    });
    if (partialMatch) return partialMatch;
  }
  return chapterKey;
};

export interface ChapterRevisionState {
  completed: boolean;
  hours: string;
  completedAt?: string;
  isManualDateOverride?: boolean;
  skipped?: boolean;
  manualSkip?: boolean;
  plannedMinutes?: number;
  partiallyDone?: boolean;
  statusTag?: 'completed' | 'partially_done' | 'skipped';
}

export interface RevisionPlannerSubjectData {
  subjectId: SubjectId;
  revisionsCount: number;
  chapters: Record<string, Record<string, ChapterRevisionState>>;
}

export const toIsoLocalDate = (dateOrTimestamp?: string | null): string | null => {
  if (!dateOrTimestamp) return null;
  const trimmed = String(dateOrTimestamp).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  try {
    const d = new Date(trimmed);
    if (!isNaN(d.getTime())) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  } catch (e) {}
  return null;
};

/**
 * Extracts the latest study log date (YYYY-MM-DD) for a given (subjectId, chapterName, revKey).
 * Checks `practca_revision_planner_logs` first, then `practca_focus_sessions` as secondary source,
 * and falls back to `fallbackDateStr` or today's date only if no logs exist.
 */
export const resolveLatestLogCompletionDate = (
  subjectId: SubjectId | string,
  chapterName: string,
  revKey: string,
  logsOverride?: any[],
  fallbackDateStr?: string
): string => {
  const normSub = String(subjectId || '').trim().toUpperCase();
  const canonicalChapter = getCanonicalChapterKey(normSub, chapterName);
  const subLevel = getLevelForSubject(normSub) || getSelectedCALevel();

  // 1. Primary source: Revision Planner logs (`practca_revision_planner_logs`)
  let revLogs: any[] = [];
  if (Array.isArray(logsOverride)) {
    revLogs = logsOverride;
  } else {
    try {
      const raw = localStorage.getItem(getLevelScopedKey('practca_revision_planner_logs', subLevel));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) revLogs = parsed;
      }
    } catch (e) {}
  }

  const matchingRevLogs = revLogs.filter(l => {
    if (!l || String(l.subjectId || '').trim().toUpperCase() !== normSub) return false;
    const logCanon = getCanonicalChapterKey(normSub, l.chapterName || '');
    if (logCanon !== canonicalChapter) return false;
    const lKey = String(l.revKey || l.revisionNumber || '').trim();
    return lKey === revKey;
  });

  if (matchingRevLogs.length > 0) {
    const sorted = [...matchingRevLogs].sort((a, b) => {
      const tA = new Date(a.timestamp || 0).getTime() || 0;
      const tB = new Date(b.timestamp || 0).getTime() || 0;
      return tB - tA;
    });
    const latestIso = toIsoLocalDate(sorted[0]?.timestamp);
    if (latestIso) return latestIso;
  }

  // 2. Secondary source: Focus Sessions (`practca_focus_sessions`)
  try {
    const rawFocus = localStorage.getItem(getLevelScopedKey('practca_focus_sessions', subLevel));
    if (rawFocus) {
      const focusList = JSON.parse(rawFocus);
      if (Array.isArray(focusList)) {
        const matchingFocus = focusList.filter(s => {
          if (!s || (s.sessionType && s.sessionType !== 'work')) return false;
          if (String(s.subjectId || '').trim().toUpperCase() !== normSub) return false;
          const sChap = getCanonicalChapterKey(normSub, s.chapterName || s.description || '');
          if (sChap !== canonicalChapter) return false;
          if (s.revKey) return s.revKey === revKey;
          if (revKey === 'baseline' && s.relevance === 'General') return true;
          if (revKey === 'rev1.5' && s.relevance === 'Final Revision') return true;
          if (revKey === 'rev1' && (!s.relevance || s.relevance === 'Revision')) return true;
          return false;
        });
        if (matchingFocus.length > 0) {
          const sortedFocus = [...matchingFocus].sort((a, b) => {
            const tA = new Date(a.timestamp || 0).getTime() || 0;
            const tB = new Date(b.timestamp || 0).getTime() || 0;
            return tB - tA;
          });
          const latestFocusIso = toIsoLocalDate(sortedFocus[0]?.timestamp);
          if (latestFocusIso) return latestFocusIso;
        }
      }
    }
  } catch (e) {}

  return toIsoLocalDate(fallbackDateStr) || getSystemLocalDateString();
};

export const getSubjectDynamicRevKeys = (revisionsCount: number): string[] => {
  const safeCount = Math.max(1, Math.min(10, Math.round(revisionsCount || 1)));
  return Array.from({ length: safeCount }, (_, idx) => `rev${idx + 1}`);
};

export const getSubjectAllStageKeys = (revisionsCount: number): string[] => {
  return ['baseline', ...getSubjectDynamicRevKeys(revisionsCount), 'rev1.5'];
};

export const getStageVisualMeta = (stageKey: string) => {
  const neutralStageTheme = {
    textColor: 'text-slate-200',
    barBg: 'bg-emerald-500',
    headerBorderBg: 'border-slate-800 bg-slate-900/70 text-slate-200',
    subHeaderColor: 'border-slate-800 text-slate-400',
    pillActive: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    filterStyle: 'border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200',
    drawerCard: 'border-slate-800 bg-slate-900/40',
    modalBadge: 'bg-slate-800 text-slate-300 border-slate-700',
    pdfColors: { accent: '#10b981', bg: '#f8fafc', border: '#cbd5e1' },
    containerStyle: {
      leftBorder: 'border-l border-l-slate-800/80',
      doneBox: 'border-emerald-500/30 bg-emerald-950/20',
      pendingBox: 'border-slate-800/70 bg-slate-900/30 hover:border-slate-700/80',
      tagText: 'text-slate-400'
    }
  };

  if (stageKey === 'baseline') {
    return {
      key: 'baseline',
      short: 'BL',
      label: 'Baseline',
      headerTitle: 'Baseline',
      statusHeader: 'Status',
      hrsHeader: 'Hrs',
      ...neutralStageTheme
    };
  }

  if (stageKey === 'rev1.5') {
    return {
      key: 'rev1.5',
      short: '1.5D',
      label: '1.5D Boost',
      headerTitle: '1.5D Boost',
      statusHeader: 'Status',
      hrsHeader: 'Hrs',
      ...neutralStageTheme
    };
  }

  const revNum = Math.max(1, parseInt(stageKey.replace(/^rev/i, ''), 10) || 1);
  return {
    key: `rev${revNum}`,
    short: `R${revNum}`,
    label: `Revision ${revNum}`,
    headerTitle: `Revision ${revNum}`,
    statusHeader: `Status`,
    hrsHeader: `Hrs`,
    ...neutralStageTheme
  };
};

/**
 * Computes the whole-subject revision column count (R1..RN, min 1) based on the number of times
 * targets/chapters of that subject are added to non-1.5D Roadmap Milestones, while preserving
 * any higher revision column that already has completed status or study hours/logs.
 */
export const computeSubjectMilestoneRevisionCount = (
  subjectId: SubjectId,
  subjectChaptersState?: Record<string, Record<string, ChapterRevisionState>>,
  logsOverride?: any[]
): number => {
  const officialChapters = SUBJECT_CHAPTERS[subjectId] || [];
  const subLevel = getLevelForSubject(subjectId) || getSelectedCALevel();
  const chapterMilestoneAppearances: Record<string, number> = {};
  officialChapters.forEach(ch => {
    chapterMilestoneAppearances[ch] = 0;
  });

  // 1. Count chapter appearances across Roadmap Milestones (`practca_roadmap_user_checkpoints`)
  try {
    const rawCp =
      localStorage.getItem(getLevelScopedKey('practca_roadmap_user_checkpoints', subLevel)) ||
      localStorage.getItem(getLevelScopedKey('practca_roadmap_checkpoints_v3', subLevel));
    if (rawCp) {
      const checkpoints = JSON.parse(rawCp);
      if (Array.isArray(checkpoints)) {
        checkpoints.forEach((cp: any) => {
          if (!cp) return;
          const cycleStr = String(cp.revisionCycle || '');
          const titleStr = String(cp.customTitle || '');
          if (
            /mock\s*exam/i.test(cycleStr) ||
            /baseline/i.test(cycleStr) ||
            /\b(1\.5|final\s*sprint|final\s*boost|final\s*revision)\b/i.test(cycleStr) ||
            /\b(1\.5\s*day|1\.5d|final\s*boost)\b/i.test(titleStr)
          ) {
            return;
          }

          const cpSub = String(cp.subjectId || '').trim().toUpperCase();
          if (cpSub === subjectId.toUpperCase()) {
            const selected = Array.isArray(cp.selectedChapters) && cp.selectedChapters.length > 0
              ? cp.selectedChapters
              : officialChapters;
            const seenInThisMilestone = new Set<string>();
            selected.forEach((rawCh: string) => {
              const canon = getCanonicalChapterKey(subjectId, rawCh);
              if (officialChapters.includes(canon)) {
                seenInThisMilestone.add(canon);
              }
            });
            if (seenInThisMilestone.size === 0) {
              officialChapters.forEach(ch => {
                chapterMilestoneAppearances[ch] = (chapterMilestoneAppearances[ch] || 0) + 1;
              });
            } else {
              seenInThisMilestone.forEach(ch => {
                chapterMilestoneAppearances[ch] = (chapterMilestoneAppearances[ch] || 0) + 1;
              });
            }
          } else if (cpSub === 'CUSTOM' && Array.isArray(cp.selectedChapters)) {
            const seenInCustom = new Set<string>();
            cp.selectedChapters.forEach((rawCh: string) => {
              const bMatch = String(rawCh).match(/^\[\s*(AFM|FR|Audit|DT|IDT|IBS|Accounts|Law|MathStats|Econ|AdvAcc|CorpLaw|Tax|Cost|AuditInter|FMSM|CMA[A-Za-z0-9]+)\s*\]/i);
              if (bMatch && bMatch[1].toUpperCase() === subjectId.toUpperCase()) {
                const canon = getCanonicalChapterKey(subjectId, rawCh);
                if (officialChapters.includes(canon)) {
                  seenInCustom.add(canon);
                }
              }
            });
            seenInCustom.forEach(ch => {
              chapterMilestoneAppearances[ch] = (chapterMilestoneAppearances[ch] || 0) + 1;
            });
          }
        });
      }
    }
  } catch (e) {}

  // 2. Also check tasks added to milestones in `practca_local_tasks` / `practca_cached_cloud_tasks`
  let maxFromMilestoneTasks = 0;
  try {
    const rawTasks =
      localStorage.getItem(getLevelScopedKey('practca_local_tasks', subLevel)) ||
      localStorage.getItem(getLevelScopedKey('practca_cached_cloud_tasks', subLevel));
    if (rawTasks) {
      const taskList = JSON.parse(rawTasks);
      if (Array.isArray(taskList)) {
        const chapterDistinctMilestones: Record<string, Set<string>> = {};
        taskList.forEach((t: any) => {
          if (!t) return;
          let tSub = String(t.subjectCode || '').trim().toUpperCase();
          if (!tSub && typeof t.title === 'string') {
            const m = t.title.match(/\[\s*(AFM|FR|Audit|DT|IDT|IBS|Accounts|Law|MathStats|Econ|AdvAcc|CorpLaw|Tax|Cost|AuditInter|FMSM|CMA[A-Za-z0-9]+)\s*\]/i);
            if (m) tSub = m[1].toUpperCase();
          }
          if (tSub !== subjectId.toUpperCase()) return;

          if (typeof t.revKey === 'string' && /^rev(\d+)$/i.test(t.revKey)) {
            const rNum = parseInt(t.revKey.replace(/^rev/i, ''), 10);
            if (!isNaN(rNum) && rNum > maxFromMilestoneTasks) {
              maxFromMilestoneTasks = rNum;
            }
          }

          const msId = t.milestoneId || (typeof t.notes === 'string' && t.notes.match(/MilestoneId:\s*([^\n\r]+)/i)?.[1]?.trim());
          if (msId && t.relevance !== 'General' && t.relevance !== 'Final Revision' && t.revKey !== 'baseline' && t.revKey !== 'rev1.5') {
            const rawChap = t.chapterName || t.cleanTitle || t.title || '';
            const canon = getCanonicalChapterKey(subjectId, rawChap);
            if (officialChapters.includes(canon)) {
              if (!chapterDistinctMilestones[canon]) chapterDistinctMilestones[canon] = new Set();
              chapterDistinctMilestones[canon].add(msId);
            }
          }
        });
        Object.values(chapterDistinctMilestones).forEach(set => {
          if (set.size > maxFromMilestoneTasks) {
            maxFromMilestoneTasks = set.size;
          }
        });
      }
    }
  } catch (e) {}

  // 3. Preserve any higher revision cycle (revN) that already has actual completion or logged hours
  let maxPopulatedRevNum = 0;
  if (subjectChaptersState) {
    Object.values(subjectChaptersState).forEach(chapCycles => {
      if (!chapCycles || typeof chapCycles !== 'object') return;
      Object.entries(chapCycles).forEach(([rk, st]) => {
        const m = rk.match(/^rev(\d+)$/i);
        if (m && st && (st.completed || (parseFloat(st.hours || '0') || 0) > 0)) {
          const n = parseInt(m[1], 10);
          if (!isNaN(n) && n > maxPopulatedRevNum) {
            maxPopulatedRevNum = n;
          }
        }
      });
    });
  }

  let logsToCheck: any[] = [];
  if (Array.isArray(logsOverride)) {
    logsToCheck = logsOverride;
  } else {
    try {
      const rawLogs = localStorage.getItem(getLevelScopedKey('practca_revision_planner_logs', subLevel));
      if (rawLogs) {
        const parsed = JSON.parse(rawLogs);
        if (Array.isArray(parsed)) logsToCheck = parsed;
      }
    } catch (e) {}
  }

  logsToCheck.forEach(l => {
    if (!l || String(l.subjectId || '').toUpperCase() !== subjectId.toUpperCase()) return;
    const m = String(l.revKey || '').match(/^rev(\d+)$/i);
    if (m && (l.durationMinutes || 0) > 0) {
      const n = parseInt(m[1], 10);
      if (!isNaN(n) && n > maxPopulatedRevNum) {
        maxPopulatedRevNum = n;
      }
    }
  });

  const maxFromCheckpoints = Math.max(0, ...Object.values(chapterMilestoneAppearances));

  let explicitCount: number | null = null;
  try {
    const rawExp = typeof window !== 'undefined' ? localStorage.getItem(getLevelScopedKey(`practca_revision_count_${subjectId}`, subLevel)) : null;
    if (rawExp) {
      const parsed = parseInt(rawExp, 10);
      if (!isNaN(parsed) && parsed >= 1) {
        explicitCount = parsed;
      }
    }
  } catch (e) {}

  if (explicitCount !== null) {
    return Math.min(10, Math.max(explicitCount, maxPopulatedRevNum));
  }

  const computed = Math.max(1, maxFromCheckpoints, maxFromMilestoneTasks, maxPopulatedRevNum);
  return Math.min(10, computed);
};
