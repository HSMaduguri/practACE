/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  ChapterSummary,
  FormulaItem,
  StatutorySection,
  LimitRateItem,
  QuizQuestionItem,
  GeneralQuestion,
} from '../types.ts';
import type { ProspectusPdfRef } from './intermediateSyllabusData.ts';

export const CMA_INTER_TAX_PROSPECTUS_PDFS: ProspectusPdfRef[] = [
  {
    label: 'Section A: Direct Taxation (50% Weightage — Modules 1–3)',
    url: '/assets/aistudio/P7A_0904_2026_800b2d3d.pdf',
    marks: '50 Marks',
    pages: 'ICMAI Study Notes (Feb 2026 Ed.) · Pages 1–586',
  },
  {
    label: 'Section B: Indirect Taxation (50% Weightage — Modules 4–6)',
    url: '/assets/aistudio/P7B_0904_2026_9d209096.pdf',
    marks: '50 Marks',
    pages: 'ICMAI Study Notes (Feb 2026 Ed.) · Pages 1–396',
  },
];

export const CMA_INTER_TAX_CHAPTERS: string[] = [
  // SECTION A: DIRECT TAXATION (50% Weightage)
  // Module 1: Basics of Income Tax Act (10%)
  '1.1 Basic Concepts, Basis of Charge and Capital & Revenue Receipts',
  '1.2 Residential Status and Scope of Total Income',
  '1.3 Agricultural Income',
  '1.4 Income which do not form part of Total Income',
  // Module 2: Heads of Income (25%)
  '2.1 Salaries',
  '2.2 Income from House Property',
  '2.3 Profits and Gains of Business or Profession (incl. Tax Audit u/s 44AB & Sec 43A/43B/43AA/44AD/44ADA/44AE)',
  '2.4 Capital Gains',
  '2.5 Income from Other Sources',
  // Module 3: Total Income and Tax Liability of Individuals & HUF (15%)
  '3.1 Clubbing of Income (Income of Other Person included in Assessee Total Income)',
  '3.2 Set off and Carry Forward of Losses',
  '3.3 Deductions, Rebate and Relief',
  '3.4 Taxation of Individual (including AMT, excluding Non-resident) & HUF',
  '3.5 Advance Tax',
  '3.6 Tax Deducted at Source & Tax Collected at Source (excluding Non-resident)',
  '3.7 Filing of Return of Income',
  '3.8 PAN',
  '3.9 Self-Assessment & Intimation',
  // SECTION B: INDIRECT TAXATION (50% Weightage)
  // Module 4: Concept of Indirect Taxes (5%)
  '4.1 Concept and Features of Indirect Taxes',
  '4.2 Difference between Direct and Indirect Taxes',
  '4.3 Background of erstwhile Indirect Taxes (Central Excise, VAT etc.)',
  '4.4 Constitutional Validity of GST',
  // Module 5: Goods and Services Tax (GST) Laws (35%)
  '5.1 Introduction to GST Law',
  '5.2 Levy and Collection of CGST and IGST',
  '5.3 Basic concepts of Time, Place and Value of Supply',
  '5.4 Input Tax Credit',
  '5.5 Computation of GST Liability',
  '5.6 Registration',
  '5.7 Tax Invoice – Electronic Way Bill',
  '5.8 Returns and Payment of Taxes',
  // Module 6: Customs Act & Rules (10%)
  '6.1 Customs Act – Basic Concepts and Definitions',
  '6.2 Types of Duties',
  '6.3 Valuation Rules',
  '6.4 Computation of Assessable Value and Duties',
];

