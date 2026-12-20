export type LanguageCode = 'en' | 'fr' | 'rw' | 'sw' | 'zh' | 'ar' | 'es' | 'pt';

export type CurrencyCode = 'USD' | 'RWF' | 'EUR' | 'GBP' | 'CNY' | 'AED' | 'KES';

export type RoleLevel =
  | 'Group CEO'
  | 'Board of Directors'
  | 'Chief Financial Officer'
  | 'Chief Operating Officer'
  | 'Division Director'
  | 'Project Manager'
  | 'Employee'
  | 'Investor'
  | 'Business Partner'
  | 'Customer';

export type LegalStatus =
  | 'Formation Blueprint'
  | 'Pending Registration'
  | 'Licensing Review'
  | 'Authorized Operating'
  | 'Planned Expansion';

export interface Division {
  id: string;
  code: string;
  name: string;
  shortName: string;
  sector: string;
  description: string;
  capabilities: string[];
  directorName: string;
  headquartersCountry: string;
  legalStatus: LegalStatus;
  registryAuthority: string;
  licenseRequirement: string;
  complianceProgress: number;
  allocatedBudgetUsd: number;
  imageUrl?: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface CorporateProject {
  id: string;
  code: string;
  title: string;
  divisionId: string;
  region: string;
  country: string;
  managerName: string;
  assignedStaffCount: number;
  budgetUsd: number;
  spentUsd: number;
  currency: CurrencyCode;
  status: 'Scoping & Compliance' | 'Approved' | 'In Execution' | 'On Hold' | 'Completed';
  progressPct: number;
  deadline: string;
  regulatoryGate: string;
  milestones: ProjectMilestone[];
  updatedAt: string;
}

export interface FinancialRecord {
  id: string;
  reference: string;
  date: string;
  divisionId: string;
  category: 'Revenue' | 'Operating Expense' | 'Capital Expenditure' | 'Invoice' | 'Tax Record' | 'Investment Allocation';
  description: string;
  amount: number;
  currency: CurrencyCode;
  usdEquivalent: number;
  paymentStatus: 'Settled' | 'Pending Clearance' | 'Invoiced' | 'Tax Filed';
  counterparty: string;
  createdBy: string;
}

export interface EmployeeRecord {
  id: string;
  employeeCode: string;
  fullName: string;
  roleTitle: string;
  accessLevel: RoleLevel;
  divisionId: string;
  location: string;
  employmentType: 'Executive' | 'Full-Time' | 'Advisory' | 'Contract';
  monthlySalaryUsd: number;
  attendanceStatus: 'On Duty' | 'Remote' | 'Annual Leave' | 'Training';
  performanceRating: string;
  trainingCompleted: string;
  joinedDate: string;
}

export interface JobApplication {
  id: string;
  candidateName: string;
  email: string;
  roleApplied: string;
  divisionId: string;
  country: string;
  experienceYears: number;
  status: 'Submitted' | 'Screening' | 'Interview' | 'Offer Pending';
  submittedAt: string;
}

export interface GlobalRegionOperation {
  id: string;
  regionName:
    | 'Rwanda (HQ)'
    | 'East Africa'
    | 'Other African Countries'
    | 'Europe'
    | 'Asia'
    | 'North America'
    | 'South America'
    | 'Middle East';
  primaryHub: string;
  localCurrency: CurrencyCode;
  entityStatus: LegalStatus;
  regulatoryFramework: string;
  complianceOfficer: string;
  activePartnerships: number;
  notes: string;
}

export interface ExternalInquiry {
  id: string;
  type:
    | 'Investor Registration'
    | 'Business Partner'
    | 'Supplier Registration'
    | 'Corporate Client'
    | 'Request for Quotation'
    | 'International Project Application'
    | 'General Inquiry';
  organizationName: string;
  contactPerson: string;
  email: string;
  country: string;
  divisionId: string;
  estimatedValueUsd: number;
  summary: string;
  complianceStatus: 'KYC Pending' | 'Under Legal Review' | 'Verified Partner' | 'Archived';
  submittedAt: string;
}

export interface VaultDocument {
  id: string;
  title: string;
  category: 'Corporate Charter' | 'Financial Report' | 'Contract Draft' | 'Compliance Filing' | 'Project Proposal' | 'AI Briefing';
  divisionId: string;
  language: LanguageCode;
  classification: 'Board Confidential' | 'Executive Internal' | 'Partner NDA' | 'Public Disclosure';
  createdAt: string;
  author: string;
  contentPreview: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: RoleLevel;
  action: string;
  module: string;
  details: string;
  integrityHash: string;
}

export interface NewsBulletin {
  id: string;
  date: string;
  category: string;
  title: string;
  summary: string;
  region: string;
}

export interface CorporateDatabase {
  corporateProfile: {
    legalName: string;
    shortName: string;
    tagline: string;
    headquarters: string;
    structure: string;
    stage: string;
    fiscalYear: number;
    fxRatesToUsd: Record<CurrencyCode, number>;
    mfaEnforced: boolean;
    encryptionStandard: string;
  };
  divisions: Division[];
  projects: CorporateProject[];
  financials: FinancialRecord[];
  employees: EmployeeRecord[];
  jobApplications: JobApplication[];
  globalOperations: GlobalRegionOperation[];
  inquiries: ExternalInquiry[];
  documents: VaultDocument[];
  news: NewsBulletin[];
  auditLogs: AuditLogEntry[];
}
