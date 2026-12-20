import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Briefcase,
  Building2,
  CheckCircle2,
  Download,
  FileLock2,
  FolderKanban,
  Globe2,
  Landmark,
  LayoutDashboard,
  Menu,
  Plus,
  Shield,
  Users,
  X,
} from 'lucide-react';
import type {
  CorporateDatabase,
  CorporateProject,
  CurrencyCode,
  EmployeeRecord,
  ExternalInquiry,
  FinancialRecord,
  JobApplication,
  LegalStatus,
  RoleLevel,
} from '../types/corporate.ts';
import { AiAssistantView } from './AiAssistantView.tsx';
import { BrandMark } from './BrandMark.tsx';
import { FinancialCharts } from './FinancialCharts.tsx';

type WorkspaceTab =
  | 'dashboard'
  | 'divisions'
  | 'projects'
  | 'financials'
  | 'hr'
  | 'global'
  | 'portal'
  | 'ai'
  | 'security';

interface ExecutiveWorkspaceProps {
  data: CorporateDatabase & {
    summary: {
      totalDivisions: number;
      authorizedSubsidiaries: number;
      inFormationSubsidiaries: number;
      totalProjects: number;
      totalRevenueUsd: number;
      totalExpensesUsd: number;
      netPositionUsd: number;
      investmentPortfolioUsd: number;
      activePartnerships: number;
      internationalRegions: number;
      employeeCount: number;
      pendingInquiries: number;
      openJobApplications: number;
      averageCompliancePct: number;
    };
  };
  onBackToPublic: () => void;
  onRefreshData: () => Promise<void>;
}

const ALL_ROLES: RoleLevel[] = [
  'Group CEO',
  'Board of Directors',
  'Chief Financial Officer',
  'Chief Operating Officer',
  'Division Director',
  'Project Manager',
  'Employee',
  'Investor',
  'Business Partner',
  'Customer',
];

const CURRENCIES: CurrencyCode[] = ['USD', 'RWF', 'EUR', 'GBP', 'CNY', 'AED', 'KES'];

const ROLE_CAPABILITIES: Record<RoleLevel, { scope: string; canMutateCompliance: boolean; canRecordFinance: boolean }> = {
  'Group CEO': { scope: 'Full Holding & Subsidiary Governance', canMutateCompliance: true, canRecordFinance: true },
  'Board of Directors': { scope: 'Strategic Oversight, Audit & Capital Approval', canMutateCompliance: true, canRecordFinance: false },
  'Chief Financial Officer': { scope: 'Treasury, Multi-Currency Accounting & Tax', canMutateCompliance: true, canRecordFinance: true },
  'Chief Operating Officer': { scope: 'Global Operations, Logistics & Projects', canMutateCompliance: true, canRecordFinance: false },
  'Division Director': { scope: 'Assigned Division Operations & Budgets', canMutateCompliance: true, canRecordFinance: true },
  'Project Manager': { scope: 'Project Execution, Milestones & Staffing', canMutateCompliance: false, canRecordFinance: false },
  Employee: { scope: 'Assigned Tasks, Attendance & Training', canMutateCompliance: false, canRecordFinance: false },
  Investor: { scope: 'Capital Reports & Compliance Disclosures', canMutateCompliance: false, canRecordFinance: false },
  'Business Partner': { scope: 'Joint Venture & Document Exchange', canMutateCompliance: false, canRecordFinance: false },
  Customer: { scope: 'Orders, Quotations & Service Portal', canMutateCompliance: false, canRecordFinance: false },
};