export const CMA_INTER_TAX_CHAPTER_SUMMARIES: ChapterSummary[] = [
  // =========================================================================
  // MODULE 1: BASICS OF INCOME TAX ACT (10% Weightage)
  // =========================================================================
  {
    chapterName: '1.1 Basic Concepts, Basis of Charge and Capital & Revenue Receipts',
    keyPrinciples: [
      {
        title: 'Constitutional Competence, Sources of Law & Definitions (Sec 2 & Sec 4)',
        description:
          '(1) Article 265 mandates no tax shall be levied/collected except by authority of law; Entry 82 (Union List) empowers Parliament to tax non-agricultural income, while Entry 46 (State List) covers agricultural income; (2) Sec 2(31) defines 7 Persons: Individual, HUF, Company, Firm (incl. LLP), AOP/BOI, Local Authority, and Artificial Juridical Person (AJP); (3) Sec 4 charges Income-tax on Total Income of Previous Year (PY) in the Assessment Year (AY 2026-27 for PY 2025-26); (4) Sec 295 empowers CBDT to frame Rules, and Sec 119 circulars bind authorities (not assessees).',
        exception:
          'Five Accelerated Assessment exceptions where PY income is taxed in the SAME PY: Sec 172 (Shipping business of Non-Resident — 7.5% of freight), Sec 174 (Persons leaving India), Sec 174A (AOP/BOI/AJP formed for particular event), Sec 175 (Transfer of property to avoid tax), and Sec 176 (Discontinued business — discretionary).',
        example:
          'Total Income is rounded off to nearest ₹10 u/s 288A, and Net Tax Payable/Refundable is rounded off to nearest ₹10 u/s 288B.',
      },
      {
        title: 'Capital vs Revenue Receipts & Diversion vs Application of Income',
        description:
          '(1) Revenue Receipts (e.g., trading profits, compensation for loss of income/agency termination u/s 28(ii)) are generally taxable unless exempt, whereas Capital Receipts (e.g., compensation for sterilisation of profit-earning source, sale of fixed capital) are non-taxable unless specifically brought under Capital Gains (Sec 45) or Sec 28(va) non-compete fees; (2) Diversion of income by overriding title at source is NOT taxable in the hands of the recipient, whereas Application of income after earning IS taxable.',
        exception:
          'Cash Subsidy/Grant from Government (other than subsidy reducing actual cost u/s 43(1) Explanation 10 or LPG subsidy in individual bank account) is expressly included in "Income" u/s 2(24)(xviii).',
        example:
          'A statutory charge on estate revenue for widow maintenance is diversion by overriding title (deductible); voluntary remittance to parents out of salary is application of income (not deductible).',
      },
    ],
    visualBreakdown: {
      title: 'Paper 7 (DITX) — ICMAI Syllabus 2022 Structure & Module Weightage',
      type: 'table',
      headers: ['Section & Module', 'Module Title', 'Weightage', 'Governing Legislation'],
      rows: [
        ['Section A · Module 1', 'Basics of Income Tax Act (1.1–1.4)', '10%', 'Income-tax Act, 1961 (Ch I–III)'],
        ['Section A · Module 2', 'Heads of Income (2.1–2.5)', '25%', 'Income-tax Act, 1961 (Ch IV)'],
        ['Section A · Module 3', 'Total Income & Tax Liability of Individuals & HUF (3.1–3.9)', '15%', 'Income-tax Act, 1961 (Ch V, VI, VIA, XIV, XVII)'],
        ['Section B · Module 4', 'Concept of Indirect Taxes (4.1–4.4)', '5%', 'Constitution (101st Amendment) & Indirect Tax Principles'],
        ['Section B · Module 5', 'Goods and Services Tax (GST) Laws (5.1–5.8)', '35%', 'CGST Act, 2017 & IGST Act, 2017'],
        ['Section B · Module 6', 'Customs Act & Rules (6.1–6.4)', '10%', 'Customs Act, 1962 & Customs Tariff Act, 1975'],
      ],
    },
  },
  {
    chapterName: '1.2 Residential Status and Scope of Total Income',
    keyPrinciples: [
      {
        title: 'Individual Residential Status Tests (Sec 6(1), Sec 6(1A) & Sec 6(6))',
        description:
          '(1) Basic Conditions u/s 6(1): Resident if in India for >= 182 days in PY, OR >= 60 days in PY AND >= 365 days in 4 preceding PYs; (2) 60-day limb replaced by 182 days for: (a) Indian citizen leaving India for employment outside India or as crew member of Indian ship, and (b) Indian citizen/PIO on visit to India (120 days + 365 days if Indian-source income > ₹15 Lakhs, yielding RNOR); (3) ROR requires BOTH Additional Conditions u/s 6(6): Resident in >= 2 of 10 preceding PYs AND stay >= 730 days in 7 preceding PYs.',
        exception:
          'Sec 6(1A) Deemed Resident: An Indian citizen with Total Income (other than foreign sources) > ₹15 Lakhs who is not liable to tax in any other country/territory by domicile/residence is deemed RNOR regardless of zero stay in India.',
        example:
          'Both date of departure and date of arrival in India are counted as days spent in India while computing stay.',
      },
      {
        title: 'Non-Individual Residency & Sec 5 / Sec 9 Scope of Total Income',
        description:
          '(1) HUF/Firm/AOP: Resident unless control and management of affairs is situated WHOLLY outside India (HUF is ROR if Karta satisfies both Sec 6(6) conditions); (2) Company u/s 6(3): Resident if Indian Company OR Place of Effective Management (POEM) in that year is in India; (3) Sec 5 Scope: ROR = Global income taxable; RNOR = Indian income + foreign business/profession controlled from India; NR = Only income received/deemed received or accruing/arising/deemed to accrue u/s 9 in India.',
        exception:
          'Past untaxed foreign income remitted to India in the current PY is NEVER taxable in India for any category (ROR, RNOR, or NR) since first receipt occurred outside India.',
        example:
          'Sec 9(1)(viii): Gift of money/property located in India by a Resident to a Non-Resident outside India is deemed to accrue or arise in India.',
      },
    ],
    visualBreakdown: {
      title: 'Sec 5 Incidence of Tax Matrix (ROR vs RNOR vs Non-Resident)',
      type: 'table',
      headers: ['Nature of Income', 'ROR', 'RNOR', 'Non-Resident'],
      rows: [
        ['Income received or deemed to be received in India', 'Taxable', 'Taxable', 'Taxable'],
        ['Income accruing/arising or deemed u/s 9 to accrue in India', 'Taxable', 'Taxable', 'Taxable'],
        ['Foreign business income controlled from India / Profession set up in India', 'Taxable', 'Taxable', 'Not Taxable'],
        ['Other foreign income (accruing & received outside India)', 'Taxable', 'Not Taxable', 'Not Taxable'],
        ['Past untaxed foreign income remitted to India during PY', 'Not Taxable', 'Not Taxable', 'Not Taxable'],
      ],
    },
  },
  {
    chapterName: '1.3 Agricultural Income',
    keyPrinciples: [
      {
        title: 'Definition u/s 2(1A), Exemption u/s 10(1) & Composite Agro-Business Split Rules',
        description:
          '(1) Agricultural Income u/s 2(1A) covers: Rent/revenue from land situated in India used for agricultural purposes; income from agriculture or basic/subsequent operations by cultivator; and income from farm house subject to conditions; (2) Sec 10(1) exempts Indian agricultural income completely from Central Income-tax; (3) Composite income from growing & manufacturing in India is bifurcated using Rules 7, 7A, 7B, and 8.',
        exception:
          'Capital Gains on compulsory acquisition of urban agricultural land is exempt u/s 10(37) for Individuals/HUF if used for agriculture in preceding 2 years; rural agricultural land is NOT a capital asset u/s 2(14)(iii).',
        example:
          'Income from agricultural land situated OUTSIDE India (e.g., Nepal or Sri Lanka) is NOT exempt u/s 10(1) and is taxable under Income from Other Sources.',
      },
      {
        title: 'Partial Integration of Agricultural Income (Rate Purpose)',
        description:
          '(1) Applies ONLY to Individual, HUF, AOP, BOI, and AJP when BOTH triggers hold: Net Agricultural Income > ₹5,000 AND Non-Agricultural Total Income exceeds Basic Exemption Limit (₹4,00,000 under Sec 115BAC(1A); ₹2.5L/₹3L/₹5L under Old Regime); (2) Step 1: Compute tax on (Non-Agri Income + Net Agri Income); (3) Step 2: Compute tax on (Basic Exemption Limit + Net Agri Income); (4) Step 3: Tax before 87A/Cess = Step 1 − Step 2.',
        exception:
          'Partial Integration does NOT apply to Firms, Companies, LLPs, or Co-operative Societies, nor when Non-Agricultural Income is <= Basic Exemption Limit.',
        example:
          'If Individual (Age 35, 115BAC) has Non-Agri Income ₹11,00,000 and Net Agri Income ₹1,50,000: Step 1 Tax on ₹12.5L − Step 2 Tax on ₹5.5L (₹4L + ₹1.5L); 87A rebate applies as Total Non-Agri Income <= ₹12,00,000.',
      },
    ],
    visualBreakdown: {
      title: 'Income-Tax Rules 7A, 7B & 8 — Composite Agricultural & Business Income Split',
      type: 'table',
      headers: ['Rule', 'Crop / Composite Activity', 'Agricultural Income (Exempt u/s 10(1))', 'Business Income (Taxable u/s 28)'],
      rows: [
        ['Rule 8', 'Growing & Manufacturing Tea in India', '60%', '40%'],
        ['Rule 7A', 'Growing & Manufacturing Rubber (latex/cenex) in India', '65%', '35%'],
        ['Rule 7B(1)', 'Coffee grown and cured by seller in India', '75%', '25%'],
        ['Rule 7B(1A)', 'Coffee grown, cured, roasted and grounded by seller in India', '60%', '40%'],
        ['Rule 7', 'Other crops (e.g., sugarcane -> sugar) used as raw material', 'Market value of agricultural produce', 'Net Sale − Market Value − Mfg Expenses'],
      ],
    },
  },
  {
    chapterName: '1.4 Income which do not form part of Total Income',
    keyPrinciples: [
      {
        title: 'Key Exempt Incomes u/s 10 & Sec 14A Disallowance Principle',
        description:
          '(1) Sec 10(2): Share of income received by a member from HUF; (2) Sec 10(2A): Share of profit from Partnership Firm/LLP in partner’s hands; (3) Sec 10(4)/(4B): Interest on NRE A/c for person resident outside India under FEMA; (4) Sec 10(11)/(12)/(12A)/(12B): PPF interest/withdrawal, RPF withdrawal (subject to >=5 yrs continuous service), NPS closure withdrawal (60% exempt u/s 10(12A)), partial NPS withdrawal (25% of employee contribution u/s 10(12B)); (5) Sec 10(10D): Life Insurance maturity proceeds (subject to 10%/15%/20% premium cap & ₹5 Lakh aggregate annual premium cap for policies issued on/after 01.04.2023; ULIP cap ₹2.5L); (6) Sec 10(16) Scholarships; Sec 10(17A) Govt Awards.',
        exception:
          'Sec 14A mandates that expenditure incurred in relation to earning exempt income is disallowed even if no exempt income actually materialised during the PY.',
        example:
          'Sukanya Samriddhi Account interest and withdrawals are 100% exempt u/s 10(11A); Agniveer Corpus Fund payments u/s 10(12C) are also 100% exempt.',
      },
    ],
  },

  // =========================================================================
  // MODULE 2: HEADS OF INCOME (25% Weightage)
  // =========================================================================
  {
    chapterName: '2.1 Salaries',
    keyPrinciples: [
      {
        title: 'Basis of Charge (Sec 15), Standard Deduction (Sec 16) & Allowances (HRA Sec 10(13A) / LTA Sec 10(5))',
        description:
          '(1) Salary is chargeable u/s 15 on DUE or RECEIPT basis, whichever is EARLIER (employer-employee relationship essential; MP/MLA/Partner salary excluded); (2) Sec 16 Deductions: Standard Deduction u/s 16(ia) = ₹75,000 under Sec 115BAC(1A) (₹50,000 under Old Regime); Entertainment Allowance u/s 16(ii) ONLY for Govt employees (Old Regime only: least of ₹5,000, 20% of Basic, or actual); Professional Tax u/s 16(iii) (Old Regime only); (3) HRA u/s 10(13A) (Old Regime only): Least of Actual HRA, Rent paid − 10% of Salary, or 50% (Mumbai/Delhi/Kolkata/Chennai) / 40% (other cities) of Salary (Basic + DA(in terms) + Turnover Commission).',
        exception:
          'Under Default Regime Sec 115BAC(1A), ONLY 4 allowances u/s 10(14) remain exempt: Travelling/Tour, Daily allowance on tour, Conveyance for official duties, and Transport allowance for blind/deaf/dumb/orthopaedically handicapped employees (up to ₹3,200/month). HRA, LTA, Children Education/Hostel, Entertainment, and Professional Tax are NOT allowed under 115BAC(1A).',
        example:
          'Advance salary received is taxed in year of receipt (not again when due); Relief u/s 89(1) is available on salary/pension arrears.',
      },
      {
        title: 'Retirement Benefits & Perquisite Valuation (Sec 17(2) & Rule 3)',
        description:
          '(1) Gratuity u/s 10(10): Govt = 100% exempt; Covered by POGA 1972 = least of ₹20,00,000, Actual, or (15/26 × Last Salary × Yrs/part >6m); Non-POGA = least of ₹20,00,000, Actual, or (1/2 × 10m Avg Salary × Completed Yrs); (2) Commuted Pension u/s 10(10A): Govt = 100% exempt; Non-Govt = 1/3rd (with gratuity) or 1/2 (without gratuity) of full commuted value; (3) Leave Encashment u/s 10(10AA): Govt = 100% exempt; Non-Govt ceiling = ₹25,00,000 (on retirement); (4) Retrenchment Compensation u/s 10(10B): Least of Actual, ₹5,00,000, or 15/26 × Avg Pay × Completed yrs; (5) VRS u/s 10(10C): Up to ₹5,00,000 (once in lifetime).',
        exception:
          'Sec 17(2)(vii): Combined employer contribution to RPF + NPS + Approved Superannuation Fund exceeding ₹7,50,000 in a PY (plus annual accretion u/s 17(2)(viia)) is taxable as perquisite. Rent-Free Accommodation (Rule 3(1) revised): 10% (>40L population), 7.5% (>15L–40L), 5% (<=15L) of salary (+10% p.a. of furniture cost or hire charges).',
        example:
          'Medical treatment of employee/family in employer-maintained hospital, Govt/approved hospital, or health insurance premium is tax-free perquisite u/s 17(2) Proviso.',
      },
    ],
    visualBreakdown: {
      title: 'Salaries: Sec 115BAC(1A) Default Regime vs Old Regime Permissibility',
      type: 'table',
      headers: ['Salary Item / Exemption / Deduction', 'Default Regime u/s 115BAC(1A)', 'Optional Old Tax Regime'],
      rows: [
        ['Standard Deduction u/s 16(ia)', '₹75,000', '₹50,000'],
        ['Entertainment Allowance 16(ii) & Prof. Tax 16(iii)', 'Not Allowed', 'Allowed (16(ii) Govt only)'],
        ['HRA u/s 10(13A) & LTA u/s 10(5)', 'Not Allowed', 'Exempt up to statutory ceiling'],
        ['Gratuity 10(10), Commuted Pension 10(10A), Leave Encashment 10(10AA), VRS 10(10C)', 'Exempt as per statutory limits', 'Exempt as per statutory limits'],
        ['Employer NPS u/s 80CCD(2)', 'Allowed up to 14% of Salary (All employees)', '14% (Govt) / 10% (Non-Govt)'],
      ],
    },
  },
  {
    chapterName: '2.2 Income from House Property',
    keyPrinciples: [
      {
        title: 'Annual Value Computation (Sec 22–23), Deductions (Sec 24) & Co-Ownership (Sec 26)',
        description:
          '(1) Basis of Charge u/s 22: Assessee must be Owner (or Deemed Owner u/s 27) of building/land appurtenant thereto NOT occupied for own business/profession; (2) Expected Rent (ER) = Higher of Municipal Value or Fair Rent, restricted to Standard Rent; (3) GAV = Higher of ER or Actual Rent Received/Receivable (ARR); if ARR < ER solely due to Vacancy, GAV = ARR; (4) Deduct Municipal Taxes actually PAID by owner during PY to obtain NAV; (5) Deductions u/s 24: Flat 30% Standard Deduction on NAV u/s 24(a) + Interest on borrowed capital u/s 24(b) (plus 1/5th of pre-construction interest for 5 years).',
        exception:
          'Up to 2 Self-Occupied Properties (SOP) have Nil NAV. Under Default Regime Sec 115BAC(1A), Interest u/s 24(b) on SOP is NOT deductible (Nil loss); under Old Regime, SOP interest is capped at ₹2,00,000 (₹30,000 if loan taken pre-1.4.1999 or for repairs/renewal). For Let-Out Property (LOP), Sec 24(b) interest has NO upper ceiling in either regime.',
        example:
          'Sec 25A: Unrealised rent recovered or arrears of rent received in a subsequent PY are taxable u/s 25A after deducting 30% flat deduction (even if assessee is no longer the owner).',
      },
    ],
    visualBreakdown: {
      title: 'Step-by-Step Determination of Gross Annual Value (GAV) u/s 23(1)',
      type: 'flow',
      content:
        'Step 1: Higher of Municipal Value (MV) or Fair Rent (FR)  -->  Step 2: Restrict to Standard Rent (SR) = Expected Rent (ER)\n' +
        'Step 3: Compare ER vs Actual Rent Receivable (ARR after deducting unrealised rent per Rule 4)\n' +
        'Step 4: Is ARR < ER solely due to Vacancy?  -->  YES: GAV = ARR  |  NO: GAV = Higher of ER or ARR',
    },
  },
  {
    chapterName: '2.3 Profits and Gains of Business or Profession (incl. Tax Audit u/s 44AB & Sec 43A/43B/43AA/44AD/44ADA/44AE)',
    keyPrinciples: [
      {
        title: 'Depreciation (Sec 32), Scientific Research (Sec 35) & Express Disallowances (Sec 40/40A)',
        description:
          '(1) Sec 32 Depreciation: Calculated on WDV of Block of Assets (Building 5%/10%/40%, Furniture 10%, P&M 15%/30%/40%, Intangibles 25%); if asset acquired AND put to use < 180 days in PY, depreciation is 50% of normal rate; (2) Additional Depreciation @ 20% (10% if <180 days, balance 10% next year) on new P&M for manufacturing/power applies ONLY under Old Regime (disallowed under 115BAC); (3) Sec 40(a)(i)/(ia): Disallow 100% (non-resident) / 30% (resident) if TDS not deducted in PY or not deposited by Sec 139(1) due date; (4) Sec 40A(3): 100% disallowance of cash expense > ₹10,000/day/person (₹35,000 for plying/hiring goods carriages).',
        exception:
          'Sec 40(b)(v) Partner Remuneration Limit (amended by Finance (No. 2) Act, 2024): On first ₹6,00,000 of Book Profit (or loss) = Higher of ₹3,00,000 or 90% of Book Profit; on balance Book Profit = 60%. Interest to partners u/s 40(b)(iv) is capped at 12% p.a. simple interest.',
        example:
          'Sec 43A adjusts actual cost of imported asset on actual payment of forex liability fluctuation; Sec 43AA taxes/allows forex gain/loss per ICDS VI.',
      },
      {
        title: 'Certain Deductions on Payment Basis (Sec 43B & 43B(h)), Tax Audit (Sec 44AB) & Presumptive Schemes',
        description:
          '(1) Sec 43B allows taxes, bonus, PF/ESI employer share, bank/NBFC interest, and leave encashment ONLY if paid on/before Sec 139(1) due date; Employee PF/ESI contribution u/s 36(1)(va) must be deposited on/before the respective Act due date (else permanently disallowed); (2) Sec 43B(h): Sums payable to Micro or Small Enterprises (MSEs) are deductible ONLY on actual payment within Sec 15 MSMED limit (15 days without written agreement; max 45 days with agreement); (3) Tax Audit u/s 44AB: Business Turnover > ₹1 Cr (₹10 Cr if cash receipts AND cash payments <= 5% each); Profession Gross Receipts > ₹50 Lakhs.',
        exception:
          'Presumptive Taxation: Sec 44AD (8% / 6% digital receipts) limit ₹2 Cr (₹3 Cr if cash receipts <= 5%); Sec 44ADA (50% of receipts) limit ₹50L (₹75L if cash receipts <= 5%); Sec 44AE (<=10 goods carriages): ₹1,000/ton/month (Heavy >12 MT) or ₹7,500/vehicle/month (Other). Note: Sec 42 to 44DB are excluded from CMA Inter Paper 7 syllabus.',
        example:
          'If an assessee opts out of Sec 44AD before completing 5 subsequent years, they cannot re-opt for Sec 44AD for the next 5 years and face mandatory audit u/s 44AB(e) if income exceeds basic exemption.',
      },
    ],
    visualBreakdown: {
      title: 'PGBP Key Statutory Thresholds, Audit & Presumptive Matrix',
      type: 'table',
      headers: ['Section', 'Provision', 'Threshold / Rate', 'Critical Condition'],
      rows: [
        ['Sec 40A(3)', 'Cash Expenditure Disallowance', '₹10,000/day/person (₹35,000 GTA)', '100% disallowed unless Rule 6DD applies'],
        ['Sec 40(b)(v)', 'Working Partner Remuneration', 'First ₹6L BP: Max(₹3L, 90%) · Balance: 60%', 'Must be authorized by Partnership Deed'],
        ['Sec 43B(h)', 'Payable to Micro & Small Enterprises', '15 Days (No agreement) / Max 45 Days', 'Sec 139(1) extension does NOT apply to 43B(h)'],
        ['Sec 44AB', 'Mandatory Tax Audit', 'Business > ₹1Cr/₹10Cr | Prof > ₹50L', '₹10Cr applies if cash receipts & payments <= 5%'],
        ['Sec 44AD / 44ADA', 'Presumptive Business / Profession', '₹2Cr/₹3Cr (8%/6%) | ₹50L/₹75L (50%)', 'Enhanced limit if aggregate cash receipts <= 5%'],
      ],
    },
  },
  {
    chapterName: '2.4 Capital Gains',
    keyPrinciples: [
      {
        title: 'Holding Period, Full Value of Consideration (Sec 50B/50C/50CA/50D) & Post-23.07.2024 Rates',
        description:
          '(1) Uniform Two-Tier Holding Period (w.e.f. 23.07.2024): 12 months for ALL Listed Securities (equity/preference shares, debentures, bonds, equity-oriented MF units, business trust units) and 24 months for ALL other capital assets (unlisted shares, land & building, gold, debt MF); (2) Tax Rates on transfers >= 23.07.2024: STCG u/s 111A = 20%; LTCG u/s 112A = 12.5% above ₹1,25,000 aggregate annual exemption (Sec 55(2)(ac) FMV on 31.01.2018 grandfathering); LTCG u/s 112 = 12.5% WITHOUT Indexation.',
        exception:
          'Resident Individuals & HUFs transferring Land or Building acquired before 23.07.2024 get grandfathering u/s 112: Tax is LOWER of 12.5% without indexation OR 20% with indexation (for tax computation only; indexation cannot create a capital loss). Sec 50C substitutes SDV if SDV > 110% of sale consideration.',
        example:
          'Effective 01.10.2024, proceeds on Buy-Back of shares by a domestic company are taxed as Deemed Dividend u/s 2(22)(f) (with no cost deduction), and cost of acquisition becomes Capital Loss u/s 46A.',
      },
      {
        title: 'Capital Gains Exemptions (Sec 54, 54B, 54D, 54EC, 54EE, 54F)',
        description:
          '(1) Sec 54 (Ind/HUF — LTCG on Residential House -> Residential House within -1/+2 yrs purchase or +3 yrs construction): Exempt up to LTCG, capped at ₹10 Crore investment (once-in-lifetime option to buy 2 houses if LTCG <= ₹2 Cr); (2) Sec 54B (Ind/HUF — Agricultural land used >=2 yrs -> Agri land within 2 yrs); (3) Sec 54EC (All Assessees — LTCG on Land/Building -> NHAI/REC/PFC/IRFC bonds within 6 months, 5-yr lock-in, max ₹50 Lakhs); (4) Sec 54F (Ind/HUF — LTCG on any LTCA other than Residential House -> 1 Residential House, proportionate exemption = LTCG × Invested/Net Consideration, capped at ₹10 Crore).',
        exception:
          'Unutilised consideration/capital gain must be deposited in Capital Gains Account Scheme (CGAS) on or before the Sec 139(1) due date of filing return.',
        example:
          'Under Sec 50AA, Market-Linked Debentures and Specified Mutual Funds (<=35% equity / >65% debt-money market) are ALWAYS taxed as Short-Term Capital Gains regardless of holding period.',
      },
    ],
    visualBreakdown: {
      title: 'Capital Gains Rates & Holding Periods (Transfer On or After 23.07.2024)',
      type: 'table',
      headers: ['Asset Category', 'LTCG Holding Period', 'Tax Rate (Pre 23.07.2024)', 'Tax Rate (On/After 23.07.2024)'],
      rows: [
        ['Listed Equity / Equity-Oriented MF (STT Paid)', '> 12 Months', '111A: 15% | 112A: 10% (>₹1L)', '111A: 20% | 112A: 12.5% (>₹1.25L)'],
        ['Land & Building (Res. Ind/HUF acquired pre-23.7.24)', '> 24 Months', '20% with Indexation', 'Lower of 12.5% (no index) or 20% (with index)'],
        ['Other Unlisted Shares, Gold & Immovable Property', '> 24 Months', '20% with Indexation', '12.5% WITHOUT Indexation'],
        ['Specified Mutual Funds / Market-Linked Debentures (50AA)', 'Always STCG', 'Normal Slab Rate', 'Normal Slab Rate'],
      ],
    },
  },
  {
    chapterName: '2.5 Income from Other Sources',
    keyPrinciples: [
      {
        title: 'Dividends, Casual Income (Sec 115BB/115BBJ), Deemed Gifts (Sec 56(2)(x)) & Deductions (Sec 57)',
        description:
          '(1) Dividends (incl. deemed dividends u/s 2(22)(a)-(f)) are taxable at slab rates; only interest expense up to 20% of gross dividend is deductible u/s 57 (NO deduction against 2(22)(f) buy-back dividend); (2) Winnings from lotteries, races, card games u/s 115BB and Online Games u/s 115BBJ (net winnings) are taxed at flat 30% + cess with ZERO deductions/basic exemption/87A rebate; (3) Sec 56(2)(x) taxes gifts without consideration or for inadequate consideration when aggregate/differential exceeds ₹50,000 (for immovable property: differential > Higher of ₹50,000 AND 10% of consideration).',
        exception:
          'Sec 56(2)(x) Exempt Gifts: From Relatives (spouse, siblings, spouse’s siblings, parents’ siblings, lineal ascendants/descendants & their spouses), on Marriage of individual, under Will/Inheritance, or in contemplation of death. Family Pension deduction u/s 57(iia) = Lower of 1/3rd of pension or ₹25,000 under Sec 115BAC(1A) (₹15,000 under Old Regime).',
        example:
          'Interest on compensation/enhanced compensation is taxed u/s 56(2)(viii) on receipt basis after a flat 50% deduction u/s 57(iv).',
      },
    ],
  },

  // =========================================================================
  // MODULE 3: TOTAL INCOME & TAX LIABILITY OF INDIVIDUALS & HUF (15%)
  // =========================================================================
  {
    chapterName: '3.1 Clubbing of Income (Income of Other Person included in Assessee Total Income)',
    keyPrinciples: [
      {
        title: 'Transfer without Asset (Sec 60), Revocable Transfer (Sec 61), Spouse & Minor Child (Sec 64)',
        description:
          '(1) Sec 60: Transfer of income without transfer of underlying asset -> clubbed in transferor’s hands; (2) Sec 61: Revocable transfer of asset -> clubbed in transferor’s hands; (3) Sec 64(1)(ii): Salary/remuneration of spouse from concern in which individual has substantial interest (>=20% voting/profit) is clubbed unless spouse possesses technical/professional qualification; (4) Sec 64(1)(iv)/(vi): Income from asset transferred without adequate consideration to spouse or son’s wife is clubbed (excludes house property deemed ownership u/s 27 and cross-transfers); (5) Sec 64(1A): Minor child’s income clubbed with parent having higher income.',
        exception:
          'Minor’s income is NOT clubbed if earned from manual work, skill/talent/knowledge, or if minor suffers from disability u/s 80U. Sec 10(32) exemption of ₹1,500 per minor child is available ONLY under Old Regime (NOT under Default Regime Sec 115BAC(1A)).',
        example:
          'Income earned from investing the clubbed income (income on income) is NOT clubbed; only direct accretion/income from gifted asset (and proportionate capital gain) is clubbed.',
      },
    ],
  },
  {
    chapterName: '3.2 Set off and Carry Forward of Losses',
    keyPrinciples: [
      {
        title: 'Intra-Head (Sec 70), Inter-Head (Sec 71) & Carry Forward Rules (Sec 71B–80)',
        description:
          '(1) Intra-head Sec 70: Allowed within same head EXCEPT Speculation loss (only vs Speculation profit), Specified Business 35AD loss (only vs 35AD profit), LTCL (only vs LTCG), and Race Horse loss (only vs Race Horse profit); (2) Inter-head Sec 71: PGBP loss cannot set off against Salary; Capital Loss cannot set off against any other head; House Property loss set off against other heads is capped at ₹2,00,000 under Old Regime (PROHIBITED under Sec 115BAC(1A)); (3) Carry Forward Periods: House Property (8 yrs), Normal Business (8 yrs), Speculation (4 yrs), Capital Loss (8 yrs), Race Horses (4 yrs), 35AD Specified Business & Unabsorbed Depreciation (Indefinite).',
        exception:
          'Sec 80 mandates filing Return of Income on or before Sec 139(1) due date to carry forward Business, Speculation, Capital, 35AD, and Race Horse losses — EXCEPT House Property loss (Sec 71B) and Unabsorbed Depreciation (Sec 32(2)), which carry forward even on belated returns.',
        example:
          'Set-off priority order against business profit: (1) Current Year Depreciation u/s 32(1) -> (2) Brought Forward Business Loss u/s 72 -> (3) Unabsorbed Depreciation u/s 32(2).',
      },
    ],
  },
  {
    chapterName: '3.3 Deductions, Rebate and Relief',
    keyPrinciples: [
      {
        title: 'Chapter VI-A Deductions (Sec 80C–80U), Rebate (Sec 87A) & Salary Relief (Sec 89)',
        description:
          '(1) Sec 80CCE Cap: 80C + 80CCC + 80CCD(1) <= ₹1,50,000 (+ ₹50,000 additional employee NPS u/s 80CCD(1B)); (2) Employer NPS u/s 80CCD(2): Up to 14% of Salary (Basic+DA) for ALL employees under Sec 115BAC(1A) (14% Govt / 10% Non-Govt under Old Regime); (3) Sec 80D Health Insurance: ₹25k Self/Family + ₹25k Parents (₹50k if Senior Citizen >=60 yrs; incl. ₹5k preventive check-up); (4) Sec 80DD / 80U: ₹75,000 (>=40% disability) / ₹1,25,000 (>=80% severe disability); (5) Sec 80E (Education loan interest — 8 yrs), Sec 80G (Donations 100%/50% with/without 10% Adjusted GTI cap; cash > ₹2,000 disallowed), Sec 80JJAA (30% of additional employee cost for 3 yrs), Sec 80TTA (₹10k savings) / 80TTB (₹50k senior citizen interest).',
        exception:
          'Under Default Regime Sec 115BAC(1A), ONLY four Chapter VI-A deductions are permitted: Sec 80CCD(2) (Employer NPS 14%), Sec 80CCH(2) (Agniveer Corpus Fund), Sec 80JJAA (Additional Employee Cost), and Sec 80LA (IFSC unit conditions). Chapter VI-A deductions are NEVER allowed against STCG 111A, LTCG 112/112A, or Casual Income.',
        example:
          'Sec 87A Rebate (AY 2026-27): Under Sec 115BAC(1A), Resident Individual with Total Income <= ₹12,00,000 gets rebate up to ₹60,000 (plus Marginal Relief above ₹12L, NOT on special rate incomes like 111A/112/112A); under Old Regime, ₹12,500 up to ₹5,00,000.',
      },
    ],
  },
  {
    chapterName: '3.4 Taxation of Individual (including AMT, excluding Non-resident) & HUF',
    keyPrinciples: [
      {
        title: 'AY 2026-27 Default Regime (Sec 115BAC(1A)) vs Optional Old Regime & Alternate Minimum Tax (Sec 115JC)',
        description:
          '(1) Sec 115BAC(1A) Default Slabs (AY 2026-27): 0–₹4L (Nil), ₹4L–₹8L (5%), ₹8L–₹12L (10%), ₹12L–₹16L (15%), ₹16L–₹20L (20%), ₹20L–₹24L (25%), >₹24L (30%); (2) Surcharge: 10% (>₹50L–₹1Cr), 15% (>₹1Cr–₹2Cr), 25% (>₹2Cr–₹5Cr), 37% (>₹5Cr under Old Regime ONLY; capped at 25% under 115BAC(1A), and 15% cap on Dividend/111A/112/112A); (3) Health & Education Cess @ 4%; (4) Switching: Non-PGBP assessees can opt out every year via ITR; PGBP assessees opt out via Form 10-IEA before Sec 139(1) due date and can re-enter ONLY ONCE.',
        exception:
          'Alternate Minimum Tax (AMT) u/s 115JC (@ 18.5% of Adjusted Total Income when ATI > ₹20 Lakhs due to Sec 10AA / 35AD / 80JJAA / 80QQB / 80RRB) DOES NOT APPLY to Individuals/HUFs assessed under Default Regime Sec 115BAC(1A). AMT credit carries forward for 15 AYs u/s 115JD.',
        example:
          'HUF is taxed at the exact same slab rates as an Individual (<60 yrs), but HUF is NOT eligible for Senior Citizen exemption slabs or Sec 87A rebate.',
      },
    ],
    visualBreakdown: {
      title: 'AY 2026-27 Tax Regimes — Sec 115BAC(1A) (Default) vs Optional Old Regime',
      type: 'table',
      headers: ['Parameter', 'Default Regime u/s 115BAC(1A) (AY 2026-27)', 'Optional Old Regime (Form 10-IEA / ITR)'],
      rows: [
        ['Income Slabs (Normal Income)', '0–4L: Nil | 4–8L: 5% | 8–12L: 10% | 12–16L: 15% | 16–20L: 20% | 20–24L: 25% | >24L: 30%', '0–2.5L (3L Sr / 5L Super Sr): Nil | up to 5L: 5% | 5–10L: 20% | >10L: 30%'],
        ['Rebate u/s 87A (Res. Indiv.)', 'Up to ₹60,000 if Total Income <= ₹12,00,000 (+ Marginal Relief; excl. special rates)', 'Up to ₹12,500 if Total Income <= ₹5,00,000 (No Marginal Relief)'],
        ['Max Surcharge Rate', 'Capped at 25% (even above ₹5 Crore)', '37% above ₹5 Crore (15% cap on Div/111A/112/112A)'],
        ['AMT u/s 115JC (18.5%)', 'NOT Applicable', 'Applicable if ATI > ₹20L & claiming 10AA/35AD/80JJAA/QQB/RRB'],
        ['HUF Eligibility', 'Same 0–24L+ slabs (No 87A Rebate)', '0–2.5L–5L–10L+ slabs (No Sr Citizen / 87A)'],
      ],
    },
  },
  {
    chapterName: '3.5 Advance Tax',
    keyPrinciples: [
      {
        title: 'Liability Threshold (Sec 208), Instalment Schedule (Sec 211) & Interest (Sec 234B/234C)',
        description:
          '(1) Sec 208 mandates Advance Tax if estimated tax liability (net of TDS/TCS) >= ₹10,000; (2) Sec 211 Instalments for ALL assessees: >= 15% by 15th June, >= 45% by 15th Sept, >= 75% by 15th Dec, 100% by 15th March; (3) Sec 44AD/44ADA Assessees: Pay 100% in single instalment by 15th March; (4) Sec 234B: 1% p.m. (or part) from 1st April of AY if Advance Tax paid < 90% of Assessed Tax; (5) Sec 234C: 1% p.m. for 3 months on Q1/Q2/Q3 shortfall and 1 month on Q4 shortfall.',
        exception:
          'Sec 207 exempts Resident Senior Citizens (>= 60 yrs) having NO PGBP income from Advance Tax. Under Sec 234C, NO deferment interest triggers for June/Sept quarters if cumulative tax paid >= 12% (15th June) or >= 36% (15th Sept).',
        example:
          'Shortfall arising from unexpected Capital Gains or Casual Income (lottery/online gaming) attracts no Sec 234C interest if tax thereon is paid in remaining instalments or by 31st March.',
      },
    ],
  },
  {
    chapterName: '3.6 Tax Deducted at Source & Tax Collected at Source (excluding Non-resident)',
    keyPrinciples: [
      {
        title: 'Core Resident TDS Provisions (Sec 192–194T) & Updated Rates',
        description:
          '(1) Sec 192 (Salary @ average slab rate), Sec 192A (Premature RPF >=₹50k @ 10%), Sec 193/194/194A (Interest/Dividend @ 10%), Sec 194B/194BB/194BA (Lottery/Horse Race/Online Games @ 30%), Sec 194C (Contractor >₹30k single / >₹1L aggregate: 1% Ind/HUF, 2% others), Sec 194D/194G/194H/194-IB/194M (Insurance/Lottery Comm/Brokerage/Ind-HUF Rent/Contract @ 2% w.e.f. 01.10.2024), Sec 194I (Rent >₹50k/month or annual threshold: 2% P&M, 10% L&B), Sec 194IA (Immovable property >=₹50L @ 1%), Sec 194J (2% Technical/Call Centre/Film Royalty, 10% Professional), Sec 194Q (Goods purchase >₹50L @ 0.1% if buyer T/O > ₹10 Cr), Sec 194R (Perquisite >₹20k @ 10%), Sec 194T (Partner remuneration/interest >₹20k @ 10%).',
        exception:
          'Sec 206AA levies 20% TDS (5% for 194O/194Q) if deductee fails to furnish valid PAN; Sec 206C(1H) TCS (0.1% on sale of goods >₹50L) does NOT apply where Buyer deducts TDS u/s 194Q. (Note: Non-resident TDS/TCS sections like 195 are excluded from Paper 7).',
        example:
          'TDS on immovable property u/s 194-IA applies @ 1% on Higher of Actual Consideration or Stamp Duty Value if aggregate consideration across all transferors/transferees >= ₹50 Lakhs.',
      },
    ],
  },
  {
    chapterName: '3.7 Filing of Return of Income',
    keyPrinciples: [
      {
        title: 'Mandatory Return Filing (Sec 139(1)), Belated/Revised/Updated Returns (Sec 139(4)/(5)/(8A)) & Fee (Sec 234F)',
        description:
          '(1) Due Dates u/s 139(1): 31st July (Non-audit Individuals/HUF), 31st October (Audit u/s 44AB / Partners of audited firm / Companies), 30th November (Sec 92E Transfer Pricing); (2) 7th Proviso + Rule 12AB Mandatory Filing even below basic exemption: Current A/c deposit > ₹1 Cr, Foreign travel > ₹2L, Electricity > ₹1L, Business T/O > ₹60L, Profession > ₹10L, TDS/TCS >= ₹25k (₹50k Sr Citizen), Savings deposit >= ₹50L; (3) Belated u/s 139(4) & Revised u/s 139(5): Up to 31st December of AY (or 3 months prior to end of AY); (4) Sec 234F Fee: ₹5,000 (₹1,000 if Total Income <= ₹5 Lakhs).',
        exception:
          'Updated Return u/s 139(8A) (ITR-U) can be filed within 48 months (extended by Finance Act 2025 from 24 months) from end of relevant AY with 25%/50%/60%/70% additional tax, but CANNOT be a loss return or reduce tax/increase refund. Sec 139(9) Defective Return must be rectified within 15 days.',
        example:
          'Interest u/s 234A (@ 1% p.m. or part) is charged from the day after due date u/s 139(1) till actual date of filing on tax payable net of TDS/TCS/Advance Tax.',
      },
    ],
  },
  {
    chapterName: '3.8 PAN',
    keyPrinciples: [
      {
        title: 'Permanent Account Number (Sec 139A), Rule 114B Transactions & Aadhaar Linking (Sec 139AA)',
        description:
          '(1) PAN is a 10-character alphanumeric code mandatory u/s 139A for persons whose total income exceeds basic exemption, business/profession turnover/receipts > ₹5 Lakhs, charitable trusts, and persons entering Rule 114B high-value transactions (e.g., Immovable property > ₹10L, Motor vehicle sale/purchase other than 2-wheeler, Bank cash deposit > ₹50k/day or FD > ₹50k/₹5L p.a., Hotel/Travel cash > ₹50k, Shares > ₹1L); (2) Sec 139AA mandates quoting & linking Aadhaar with PAN (non-linking renders PAN inoperative u/Rule 114AAA -> higher TDS/TCS & no refunds); (3) Penalty u/s 272B for PAN default = ₹10,000 per default.',
        exception:
          'Aadhaar linking u/s 139AA is exempt for residents of Assam, Jammu & Kashmir, Meghalaya, Non-Residents under IT Act, age >= 80 years, and non-citizens of India.',
        example:
          'Cash deposit or withdrawal >= ₹20 Lakhs in a FY or opening a Current/Cash Credit account mandates PAN u/s 139A(1)(vii) & Rule 114BA.',
      },
    ],
  },
  {
    chapterName: '3.9 Self-Assessment & Intimation',
    keyPrinciples: [
      {
        title: 'Self-Assessment Tax (Sec 140A) & Summary Processing Intimation (Sec 143(1))',
        description:
          '(1) Self-Assessment u/s 140A: Assessee must pay Tax + Interest (234A/B/C) + Fee (234F) BEFORE filing return; short payment is adjusted first towards Fee, then Interest, and balance towards Tax; (2) Processing u/s 143(1): CPC processes return mechanically for arithmetical errors, incorrect claims apparent from return, disallowance of belated loss, 43B/24-hour audit mismatches, and 80-IA/10AA late-return disallowances after 30-day response opportunity; (3) Intimation u/s 143(1) must be sent within 9 months from the end of the FY in which the return is furnished.',
        exception:
          'If no sum is payable or refundable and no adjustment is made, the acknowledgement of the return itself is deemed to be the Intimation u/s 143(1).',
        example:
          'A return filed without paying self-assessment tax & interest u/s 140A is treated as a defective return u/s 139(9).',
      },
    ],
  },

  // =========================================================================
  // MODULE 4: CONCEPT OF INDIRECT TAXES (5% Weightage)
  // =========================================================================
  {
    chapterName: '4.1 Concept and Features of Indirect Taxes',
    keyPrinciples: [
      {
        title: 'Incidence, Shifting of Burden, Regressive Nature & Destination-Based Consumption',
        description:
          '(1) Indirect Tax is a tax where Impact (liability to pay to Govt) falls on the supplier/importer and Incidence (ultimate economic burden) is shifted forward to the final consumer; (2) Core Features: Levied on goods and services rather than income/wealth; wider tax base; regressive in nature (uniform rate regardless of consumer’s ability to pay); acts as a fiscal tool to discourage demerit/sin goods; promotes destination-based consumption taxation without cascading.',
        exception:
          'Under Reverse Charge Mechanism (RCM u/s 9(3)/9(4) CGST), the statutory liability to deposit tax shifts to the RECIPIENT rather than the supplier.',
        example:
          'GST and Customs Duty are India’s principal Central/Concurrent Indirect Taxes administered by CBIC.',
      },
    ],
  },
  {
    chapterName: '4.2 Difference between Direct and Indirect Taxes',
    keyPrinciples: [
      {
        title: 'Structural, Economic & Administrative Comparison (Direct vs Indirect)',
        description:
          '(1) Burden Shifting: Direct tax cannot be shifted (impact & incidence on same person); Indirect tax is shifted to ultimate consumer; (2) Equity: Direct tax is progressive (higher income = higher slab rate); Indirect tax is regressive; (3) Taxable Event: Direct tax levies on annual Income/Profit (Income-tax Act, 1961 via CBDT); Indirect tax levies on transaction events like Supply (GST) or Import/Export (Customs) via CBIC; (4) Inflationary Effect: Direct tax checks inflation by reducing disposable income; Indirect tax directly increases transaction prices.',
        exception:
          'Direct tax evasion reduces tax collection without distortion of product pricing, whereas GST invoice-matching creates a self-policing audit trail.',
        example:
          'Income Tax u/s 4 is Direct Tax; CGST/SGST/IGST u/s 9/5 and Basic Customs Duty u/s 12 are Indirect Taxes.',
      },
    ],
    visualBreakdown: {
      title: 'Direct Tax vs Indirect Tax — Examination Comparison Table',
      type: 'table',
      headers: ['Dimension', 'Direct Tax (Income Tax)', 'Indirect Tax (GST & Customs)'],
      rows: [
        ['Impact & Incidence', 'Falls on the SAME person (Cannot be shifted)', 'Impact on Supplier/Importer; Incidence on Consumer'],
        ['Nature / Equity', 'Progressive (Higher income -> Higher rate)', 'Regressive (Same tax rate for all consumers)'],
        ['Taxable Event', 'Earning of Total Income during Previous Year', 'Supply of Goods/Services (GST) / Import-Export (Customs)'],
        ['Administering Board', 'CBDT (Central Board of Direct Taxes)', 'CBIC (Central Board of Indirect Taxes & Customs)'],
        ['Inflation Impact', 'Anti-inflationary (reduces disposable income)', 'Directly embeds into price; mitigates cascading via ITC'],
      ],
    },
  },
  {
    chapterName: '4.3 Background of erstwhile Indirect Taxes (Central Excise, VAT etc.)',
    keyPrinciples: [
      {
        title: 'Pre-GST Fragmented Regime, Cascading Effect (Tax-on-Tax) & Taxes Subsumed',
        description:
          '(1) Erstwhile regime had fragmented levies: Central Excise (on Manufacture), Service Tax (on Services), CST (Inter-State sale — non-creditable!), State VAT (Intra-State sale), Entry Tax/Octroi, Luxury Tax, and Entertainment Tax; (2) Key Flaws: Cascading effect (CENVAT credit could not offset State VAT; CST was a dead cost); multiplicity of taxable events (manufacture vs sale vs service) causing classification disputes (e.g., software/works contract); check-posts & barriers to unified national market.',
        exception:
          'Taxes NOT subsumed in GST: Basic Customs Duty (BCD), Stamp Duty, Electricity Duty, Property Tax, and State Excise/VAT on Alcoholic Liquor for human consumption & 5 Petroleum Products (until Council notification).',
        example:
          'Seamless cross-credit of CGST/SGST/IGST across goods AND services eliminated the pre-GST tax-on-tax cascading.',
      },
    ],
  },
  {
    chapterName: '4.4 Constitutional Validity of GST',
    keyPrinciples: [
      {
        title: '101st Constitutional Amendment Act, 2016 (Articles 246A, 269A, 279A & 366(12A))',
        description:
          '(1) Article 246A: Simultaneous concurrent power to Parliament AND State Legislatures to legislate on Intra-State GST; EXCLUSIVE Parliament power on Inter-State supplies; (2) Article 269A: Parliament levies & collects IGST on Inter-State trade & imports, apportioned between Union & States; (3) Article 279A (GST Council): Union FM (Chair), Union MoS (Revenue), State Finance/Tax Ministers; Quorum = 50% of total members; Decision requires >= 3/4th (75%) weighted votes (Centre weight = 1/3rd; All States combined = 2/3rd); (4) Article 366(12A): Defines GST as any tax on supply of goods or services or both EXCEPT alcoholic liquor for human consumption.',
        exception:
          'Five petroleum products (Petroleum Crude, High Speed Diesel, Motor Spirit/Petrol, Natural Gas, ATF) are constitutionally within Article 366(12A) but excluded from GST levy until GST Council recommends a date (Art 279A(5)). Tobacco attracts BOTH GST and Central Excise.',
        example:
          'Neither Centre alone (1/3rd = 33.3%) nor States alone (2/3rd = 66.7%) can pass a GST Council resolution without cross-consensus to reach 75%.',
      },
    ],
  },

  // =========================================================================
  // MODULE 5: GOODS AND SERVICES TAX (GST) LAWS (35% Weightage)
  // =========================================================================
  {
    chapterName: '5.1 Introduction to GST Law',
    keyPrinciples: [
      {
        title: 'Dual GST Architecture, Legislative Framework & GSTN Ecosystem',
        description:
          '(1) India follows a Dual GST model: Intra-State supplies attract CGST + SGST/UTGST simultaneously; Inter-State supplies & imports attract IGST (= CGST + SGST); (2) Core Acts: CGST Act 2017, IGST Act 2017, UTGST Act 2017 (for UTs without legislature: Chandigarh, Lakshadweep, Dadra & Nagar Haveli and Daman & Diu, Ladakh, Andaman & Nicobar), State GST Acts, and GST (Compensation to States) Act 2017; (3) GSTN provides common digital portal (www.gst.gov.in) for Registration, Returns, E-Way Bill, E-Invoicing (IRP), and Payment.',
        exception:
          'Delhi, Puducherry, and Jammu & Kashmir are Union Territories WITH legislature and therefore levy SGST (not UTGST).',
        example:
          'A uniform 4-digit/6-digit/8-digit HSN classification (Goods) and SAC (Services) governs tax rates across all States.',
      },
    ],
  },
  {
    chapterName: '5.2 Levy and Collection of CGST and IGST',
    keyPrinciples: [
      {
        title: 'Scope of Supply (Sec 7 & Schedules I–III), Composite vs Mixed (Sec 8), RCM (Sec 9(3)), Composition (Sec 10) & Exemptions (Sec 11)',
        description:
          '(1) Sec 7(1)(a) Supply = Goods/Services + Consideration + Course/Furtherance of Business; Sec 7(1)(b) Import of services for consideration (even if NOT in course of business); (2) Schedule I (Supply WITHOUT consideration): Permanent disposal of business assets with ITC; Related/Distinct persons (Employer-Employee gift <= ₹50k/FY exempt); Principal-Agent goods; Import of services from related person/foreign branch in business; (3) Schedule II classifies Goods vs Services; Schedule III lists Negative List (employee services, court/tribunal, MP/MLA, funeral, land/completed building, actionable claims except betting/gambling/lottery/casino/horse racing/online money gaming); (4) Sec 8: Composite = Principal supply rate; Mixed = Highest rate.',
        exception:
          'Composition Levy u/s 10(1) (preceding FY T/O <= ₹1.5 Cr; ₹75L in 8 Special Category States): Mfg 1%, Restaurant 5%, Trader 1% of TAXABLE T/O (marginal services allowed up to Higher of 10% State T/O or ₹5L); Service Composition u/s 10(2A) <= ₹50L @ 6%. RCM u/s 9(3): GTA (5% RCM / 12% FCM / 5% FCM option), Legal/Advocate, Sponsorship, Govt services, Director (non-employee), Security (non-corp to reg), Renting of commercial immovable property by unregistered to registered person.',
        example:
          'Sec 9(5) ECO liability: Passenger transport (auto/cab/omni-bus except company), Hotel accommodation (unregistered hotel), Housekeeping (unregistered), and Restaurant services (non-specified premises) via E-Commerce Operators.',
      },
    ],
  },
  {
    chapterName: '5.3 Basic concepts of Time, Place and Value of Supply',
    keyPrinciples: [
      {
        title: 'Place of Supply (Sec 10 & 12 IGST), Time of Supply (Sec 12 & 13 CGST) & Value of Supply (Sec 15 CGST)',
        description:
          '(1) Place of Supply (PoS) of Goods (Sec 10 IGST): With movement = where movement terminates; Bill-to-Ship-to (10(1)(b)) = principal place of Third Person; No movement = location at delivery; Installed at site = place of installation; (2) PoS of Services (Sec 12 IGST): Default = Registered recipient location (or unregistered recipient’s address on record, else supplier location); Immovable property = property location; Restaurant/Fitness/Beauty = place of performance; (3) Time of Supply (ToS): FCM Goods (Sec 12(2)) = Date of Invoice or Last Due Date u/s 31(1) (advances NOT taxed per Notif 66/2017); FCM Services (Sec 13(2)) = Earliest of Invoice (if within 30/45 days) or Payment (else Completion or Payment); RCM Goods = Earliest of Receipt, Payment, or 31st day from invoice; RCM Services = Earliest of Payment or 61st day from supplier invoice (or date of issue by recipient if unregistered supplier).',
        exception:
          'Transaction Value u/s 15(2) INCLUDES non-GST taxes, supplier obligations paid by recipient, incidental charges (packing/commission/weighment), interest/late fee (ToS = actual receipt), and non-Govt subsidies linked to price. Sec 15(3) EXCLUDES pre-supply discounts on invoice and post-supply discounts ONLY if per prior agreement + invoice-linked + recipient reverses proportionate ITC.',
        example:
          'Vouchers (Sec 12(4)/13(4)): Identifiable supply at issue -> ToS = Date of Issue; Non-identifiable -> ToS = Date of Redemption.',
      },
    ],
  },
  {
    chapterName: '5.4 Input Tax Credit',
    keyPrinciples: [
      {
        title: 'Eligibility Conditions (Sec 16), Apportionment (Sec 17(1)-(3)), Blocked Credits (Sec 17(5)) & Special Rules (Sec 18)',
        description:
          '(1) Sec 16(2) Six Mandatory Conditions: Possession of Tax Invoice/Debit Note; Reflection in GSTR-2B (Sec 16(2)(aa)); Actual receipt of goods/services (incl. Bill-to-Ship-to; last lot if in lots); Not restricted in GSTR-2B (16(2)(ba)); Tax actually paid to Govt; GSTR-3B furnished; (2) 180-Day Rule: Pay supplier within 180 days from invoice date else reverse ITC + 18% interest u/s 50 (re-credit anytime upon payment); (3) Sec 16(4) Time Limit: Earlier of 30th November following end of FY OR date of filing Annual Return (for Debit Notes, linked to FY of Debit Note issue); (4) Sec 17(2) Rule 42/43: Proportionate reversal for exempt supplies (no ITC if depreciation claimed on tax component u/s 16(3)).',
        exception:
          'Sec 17(5) Blocked Credits: Motor vehicles for passenger seating <=13 (except further supply, passenger transport, driving school); Vessels/Aircraft (same exceptions + goods transport); Food/Beverages/Outdoor Catering/Health/Beauty/Cosmetic surgery/Club/Travel benefits (UNLESS obligatory under law for employer or same-line outward supply); Works Contract & Construction of Immovable Property on own account (except Plant & Machinery); Goods lost/stolen/destroyed/written off/free samples.',
        example:
          'Sec 18(1) allows ITC on inputs/capital goods (5% per quarter reduction for CG) on new registration within 30 days or switching out of Composition Scheme.',
      },
    ],
  },
  {
    chapterName: '5.5 Computation of GST Liability',
    keyPrinciples: [
      {
        title: 'Mandatory ITC Utilisation Order (Sec 49(5), 49A, 49B & Rule 88A) & RCM Cash Discharge',
        description:
          '(1) Step 1 — Exhaust IGST Credit COMPLETELY FIRST: Set off against IGST liability -> remaining IGST ITC against CGST and/or SGST/UTGST in ANY order & ANY proportion (optimise to equalise CGST/SGST cash outflow); (2) Step 2 — CGST Credit (only after IGST ITC = 0): Set off against CGST -> IGST (NEVER against SGST); (3) Step 3 — SGST/UTGST Credit (only after IGST ITC = 0): Set off against SGST/UTGST -> IGST (NEVER against CGST); (4) RCM output liability MUST always be paid in CASH via Electronic Cash Ledger (ITC cannot pay RCM tax); once paid, eligible RCM tax can be claimed as ITC in the same month.',
        exception:
          'Rule 86B: Registered persons whose taxable outward supply (excluding exempt/zero-rated) exceeds ₹50 Lakhs in a month CANNOT use Electronic Credit Ledger to pay more than 99% of output tax (at least 1% must be paid in Cash), subject to exceptions (e.g., paid >₹1L Income Tax in last 2 yrs, >₹1L refund on zero-rated/inverted duty, Govt Dept/PSU).',
        example:
          'Gross Output GST − Eligible ITC (per Rule 88A sequence) + RCM Tax Payable in Cash = Total Net GST Cash Payable.',
      },
    ],
    visualBreakdown: {
      title: 'Sec 49A / Rule 88A — Mandatory GST Input Tax Credit Set-Off Sequence',
      type: 'table',
      headers: ['Priority Order & ITC Balance', '1st Set-Off Against', '2nd Set-Off Against', 'Prohibited Cross-Utilisation'],
      rows: [
        ['1. IGST Credit (Must be ZERO first)', 'IGST Liability', 'CGST and/or SGST/UTGST (Any order/proportion)', 'None (Flexible after IGST)'],
        ['2. CGST Credit (After IGST ITC = 0)', 'CGST Liability', 'IGST Liability', 'NEVER against SGST/UTGST'],
        ['3. SGST / UTGST Credit (After IGST ITC = 0)', 'SGST / UTGST Liability', 'IGST Liability', 'NEVER against CGST'],
        ['4. RCM Output Tax Liability', 'Paid ONLY via Electronic Cash Ledger', 'No ITC set-off allowed', 'Claimed as ITC after cash payment'],
      ],
    },
  },
  {
    chapterName: '5.6 Registration',
    keyPrinciples: [
      {
        title: 'Turnover Thresholds (Sec 22), Persons Not Liable (Sec 23), Compulsory Registration (Sec 24) & Procedure (Sec 25–30)',
        description:
          '(1) Aggregate Turnover u/s 2(6) is PAN-India basis (taxable + exempt + exports + inter-state distinct person supplies; excludes inward RCM & GST taxes); (2) Sec 22 Thresholds: ₹10 Lakhs (Manipur, Mizoram, Nagaland, Tripura); ₹20 Lakhs (Arunachal Pradesh, Meghalaya, Puducherry, Sikkim, Telangana, Uttarakhand + ALL service/mixed suppliers nationwide); ₹40 Lakhs (Exclusive suppliers of Goods in remaining States — inapplicable to Ice Cream, Pan Masala, Tobacco, Fly Ash/Building Bricks, Earthen Tiles); (3) Apply in REG-01 within 30 days (effective from date of liability if applied within 30 days, else date of grant).',
        exception:
          'Sec 24 Compulsory Registration (zero threshold): Inter-State taxable supply of goods (except Handicrafts & Job-workers up to ₹20L/10L), Casual Taxable Person (CTP — apply >=5 days before start, 90-day validity + advance tax), Non-Resident Taxable Person (NRTP), persons liable under RCM, TDS/TCS deductors, ISD, and ECOs u/s 9(5)/52. Exclusive exempt suppliers & agriculturists are exempt u/s 23.',
        example:
          'Revocation of cancellation u/s 30 can be applied in REG-21 within 90 days of cancellation order (extendable by 180 days by Commissioner).',
      },
    ],
  },
  {
    chapterName: '5.7 Tax Invoice – Electronic Way Bill',
    keyPrinciples: [
      {
        title: 'Tax Invoice (Sec 31), E-Invoicing (Rule 48(4)), Credit/Debit Notes (Sec 34) & E-Way Bill (Rule 138)',
        description:
          '(1) Time Limit for Tax Invoice: Goods (movement) = on/before removal; Goods (no movement) = on/before delivery; Services = within 30 days (45 days for Banks/NBFCs/Insurance); Continuous supply = successive statement/payment; (2) E-Invoicing (IRN on IRP): Mandatory if Aggregate Turnover in ANY preceding FY from 2017-18 > ₹5 Crore (B2B & Exports; Banks, NBFC, GTA, Multiplex, SEZ Units exempt); (3) Dynamic QR Code on B2C invoices mandatory if T/O > ₹500 Cr; (4) Credit/Debit Notes u/s 34: Credit Note reduction must be declared by 30th November following FY end or Annual Return filing.',
        exception:
          'E-Way Bill (Rule 138) is mandatory before movement of goods if consignment value (incl. GST, excl. exempt goods) > ₹50,000 — EXCEPT compulsory even <= ₹50,000 for Inter-State Principal-to-Job-Worker movement and Inter-State Handicraft goods by unregistered dealers. Validity: 1 day per 200 km (normal cargo) / 1 day per 20 km (ODC / Multimodal ship leg).',
        example:
          'Revised Tax Invoice u/s 31(3)(a) can be issued within 1 month from date of grant of Registration Certificate for supplies made between liability date and certificate date.',
      },
    ],
  },
  {
    chapterName: '5.8 Returns and Payment of Taxes',
    keyPrinciples: [
      {
        title: 'GSTR-1/IFF/GSTR-3B/QRMP/GSTR-4/GSTR-9, Electronic Ledgers (Sec 49) & Interest (Sec 50)',
        description:
          '(1) GSTR-1 due 11th of next month (13th post-quarter for QRMP if T/O <= ₹5 Cr; optional IFF for M1/M2 by 13th up to ₹50L); (2) GSTR-3B due 20th of next month (22nd/24th post-quarter for QRMP; monthly tax deposit in PMT-06 by 25th via 35% Fixed Sum or Self-Assessment); (3) Composition CMP-08 quarterly by 18th + GSTR-4 annually by 30th April; Annual Return GSTR-9 by 31st December (exempt if T/O <= ₹2 Cr); (4) Electronic Cash Ledger deposits via UPI, IMPS, NEFT/RTGS, Net Banking, Card, or OTC (max ₹10,000/challan/period; PMT-06 valid 15 days); PMT-09 transfers balance across minor/major heads & distinct persons.',
        exception:
          'Interest u/s 50(1) @ 18% p.a. on delayed GSTR-3B applies ONLY on NET Cash Tax liability (unless filed post-proceedings u/s 73/74/74A); Wrongly availed AND utilised ITC attracts 18% p.a. u/s 50(3). Sec 37/39/44/52 bar filing returns beyond 3 years from original due date.',
        example:
          'Late Fee u/s 47 for delayed GSTR-1/3B is ₹50/day (₹25 CGST + ₹25 SGST) and ₹20/day for Nil returns, subject to turnover-linked caps.',
      },
    ],
  },

  // =========================================================================
  // MODULE 6: CUSTOMS ACT & RULES (10% Weightage)
  // =========================================================================
  {
    chapterName: '6.1 Customs Act – Basic Concepts and Definitions',
    keyPrinciples: [
      {
        title: 'Charging Event (Sec 12), Territorial Waters vs Indian Customs Waters (Sec 2) & Remission/Pilferage',
        description:
          '(1) Sec 12 levies Customs Duty on goods imported into or exported from India as per Customs Tariff Act, 1975; Taxable event for imports occurs when goods cross customs barriers and Bill of Entry for home consumption is filed; (2) Sec 2(28) Indian Territorial Waters = 12 nautical miles from baseline; Indian Customs Waters = up to Exclusive Economic Zone (200 nautical miles from baseline); (3) Sec 13 Pilfered Goods: Importer NOT liable if goods pilfered AFTER unloading and BEFORE order for clearance for home consumption (no duty payable unless restored); (4) Sec 23(1) Remission: Granted if goods lost/destroyed (not pilferage) anytime BEFORE clearance for home consumption.',
        exception:
          'Sec 25 conditional exemption notifications remain valid up to 31st March falling immediately after 2 years from date of grant/variation unless rescinded or specified otherwise. Sec 15/16 Relevant Date for Rate of Duty & Tariff Valuation: Home Consumption BoE = Later of BoE presentation or Entry Inwards; Warehouse Ex-Bond BoE = Date of presentation of Ex-Bond BoE.',
        example:
          'Under Sec 22 Abatement on damaged/deteriorated goods (prior to unloading or during unloading/warehousing before clearance), duty is reduced proportionately to (Damaged Value / Undamaged Value).',
      },
    ],
  },
  {
    chapterName: '6.2 Types of Duties',
    keyPrinciples: [
      {
        title: 'Basic Customs Duty, SWS (10%), IGST u/s 3(7), Compensation Cess, AIDC & Protective Duties',
        description:
          '(1) Basic Customs Duty (BCD — Sec 12 / First Schedule CTA 1975; Export Duty — Second Schedule); (2) Social Welfare Surcharge (SWS) @ 10% on BCD (exempt on IGST & GST Compensation Cess); (3) Agriculture Infrastructure and Development Cess (AIDC) on notified goods (e.g., gold, silver, apples); (4) IGST u/s 3(7) CTA 1975 levied on (Assessable Value + BCD + SWS + AIDC); (5) GST Compensation Cess u/s 3(9) on notified luxury/sin goods; (6) Protective / Countervailing Duty on Subsidized Articles (Sec 9) / Safeguard Duty (Sec 8B — max 4 yrs, extendable to 10 yrs; provisional 200 days) / Anti-Dumping Duty (Sec 9A — Lower of Margin of Dumping [Normal Value − Export Price] or Injury Margin; max 5 yrs).',
        exception:
          'Sec 19 Set of Articles rule: Where imported goods consist of a set of articles liable to different duty rates and values are not separately specified, the ENTIRE set is charged at the HIGHEST rate applicable to any article in the set.',
        example:
          'IGST paid on imported goods u/s 3(7) and GST Compensation Cess u/s 3(9) are eligible for GST Input Tax Credit (if used for taxable business), whereas BCD and SWS are NOT creditable under GST.',
      },
    ],
  },
  {
    chapterName: '6.3 Valuation Rules',
    keyPrinciples: [
      {
        title: 'Sec 14 Transaction Value, Exchange Rate & Customs Valuation (Import/Export) Rules, 2007',
        description:
          '(1) Sec 14 adopts Transaction Value (price actually paid or payable for delivery at time & place of importation) using CBIC notified exchange rate on date of filing Bill of Entry u/s 46 (Shipping Bill u/s 50 for exports); (2) Valuation Rules Hierarchy (Import Rules, 2007): Rule 3 (Transaction Value) -> Rule 4 (Identical Goods) -> Rule 5 (Similar Goods) -> Rule 7 (Deductive Value) -> Rule 8 (Computed Value) -> Rule 9 (Residual Method); Note: Importer may opt to reverse Rule 7 & Rule 8 order; (3) Related Persons (Rule 2(2)): Officers/directors, partners, employer-employee, >=5% common voting shares, control, same family; TV accepted if relationship did NOT influence price.',
        exception:
          'Rule 10(1) Mandatory Additions to FOB: Commissions/brokerage (EXCEPT Buying Commission!), containers/packing, buyer-supplied free/reduced-cost materials/tools/engineering/design undertaken OUTSIDE India, royalties/licence fees as condition of sale. Rule 10(2) Transport & Insurance: Actual freight & insurance up to place of importation; if Air freight > 20% of FOB -> cap at 20% of FOB; if Freight unascertainable -> 20% of FOB; if Insurance unascertainable -> 1.125% of FOB.',
        example:
          'Post-importation erection/installation, Indian port demurrage, unloading charges at Indian port (post-2017 amendment), and Buying Commission are EXCLUDED from Assessable Value.',
      },
    ],
    visualBreakdown: {
      title: 'Customs Import Valuation (Rule 10 Adjustments & Freight/Insurance Caps)',
      type: 'table',
      headers: ['Cost Element', 'Treatment in Customs Assessable Value (CIF)', 'Statutory Cap / Exchange Rate'],
      rows: [
        ['FOB Price + Rule 10(1) Additions (excl. Buying Commission)', 'Included in Customs FOB', 'Converted at CBIC Rate on BoE filing date'],
        ['Buying Commission (paid to buyer’s own agent abroad)', 'EXCLUDED from Assessable Value', 'Rule 10(1)(a)(i) explicit exclusion'],
        ['Cost of Transport / Freight (Sea / Land)', 'Actual freight up to place of importation (20% of FOB if unknown)', 'Rule 10(2)(a) — Includes ship demurrage/lighterage'],
        ['Air Freight', 'LOWER of Actual Air Freight OR 20% of Customs FOB', 'Rule 10(2) First Proviso 20% Air Cap'],
        ['Cost of Insurance', 'Actual insurance (1.125% of Customs FOB if unknown)', 'Rule 10(2)(b) / Third Proviso'],
        ['Unloading / Landing Charges at Indian Port', 'EXCLUDED (Zero notional 1% landing charge)', 'Post-2017 Rule 10(2) Amendment'],
      ],
    },
  },
  {
    chapterName: '6.4 Computation of Assessable Value and Duties',
    keyPrinciples: [
      {
        title: 'End-to-End Customs CIF & Duty Waterfall + Baggage / Duty Drawback Basics',
        description:
          '(1) Step 1: Compute Customs FOB (Invoice FOB + Rule 10(1) commissions/designs/royalties − Buying Commission − post-importation costs); (2) Step 2: Convert foreign currency to INR using CBIC notified rate on date of BoE presentation u/s 46 (for Exports: CBIC rate on Shipping Bill date u/s 50); (3) Step 3: Add Rule 10(2) Freight (Air capped at 20% of FOB; 20% if unknown) + Insurance (1.125% if unknown) = CIF / Assessable Value (AV); (4) Step 4: BCD = AV × BCD%; SWS = 10% of BCD; IGST = (AV + BCD + SWS) × IGST%; (5) Total Customs Duty = BCD + SWS + IGST (+ Cess if any).',
        exception:
          'For Warehoused Goods sold before clearance for home consumption (Sec 3(8A) CTA / Sec 14), IGST is computed on Higher of Original AV + BCD + SWS OR Last Transaction Value before Ex-Bond BoE + BCD + SWS. Export Duty = Export FOB × Export Duty Rate (SWS is exempt on exports).',
        example:
          'If AV = ₹10,00,000, BCD = 10%, IGST = 18%: BCD = ₹1,00,000 -> SWS (10% of BCD) = ₹10,000 -> IGST Base = ₹11,10,000 -> IGST = ₹1,99,800 -> Total Customs Duty = ₹3,09,800 (Effective rate = 30.98%).',
      },
    ],
    visualBreakdown: {
      title: 'Customs Duty Computation Waterfall (Standard Import Clearance)',
      type: 'flow',
      content:
        '1. Invoice Price + Rule 10(1) Additions (excl. Buying Commission) = Customs FOB (Convert via CBIC Exchange Rate on BoE date)\n' +
        '2. (+) Freight (Air <= 20% FOB; 20% if unknown) + Insurance (1.125% if unknown) = Assessable Value (AV / CIF)\n' +
        '3. (+) Basic Customs Duty (BCD = AV × BCD%)  -->  (+) Social Welfare Surcharge (SWS = 10% of BCD)\n' +
        '4. (+) IGST u/s 3(7) = (AV + BCD + SWS [+ AIDC]) × IGST%  -->  Total Duty = BCD + SWS + IGST (Creditable: IGST only)',
    },
  },
];

