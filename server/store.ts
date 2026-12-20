import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AuditLogEntry,
  CorporateDatabase,
  CurrencyCode,
  RoleLevel,
} from '../src/types/corporate.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'fils-corp-db.json');

export const FX_RATES_TO_USD: Record<CurrencyCode, number> = {
  USD: 1,
  RWF: 0.00073,
  EUR: 1.08,
  GBP: 1.27,
  CNY: 0.138,
  AED: 0.272,
  KES: 0.0077,
};

export function toUsdEquivalent(amount: number, currency: CurrencyCode): number {
  const rate = FX_RATES_TO_USD[currency] ?? 1;
  return Math.round(amount * rate * 100) / 100;
}

export function computeIntegrityHash(payload: string, prevHash = 'GENESIS'): string {
  return crypto
    .createHash('sha256')
    .update(`${prevHash}:${payload}`)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
}

function createInitialSeed(): CorporateDatabase {
  const now = new Date().toISOString();

  const initialAudit: AuditLogEntry = {
    id: 'aud-001',
    timestamp: now,
    actor: 'Group Governance Office',
    role: 'Group CEO',
    action: 'INITIALIZE_HOLDING_REGISTRY',
    module: 'Administration & Security',
    details: 'Initialized FILS MULTINATIONAL CORPORATION holding registry blueprint (Kigali HQ).',
    integrityHash: computeIntegrityHash('INITIALIZE_HOLDING_REGISTRY'),
  };

  return {
    corporateProfile: {
      legalName: 'FILS MULTINATIONAL CORPORATION',
      shortName: 'FILS CORP',
      tagline: 'Building Businesses. Connecting Nations. Creating the Future.',
      headquarters: 'Kigali, Republic of Rwanda (Proposed Holding HQ)',
      structure: 'Holding Company with Independent Legal Subsidiaries',
      stage: 'Holding Incorporation & Multi-Sector Structuring',
      fiscalYear: 2026,
      fxRatesToUsd: FX_RATES_TO_USD,
      mfaEnforced: true,
      encryptionStandard: 'AES-256-GCM / SHA-256 Audit Chain',
    },
    divisions: [
      {
        id: 'div-tech',
        code: 'FTC',
        name: 'FILS TECHNOLOGIES',
        shortName: 'Technology',
        sector: 'Software, AI, Cybersecurity & Telecom',
        description:
          'Enterprise software engineering, sovereign AI infrastructure, cybersecurity governance, telecommunications, and public-private digital transformation.',
        capabilities: ['Enterprise Software', 'Applied AI Systems', 'Cybersecurity Operations', 'Telecom & Cloud Transformation'],
        directorName: 'Pending Executive Appointment',
        headquartersCountry: 'Rwanda',
        legalStatus: 'Pending Registration',
        registryAuthority: 'Rwanda Development Board (RDB) & RURA ICT Licensing',
        licenseRequirement: 'Telecommunications & Data Protection Certification (NCSA)',
        complianceProgress: 65,
        allocatedBudgetUsd: 185000,
        imageUrl: '/src/assets/images/division_tech_datacenter_1796859404681.jpg',
      },
      {
        id: 'div-const',
        code: 'FCR',
        name: 'FILS CONSTRUCTION & REAL ESTATE',
        shortName: 'Construction',
        sector: 'Infrastructure, Commercial & Residential Development',
        description:
          'Turnkey commercial towers, civil engineering infrastructure, sustainable urban housing, and institutional property asset management.',
        capabilities: ['Civil Infrastructure', 'Commercial Developments', 'Residential Communities', 'Asset & Facility Management'],
        directorName: 'Pending Executive Appointment',
        headquartersCountry: 'Rwanda',
        legalStatus: 'Formation Blueprint',
        registryAuthority: 'RDB & Rwanda Housing Authority (RHA)',
        licenseRequirement: 'Category A Building Contractor Permit & EIA Clearance',
        complianceProgress: 45,
        allocatedBudgetUsd: 240000,
      },
      {
        id: 'div-health',
        code: 'FHC',
        name: 'FILS HEALTHCARE',
        shortName: 'Healthcare',
        sector: 'Hospital Infrastructure, MedTech & Clinical Systems',
        description:
          'Turnkey hospital development, medical diagnostic equipment supply chains, clinical services management, and digital health platforms.',
        capabilities: ['Hospital Projects', 'Medical Equipment Supply', 'Clinical Care Operations', 'Health Informatics'],
        directorName: 'Pending Executive Appointment',
        headquartersCountry: 'Rwanda',
        legalStatus: 'Licensing Review',
        registryAuthority: 'Ministry of Health & Rwanda FDA',
        licenseRequirement: 'Medical Device Importation & Clinical Facility Accreditation',
        complianceProgress: 52,
        allocatedBudgetUsd: 160000,
        imageUrl: '/src/assets/images/division_healthcare_medtech_1796859404497.jpg',
      },
      {
        id: 'div-trans',
        code: 'FTL',
        name: 'FILS TRANSPORT & LOGISTICS',
        shortName: 'Transport',
        sector: 'International Freight, Cargo & Fleet Corridors',
        description:
          'Cross-border sea, air, and land freight forwarding, bonded warehousing, cold-chain cargo transit, and enterprise fleet telematics.',
        capabilities: ['International Shipping', 'Cross-Border Cargo', 'Last-Mile Delivery', 'Fleet Management'],
        directorName: 'Pending Executive Appointment',
        headquartersCountry: 'Rwanda / East Africa Corridor',
        legalStatus: 'Pending Registration',
        registryAuthority: 'RDB, RRA Customs & East African Community Transit Authority',
        licenseRequirement: 'Bonded Freight Forwarder & Cross-Border Carrier License',
        complianceProgress: 58,
        allocatedBudgetUsd: 150000,
        imageUrl: '/src/assets/images/division_logistics_port_1796859404344.jpg',
      },
      {
        id: 'div-energy',
        code: 'FEN',
        name: 'FILS ENERGY',
        shortName: 'Energy',
        sector: 'Renewable Solar, Microgrids & Power Infrastructure',
        description:
          'Utility-scale solar generation, commercial industrial microgrids, substation engineering, and clean rural electrification programs.',
        capabilities: ['Renewable Power Plants', 'Solar Photovoltaic Arrays', 'Grid Infrastructure', 'Industrial Power Solutions'],
        directorName: 'Pending Executive Appointment',
        headquartersCountry: 'Rwanda',
        legalStatus: 'Licensing Review',
        registryAuthority: 'RURA & Rwanda Energy Group (REG)',
        licenseRequirement: 'Independent Power Producer (IPP) Concession & Grid PPA',
        complianceProgress: 50,
        allocatedBudgetUsd: 210000,
        imageUrl: '/src/assets/images/division_energy_solar_1796859404290.jpg',
      },
      {
        id: 'div-trade',
        code: 'FTR',
        name: 'FILS TRADE & COMMERCE',
        shortName: 'Trade',
        sector: 'Import/Export, B2B Distribution & Supplier Networks',
        description:
          'Structured international commodity trade, multi-country import/export facilitation, wholesale distribution, and vetted supplier management.',
        capabilities: ['Import & Export Desk', 'Cross-Border Trade', 'Wholesale & Retail Supply', 'Supplier Governance'],
        directorName: 'Pending Executive Appointment',
        headquartersCountry: 'Rwanda / UAE / China Corridors',
        legalStatus: 'Pending Registration',
        registryAuthority: 'RDB & Rwanda Standards Board (RSB)',
        licenseRequirement: 'General Import/Export Customs Code & Quality Conformity',
        complianceProgress: 60,
        allocatedBudgetUsd: 120000,
      },
      {
        id: 'div-fin',
        code: 'FFS',
        name: 'FILS FINANCIAL SERVICES',
        shortName: 'Financial Services',
        sector: 'Corporate Treasury, Advisory & Licensed Investment Administration',
        description:
          'Internal holding treasury, multi-currency corporate budgeting, statutory financial reporting, and investment administration strictly subject to central bank licensing.',
        capabilities: ['Group Treasury', 'Budget Governance', 'Statutory Reporting', 'Investment Administration (Subject to Licensing)'],
        directorName: 'Pending Licensed Principal',
        headquartersCountry: 'Rwanda (KIFC)',
        legalStatus: 'Licensing Review',
        registryAuthority: 'National Bank of Rwanda (BNR) & Capital Market Authority (CMA)',
        licenseRequirement: 'Mandatory BNR / CMA Financial Institution Authorization Prior to Public Capital Operations',
        complianceProgress: 40,
        allocatedBudgetUsd: 175000,
      },
      {
        id: 'div-agri',
        code: 'FAG',
        name: 'FILS AGRICULTURE',
        shortName: 'Agriculture',
        sector: 'Agribusiness, Agro-Processing & Export Commodities',
        description:
          'Modernized agricultural value chains, climate-resilient food processing plants, precision agritech, and certified international commodity exports.',
        capabilities: ['Commercial Agribusiness', 'Food Processing Facilities', 'Precision Agritech', 'International Agro-Trade'],
        directorName: 'Pending Executive Appointment',
        headquartersCountry: 'Rwanda',
        legalStatus: 'Formation Blueprint',
        registryAuthority: 'NAEB & Rwanda Agriculture Board (RAB)',
        licenseRequirement: 'Phytosanitary Export Certification & Food Safety Standards',
        complianceProgress: 42,
        allocatedBudgetUsd: 110000,
      },
      {
        id: 'div-edu',
        code: 'FED',
        name: 'FILS EDUCATION & INNOVATION',
        shortName: 'Education',
        sector: 'Executive Training, Digital Academy & Applied R&D',
        description:
          'Corporate leadership academies, digital vocational engineering programs, applied industrial research, and regional workforce readiness.',
        capabilities: ['Executive Training', 'Digital Learning Platforms', 'Applied R&D Labs', 'Skills Development'],
        directorName: 'Pending Executive Appointment',
        headquartersCountry: 'Rwanda',
        legalStatus: 'Formation Blueprint',
        registryAuthority: 'Higher Education Council (HEC) & Rwanda TVET Board',
        licenseRequirement: 'Accredited Training Institution Registration',
        complianceProgress: 48,
        allocatedBudgetUsd: 95000,
      },
    ],
    projects: [
      {
        id: 'prj-001',
        code: 'FILS-HQ-2026-01',
        title: 'Kigali Holding Incorporation & Governance Charter',
        divisionId: 'div-fin',
        region: 'Rwanda (HQ)',
        country: 'Rwanda',
        managerName: 'Group Legal & Incorporation Counsel',
        assignedStaffCount: 4,
        budgetUsd: 85000,
        spentUsd: 32400,
        currency: 'USD',
        status: 'In Execution',
        progressPct: 68,
        deadline: '2026-12-30',
        regulatoryGate: 'RDB Holding Memorandum & KIFC Tax Structuring',
        milestones: [
          { id: 'm1', title: 'Draft Articles of Association', dueDate: '2026-11-15', completed: true },
          { id: 'm2', title: 'Submit RDB Holding Registration File', dueDate: '2026-12-18', completed: false },
          { id: 'm3', title: 'Execute Statutory Audit Appointment', dueDate: '2026-12-30', completed: false },
        ],
        updatedAt: now,
      },
      {
        id: 'prj-002',
        code: 'FILS-TEC-2026-02',
        title: 'Unified Enterprise ERP & Sovereign AI Core Architecture',
        divisionId: 'div-tech',
        region: 'Rwanda (HQ)',
        country: 'Rwanda',
        managerName: 'Principal Systems Architect',
        assignedStaffCount: 6,
        budgetUsd: 140000,
        spentUsd: 48200,
        currency: 'USD',
        status: 'In Execution',
        progressPct: 55,
        deadline: '2027-02-28',
        regulatoryGate: 'Rwanda Law No. 058/2021 Data Protection Assessment',
        milestones: [
          { id: 'm4', title: 'Multi-Currency Accounting Schema', dueDate: '2026-12-01', completed: true },
          { id: 'm5', title: 'AI Executive Document Engine', dueDate: '2027-01-15', completed: false },
        ],
        updatedAt: now,
      },
      {
        id: 'prj-003',
        code: 'FILS-ENR-2027-01',
        title: 'East Africa Commercial Solar Microgrid Feasibility Study',
        divisionId: 'div-energy',
        region: 'East Africa',
        country: 'Rwanda / Kenya',
        managerName: 'Energy Infrastructure Lead',
        assignedStaffCount: 5,
        budgetUsd: 115000,
        spentUsd: 19500,
        currency: 'USD',
        status: 'Scoping & Compliance',
        progressPct: 30,
        deadline: '2027-04-30',
        regulatoryGate: 'RURA Environmental & Grid Interconnection Clearance',
        milestones: [
          { id: 'm6', title: 'Irradiance & Land Survey', dueDate: '2027-01-20', completed: true },
          { id: 'm7', title: 'IPP Licensing Application', dueDate: '2027-03-10', completed: false },
        ],
        updatedAt: now,
      },
      {
        id: 'prj-004',
        code: 'FILS-LOG-2027-01',
        title: 'Mombasa–Kigali Bonded Cold-Chain Corridor Scoping',
        divisionId: 'div-trans',
        region: 'East Africa',
        country: 'Kenya / Rwanda',
        managerName: 'Corridor Operations Planner',
        assignedStaffCount: 3,
        budgetUsd: 95000,
        spentUsd: 14800,
        currency: 'USD',
        status: 'Scoping & Compliance',
        progressPct: 24,
        deadline: '2027-05-15',
        regulatoryGate: 'EAC Cross-Border Bonded Transit Permit',
        milestones: [
          { id: 'm8', title: 'Port Terminal Partner MoU Draft', dueDate: '2027-02-01', completed: false },
        ],
        updatedAt: now,
      },
    ],
    financials: [
      {
        id: 'fin-001',
        reference: 'CAP-2026-001',
        date: '2026-10-15',
        divisionId: 'div-fin',
        category: 'Investment Allocation',
        description: 'Founding Shareholder Seed Capital Commitment (Holding Escrow)',
        amount: 250000,
        currency: 'USD',
        usdEquivalent: 250000,
        paymentStatus: 'Settled',
        counterparty: 'Founding Holding Partners',
        createdBy: 'Chief Financial Officer',
      },
      {
        id: 'fin-002',
        reference: 'EXP-2026-002',
        date: '2026-11-03',
        divisionId: 'div-fin',
        category: 'Operating Expense',
        description: 'Kigali Holding Incorporation, Legal Structuring & Compliance Retainer',
        amount: 24500,
        currency: 'USD',
        usdEquivalent: 24500,
        paymentStatus: 'Settled',
        counterparty: 'East Africa Corporate Legal Counsel',
        createdBy: 'Chief Financial Officer',
      },
      {
        id: 'fin-003',
        reference: 'EXP-2026-003',
        date: '2026-11-18',
        divisionId: 'div-tech',
        category: 'Capital Expenditure',
        description: 'Core Cloud Infrastructure & Security Compliance Architecture',
        amount: 42000000,
        currency: 'RWF',
        usdEquivalent: toUsdEquivalent(42000000, 'RWF'),
        paymentStatus: 'Settled',
        counterparty: 'Regional Data Hosting Provider',
        createdBy: 'Group CEO',
      },
      {
        id: 'fin-004',
        reference: 'REV-2026-004',
        date: '2026-11-28',
        divisionId: 'div-tech',
        category: 'Revenue',
        description: 'Enterprise Digital Transformation Advisory Milestone 1',
        amount: 38000,
        currency: 'USD',
        usdEquivalent: 38000,
        paymentStatus: 'Settled',
        counterparty: 'Regional Logistics Client',
        createdBy: 'Division Director',
      },
      {
        id: 'fin-005',
        reference: 'REV-2026-005',
        date: '2026-12-04',
        divisionId: 'div-trade',
        category: 'Invoice',
        description: 'Cross-Border Supply Sourcing Advisory Fee (Euro Corridor)',
        amount: 22500,
        currency: 'EUR',
        usdEquivalent: toUsdEquivalent(22500, 'EUR'),
        paymentStatus: 'Invoiced',
        counterparty: 'European Industrial Partner',
        createdBy: 'Chief Financial Officer',
      },
      {
        id: 'fin-006',
        reference: 'TAX-2026-006',
        date: '2026-12-05',
        divisionId: 'div-fin',
        category: 'Tax Record',
        description: 'RRA Statutory Withholding & Pre-Operational Filing Provision',
        amount: 6400000,
        currency: 'RWF',
        usdEquivalent: toUsdEquivalent(6400000, 'RWF'),
        paymentStatus: 'Tax Filed',
        counterparty: 'Rwanda Revenue Authority (RRA)',
        createdBy: 'Chief Financial Officer',
      },
    ],
    employees: [
      {
        id: 'emp-001',
        employeeCode: 'FC-0001',
        fullName: 'Executive Founding Office',
        roleTitle: 'Group Chief Executive Officer',
        accessLevel: 'Group CEO',
        divisionId: 'div-fin',
        location: 'Kigali, Rwanda',
        employmentType: 'Executive',
        monthlySalaryUsd: 8500,
        attendanceStatus: 'On Duty',
        performanceRating: 'Governance Mandate',
        trainingCompleted: 'Cross-Border Corporate Governance',
        joinedDate: '2026-10-01',
      },
      {
        id: 'emp-002',
        employeeCode: 'FC-0002',
        fullName: 'Amina Uwimana',
        roleTitle: 'Chief Financial & Compliance Officer',
        accessLevel: 'Chief Financial Officer',
        divisionId: 'div-fin',
        location: 'Kigali, Rwanda',
        employmentType: 'Executive',
        monthlySalaryUsd: 6800,
        attendanceStatus: 'On Duty',
        performanceRating: 'Exceeds Expectations',
        trainingCompleted: 'IFRS Multi-Currency & BNR Regulatory Compliance',
        joinedDate: '2026-10-15',
      },
      {
        id: 'emp-003',
        employeeCode: 'FC-0003',
        fullName: 'Jean-Paul Mugisha',
        roleTitle: 'Chief Operating Officer',
        accessLevel: 'Chief Operating Officer',
        divisionId: 'div-trans',
        location: 'Kigali, Rwanda',
        employmentType: 'Executive',
        monthlySalaryUsd: 6500,
        attendanceStatus: 'On Duty',
        performanceRating: 'Exceeds Expectations',
        trainingCompleted: 'EAC Supply Chain & ISO 9001 Operations',
        joinedDate: '2026-10-20',
      },
      {
        id: 'emp-004',
        employeeCode: 'FC-0004',
        fullName: 'Clarisse Mukamana',
        roleTitle: 'Principal Enterprise Systems Architect',
        accessLevel: 'Division Director',
        divisionId: 'div-tech',
        location: 'Kigali, Rwanda',
        employmentType: 'Full-Time',
        monthlySalaryUsd: 5200,
        attendanceStatus: 'On Duty',
        performanceRating: 'Strong Performer',
        trainingCompleted: 'Zero-Trust Security & Sovereign AI Systems',
        joinedDate: '2026-11-01',
      },
    ],
    jobApplications: [
      {
        id: 'job-001',
        candidateName: 'David Nkurunziza',
        email: 'd.nkurunziza@example.rw',
        roleApplied: 'Senior Renewable Energy Project Engineer',
        divisionId: 'div-energy',
        country: 'Rwanda',
        experienceYears: 7,
        status: 'Interview',
        submittedAt: '2026-12-01T09:30:00Z',
      },
      {
        id: 'job-002',
        candidateName: 'Mei Lin Chen',
        email: 'm.chen@example.cn',
        roleApplied: 'Cross-Border Trade & Procurement Manager',
        divisionId: 'div-trade',
        country: 'China',
        experienceYears: 9,
        status: 'Screening',
        submittedAt: '2026-12-04T14:15:00Z',
      },
    ],
    globalOperations: [
      {
        id: 'reg-rwanda',
        regionName: 'Rwanda (HQ)',
        primaryHub: 'Kigali International Financial Centre',
        localCurrency: 'RWF',
        entityStatus: 'Pending Registration',
        regulatoryFramework: 'RDB Companies Act, KIFC Holding Regime & RRA Tax Code',
        complianceOfficer: 'Chief Financial & Compliance Officer',
        activePartnerships: 2,
        notes: 'Primary holding company headquarters and central governance seat.',
      },
      {
        id: 'reg-ea',
        regionName: 'East Africa',
        primaryHub: 'Nairobi, Mombasa & Dar es Salaam Corridors',
        localCurrency: 'KES',
        entityStatus: 'Formation Blueprint',
        regulatoryFramework: 'EAC Common Market Protocol & Cross-Border Customs Union',
        complianceOfficer: 'Chief Operating Officer',
        activePartnerships: 1,
        notes: 'Planned freight forwarding, solar microgrid, and agro-trade expansion.',
      },
      {
        id: 'reg-africa',
        regionName: 'Other African Countries',
        primaryHub: 'AfCFTA Regional Trade Corridors',
        localCurrency: 'USD',
        entityStatus: 'Planned Expansion',
        regulatoryFramework: 'AfCFTA Rules of Origin & National Investment Codes',
        complianceOfficer: 'Group Legal Counsel',
        activePartnerships: 0,
        notes: 'Market entry evaluations underway; no unauthorized subsidiaries claimed.',
      },
      {
        id: 'reg-eu',
        regionName: 'Europe',
        primaryHub: 'Brussels / Frankfurt Advisory Desk',
        localCurrency: 'EUR',
        entityStatus: 'Planned Expansion',
        regulatoryFramework: 'EU GDPR, Corporate Sustainability Due Diligence & EUDR',
        complianceOfficer: 'Group Legal Counsel',
        activePartnerships: 1,
        notes: 'Focused on equipment sourcing, clean-tech partnerships, and export compliance.',
      },
      {
        id: 'reg-asia',
        regionName: 'Asia',
        primaryHub: 'Shenzhen / Shanghai Supply Corridor',
        localCurrency: 'CNY',
        entityStatus: 'Planned Expansion',
        regulatoryFramework: 'Cross-Border Export Inspection & OEM Quality Agreements',
        complianceOfficer: 'Trade Compliance Lead',
        activePartnerships: 1,
        notes: 'Solar hardware, medical diagnostics, and industrial procurement coordination.',
      },
      {
        id: 'reg-me',
        regionName: 'Middle East',
        primaryHub: 'Dubai / Abu Dhabi Trade Corridor',
        localCurrency: 'AED',
        entityStatus: 'Planned Expansion',
        regulatoryFramework: 'UAE Commercial Companies Law & Free Zone Licensing',
        complianceOfficer: 'Group Treasury Lead',
        activePartnerships: 0,
        notes: 'Strategic logistics and sovereign co-investment structuring evaluation.',
      },
      {
        id: 'reg-na',
        regionName: 'North America',
        primaryHub: 'Institutional Technology & Capital Liaison',
        localCurrency: 'USD',
        entityStatus: 'Planned Expansion',
        regulatoryFramework: 'US/Canada Cross-Border Trade & SEC Compliance Boundaries',
        complianceOfficer: 'Group Legal Counsel',
        activePartnerships: 0,
        notes: 'Cloud infrastructure partnerships and institutional research alliances.',
      },
      {
        id: 'reg-sa',
        regionName: 'South America',
        primaryHub: 'Mercosur Agribusiness Exchange',
        localCurrency: 'USD',
        entityStatus: 'Planned Expansion',
        regulatoryFramework: 'Phytosanitary & Agricultural Commodity Trade Treaties',
        complianceOfficer: 'Trade Compliance Lead',
        activePartnerships: 0,
        notes: 'Long-term agricultural technology and food processing exchange.',
      },
    ],
    inquiries: [
      {
        id: 'inq-001',
        type: 'Business Partner',
        organizationName: 'Helios East Africa Grid Partners',
        contactPerson: 'Samuel Ochieng',
        email: 's.ochieng@helios-ea.example',
        country: 'Kenya',
        divisionId: 'div-energy',
        estimatedValueUsd: 450000,
        summary: 'Co-development expression of interest for 4MW commercial solar microgrids pending RURA licensing.',
        complianceStatus: 'Under Legal Review',
        submittedAt: '2026-12-02T11:20:00Z',
      },
      {
        id: 'inq-002',
        type: 'Request for Quotation',
        organizationName: 'Kigali MedEquip Distribution',
        contactPerson: 'Dr. Grace Habimana',
        email: 'procurement@kigalimed.example',
        country: 'Rwanda',
        divisionId: 'div-health',
        estimatedValueUsd: 180000,
        summary: 'RFQ for diagnostic imaging procurement and hospital facility engineering advisory.',
        complianceStatus: 'KYC Pending',
        submittedAt: '2026-12-06T16:05:00Z',
      },
    ],
    documents: [
      {
        id: 'doc-001',
        title: 'FILS CORP Holding Structure & Subsidiary Governance Framework',
        category: 'Corporate Charter',
        divisionId: 'div-fin',
        language: 'en',
        classification: 'Board Confidential',
        createdAt: '2026-11-10T10:00:00Z',
        author: 'Group Governance Office',
        contentPreview:
          'Establishes FILS MULTINATIONAL CORPORATION as a Rwanda-anchored holding company with ring-fenced legal subsidiaries across 9 operational sectors, mandating statutory licensing prior to commercial launch.',
      },
      {
        id: 'doc-002',
        title: 'Multi-Currency Accounting & Regulatory Compliance Policy (RWF / USD / EUR / CNY)',
        category: 'Compliance Filing',
        divisionId: 'div-fin',
        language: 'en',
        classification: 'Executive Internal',
        createdAt: '2026-11-22T15:30:00Z',
        author: 'Chief Financial Officer',
        contentPreview:
          'Defines IFRS conversion controls, Rwanda Revenue Authority withholding schedules, and BNR licensing prerequisites for FILS Financial Services.',
      },
    ],
    news: [
      {
        id: 'news-001',
        date: '2026-12-01',
        category: 'Corporate Governance',
        title: 'FILS MULTINATIONAL CORPORATION Initiates Kigali Holding Structure Blueprint',
        summary:
          'The corporation has formalized its holding-company governance architecture in Kigali, Rwanda, establishing strict regulatory licensing gates across nine specialized operating divisions.',
        region: 'Rwanda (HQ)',
      },
      {
        id: 'news-002',
        date: '2026-11-20',
        category: 'Infrastructure & Energy',
        title: 'Technical Feasibility Underway for East Africa Commercial Solar & Logistics Corridors',
        summary:
          'FILS Energy and FILS Transport & Logistics have launched joint environmental and customs compliance scoping across the Rwanda–Kenya trade corridor.',
        region: 'East Africa',
      },
    ],
    auditLogs: [initialAudit],
  };
}

