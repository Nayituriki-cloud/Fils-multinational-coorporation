import React, { useState } from 'react';
import type { Division, FinancialRecord } from '../types/corporate.ts';

interface FinancialChartsProps {
  financials: FinancialRecord[];
  divisions: Division[];
  formatMoney: (usd: number) => string;
}

export const FinancialCharts: React.FC<FinancialChartsProps> = ({
  financials,
  divisions,
  formatMoney,
}) => {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  const revenueTotal = financials
    .filter((f) => f.category === 'Revenue' || f.category === 'Invoice')
    .reduce((sum, f) => sum + f.usdEquivalent, 0);

  const operatingTotal = financials
    .filter((f) => f.category === 'Operating Expense')
    .reduce((sum, f) => sum + f.usdEquivalent, 0);

  const capexTotal = financials
    .filter((f) => f.category === 'Capital Expenditure')
    .reduce((sum, f) => sum + f.usdEquivalent, 0);

  const taxTotal = financials
    .filter((f) => f.category === 'Tax Record')
    .reduce((sum, f) => sum + f.usdEquivalent, 0);

  const investmentTotal = financials
    .filter((f) => f.category === 'Investment Allocation')
    .reduce((sum, f) => sum + f.usdEquivalent, 0);

  const bars = [
    { label: 'Capital Pool', value: investmentTotal, color: '#0A1628' },
    { label: 'Revenue & Inv.', value: revenueTotal, color: '#C9A227' },
    { label: 'OpEx', value: operatingTotal, color: '#334155' },
    { label: 'CapEx', value: capexTotal, color: '#64748B' },
    { label: 'Tax Filings', value: taxTotal, color: '#9E7B16' },
  ];

  const maxBar = Math.max(...bars.map((b) => b.value), 1);

  const totalAllocated = Math.max(
    divisions.reduce((acc, d) => acc + d.allocatedBudgetUsd, 0),
    1,
  );
  const topDivisions = [...divisions]
    .sort((a, b) => b.allocatedBudgetUsd - a.allocatedBudgetUsd)
    .slice(0, 6);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Ledger Composition Chart */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
          <div>
            <h3 className="text-base font-semibold text-[#0A1628]">
              Treasury & Ledger Breakdown
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Aggregated live from recorded multi-currency transactions
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {financials.length} posted entries
          </span>
        </div>

        <div className="space-y-4">
          {bars.map((bar) => {
            const pct = Math.round((bar.value / maxBar) * 100);
            const isActive = hoveredCategory === bar.label;
            return (
              <div
                key={bar.label}
                onMouseEnter={() => setHoveredCategory(bar.label)}
                onMouseLeave={() => setHoveredCategory(null)}
                className="group"
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700">{bar.label}</span>
                  <span className="font-mono font-medium text-[#0A1628] tabular-nums">
                    {formatMoney(bar.value)}
                  </span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-sm overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${Math.max(pct, bar.value > 0 ? 3 : 0)}%`,
                      backgroundColor: bar.color,
                      opacity: hoveredCategory && !isActive ? 0.65 : 1,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Division Budget Allocation */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex items-baseline justify-between gap-2 mb-6">
          <div>
            <h3 className="text-base font-semibold text-[#0A1628]">
              Division Capital Allocation
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Share of authorized holding budget
            </p>
          </div>
          <span className="font-mono text-xs text-[#9E7B16] tabular-nums">
            {formatMoney(totalAllocated)}
          </span>
        </div>

        <div className="space-y-3">
          {topDivisions.map((div) => {
            const share = Math.round((div.allocatedBudgetUsd / totalAllocated) * 100);
            return (
              <div key={div.id} className="flex items-center justify-between gap-3 py-1.5 border-b border-slate-100 last:border-b-0">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#0A1628] truncate">
                    {div.shortName}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {div.legalStatus} · {div.complianceProgress}% ready
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-xs font-semibold text-[#0A1628] tabular-nums">
                    {formatMoney(div.allocatedBudgetUsd)}
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {share}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