export const CMA_INTER_TAX_FORMULAS: FormulaItem[] = [
  {
    chapterName: '3.4 Taxation of Individual (including AMT, excluding Non-resident) & HUF',
    formulaName: 'Sec 87A Rebate & Marginal Relief under Default Regime Sec 115BAC(1A) (AY 2026-27)',
    equation: 'Net Tax (before 4% Cess) = Min(Computed Slab Tax, Total Income − ₹12,00,000)  [Max Rebate = ₹60,000 up to ₹12L]',
    context: 'Eliminates tax up to ₹12,00,000 for Resident Individuals and caps incremental tax above ₹12,00,000 to the incremental income.',
    variables: [
      { name: 'Computed Slab Tax', desc: 'Tax at AY 2026-27 Sec 115BAC(1A) slabs (4–8L: 5%, 8–12L: 10%, 12–16L: 15%, ...)' },
      { name: 'Special Rates', desc: 'Sec 87A rebate is NOT available against special-rate incomes (111A, 112, 112A, 115BB, 115BBJ)' },
    ],
    workedExample: {
      scenario: 'Resident Individual (Non-PGBP) has Total Income (Normal) of ₹12,20,000 for AY 2026-27 under Sec 115BAC(1A).',
      calculation:
        'Slab Tax: 0–4L (0) + 4–8L (20,000) + 8–12L (40,000) + 12–12.2L (3,000) = ₹63,000\nExcess Income above ₹12,00,000 = ₹20,000\nMarginal Relief = ₹63,000 − ₹20,000 = ₹43,000\nTax + 4% Cess = ₹20,000 × 1.04 = ₹20,800',
      output: '₹20,800 (Marginal Relief ₹43,000)',
    },
  },
  {
    chapterName: '2.3 Profits and Gains of Business or Profession (incl. Tax Audit u/s 44AB & Sec 43A/43B/43AA/44AD/44ADA/44AE)',
    formulaName: 'Working Partner Remuneration Ceiling u/s 40(b)(v) (Amended by Finance (No. 2) Act, 2024)',
    equation: 'Max Remuneration = Max(₹3,00,000, 90% of First ₹6,00,000 Book Profit) + 60% of Balance Book Profit > ₹6,00,000',
    context: 'Determines maximum allowable deduction for remuneration paid to working partners authorized by the Partnership Deed.',
    variables: [
      { name: 'Book Profit', desc: 'PGBP Net Profit before partner remuneration (after deducting <=12% partner interest and current depreciation)' },
    ],
    workedExample: {
      scenario: 'Partnership Firm earns Book Profit of ₹10,00,000 for PY 2025-26.',
      calculation: 'On first ₹6,00,000 @ 90% = ₹5,40,000\nOn balance ₹4,00,000 @ 60% = ₹2,40,000\nMax Allowable = ₹5,40,000 + ₹2,40,000 = ₹7,80,000',
      output: '₹7,80,000',
    },
  },
  {
    chapterName: '2.1 Salaries',
    formulaName: 'House Rent Allowance (HRA) Exemption u/s 10(13A) (Old Tax Regime Only)',
    equation: 'Exempt HRA = Min(Actual HRA, Rent Paid − 10% of Salary, 50% Metro / 40% Non-Metro of Salary)',
    context: 'Computes exempt HRA under Old Regime; Salary = Basic + DA (forming part of retirement benefits) + Turnover Commission.',
    variables: [
      { name: 'Metro Cities', desc: 'Mumbai, Delhi, Kolkata, and Chennai (50%); all other cities (40%)' },
    ],
  },
  {
    chapterName: '5.5 Computation of GST Liability',
    formulaName: 'Net GST Cash Liability after Sec 49A / Rule 88A ITC Set-Off',
    equation: 'Net Cash Payable = (Output IGST/CGST/SGST − Utilised ITC [IGST first -> CGST/SGST]) + RCM Output Tax in Cash',
    context: 'Mandatory ITC utilisation hierarchy enforcing full exhaustion of IGST credit before touching CGST or SGST credit.',
    variables: [
      { name: 'IGST ITC', desc: 'Must be zeroed out against IGST first, then CGST/SGST in any optimal proportion' },
      { name: 'RCM Tax', desc: 'Cannot be paid using Electronic Credit Ledger; must be discharged in Cash' },
    ],
  },
  {
    chapterName: '6.4 Computation of Assessable Value and Duties',
    formulaName: 'Customs Assessable Value (CIF) & Total Import Duty (BCD + SWS + IGST)',
    equation: 'AV = Customs FOB + Freight (Air <= 20% FOB) + Insurance  |  Total Duty = BCD + (10% × BCD) + IGST% × (AV + BCD + SWS)',
    context: 'Standard Customs import duty waterfall using CBIC notified exchange rate on date of Bill of Entry presentation u/s 46.',
    variables: [
      { name: 'AV', desc: 'Assessable Value = CIF Value after Rule 10(1) & Rule 10(2) adjustments (No 1% landing charge)' },
      { name: 'SWS', desc: 'Social Welfare Surcharge @ 10% on BCD only (not on IGST)' },
    ],
    workedExample: {
      scenario: 'Assessable Value = ₹10,00,000; BCD = 10%; IGST = 18%.',
      calculation: 'BCD = ₹1,00,000\nSWS = 10% of ₹1,00,000 = ₹10,000\nIGST Base = ₹10,00,000 + ₹1,00,000 + ₹10,000 = ₹11,10,000\nIGST = 18% of ₹11,10,000 = ₹1,99,800\nTotal Duty = ₹1,00,000 + ₹10,000 + ₹1,99,800 = ₹3,09,800',
      output: '₹3,09,800 (IGST ₹1,99,800 eligible for ITC)',
    },
  },
];