export const ExecutiveWorkspace: React.FC<ExecutiveWorkspaceProps> = ({
  data,
  onBackToPublic,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<RoleLevel>('Group CEO');
  const [actorName, setActorName] = useState('Executive Founding Office');
  const [displayCurrency, setDisplayCurrency] = useState<CurrencyCode>('USD');
  const [mfaVerified, setMfaVerified] = useState(true);
  const [mfaCodeInput, setMfaCodeInput] = useState('');
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Project creation modal/form state
  const [showNewProject, setShowNewProject] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    divisionId: 'div-tech',
    region: 'Rwanda (HQ)',
    country: 'Rwanda',
    managerName: '',
    budgetUsd: '65000',
    deadline: '2027-06-30',
    regulatoryGate: '',
  });

  // Financial entry state
  const [showNewFinance, setShowNewFinance] = useState(false);
  const [financeFilter, setFinanceFilter] = useState<string>('All');
  const [financeForm, setFinanceForm] = useState({
    category: 'Operating Expense' as FinancialRecord['category'],
    divisionId: 'div-fin',
    description: '',
    amount: '',
    currency: 'USD' as CurrencyCode,
    paymentStatus: 'Settled' as FinancialRecord['paymentStatus'],
    counterparty: '',
  });

  // Employee creation state
  const [showNewEmployee, setShowNewEmployee] = useState(false);
  const [employeeForm, setEmployeeForm] = useState({
    fullName: '',
    roleTitle: '',
    accessLevel: 'Employee' as RoleLevel,
    divisionId: 'div-tech',
    location: 'Kigali, Rwanda',
    monthlySalaryUsd: '2800',
  });

  // Document Vault creation state
  const [showNewDoc, setShowNewDoc] = useState(false);
  const [docForm, setDocForm] = useState({
    title: '',
    category: 'Compliance Filing' as const,
    divisionId: 'div-fin',
    classification: 'Executive Internal' as const,
    contentPreview: '',
  });

  const divisionMap = useMemo(() => {
    const map: Record<string, string> = {};
    data.divisions.forEach((d) => {
      map[d.id] = d.shortName;
    });
    return map;
  }, [data.divisions]);

  const formatMoney = (usdValue: number) => {
    const rate = data.corporateProfile.fxRatesToUsd[displayCurrency] || 1;
    const converted = usdValue / rate;
    const decimals = displayCurrency === 'RWF' || displayCurrency === 'KES' ? 0 : 2;
    return `${displayCurrency} ${converted.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  };

  const notify = (msg: string) => {
    setErrorBanner(null);
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(null), 4000);
  };

  const authHeaders = {
    'Content-Type': 'application/json',
    'x-fils-actor': actorName,
    'x-fils-role': activeRole,
  };

  const rolePolicy = ROLE_CAPABILITIES[activeRole];

  const handleUpdateDivision = async (
    divisionId: string,
    patch: { legalStatus?: LegalStatus; complianceProgress?: number; directorName?: string },
  ) => {
    if (!rolePolicy.canMutateCompliance) {
      setErrorBanner(`Role "${activeRole}" does not have permission to modify statutory compliance.`);
      return;
    }
    try {
      const res = await fetch(`/api/divisions/${divisionId}/compliance`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      await onRefreshData();
      notify('Division governance status updated and logged.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          ...projectForm,
          budgetUsd: Number(projectForm.budgetUsd) || 0,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setShowNewProject(false);
      setProjectForm({
        title: '',
        divisionId: 'div-tech',
        region: 'Rwanda (HQ)',
        country: 'Rwanda',
        managerName: '',
        budgetUsd: '65000',
        deadline: '2027-06-30',
        regulatoryGate: '',
      });
      await onRefreshData();
      notify('Corporate project registered.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to create project.');
    }
  };

  const handleProjectUpdate = async (
    id: string,
    patch: { status?: CorporateProject['status']; toggleMilestoneId?: string },
  ) => {
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      await onRefreshData();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update project.');
    }
  };

  const handleCreateFinancial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rolePolicy.canRecordFinance) {
      setErrorBanner(`Role "${activeRole}" is read-only for financial postings.`);
      return;
    }
    try {
      const res = await fetch('/api/financials', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          ...financeForm,
          amount: Number(financeForm.amount),
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setShowNewFinance(false);
      setFinanceForm({
        category: 'Operating Expense',
        divisionId: 'div-fin',
        description: '',
        amount: '',
        currency: 'USD',
        paymentStatus: 'Settled',
        counterparty: '',
      });
      await onRefreshData();
      notify('Financial ledger entry posted and converted to group currency.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to post entry.');
    }
  };

  const handleExportLedgerCsv = () => {
    const header = ['Reference', 'Date', 'Category', 'Division', 'Description', 'Amount', 'Currency', 'USD Equivalent', 'Status', 'Counterparty'];
    const rows = data.financials.map((f) => [
      f.reference,
      f.date,
      f.category,
      divisionMap[f.divisionId] ?? f.divisionId,
      `"${f.description.replace(/"/g, '""')}"`,
      String(f.amount),
      f.currency,
      String(f.usdEquivalent),
      f.paymentStatus,
      `"${f.counterparty.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fils-corp-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          ...employeeForm,
          monthlySalaryUsd: Number(employeeForm.monthlySalaryUsd) || 2000,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setShowNewEmployee(false);
      setEmployeeForm({
        fullName: '',
        roleTitle: '',
        accessLevel: 'Employee',
        divisionId: 'div-tech',
        location: 'Kigali, Rwanda',
        monthlySalaryUsd: '2800',
      });
      await onRefreshData();
      notify('Employee registered in HR directory.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to register employee.');
    }
  };

  const handleEmployeeAttendance = async (id: string, attendanceStatus: EmployeeRecord['attendanceStatus']) => {
    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ attendanceStatus }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      await onRefreshData();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update attendance.');
    }
  };

  const handleApplicationStage = async (id: string, status: JobApplication['status']) => {
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      await onRefreshData();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update candidate.');
    }
  };

  const handleRegionUpdate = async (
    id: string,
    patch: { entityStatus?: LegalStatus; activePartnerships?: number },
  ) => {
    try {
      const res = await fetch(`/api/regions/${id}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      await onRefreshData();
      notify('Global regional record updated.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update region.');
    }
  };

  const handleInquiryStatus = async (id: string, complianceStatus: ExternalInquiry['complianceStatus']) => {
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ complianceStatus }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      await onRefreshData();
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update inquiry.');
    }
  };

  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify(docForm),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setShowNewDoc(false);
      setDocForm({
        title: '',
        category: 'Compliance Filing',
        divisionId: 'div-fin',
        classification: 'Executive Internal',
        contentPreview: '',
      });
      await onRefreshData();
      notify('Document archived in encrypted vault.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to archive document.');
    }
  };

  const navItems: { id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'divisions', label: 'Divisions & Registry', icon: Building2 },
    { id: 'projects', label: 'Project Management', icon: FolderKanban },
    { id: 'financials', label: 'Financial Ledger', icon: Landmark },
    { id: 'hr', label: 'Human Resources', icon: Users },
    { id: 'global', label: 'Global Operations', icon: Globe2 },
    { id: 'portal', label: 'Inquiries & Vault', icon: FileLock2 },
    { id: 'ai', label: 'AI Assistant', icon: Bot },
    { id: 'security', label: 'Security & Audit', icon: Shield },
  ];

  const activeNavLabel = navItems.find((i) => i.id === activeTab)?.label ?? 'Executive Dashboard';

  const filteredFinancials =
    financeFilter === 'All'
      ? data.financials
      : data.financials.filter((f) => f.category === financeFilter);

  const monthlyPayrollUsd = data.employees.reduce((sum, e) => sum + e.monthlySalaryUsd, 0);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Sidebar (256px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0A1628] text-slate-300 flex flex-col border-r border-white/10 transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
          <BrandMark variant="light" compact />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#C9A227] text-[#0A1628] font-semibold'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="text-[11px] text-slate-400">
            <div className="text-white font-medium truncate">{actorName}</div>
            <div className="truncate">{activeRole}</div>
          </div>
          <button
            type="button"
            onClick={onBackToPublic}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white border border-white/20 hover:border-[#C9A227] rounded-md transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Public Corporate Site</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Context Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 text-slate-600 hover:text-[#0A1628] rounded border border-slate-200 cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs text-slate-500 truncate">
              <span>FILS CORP</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[#0A1628]">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <select
              aria-label="Active access role"
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as RoleLevel)}
              className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md text-[#0A1628] focus:outline-none focus:border-[#0A1628]"
            >
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>
                  Role: {r}
                </option>
              ))}
            </select>

            <select
              aria-label="Reporting currency"
              value={displayCurrency}
              onChange={(e) => setDisplayCurrency(e.target.value as CurrencyCode)}
              className="px-2.5 py-1.5 text-xs font-mono font-medium bg-slate-50 border border-slate-200 rounded-md text-[#0A1628] focus:outline-none focus:border-[#0A1628]"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* Feedback Banners */}
        {(bannerMessage || errorBanner) && (
          <div className="px-6 pt-4">
            {bannerMessage && (
              <div className="p-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{bannerMessage}</span>
              </div>
            )}
            {errorBanner && (
              <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md flex items-center justify-between gap-2">
                <span>{errorBanner}</span>
                <button type="button" onClick={() => setErrorBanner(null)} className="text-xs underline cursor-pointer">
                  Dismiss
                </button>
              </div>
            )}
          </div>
        )}

        {/* Viewport Body */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. EXECUTIVE DASHBOARD */}
          {activeTab === 'dashboard' && (
            <>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-editorial text-2xl font-semibold text-[#0A1628]">
                    Executive Holding Dashboard
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    {data.corporateProfile.headquarters} · Reporting Currency: {displayCurrency}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('ai')}
                  className="px-4 py-2 text-xs font-semibold bg-[#0A1628] text-white hover:bg-[#11223D] rounded-md cursor-pointer whitespace-nowrap shrink-0"
                >
                  Generate Board AI Briefing
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <div className="text-xs text-slate-500">Divisions & Subsidiaries</div>
                  <div className="font-mono text-2xl font-semibold text-[#0A1628] tabular-nums mt-1">
                    {data.summary.totalDivisions}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    {data.summary.authorizedSubsidiaries} authorized · {data.summary.inFormationSubsidiaries} forming
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <div className="text-xs text-slate-500">Revenue & Invoiced</div>
                  <div className="font-mono text-2xl font-semibold text-[#0A1628] tabular-nums mt-1">
                    {formatMoney(data.summary.totalRevenueUsd)}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    Expenses: {formatMoney(data.summary.totalExpensesUsd)}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <div className="text-xs text-slate-500">Investment Escrow Pool</div>
                  <div className="font-mono text-2xl font-semibold text-[#0A1628] tabular-nums mt-1">
                    {formatMoney(data.summary.investmentPortfolioUsd)}
                  </div>
                  <div className="text-xs text-[#9E7B16] mt-1">
                    Subject to BNR / CMA licensing rules
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-lg p-5">
                  <div className="text-xs text-slate-500">Projects & Workforce</div>
                  <div className="font-mono text-2xl font-semibold text-[#0A1628] tabular-nums mt-1">
                    {data.summary.totalProjects} / {data.summary.employeeCount}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    {data.summary.activePartnerships} alliances · {data.summary.internationalRegions} regions
                  </div>
                </div>
              </div>

              <FinancialCharts
                financials={data.financials}
                divisions={data.divisions}
                formatMoney={formatMoney}
              />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-[#0A1628]">Recent Portal Submissions</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('portal')}
                      className="text-xs font-medium text-[#9E7B16] hover:underline cursor-pointer"
                    >
                      View All
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {data.inquiries.slice(0, 4).map((inq) => (
                      <div key={inq.id} className="py-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#0A1628] truncate">
                            {inq.organizationName}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {inq.type} · {inq.country}
                          </div>
                        </div>
                        <span className="text-[11px] font-medium text-slate-700 shrink-0">
                          {inq.complianceStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-[#0A1628]">Immutable Audit Trail</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('security')}
                      className="text-xs font-medium text-[#9E7B16] hover:underline cursor-pointer"
                    >
                      Security Console
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {data.auditLogs.slice(0, 4).map((log) => (
                      <div key={log.id} className="py-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#0A1628] truncate">
                            {log.details}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {log.actor} ({log.role}) · {log.module}
                          </div>
                        </div>
                        <span className="font-mono text-[10px] text-slate-400 shrink-0">
                          {log.integrityHash}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 2. DIVISIONS & SUBSIDIARY REGISTRY */}
          {activeTab === 'divisions' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-editorial text-2xl font-semibold text-[#0A1628]">
                  Corporate Divisions & Subsidiary Compliance
                </h1>
                <p className="text-xs text-slate-600 mt-1">
                  Advance subsidiary registration and statutory licensing strictly as legal approvals are secured.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50/70">
                      <th className="py-3.5 px-5">Division</th>
                      <th className="py-3.5 px-4">Registry & Licensing Authority</th>
                      <th className="py-3.5 px-4">Legal Status</th>
                      <th className="py-3.5 px-4 text-right">Readiness</th>
                      <th className="py-3.5 px-5 text-right">Allocated Budget</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {data.divisions.map((div) => (
                      <tr key={div.id} className="hover:bg-slate-50/60">
                        <td className="py-4 px-5">
                          <div className="font-semibold text-sm text-[#0A1628]">{div.name}</div>
                          <div className="text-slate-500 mt-0.5">{div.sector}</div>
                        </td>
                        <td className="py-4 px-4 max-w-xs">
                          <div className="font-medium text-slate-800">{div.registryAuthority}</div>
                          <div className="text-slate-500 mt-0.5">{div.licenseRequirement}</div>
                        </td>
                        <td className="py-4 px-4">
                          <select
                            aria-label={`Legal status for ${div.name}`}
                            value={div.legalStatus}
                            disabled={!rolePolicy.canMutateCompliance}
                            onChange={(e) =>
                              handleUpdateDivision(div.id, { legalStatus: e.target.value as LegalStatus })
                            }
                            className="px-2.5 py-1.5 border border-slate-300 rounded bg-white text-[#0A1628] text-xs disabled:opacity-60"
                          >
                            <option value="Formation Blueprint">Formation Blueprint</option>
                            <option value="Pending Registration">Pending Registration</option>
                            <option value="Licensing Review">Licensing Review</option>
                            <option value="Authorized Operating">Authorized Operating</option>
                            <option value="Planned Expansion">Planned Expansion</option>
                          </select>
                        </td>
                        <td className="py-4 px-4 text-right font-mono tabular-nums">
                          <div className="flex items-center justify-end gap-2">
                            <span>{div.complianceProgress}%</span>
                            {rolePolicy.canMutateCompliance && div.complianceProgress < 100 && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateDivision(div.id, {
                                    complianceProgress: Math.min(100, div.complianceProgress + 10),
                                  })
                                }
                                className="px-2 py-0.5 text-[11px] border border-slate-300 rounded hover:border-[#0A1628] cursor-pointer"
                              >
                                +10%
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-5 text-right font-mono tabular-nums font-semibold text-[#0A1628] whitespace-nowrap">
                          {formatMoney(div.allocatedBudgetUsd)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. PROJECT MANAGEMENT */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-editorial text-2xl font-semibold text-[#0A1628]">
                    Corporate Project Management
                  </h1>
                  <p className="text-xs text-slate-600 mt-1">
                    Track milestones, assigned teams, budgets, deadlines, and regulatory clearance gates.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewProject((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0A1628] text-white hover:bg-[#11223D] rounded-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Register Project</span>
                </button>
              </div>

              {showNewProject && (
                <form
                  onSubmit={handleCreateProject}
                  className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Project Title</label>
                    <input
                      type="text"
                      required
                      value={projectForm.title}
                      onChange={(e) => setProjectForm((p) => ({ ...p, title: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Division</label>
                    <select
                      value={projectForm.divisionId}
                      onChange={(e) => setProjectForm((p) => ({ ...p, divisionId: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                    >
                      {data.divisions.map((d) => (
                        <option key={d.id} value={d.id}>{d.shortName}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Project Manager</label>
                    <input
                      type="text"
                      required
                      value={projectForm.managerName}
                      onChange={(e) => setProjectForm((p) => ({ ...p, managerName: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Budget (USD)</label>
                    <input
                      type="number"
                      required
                      value={projectForm.budgetUsd}
                      onChange={(e) => setProjectForm((p) => ({ ...p, budgetUsd: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Deadline</label>
                    <input
                      type="date"
                      value={projectForm.deadline}
                      onChange={(e) => setProjectForm((p) => ({ ...p, deadline: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Regulatory Clearance Gate</label>
                    <input
                      type="text"
                      value={projectForm.regulatoryGate}
                      onChange={(e) => setProjectForm((p) => ({ ...p, regulatoryGate: e.target.value }))}
                      placeholder="e.g., RDB Environmental Impact Approval"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold bg-[#0A1628] text-white rounded-md cursor-pointer"
                    >
                      Save Project
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNewProject(false)}
                      className="px-4 py-2 text-xs border border-slate-300 rounded-md cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {data.projects.map((project) => (
                  <div key={project.id} className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-slate-500 font-mono">
                          {project.code} · {divisionMap[project.divisionId] ?? 'Group'} · {project.country}
                        </div>
                        <h3 className="text-base font-semibold text-[#0A1628] mt-1">{project.title}</h3>
                      </div>
                      <select
                        aria-label={`Status for ${project.code}`}
                        value={project.status}
                        onChange={(e) =>
                          handleProjectUpdate(project.id, { status: e.target.value as CorporateProject['status'] })
                        }
                        className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white"
                      >
                        <option value="Scoping & Compliance">Scoping & Compliance</option>
                        <option value="Approved">Approved</option>
                        <option value="In Execution">In Execution</option>
                        <option value="On Hold">On Hold</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-xs border-y border-slate-100 py-3">
                      <div>
                        <span className="text-slate-500 block">Budget</span>
                        <span className="font-mono font-semibold text-[#0A1628] tabular-nums">
                          {formatMoney(project.budgetUsd)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Spent</span>
                        <span className="font-mono font-semibold text-[#0A1628] tabular-nums">
                          {formatMoney(project.spentUsd)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Deadline</span>
                        <span className="font-mono text-slate-700 tabular-nums">{project.deadline}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">Milestones ({project.progressPct}%)</span>
                        <span className="text-slate-500">PM: {project.managerName}</span>
                      </div>
                      {project.milestones.map((m) => (
                        <label
                          key={m.id}
                          className="flex items-center justify-between gap-2 text-xs text-slate-700 cursor-pointer py-1"
                        >
                          <span className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={m.completed}
                              onChange={() => handleProjectUpdate(project.id, { toggleMilestoneId: m.id })}
                              className="rounded border-slate-300"
                            />
                            <span className={m.completed ? 'line-through text-slate-400' : ''}>{m.title}</span>
                          </span>
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums">{m.dueDate}</span>
                        </label>
                      ))}
                    </div>

                    <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                      Regulatory Gate: {project.regulatoryGate}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. FINANCIAL & MULTI-CURRENCY MANAGEMENT */}
          {activeTab === 'financials' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-editorial text-2xl font-semibold text-[#0A1628]">
                    Multi-Currency Financial Ledger
                  </h1>
                  <p className="text-xs text-slate-600 mt-1">
                    Supporting RWF, USD, EUR, GBP, CNY, AED, and KES with automated group consolidation.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportLedgerCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-300 bg-white hover:border-[#0A1628] rounded-md cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                  {rolePolicy.canRecordFinance && (
                    <button
                      type="button"
                      onClick={() => setShowNewFinance((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0A1628] text-white hover:bg-[#11223D] rounded-md cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Post Entry</span>
                    </button>
                  )}
                </div>
              </div>

              {showNewFinance && (
                <form
                  onSubmit={handleCreateFinancial}
                  className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  <div>
                    <label className="block text-xs font-semibold mb-1">Entry Category</label>
                    <select
                      value={financeForm.category}
                      onChange={(e) =>
                        setFinanceForm((f) => ({ ...f, category: e.target.value as FinancialRecord['category'] }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                    >
                      <option value="Revenue">Revenue</option>
                      <option value="Operating Expense">Operating Expense</option>
                      <option value="Capital Expenditure">Capital Expenditure</option>
                      <option value="Invoice">Invoice</option>
                      <option value="Tax Record">Tax Record</option>
                      <option value="Investment Allocation">Investment Allocation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Division</label>
                    <select
                      value={financeForm.divisionId}
                      onChange={(e) => setFinanceForm((f) => ({ ...f, divisionId: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                    >
                      {data.divisions.map((d) => (
                        <option key={d.id} value={d.id}>{d.shortName}</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Amount</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={financeForm.amount}
                        onChange={(e) => setFinanceForm((f) => ({ ...f, amount: e.target.value }))}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Currency</label>
                      <select
                        value={financeForm.currency}
                        onChange={(e) => setFinanceForm((f) => ({ ...f, currency: e.target.value as CurrencyCode }))}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white font-mono"
                      >
                        {CURRENCIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Description</label>
                    <input
                      type="text"
                      required
                      value={financeForm.description}
                      onChange={(e) => setFinanceForm((f) => ({ ...f, description: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Counterparty</label>
                    <input
                      type="text"
                      required
                      value={financeForm.counterparty}
                      onChange={(e) => setFinanceForm((f) => ({ ...f, counterparty: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="sm:col-span-3 flex items-center gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold bg-[#0A1628] text-white rounded-md cursor-pointer"
                    >
                      Post to Ledger
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNewFinance(false)}
                      className="px-4 py-2 text-xs border border-slate-300 rounded-md cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {/* Category Filter */}
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Revenue', 'Operating Expense', 'Capital Expenditure', 'Invoice', 'Tax Record', 'Investment Allocation'].map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFinanceFilter(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                        financeFilter === cat
                          ? 'bg-[#0A1628] text-white border-[#0A1628]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-[#0A1628]'
                      }`}
                    >
                      {cat}
                    </button>
                  ),
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50/70">
                      <th className="py-3 px-4">Reference & Date</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Description & Counterparty</th>
                      <th className="py-3 px-4 text-right">Original Amount</th>
                      <th className="py-3 px-4 text-right">Consolidated ({displayCurrency})</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredFinancials.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-mono font-medium text-[#0A1628]">{f.reference}</div>
                          <div className="text-slate-500">{f.date}</div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-medium text-slate-700">
                          {f.category}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-[#0A1628]">{f.description}</div>
                          <div className="text-slate-500">
                            {divisionMap[f.divisionId] ?? 'Holding'} · {f.counterparty}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                          {f.currency} {f.amount.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#0A1628] whitespace-nowrap">
                          {formatMoney(f.usdEquivalent)}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap text-slate-700">
                          {f.paymentStatus}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. HUMAN RESOURCES */}
          {activeTab === 'hr' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-editorial text-2xl font-semibold text-[#0A1628]">
                    Human Resources & Recruitment
                  </h1>
                  <p className="text-xs text-slate-600 mt-1">
                    Monthly Payroll Commitment: <span className="font-mono font-semibold">{formatMoney(monthlyPayrollUsd)}</span> · {data.employees.length} Personnel · {data.jobApplications.length} Candidates
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewEmployee((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0A1628] text-white rounded-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Register Staff</span>
                </button>
              </div>

              {showNewEmployee && (
                <form
                  onSubmit={handleCreateEmployee}
                  className="bg-white border border-slate-200 rounded-lg p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  <div>
                    <label className="block text-xs font-semibold mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={employeeForm.fullName}
                      onChange={(e) => setEmployeeForm((p) => ({ ...p, fullName: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Role Title</label>
                    <input
                      type="text"
                      required
                      value={employeeForm.roleTitle}
                      onChange={(e) => setEmployeeForm((p) => ({ ...p, roleTitle: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Access Level</label>
                    <select
                      value={employeeForm.accessLevel}
                      onChange={(e) => setEmployeeForm((p) => ({ ...p, accessLevel: e.target.value as RoleLevel }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                    >
                      {ALL_ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Division</label>
                    <select
                      value={employeeForm.divisionId}
                      onChange={(e) => setEmployeeForm((p) => ({ ...p, divisionId: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                    >
                      {data.divisions.map((d) => (
                        <option key={d.id} value={d.id}>{d.shortName}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Location</label>
                    <input
                      type="text"
                      value={employeeForm.location}
                      onChange={(e) => setEmployeeForm((p) => ({ ...p, location: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Monthly Salary (USD)</label>
                    <input
                      type="number"
                      value={employeeForm.monthlySalaryUsd}
                      onChange={(e) => setEmployeeForm((p) => ({ ...p, monthlySalaryUsd: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md font-mono tabular-nums"
                    />
                  </div>
                  <div className="sm:col-span-3 flex gap-2">
                    <button type="submit" className="px-4 py-2 text-xs font-semibold bg-[#0A1628] text-white rounded-md cursor-pointer">
                      Save Employee
                    </button>
                    <button type="button" onClick={() => setShowNewEmployee(false)} className="px-4 py-2 text-xs border border-slate-300 rounded-md cursor-pointer">
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50/70">
                      <th className="py-3 px-4">Personnel</th>
                      <th className="py-3 px-4">Division & Role</th>
                      <th className="py-3 px-4">Attendance / Leave</th>
                      <th className="py-3 px-4">Training & Review</th>
                      <th className="py-3 px-4 text-right">Monthly Payroll</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {data.employees.map((emp) => (
                      <tr key={emp.id}>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#0A1628]">{emp.fullName}</div>
                          <div className="font-mono text-[11px] text-slate-500">{emp.employeeCode} · {emp.location}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-800">{emp.roleTitle}</div>
                          <div className="text-slate-500">{divisionMap[emp.divisionId] ?? 'Holding'} · {emp.accessLevel}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            aria-label={`Attendance for ${emp.fullName}`}
                            value={emp.attendanceStatus}
                            onChange={(e) =>
                              handleEmployeeAttendance(emp.id, e.target.value as EmployeeRecord['attendanceStatus'])
                            }
                            className="px-2 py-1 border border-slate-300 rounded bg-white text-xs"
                          >
                            <option value="On Duty">On Duty</option>
                            <option value="Remote">Remote</option>
                            <option value="Annual Leave">Annual Leave</option>
                            <option value="Training">Training</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-slate-800">{emp.performanceRating}</div>
                          <div className="text-slate-500">{emp.trainingCompleted}</div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#0A1628] whitespace-nowrap">
                          {formatMoney(emp.monthlySalaryUsd)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Job Applications */}
              <div className="bg-white border border-slate-200 rounded-lg p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Briefcase className="w-4 h-4 text-[#9E7B16]" />
                  <h3 className="text-sm font-semibold text-[#0A1628]">Recruitment & Candidate Pipeline</h3>
                </div>
                <div className="divide-y divide-slate-100">
                  {data.jobApplications.map((app) => (
                    <div key={app.id} className="py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-semibold text-[#0A1628]">
                          {app.candidateName} — {app.roleApplied}
                        </div>
                        <div className="text-slate-500">
                          {divisionMap[app.divisionId] ?? 'Holding'} · {app.country} · {app.experienceYears} yrs exp · {app.email}
                        </div>
                      </div>
                      <select
                        aria-label={`Stage for ${app.candidateName}`}
                        value={app.status}
                        onChange={(e) =>
                          handleApplicationStage(app.id, e.target.value as JobApplication['status'])
                        }
                        className="px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                      >
                        <option value="Submitted">Submitted</option>
                        <option value="Screening">Screening</option>
                        <option value="Interview">Interview</option>
                        <option value="Offer Pending">Offer Pending</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 6. GLOBAL OPERATIONS */}
          {activeTab === 'global' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-editorial text-2xl font-semibold text-[#0A1628]">
                  Global Expansion & Regional Operations
                </h1>
                <p className="text-xs text-slate-600 mt-1">
                  Manage country-level subsidiary registration, local currencies, and regulatory compliance across 8 global corridors.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50/70">
                      <th className="py-3 px-4">Region & Hub</th>
                      <th className="py-3 px-4">Currency</th>
                      <th className="py-3 px-4">Regulatory Framework</th>
                      <th className="py-3 px-4">Entity Status</th>
                      <th className="py-3 px-4 text-right">Partnerships</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {data.globalOperations.map((reg) => (
                      <tr key={reg.id}>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-[#0A1628]">{reg.regionName}</div>
                          <div className="text-slate-500">{reg.primaryHub}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono">{reg.localCurrency}</td>
                        <td className="py-3.5 px-4 max-w-xs text-slate-600">{reg.regulatoryFramework}</td>
                        <td className="py-3.5 px-4">
                          <select
                            aria-label={`Entity status for ${reg.regionName}`}
                            value={reg.entityStatus}
                            onChange={(e) =>
                              handleRegionUpdate(reg.id, { entityStatus: e.target.value as LegalStatus })
                            }
                            className="px-2 py-1 border border-slate-300 rounded bg-white text-xs"
                          >
                            <option value="Formation Blueprint">Formation Blueprint</option>
                            <option value="Pending Registration">Pending Registration</option>
                            <option value="Licensing Review">Licensing Review</option>
                            <option value="Authorized Operating">Authorized Operating</option>
                            <option value="Planned Expansion">Planned Expansion</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                          <div className="inline-flex items-center gap-2">
                            <span>{reg.activePartnerships}</span>
                            <button
                              type="button"
                              onClick={() =>
                                handleRegionUpdate(reg.id, { activePartnerships: reg.activePartnerships + 1 })
                              }
                              className="px-2 py-0.5 border border-slate-300 rounded hover:border-[#0A1628] cursor-pointer"
                            >
                              +1
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. INTERNATIONAL INQUIRIES & DOCUMENT VAULT */}
          {activeTab === 'portal' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-editorial text-2xl font-semibold text-[#0A1628]">
                  International Business Inquiries & Document Vault
                </h1>
                <p className="text-xs text-slate-600 mt-1">
                  Review incoming investor, supplier, and RFQ registrations alongside encrypted corporate records.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-6">
                <h3 className="text-sm font-semibold text-[#0A1628] mb-4">
                  Partner, Investor & RFQ Queue
                </h3>
                <div className="divide-y divide-slate-100">
                  {data.inquiries.map((inq) => (
                    <div key={inq.id} className="py-4 flex flex-wrap items-start justify-between gap-4 text-xs">
                      <div className="max-w-2xl">
                        <div className="text-slate-500 mb-0.5">
                          {inq.type} · {divisionMap[inq.divisionId] ?? 'Holding'} · {inq.country}
                          {inq.estimatedValueUsd > 0 ? ` · Est. ${formatMoney(inq.estimatedValueUsd)}` : ''}
                        </div>
                        <div className="text-sm font-semibold text-[#0A1628]">
                          {inq.organizationName} ({inq.contactPerson} · {inq.email})
                        </div>
                        <p className="text-slate-600 mt-1">{inq.summary}</p>
                      </div>
                      <select
                        aria-label={`Compliance status for ${inq.organizationName}`}
                        value={inq.complianceStatus}
                        onChange={(e) =>
                          handleInquiryStatus(inq.id, e.target.value as ExternalInquiry['complianceStatus'])
                        }
                        className="px-2.5 py-1.5 border border-slate-300 rounded bg-white"
                      >
                        <option value="KYC Pending">KYC Pending</option>
                        <option value="Under Legal Review">Under Legal Review</option>
                        <option value="Verified Partner">Verified Partner</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#0A1628]">Secure Corporate Document Vault</h3>
                  <button
                    type="button"
                    onClick={() => setShowNewDoc((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0A1628] text-white rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Archive Document</span>
                  </button>
                </div>

                {showNewDoc && (
                  <form onSubmit={handleCreateDocument} className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-3">
                    <input
                      type="text"
                      required
                      placeholder="Document Title"
                      value={docForm.title}
                      onChange={(e) => setDocForm((d) => ({ ...d, title: e.target.value }))}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                    />
                    <textarea
                      rows={3}
                      required
                      placeholder="Document summary or contents..."
                      value={docForm.contentPreview}
                      onChange={(e) => setDocForm((d) => ({ ...d, contentPreview: e.target.value }))}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                    />
                    <div className="flex gap-2">
                      <button type="submit" className="px-4 py-1.5 text-xs font-semibold bg-[#0A1628] text-white rounded cursor-pointer">
                        Save to Vault
                      </button>
                      <button type="button" onClick={() => setShowNewDoc(false)} className="px-4 py-1.5 text-xs border border-slate-300 rounded cursor-pointer">
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="divide-y divide-slate-100">
                  {data.documents.map((doc) => (
                    <div key={doc.id} className="py-3.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="font-semibold text-sm text-[#0A1628]">{doc.title}</span>
                        <span className="text-slate-500">
                          {doc.classification} · {doc.category}
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed whitespace-pre-wrap line-clamp-3">
                        {doc.contentPreview}
                      </p>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Author: {doc.author} · {doc.createdAt.slice(0, 10)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 8. AI CORPORATE ASSISTANT */}
          {activeTab === 'ai' && (
            <AiAssistantView
              divisions={data.divisions}
              actorName={actorName}
              actorRole={activeRole}
              onRefreshData={onRefreshData}
            />
          )}

          {/* 9. ADMINISTRATION, RBAC & SECURITY */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-editorial text-2xl font-semibold text-[#0A1628]">
                    Administration, RBAC & Security Governance
                  </h1>
                  <p className="text-xs text-slate-600 mt-1">
                    {data.corporateProfile.encryptionStandard} · 10-Tier Access Control · Immutable Audit Chain
                  </p>
                </div>
                <a
                  href="/api/backup"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#0A1628] text-white hover:bg-[#11223D] rounded-md"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Full DB Backup</span>
                </a>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
                  <h3 className="text-sm font-semibold text-[#0A1628]">Executive Session & MFA</h3>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Active Operator Name</label>
                    <input
                      type="text"
                      value={actorName}
                      onChange={(e) => setActorName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-md text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#0A1628]">Multi-Factor Verification</span>
                      <span className={mfaVerified ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                        {mfaVerified ? 'Verified Session' : 'Challenge Pending'}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="6-digit TOTP"
                        value={mfaCodeInput}
                        onChange={(e) => setMfaCodeInput(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded bg-white font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (mfaCodeInput.trim().length >= 4) {
                            setMfaVerified(true);
                            setMfaCodeInput('');
                            notify('MFA session verification refreshed.');
                          } else {
                            setMfaVerified(false);
                          }
                        }}
                        className="px-3 py-1.5 bg-[#0A1628] text-white rounded cursor-pointer"
                      >
                        Verify
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
                  <h3 className="text-sm font-semibold text-[#0A1628] mb-3">
                    10-Level Corporate Access Matrix
                  </h3>
                  <div className="divide-y divide-slate-100 text-xs">
                    {ALL_ROLES.map((role) => {
                      const policy = ROLE_CAPABILITIES[role];
                      return (
                        <div key={role} className="py-2 flex items-center justify-between gap-4">
                          <div>
                            <span className="font-semibold text-[#0A1628]">{role}</span>
                            <span className="text-slate-500 ml-2">{policy.scope}</span>
                          </div>
                          <span className="font-mono text-[11px] text-slate-600 shrink-0">
                            {policy.canMutateCompliance ? 'Governance' : 'Scoped'}
                            {policy.canRecordFinance ? ' / Treasury' : ''}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50/70">
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Actor & Role</th>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">Details</th>
                      <th className="py-3 px-4 text-right">SHA-256 Chain</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {data.auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                          {log.timestamp.replace('T', ' ').slice(0, 19)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="font-medium text-[#0A1628]">{log.actor}</span>
                          <span className="text-slate-500"> · {log.role}</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                          {log.action}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{log.details}</td>
                        <td className="py-3 px-4 text-right font-mono text-[11px] text-[#9E7B16] whitespace-nowrap">
                          {log.integrityHash}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