export function loadDatabase(): CorporateDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = createInitialSeed();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw) as CorporateDatabase;
  } catch (err) {
    console.error('Failed to read corporate database, re-seeding:', err);
    const seed = createInitialSeed();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
}

export function saveDatabase(db: CorporateDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function appendAuditLog(
  db: CorporateDatabase,
  actor: string,
  role: RoleLevel,
  action: string,
  module: string,
  details: string,
): AuditLogEntry {
  const prevHash = db.auditLogs[0]?.integrityHash ?? 'GENESIS';
  const entry: AuditLogEntry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actor,
    role,
    action,
    module,
    details,
    integrityHash: computeIntegrityHash(`${actor}|${role}|${action}|${details}`, prevHash),
  };
  db.auditLogs.unshift(entry);
  if (db.auditLogs.length > 250) {
    db.auditLogs = db.auditLogs.slice(0, 250);
  }
  return entry;
}

export function computeDashboardSummary(db: CorporateDatabase) {
  const totalRevenueUsd = db.financials
    .filter((f) => f.category === 'Revenue' || f.category === 'Invoice')
    .reduce((acc, f) => acc + f.usdEquivalent, 0);

  const totalExpensesUsd = db.financials
    .filter((f) => f.category === 'Operating Expense' || f.category === 'Capital Expenditure' || f.category === 'Tax Record')
    .reduce((acc, f) => acc + f.usdEquivalent, 0);

  const investmentPortfolioUsd = db.financials
    .filter((f) => f.category === 'Investment Allocation')
    .reduce((acc, f) => acc + f.usdEquivalent, 0);

  const authorizedSubsidiaries = db.divisions.filter((d) => d.legalStatus === 'Authorized Operating').length;
  const activePartnerships = db.globalOperations.reduce((acc, r) => acc + r.activePartnerships, 0);
  const internationalRegions = db.globalOperations.length;

  return {
    totalDivisions: db.divisions.length,
    authorizedSubsidiaries,
    inFormationSubsidiaries: db.divisions.length - authorizedSubsidiaries,
    totalProjects: db.projects.length,
    totalRevenueUsd: Math.round(totalRevenueUsd * 100) / 100,
    totalExpensesUsd: Math.round(totalExpensesUsd * 100) / 100,
    netPositionUsd: Math.round((totalRevenueUsd - totalExpensesUsd) * 100) / 100,
    investmentPortfolioUsd: Math.round(investmentPortfolioUsd * 100) / 100,
    activePartnerships,
    internationalRegions,
    employeeCount: db.employees.length,
    pendingInquiries: db.inquiries.filter((i) => i.complianceStatus !== 'Archived').length,
    openJobApplications: db.jobApplications.length,
    averageCompliancePct: Math.round(
      db.divisions.reduce((acc, d) => acc + d.complianceProgress, 0) / Math.max(db.divisions.length, 1),
    ),
  };
}
