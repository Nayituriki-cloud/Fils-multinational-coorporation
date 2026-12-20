import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Globe2,
  Landmark,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { LANGUAGES, TRANSLATIONS } from '../i18n/translations.ts';
import type {
  CorporateDatabase,
  Division,
  ExternalInquiry,
  LanguageCode,
} from '../types/corporate.ts';
import { BrandMark } from './BrandMark.tsx';

interface PublicPortalProps {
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
      averageCompliancePct: number;
    };
  };
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onOpenExecutivePortal: () => void;
  onRefreshData: () => Promise<void>;
}

export const PublicPortal: React.FC<PublicPortalProps> = ({
  data,
  language,
  onChangeLanguage,
  onOpenExecutivePortal,
  onRefreshData,
}) => {
  const t = TRANSLATIONS[language];
  const currentLang = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  const [selectedDivision, setSelectedDivision] = useState<Division | null>(null);
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Partner / Investor / RFQ submission state
  const [inquiryForm, setInquiryForm] = useState({
    type: 'Business Partner' as ExternalInquiry['type'],
    organizationName: '',
    contactPerson: '',
    email: '',
    country: 'Rwanda',
    divisionId: 'div-tech',
    estimatedValueUsd: '',
    summary: '',
  });
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryReceipt, setInquiryReceipt] = useState<string | null>(null);
  const [inquiryError, setInquiryError] = useState<string | null>(null);

  // Career submission state
  const [careerForm, setCareerForm] = useState({
    candidateName: '',
    email: '',
    roleApplied: '',
    divisionId: 'div-tech',
    country: 'Rwanda',
    experienceYears: '5',
  });
  const [careerSubmitting, setCareerSubmitting] = useState(false);
  const [careerReceipt, setCareerReceipt] = useState<string | null>(null);
  const [careerError, setCareerError] = useState<string | null>(null);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError(null);
    setInquiryReceipt(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiryForm.email.trim())) {
      setInquiryError('Please provide a valid corporate email address.');
      return;
    }

    setInquirySubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...inquiryForm,
          estimatedValueUsd: Number(inquiryForm.estimatedValueUsd) || 0,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || 'Submission failed');
      }
      setInquiryReceipt(
        `Registered under reference ${payload.inquiry.id.toUpperCase()} (${payload.inquiry.complianceStatus}).`,
      );
      setInquiryForm({
        type: 'Business Partner',
        organizationName: '',
        contactPerson: '',
        email: '',
        country: 'Rwanda',
        divisionId: 'div-tech',
        estimatedValueUsd: '',
        summary: '',
      });
      await onRefreshData();
    } catch (err) {
      setInquiryError(err instanceof Error ? err.message : 'Unable to submit inquiry.');
    } finally {
      setInquirySubmitting(false);
    }
  };

  const handleCareerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCareerError(null);
    setCareerReceipt(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(careerForm.email.trim())) {
      setCareerError('Please provide a valid email address.');
      return;
    }

    setCareerSubmitting(true);
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...careerForm,
          experienceYears: Number(careerForm.experienceYears) || 1,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || 'Application failed');
      }
      setCareerReceipt(
        `Application received (${payload.application.id.toUpperCase()}). Forwarded to Human Resources.`,
      );
      setCareerForm({
        candidateName: '',
        email: '',
        roleApplied: '',
        divisionId: 'div-tech',
        country: 'Rwanda',
        experienceYears: '5',
      });
      await onRefreshData();
    } catch (err) {
      setCareerError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setCareerSubmitting(false);
    }
  };

  const filteredRegions =
    regionFilter === 'All'
      ? data.globalOperations
      : data.globalOperations.filter((r) => r.regionName === regionFilter);

  const featuredWithPhotos = data.divisions.filter((d) => Boolean(d.imageUrl));
  const structuralDivisions = data.divisions.filter((d) => !d.imageUrl);

  return (
    <div dir={currentLang.dir} className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a href="#overview" className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] rounded">
            <BrandMark variant="dark" />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#overview" className="hover:text-[#0A1628] transition-colors whitespace-nowrap shrink-0">
              {t.navOverview}
            </a>
            <a href="#divisions" className="hover:text-[#0A1628] transition-colors whitespace-nowrap shrink-0">
              {t.navDivisions}
            </a>
            <a href="#projects" className="hover:text-[#0A1628] transition-colors whitespace-nowrap shrink-0">
              {t.navProjects}
            </a>
            <a href="#global-ops" className="hover:text-[#0A1628] transition-colors whitespace-nowrap shrink-0">
              {t.navGlobal}
            </a>
            <a href="#partnerships" className="hover:text-[#0A1628] transition-colors whitespace-nowrap shrink-0">
              {t.navPartners}
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenExecutivePortal}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0A1628] hover:bg-[#11223D] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227]"
            >
              {t.ctaExecutivePortal}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Language & Holding Strip */}
      <div className="bg-[#0A1628] text-slate-300 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <span className="text-slate-300">{t.heroEyebrow}</span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <Globe2 className="w-3.5 h-3.5 text-[#C9A227] shrink-0" />
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLanguage(lang.code)}
                className={`px-2 py-0.5 rounded text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  language === lang.code
                    ? 'bg-[#C9A227] text-[#0A1628] font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {lang.nativeName}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section id="overview" className="bg-[#0A1628] text-white">
        <div className="max-w-7xl mx-auto px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wide text-[#DFBE52] mb-4">
              FILS MULTINATIONAL CORPORATION
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.12] tracking-tight text-white balance-text mb-6">
              {t.heroTitle}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed max-w-xl mb-8">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenExecutivePortal}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#C9A227] text-[#0A1628] hover:bg-[#DFBE52] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{t.heroPrimaryBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#partnerships"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white border border-white/25 hover:border-[#C9A227] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                {t.heroSecondaryBtn}
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[280px] lg:min-h-[400px]">
            <div className="relative h-full w-full rounded-lg overflow-hidden border border-white/15 bg-[#11223D]">
              {!brokenImages['hero'] ? (
                <img
                  src="/src/assets/images/hero_kigali_hq_1796859403991.jpg"
                  alt="FILS MULTINATIONAL CORPORATION Kigali Headquarters Concept"
                  referrerPolicy="no-referrer"
                  onError={() => setBrokenImages((prev) => ({ ...prev, hero: true }))}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0A1628] to-[#1B3358]">
                  <Landmark className="w-12 h-12 text-[#C9A227] mb-3" />
                  <p className="font-editorial text-xl text-white">Kigali Holding Seat</p>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#060E1A]/85 via-[#060E1A]/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                <span>Kigali International Financial Centre</span>
                <span className="font-mono text-[#DFBE52]">Holding Structure · FY {data.corporateProfile.fiscalYear}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4-column Live KPI Strip below the hero split */}
        <div className="border-t border-white/10 bg-[#060E1A]">
          <div className="max-w-7xl mx-auto px-6 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-xs text-slate-400 mb-1">{t.kpiDivisions}</div>
              <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                {data.summary.totalDivisions}
              </div>
              <div className="text-xs text-[#DFBE52] mt-1">
                {data.summary.inFormationSubsidiaries} in statutory formation
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1">{t.kpiProjects}</div>
              <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                {data.summary.totalProjects}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {data.summary.averageCompliancePct}% average compliance progress
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1">{t.kpiCapital}</div>
              <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                ${(data.summary.investmentPortfolioUsd + data.summary.totalRevenueUsd).toLocaleString()}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Verified ledger entries only
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1">{t.kpiRegions}</div>
              <div className="font-mono text-2xl font-semibold text-white tabular-nums">
                {data.summary.internationalRegions}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {data.summary.activePartnerships} active institutional alliances
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Holding Structure */}
      <section className="max-w-7xl mx-auto px-6 py-16 border-b border-slate-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-[#9E7B16] mb-2">
              Corporate Architecture
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#0A1628] balance-text">
              {t.aboutHeading}
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <p className="text-base text-slate-700 leading-relaxed">
              {t.aboutBody}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
              <div className="border-t border-slate-200 pt-4">
                <div className="text-sm font-semibold text-[#0A1628] mb-1">
                  01. Holding Company
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Centralized board oversight, capital allocation, and sovereign compliance anchored in Kigali, Rwanda.
                </p>
              </div>
              <div className="border-t border-slate-200 pt-4">
                <div className="text-sm font-semibold text-[#0A1628] mb-1">
                  02. Ring-Fenced Subsidiaries
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Nine dedicated division charters registered independently with sector regulators before market operations.
                </p>
              </div>
              <div className="border-t border-slate-200 pt-4">
                <div className="text-sm font-semibold text-[#0A1628] mb-1">
                  03. Multi-Currency Ledger
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Live accounting across RWF, USD, EUR, GBP, CNY, AED, and KES with transparent audit trails.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Companies — 9 Divisions */}
      <section id="divisions" className="max-w-7xl mx-auto px-6 py-16 border-b border-slate-200">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#9E7B16] mb-2">
              Subsidiary Portfolio
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#0A1628]">
              {t.divisionsHeading}
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">
              {t.divisionsSubheading}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenExecutivePortal}
            className="text-sm font-semibold text-[#0A1628] hover:text-[#9E7B16] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Manage Compliance Registry</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Illustrated Featured Divisions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {featuredWithPhotos.map((division) => (
            <button
              key={division.id}
              type="button"
              onClick={() => setSelectedDivision(division)}
              className="text-left group bg-white border border-slate-200 hover:border-[#0A1628] rounded-lg overflow-hidden transition-colors cursor-pointer flex flex-col"
            >
              <div className="aspect-[16/9] w-full bg-slate-100 overflow-hidden relative">
                {division.imageUrl && !brokenImages[division.id] ? (
                  <img
                    src={division.imageUrl}
                    alt={division.name}
                    referrerPolicy="no-referrer"
                    onError={() => setBrokenImages((prev) => ({ ...prev, [division.id]: true }))}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#0A1628] text-[#C9A227]">
                    <Building2 className="w-10 h-10" />
                  </div>
                )}
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs text-slate-500 mb-2">
                    <span>{division.code}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{division.legalStatus}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">{division.complianceProgress}% compliance</span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#0A1628] mb-2">
                    {division.name}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {division.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="truncate pr-3">{division.registryAuthority}</span>
                  <span className="font-semibold text-[#0A1628] shrink-0">Inspect Charter</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Remaining 5 Structural Typographic Division Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {structuralDivisions.map((division) => (
            <button
              key={division.id}
              type="button"
              onClick={() => setSelectedDivision(division)}
              className="text-left bg-white border border-slate-200 hover:border-[#0A1628] rounded-lg p-6 transition-colors cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-slate-500 mb-2">
                  <span>{division.code}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{division.legalStatus}</span>
                </div>
                <h3 className="text-base font-semibold text-[#0A1628] mb-2">
                  {division.name}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {division.description}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Regulatory Authority</span>
                  <span className="font-mono text-[#0A1628] tabular-nums">{division.complianceProgress}%</span>
                </div>
                <div className="text-xs text-slate-700 font-medium truncate">
                  {division.registryAuthority}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Strategic Projects */}
      <section id="projects" className="max-w-7xl mx-auto px-6 py-16 border-b border-slate-200">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#9E7B16] mb-2">
              Execution & Milestones
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#0A1628]">
              {t.projectsHeading}
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {data.projects.length} registered projects
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50/70">
                <th className="py-3.5 px-5">Code & Initiative</th>
                <th className="py-3.5 px-4">Region</th>
                <th className="py-3.5 px-4">Regulatory Gate</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Budget (USD)</th>
                <th className="py-3.5 px-5 text-right">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {data.projects.map((project) => (
                <tr key={project.id} className="hover:bg-slate-50/70">
                  <td className="py-4 px-5">
                    <div className="font-mono text-xs text-slate-500">{project.code}</div>
                    <div className="font-semibold text-[#0A1628]">{project.title}</div>
                  </td>
                  <td className="py-4 px-4 text-slate-600 whitespace-nowrap">{project.country}</td>
                  <td className="py-4 px-4 text-xs text-slate-600 max-w-xs">{project.regulatoryGate}</td>
                  <td className="py-4 px-4 text-xs font-medium text-[#0A1628] whitespace-nowrap">
                    {project.status}
                  </td>
                  <td className="py-4 px-4 text-right font-mono tabular-nums text-[#0A1628] whitespace-nowrap">
                    ${project.budgetUsd.toLocaleString()}
                  </td>
                  <td className="py-4 px-5 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {project.progressPct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Global Operations */}
      <section id="global-ops" className="max-w-7xl mx-auto px-6 py-16 border-b border-slate-200">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#9E7B16] mb-2">
              International Corridors
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#0A1628]">
              {t.globalHeading}
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto max-w-full">
            {['All', 'Rwanda (HQ)', 'East Africa', 'Europe', 'Asia', 'Middle East'].map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  regionFilter === region
                    ? 'bg-white text-[#0A1628] shadow-sm'
                    : 'text-slate-600 hover:text-[#0A1628]'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredRegions.map((region) => (
            <div
              key={region.id}
              className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs text-slate-500 mb-1.5">
                  <span>{region.localCurrency}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{region.entityStatus}</span>
                </div>
                <h3 className="text-base font-semibold text-[#0A1628] mb-1">
                  {region.regionName}
                </h3>
                <p className="text-xs text-[#9E7B16] font-medium mb-3">
                  {region.primaryHub}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {region.notes}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500">
                {region.regulatoryFramework}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* International Business & Investor Portal */}
      <section id="partnerships" className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-[#9E7B16] mb-2">
              Investors · Partners · Suppliers · RFQ
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[#0A1628] mb-4">
              {t.portalHeading}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {t.portalSubheading}
            </p>

            <div className="space-y-4 border-t border-slate-200 pt-6 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#0A1628] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#0A1628]">Mandatory KYC & Legal Screening</div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Every investor, supplier, and joint-venture submission undergoes compliance review prior to commitment.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#0A1628] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#0A1628]">Direct Executive Queue</div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Submissions persist directly into the FILS CORP Governance Portal for board and division director action.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleInquirySubmit}
              className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628] mb-1.5">
                    Registration / Inquiry Type
                  </label>
                  <select
                    value={inquiryForm.type}
                    onChange={(e) =>
                      setInquiryForm((f) => ({
                        ...f,
                        type: e.target.value as ExternalInquiry['type'],
                      }))
                    }
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                  >
                    <option value="Investor Registration">Investor Registration</option>
                    <option value="Business Partner">Business Partner Registration</option>
                    <option value="Supplier Registration">Supplier Registration</option>
                    <option value="Corporate Client">Corporate Client Account</option>
                    <option value="Request for Quotation">Request for Quotation (RFQ)</option>
                    <option value="International Project Application">International Project Application</option>
                    <option value="General Inquiry">General Corporate Inquiry</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628] mb-1.5">
                    Target Division
                  </label>
                  <select
                    value={inquiryForm.divisionId}
                    onChange={(e) => setInquiryForm((f) => ({ ...f, divisionId: e.target.value }))}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                  >
                    {data.divisions.map((div) => (
                      <option key={div.id} value={div.id}>
                        {div.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628] mb-1.5">
                    Organization / Entity Name
                  </label>
                  <input
                    type="text"
                    required
                    value={inquiryForm.organizationName}
                    onChange={(e) => setInquiryForm((f) => ({ ...f, organizationName: e.target.value }))}
                    placeholder="e.g., Horizon Capital Kigali"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628] mb-1.5">
                    Authorized Representative
                  </label>
                  <input
                    type="text"
                    required
                    value={inquiryForm.contactPerson}
                    onChange={(e) => setInquiryForm((f) => ({ ...f, contactPerson: e.target.value }))}
                    placeholder="Full name & title"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628] mb-1.5">
                    Corporate Email
                  </label>
                  <input
                    type="email"
                    required
                    value={inquiryForm.email}
                    onChange={(e) => setInquiryForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="name@company.com"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628] mb-1.5">
                    Country / Jurisdiction
                  </label>
                  <input
                    type="text"
                    required
                    value={inquiryForm.country}
                    onChange={(e) => setInquiryForm((f) => ({ ...f, country: e.target.value }))}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1628] mb-1.5">
                    Estimated Scope (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={inquiryForm.estimatedValueUsd}
                    onChange={(e) => setInquiryForm((f) => ({ ...f, estimatedValueUsd: e.target.value }))}
                    placeholder="Optional"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md font-mono tabular-nums focus:outline-none focus:border-[#0A1628]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0A1628] mb-1.5">
                  Proposal / Scope Summary
                </label>
                <textarea
                  rows={3}
                  required
                  value={inquiryForm.summary}
                  onChange={(e) => setInquiryForm((f) => ({ ...f, summary: e.target.value }))}
                  placeholder="Describe investment mandate, supply capabilities, or project quotation specifications..."
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                />
              </div>

              {inquiryError && (
                <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md">
                  {inquiryError}
                </div>
              )}
              {inquiryReceipt && (
                <div className="p-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{inquiryReceipt}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 pt-1">
                <span className="text-xs text-slate-500">
                  Subject to NDA & jurisdictional KYC review
                </span>
                <button
                  type="submit"
                  disabled={inquirySubmitting}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0A1628] hover:bg-[#11223D] disabled:opacity-60 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {inquirySubmitting ? 'Submitting...' : 'Submit Official Inquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Careers & Governance News */}
      <section className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Governance News */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold text-[#9E7B16] mb-2">
            Official Bulletins
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#0A1628] mb-6">
            {t.newsHeading}
          </h2>
          <div className="space-y-6">
            {data.news.map((item) => (
              <article key={item.id} className="bg-white border border-slate-200 rounded-lg p-6">
                <div className="text-xs text-slate-500 mb-2">
                  <span>{item.date}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{item.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{item.region}</span>
                </div>
                <h3 className="text-base font-semibold text-[#0A1628] mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>
              </article>
            ))}
          </div>
        </div>

        {/* Careers Application */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold text-[#9E7B16] mb-2">
            Talent Pipeline
          </p>
          <h2 className="font-editorial text-2xl font-semibold text-[#0A1628] mb-6">
            {t.careersHeading}
          </h2>
          <form
            onSubmit={handleCareerSubmit}
            className="bg-white border border-slate-200 rounded-lg p-6 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0A1628] mb-1">
                  Candidate Full Name
                </label>
                <input
                  type="text"
                  required
                  value={careerForm.candidateName}
                  onChange={(e) => setCareerForm((f) => ({ ...f, candidateName: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0A1628] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={careerForm.email}
                  onChange={(e) => setCareerForm((f) => ({ ...f, email: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0A1628] mb-1">
                  Target Role
                </label>
                <input
                  type="text"
                  required
                  value={careerForm.roleApplied}
                  onChange={(e) => setCareerForm((f) => ({ ...f, roleApplied: e.target.value }))}
                  placeholder="e.g., Infrastructure Project Lead"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0A1628] mb-1">
                  Division
                </label>
                <select
                  value={careerForm.divisionId}
                  onChange={(e) => setCareerForm((f) => ({ ...f, divisionId: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                >
                  {data.divisions.map((div) => (
                    <option key={div.id} value={div.id}>
                      {div.shortName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#0A1628] mb-1">
                  Country
                </label>
                <input
                  type="text"
                  required
                  value={careerForm.country}
                  onChange={(e) => setCareerForm((f) => ({ ...f, country: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0A1628] mb-1">
                  Years of Experience
                </label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={careerForm.experienceYears}
                  onChange={(e) => setCareerForm((f) => ({ ...f, experienceYears: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md font-mono tabular-nums focus:outline-none focus:border-[#0A1628]"
                />
              </div>
            </div>

            {careerError && (
              <div className="p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md">
                {careerError}
              </div>
            )}
            {careerReceipt && (
              <div className="p-2.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md">
                {careerReceipt}
              </div>
            )}

            <button
              type="submit"
              disabled={careerSubmitting}
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#0A1628] hover:bg-[#11223D] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              {careerSubmitting ? 'Submitting Application...' : 'Submit Career Application'}
            </button>
          </form>
        </div>
      </section>

      {/* Quiet Corporate Footer */}
      <footer className="bg-[#0A1628] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-3">
            <BrandMark variant="light" />
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              {data.corporateProfile.legalName} — {data.corporateProfile.headquarters}.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              {t.footerNotice}
            </p>
          </div>
          <div className="md:col-span-3 space-y-2 text-xs">
            <div className="font-semibold text-white mb-2">Navigation</div>
            <div><a href="#overview" className="hover:text-white">{t.navOverview}</a></div>
            <div><a href="#divisions" className="hover:text-white">{t.navDivisions}</a></div>
            <div><a href="#projects" className="hover:text-white">{t.navProjects}</a></div>
            <div><a href="#global-ops" className="hover:text-white">{t.navGlobal}</a></div>
            <div><a href="#partnerships" className="hover:text-white">{t.navPartners}</a></div>
          </div>
          <div className="md:col-span-4 space-y-3 text-xs">
            <div className="font-semibold text-white">Governance & Access</div>
            <p className="text-slate-400">
              Multi-currency holding administration, compliance audit chain, and Gemini AI executive workspace.
            </p>
            <button
              type="button"
              onClick={onOpenExecutivePortal}
              className="px-4 py-2 text-xs font-semibold bg-[#C9A227] text-[#0A1628] hover:bg-[#DFBE52] rounded-md transition-colors cursor-pointer"
            >
              {t.ctaExecutivePortal}
            </button>
          </div>
        </div>
      </footer>

      {/* Division Charter & Compliance Drawer Modal */}
      {selectedDivision && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-xl w-full p-6 sm:p-8 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">
                  {selectedDivision.code} · {selectedDivision.legalStatus}
                </div>
                <h3 className="font-editorial text-2xl font-semibold text-[#0A1628]">
                  {selectedDivision.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDivision(null)}
                aria-label="Close division details"
                className="p-1.5 text-slate-500 hover:text-[#0A1628] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed mb-5">
              {selectedDivision.description}
            </p>

            <div className="space-y-3 text-xs border-t border-slate-200 pt-4 mb-6">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Registry Authority</span>
                <span className="font-medium text-[#0A1628] text-right">{selectedDivision.registryAuthority}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Mandatory Licensing Gate</span>
                <span className="font-medium text-[#0A1628] text-right">{selectedDivision.licenseRequirement}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Leadership Seat</span>
                <span className="font-medium text-[#0A1628] text-right">{selectedDivision.directorName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Allocated Holding Budget</span>
                <span className="font-mono font-semibold text-[#0A1628] tabular-nums">
                  ${selectedDivision.allocatedBudgetUsd.toLocaleString()} USD
                </span>
              </div>
            </div>

            <div className="mb-6">
              <div className="text-xs font-semibold text-[#0A1628] mb-2">Core Operational Mandates</div>
              <div className="grid grid-cols-2 gap-2">
                {selectedDivision.capabilities.map((cap) => (
                  <div key={cap} className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded px-3 py-2">
                    {cap}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedDivision(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedDivision(null);
                  onOpenExecutivePortal();
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0A1628] hover:bg-[#11223D] rounded-md cursor-pointer"
              >
                Manage in Executive Portal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