export const CMA_INTER_TAX_SECTIONS: StatutorySection[] = [
  {
    number: 'Sec 2(1A), 4, 5, 6, 9 & 10(1) (Income-tax Act, 1961)',
    heading: 'Module 1: Basis of Charge, Residential Status (ROR/RNOR/NR) & Agricultural Income',
    purpose: 'Establishes charge u/s 4 (with Sec 172–176 exceptions), 182/60+365/120-day residency & Sec 6(1A) Deemed Resident tests, Sec 5 global vs Indian scope, Rule 7/7A/7B/8 agro split, and Partial Integration.',
    subsections: [
      { number: 'Sec 6(1) & 6(1A)', heading: 'Individual Residency & Deemed Resident', purpose: '182 days or 60+365 days; 120+365 days for visits with >₹15L Indian income (RNOR); Sec 6(1A) Indian citizen >₹15L not taxed abroad = RNOR.' },
      { number: 'Rule 7A, 7B & 8', heading: 'Composite Agro-Business Bifurcation', purpose: 'Tea 60:40 (Rule 8), Rubber 65:35 (Rule 7A), Coffee cured 75:25 (Rule 7B(1)), Coffee roasted/grounded 60:40 (Rule 7B(1A)).' },
    ],
  },
  {
    number: 'Sec 15–17, 22–27, 28–44AE, 45–55A & 56–59 (Income-tax Act, 1961)',
    heading: 'Module 2: Five Heads of Income (Salaries, HP, PGBP, Capital Gains, IFOS)',
    purpose: 'Governs Salary ₹75k/₹50k Std Deduction & retirement ceilings (Gratuity ₹20L, Leave Encashment ₹25L), HP Sec 23/24(b), PGBP Sec 32/40(a)(ia)/40A(3)/40(b)/43B(h)/44AB/44AD/44ADA/44AE, CG 12m/24m & 20%/12.5% rates, and IFOS Sec 56(2)(x) ₹50k rules.',
    subsections: [
      { number: 'Sec 40(b)(v) & 43B(h)', heading: 'Partner Remuneration & MSE 15/45-Day Rule', purpose: 'First ₹6L Book Profit: Max(₹3L, 90%) + 60% balance; MSE payables deductible only on actual payment within 15/45 days.' },
      { number: 'Sec 111A, 112 & 112A', heading: 'Post-23.07.2024 Capital Gains Tax Rates', purpose: 'STCG 111A = 20%; LTCG 112A = 12.5% (>₹1.25L); LTCG 112 = 12.5% without indexation (Ind/HUF pre-23.7.24 L&B grandfathered).' },
    ],
  },
  {
    number: 'Sec 60–64, 70–80, 80C–80U, 115BAC(1A), 115JC, 139–143(1) & 192–211',
    heading: 'Module 3: Clubbing, Set-Off, Deductions, AY 2026-27 Regimes, TDS/TCS, Return, PAN & 143(1)',
    purpose: 'Covers Sec 64 clubbing, Sec 70–80 loss rules (HP loss barred under 115BAC), 80CCD(2) 14% NPS, AY 2026-27 Sec 115BAC(1A) 0–24L+ slabs & ₹60k 87A rebate up to ₹12L, AMT u/s 115JC, Advance Tax, TDS/TCS, ITR-U (48m), PAN 139A/139AA, 140A & 143(1).',
  },
  {
    number: 'Articles 246A, 269A, 279A & 366(12A) (Constitution of India)',
    heading: 'Module 4: Concept of Indirect Taxes & Constitutional Validity of GST',
    purpose: 'Grants concurrent GST power u/Art 246A, exclusive IGST power u/Art 269A, establishes GST Council u/Art 279A (50% quorum, 75% weighted majority = 1/3 Centre + 2/3 States), and excludes alcoholic liquor u/Art 366(12A).',
  },
  {
    number: 'Sec 7–18, 22–36, 37–50 (CGST Act) & Sec 5, 10, 12 (IGST Act)',
    heading: 'Module 5: GST Law — Supply, RCM, Composition, PoS/ToS/VoS, ITC, Set-Off, Registration & Returns',
    purpose: 'Covers Sec 7 Supply + Schedules I–III, Sec 8 Composite/Mixed, Sec 9(3)/9(5) RCM/ECO, Sec 10 Composition (₹1.5Cr/₹75L & ₹50L), IGST PoS, CGST ToS/VoS, Sec 16–18 ITC & 17(5) Blocked Credits, Rule 88A Set-Off, Sec 22–24 Registration, E-Invoice/E-Way Bill, GSTR-1/3B/QRMP & Sec 50 Interest.',
  },
  {
    number: 'Sec 2, 12, 13, 14, 15, 19, 22, 23, 25, 46 (Customs Act, 1962) & CTA 1975 / Rules 2007',
    heading: 'Module 6: Customs Act & Rules — Concepts, Duties, Valuation & Duty Waterfall',
    purpose: 'Defines 12nm Territorial Waters vs 200nm Indian Customs Waters, Sec 13 Pilferage, Sec 23 Remission, BCD/SWS 10%/IGST 3(7)/AIDC/ADD/Safeguard duties, Rule 3–9 valuation hierarchy, and Rule 10(1)/(2) FOB-to-CIF additions (20% Air Freight cap & 1.125% Insurance).',
  },
];

