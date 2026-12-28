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
    label: 'Section B: Indirect Taxation (50% Weightage — Modules 4–6)',
    url: '/assets/aistudio/P7B_0904_2026_9d209096.pdf',
    marks: '50 Marks',
    pages: 'ICMAI Study Notes (Feb 2026 Ed.) · Pages 1–396',
  },
];

export const CMA_INTER_TAX_CHAPTERS: string[] = [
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
  { item: 'GST Registration, Composition, E-Invoice & E-Way Bill', limitRate: 'Reg: ₹10L/₹20L/₹40L | Comp: ₹1.5Cr (₹75L) & ₹50L | E-Inv: >₹5Cr | EWB: >₹50k', remarks: 'ITC 180-day vendor payment; 30th Nov ITC cut-off; EWB validity 1 day/200 km (20 km ODC); Rule 86B 1% Cash > ₹50L/m.' },
  { item: 'Customs Valuation Caps & Duties', limitRate: 'Air Freight Cap: 20% FOB | Unknown Freight: 20% | Unknown Ins: 1.125% | SWS: 10% BCD', remarks: 'Zero 1% notional landing charge; Indian Customs Waters = 200 nm; Conditional exemption valid 2 yrs till 31st March.' },
];

export const CMA_INTER_TAX_QUIZ_QUESTIONS: QuizQuestionItem[] = [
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
