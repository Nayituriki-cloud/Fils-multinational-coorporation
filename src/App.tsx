import { useCallback, useEffect, useState } from 'react';
import { ExecutiveWorkspace } from './components/ExecutiveWorkspace.tsx';
import { PublicPortal } from './components/PublicPortal.tsx';
import type { CorporateDatabase, LanguageCode } from './types/corporate.ts';

type CorporatePayload = CorporateDatabase & {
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

export default function App() {
  const [data, setData] = useState<CorporatePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'public' | 'executive'>('public');
  const [language, setLanguage] = useState<LanguageCode>('en');

  const fetchCorporateData = useCallback(async () => {
    try {
      const res = await fetch('/api/corporate');
      if (!res.ok) {
        throw new Error('Failed to load corporate registry from server.');
      }
      const json = (await res.json()) as CorporatePayload;
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to FILS CORP backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCorporateData();
  }, [fetchCorporateData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A1628] text-white flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="font-editorial text-2xl tracking-tight">FILS MULTINATIONAL CORPORATION</div>
          <p className="text-xs text-slate-300">Loading corporate governance registry...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-6 text-center space-y-4">
          <h1 className="font-editorial text-xl font-semibold text-[#0A1628]">
            Registry Unavailable
          </h1>
          <p className="text-sm text-slate-600">{error || 'Corporate data could not be loaded.'}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void fetchCorporateData();
            }}
            className="px-4 py-2 text-xs font-semibold bg-[#0A1628] text-white rounded-md cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'executive') {
    return (
      <ExecutiveWorkspace
        data={data}
        onBackToPublic={() => setMode('public')}
        onRefreshData={fetchCorporateData}
      />
    );
  }

  return (
    <PublicPortal
      data={data}
      language={language}
      onChangeLanguage={setLanguage}
      onOpenExecutivePortal={() => setMode('executive')}
      onRefreshData={fetchCorporateData}
    />
  );
}