export const CMA_INTER_TAX_LIMITS: LimitRateItem[] = [
  { item: 'AY 2026-27 Default Regime Sec 115BAC(1A) — Slabs & Basic Exemption', limitRate: '0–4L: 0% | 4–8L: 5% | 8–12L: 10% | 12–16L: 15% | 16–20L: 20% | 20–24L: 25% | >24L: 30%', remarks: 'Uniform ₹4,00,000 basic exemption regardless of age; Max Surcharge capped at 25%.' },
  { item: 'AY 2026-27 Rebate u/s 87A (Resident Individual)', limitRate: 'Up to ₹60,000 if Total Income <= ₹12,00,000 (115BAC) | ₹12,500 <= ₹5L (Old)', remarks: 'Marginal Relief available above ₹12L under 115BAC(1A); NEVER allowed on special rate incomes (111A/112/112A/115BB).' },
  { item: 'Salary Standard Deduction & Retirement Ceilings', limitRate: 'Std Ded: ₹75,000 (115BAC) / ₹50,000 (Old) | Gratuity: ₹20L | Leave Encash: ₹25L', remarks: 'Employer RPF+NPS+SAF > ₹7,50,000 taxable u/s 17(2)(vii); Employer NPS 80CCD(2) = 14% under 115BAC.' },
  { item: 'PGBP Partner Remuneration u/s 40(b)(v), Cash Cap & MSE Rule', limitRate: 'First ₹6L BP: Max(₹3L, 90%) + 60% Bal | Cash: ₹10k (₹35k GTA) | MSE: 15/45 Days', remarks: 'Sec 43B(h) MSE payment has no Sec 139(1) due-date grace; Tax Audit u/s 44AB > ₹1Cr/₹10Cr (Prof > ₹50L).' },
  { item: 'Capital Gains (Transfer >= 23.07.2024) & Exemptions', limitRate: 'STCG 111A: 20% | LTCG 112A: 12.5% (>₹1.25L) | LTCG 112: 12.5% (No Index)', remarks: 'Holding period: 12m (Listed Securities) / 24m (All Others); Sec 54/54F capped at ₹10 Cr; Sec 54EC ₹50L.' },
  { item: 'TDS Reduced 2% Sections & Return Filing Timelines', limitRate: '2% TDS: 194D/194G/194H/194-IB/194M | ITR-U 139(8A): Within 48 Months', remarks: 'Sec 194IA (1% >= ₹50L property); 194T Partner TDS 10% (>₹20k); Sec 234F Late Fee ₹5,000 (₹1,000 <= ₹5L).' },
  { item: 'GST Registration, Composition, E-Invoice & E-Way Bill', limitRate: 'Reg: ₹10L/₹20L/₹40L | Comp: ₹1.5Cr (₹75L) & ₹50L | E-Inv: >₹5Cr | EWB: >₹50k', remarks: 'ITC 180-day vendor payment; 30th Nov ITC cut-off; EWB validity 1 day/200 km (20 km ODC); Rule 86B 1% Cash > ₹50L/m.' },
  { item: 'Customs Valuation Caps & Duties', limitRate: 'Air Freight Cap: 20% FOB | Unknown Freight: 20% | Unknown Ins: 1.125% | SWS: 10% BCD', remarks: 'Zero 1% notional landing charge; Indian Customs Waters = 200 nm; Conditional exemption valid 2 yrs till 31st March.' },
];

export const CMA_INTER_TAX_QUIZ_QUESTIONS: QuizQuestionItem[] = [
  {
    type: 'general',
    data: {
      id: 'CMAInterTax_Q_01',
      subjectId: 'CMAInterTax',
      chapterName: '3.4 Taxation of Individual (including AMT, excluding Non-resident) & HUF',
      questionText: 'For AY 2026-27 under the Default Tax Regime u/s 115BAC(1A), what is the Basic Exemption Limit and maximum Rebate u/s 87A for a Resident Individual (assuming normal income)?',
      options: [
        'Basic Exemption ₹4,00,000; Rebate up to ₹60,000 if Total Income <= ₹12,00,000 (with Marginal Relief)',
        'Basic Exemption ₹3,00,000; Rebate up to ₹25,000 if Total Income <= ₹7,00,000',
        'Basic Exemption ₹2,50,000; Rebate up to ₹12,500 if Total Income <= ₹5,00,000',
        'Basic Exemption ₹5,00,000; Rebate up to ₹50,000 if Total Income <= ₹10,00,000',
      ],
      correctOptionIndex: 0,
      explanation: 'Under Sec 115BAC(1A) amended by Finance Act, 2025 (AY 2026-27), the basic exemption limit is ₹4,00,000 regardless of age, and a resident individual with total income <= ₹12,00,000 receives rebate u/s 87A up to ₹60,000 (with marginal relief, excluding special rate incomes).',
    } as GeneralQuestion,
  },
  {
    type: 'general',
    data: {
      id: 'CMAInterTax_Q_02',
      subjectId: 'CMAInterTax',
      chapterName: '2.3 Profits and Gains of Business or Profession (incl. Tax Audit u/s 44AB & Sec 43A/43B/43AA/44AD/44ADA/44AE)',
      questionText: 'Under amended Sec 40(b)(v), what is the maximum permissible remuneration to working partners for a partnership firm reporting Book Profit of ₹10,00,000?',
      options: [
        '₹7,80,000 (90% of first ₹6,00,000 + 60% of balance ₹4,00,000)',
        '₹6,90,000 (90% of first ₹3,00,000 + 60% of balance ₹7,00,000)',
        '₹6,00,000 (flat 60% of Book Profit)',
        '₹5,40,000 (90% capped at ₹6,00,000)',
      ],
      correctOptionIndex: 0,
      explanation: 'Amended Sec 40(b)(v) allows higher of ₹3,00,000 or 90% on the first ₹6,00,000 of Book Profit (₹5,40,000) plus 60% on the balance ₹4,00,000 (₹2,40,000) = ₹7,80,000.',
    } as GeneralQuestion,
  },
  {
    type: 'general',
    data: {
      id: 'CMAInterTax_Q_03',
      subjectId: 'CMAInterTax',
      chapterName: '5.5 Computation of GST Liability',
      questionText: 'Under Sec 49A and Rule 88A of CGST Rules, which Input Tax Credit must be exhausted COMPLETELY first, and how may its remaining balance be utilised?',
      options: [
        'IGST Credit must be exhausted first against IGST, and the balance against CGST and/or SGST/UTGST in any order and any proportion',
        'CGST Credit must be exhausted first against CGST and SGST equally',
        'SGST Credit must be exhausted first against IGST, then CGST',
        'CGST and SGST Credits can be freely cross-utilised against each other before using IGST Credit',
      ],
      correctOptionIndex: 0,
      explanation: 'Rule 88A mandates exhausting IGST ITC completely before utilising CGST or SGST ITC. After offsetting IGST liability, remaining IGST ITC may be set off against CGST and/or SGST in any order/proportion.',
    } as GeneralQuestion,
  },
  {
    type: 'general',
    data: {
      id: 'CMAInterTax_Q_04',
      subjectId: 'CMAInterTax',
      chapterName: '6.3 Valuation Rules',
      questionText: 'While computing Customs Assessable Value of goods imported by Air where actual air freight exceeds 20% of Customs FOB and insurance is unascertainable, what adjustments apply under Rule 10(2)?',
      options: [
        'Air Freight is restricted to 20% of Customs FOB; Insurance is taken at 1.125% of Customs FOB; zero notional landing charge',
        'Actual Air Freight is added in full; Insurance is taken at 1.125% of CIF; plus 1% landing charge',
        'Air Freight is restricted to 20% of Invoice Value; Insurance is taken at 2% of FOB',
        'Buying Commission is added and Air Freight is restricted to 10% of FOB',
      ],
      correctOptionIndex: 0,
      explanation: 'Under Rule 10(2) of Customs Valuation (Determination of Value of Imported Goods) Rules, 2007, air freight is capped at 20% of Customs FOB, unascertainable insurance is 1.125% of FOB, and the 1% notional landing charge stands omitted.',
    } as GeneralQuestion,
  },
];
