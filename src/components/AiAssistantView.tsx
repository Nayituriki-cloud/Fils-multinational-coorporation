import React, { useState } from 'react';
import { Archive, Check, Copy, Download, FileText, Send } from 'lucide-react';
import { LANGUAGES } from '../i18n/translations.ts';
import type { Division, LanguageCode, RoleLevel } from '../types/corporate.ts';

interface AiAssistantViewProps {
  divisions: Division[];
  actorName: string;
  actorRole: RoleLevel;
  onRefreshData: () => Promise<void>;
}

const AI_MODES = [
  {
    id: 'Business & Financial Report',
    label: 'Business Report',
    sample:
      'Prepare an executive quarterly financial and compliance briefing for the Board of Directors summarizing our current ledger, project spend, and subsidiary registration readiness.',
  },
  {
    id: 'Company Performance Analysis',
    label: 'Performance Analysis',
    sample:
      'Analyze FILS CORP operational execution across our registered projects and divisions, highlighting compliance bottlenecks and capital efficiency.',
  },
  {
    id: 'Project Proposal Generator',
    label: 'Project Proposal',
    sample:
      'Draft an international project proposal for a commercial solar microgrid and logistics hub in East Africa, including governance gates, milestone schedule, and regulatory permits required.',
  },
  {
    id: 'Contract Draft (Legal Review)',
    label: 'Contract Draft',
    sample:
      'Prepare a Joint Venture Memorandum of Understanding (MoU) between FILS MULTINATIONAL CORPORATION and an East African infrastructure partner, clearly marked for legal counsel review.',
  },
  {
    id: 'Business Document Translation',
    label: 'Translate Document',
    sample:
      'Translate the following corporate notice into the selected target language while preserving formal legal and financial terminology: "FILS MULTINATIONAL CORPORATION operates as a Rwanda-anchored holding group establishing independent regulated subsidiaries."',
  },
  {
    id: 'Meeting Summary & Actions',
    label: 'Meeting Summary',
    sample:
      'Summarize the following executive board notes into decisions, owners, and deadlines: Discussed RDB holding registration timeline, BNR licensing roadmap for FILS Financial Services, and East Africa solar feasibility budget.',
  },
  {
    id: 'Business Planning & Strategy',
    label: 'Business Planning',
    sample:
      'Outline a 24-month phased expansion plan from Kigali HQ into East Africa, UAE, and Europe without claiming unapproved licenses prematurely.',
  },
  {
    id: 'Market Opportunity Analysis',
    label: 'Market Analysis',
    sample:
      'Evaluate market entry opportunities and regulatory risks for renewable energy, healthcare infrastructure, and bonded cross-border logistics in Rwanda and the EAC.',
  },
];

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  divisions,
  actorName,
  actorRole,
  onRefreshData,
}) => {
  const [taskType, setTaskType] = useState(AI_MODES[0].id);
  const [divisionId, setDivisionId] = useState<string>('');
  const [targetLanguage, setTargetLanguage] = useState<string>('English');
  const [prompt, setPrompt] = useState<string>(AI_MODES[0].sample);
  const [output, setOutput] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [archivedMessage, setArchivedMessage] = useState<string | null>(null);

  const handleModeSelect = (mode: (typeof AI_MODES)[number]) => {
    setTaskType(mode.id);
    setPrompt(mode.sample);
    setError(null);
    setArchivedMessage(null);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    setArchivedMessage(null);

    try {
      const res = await fetch('/api/ai/corporate-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-fils-actor': actorName,
          'x-fils-role': actorRole,
        },
        body: JSON.stringify({
          taskType,
          prompt,
          targetLanguage,
          divisionId: divisionId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate AI executive output.');
      }
      setOutput(data.output);
      await onRefreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Corporate Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fils-corp-${taskType.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleArchiveToVault = async () => {
    if (!output) return;
    setArchivedMessage(null);
    const langMatch = LANGUAGES.find((l) => l.englishName === targetLanguage);
    const langCode: LanguageCode = langMatch ? langMatch.code : 'en';

    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-fils-actor': actorName,
          'x-fils-role': actorRole,
        },
        body: JSON.stringify({
          title: `${taskType} — ${new Date().toISOString().slice(0, 10)}`,
          category: taskType.includes('Contract')
            ? 'Contract Draft'
            : taskType.includes('Proposal')
            ? 'Project Proposal'
            : taskType.includes('Report')
            ? 'Financial Report'
            : 'AI Briefing',
          divisionId: divisionId || 'div-fin',
          language: langCode,
          classification: 'Executive Internal',
          author: `${actorName} (AI Assisted)`,
          contentPreview: output,
        }),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Archive failed');
      }
      setArchivedMessage('Archived into the Corporate Document Vault.');
      await onRefreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to archive document.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-editorial text-2xl font-semibold text-[#0A1628]">
          AI Corporate Assistant
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Grounded strictly in verified FILS CORP ledger, subsidiary compliance, and project records.
        </p>
      </div>

      {/* Mode Selector */}
      <div className="flex flex-wrap gap-2">
        {AI_MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => handleModeSelect(mode)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              taskType === mode.id
                ? 'bg-[#0A1628] text-white border-[#0A1628]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#0A1628]'
            }`}
          >
            {mode.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-[#0A1628] mb-1.5">
              Division Context (Optional)
            </label>
            <select
              value={divisionId}
              onChange={(e) => setDivisionId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#0A1628]"
            >
              <option value="">Group Holding Level (All 9 Divisions)</option>
              {divisions.map((div) => (
                <option key={div.id} value={div.id}>
                  {div.name} ({div.legalStatus})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0A1628] mb-1.5">
              Output Language (8 Supported Languages)
            </label>
            <select
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-[#0A1628]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.englishName}>
                  {lang.nativeName} ({lang.englishName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0A1628] mb-1.5">
              Executive Directive / Source Text
            </label>
            <textarea
              rows={8}
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter executive report instructions, contract parameters, meeting notes, or text to translate..."
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0A1628]"
            />
          </div>

          {error && (
            <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-md">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#0A1628] text-white hover:bg-[#11223D] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'Preparing Executive Brief...' : `Run ${taskType}`}</span>
          </button>
        </form>

        {/* Output Panel */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 flex flex-col min-h-[420px]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#9E7B16]" />
              <span className="text-sm font-semibold text-[#0A1628]">
                Generated Corporate Document
              </span>
            </div>

            {output && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:border-[#0A1628] rounded cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:border-[#0A1628] rounded cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export .md</span>
                </button>
                <button
                  type="button"
                  onClick={handleArchiveToVault}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#0A1628] bg-[#DFBE52]/30 border border-[#C9A227] hover:bg-[#DFBE52]/50 rounded cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>Save to Vault</span>
                </button>
              </div>
            )}
          </div>

          {archivedMessage && (
            <div className="mt-3 p-2.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md">
              {archivedMessage}
            </div>
          )}

          <div className="flex-1 pt-4 overflow-y-auto">
            {loading ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-4 bg-slate-100 rounded w-3/4" />
                <div className="h-4 bg-slate-100 rounded w-full" />
                <div className="h-4 bg-slate-100 rounded w-5/6" />
                <div className="h-4 bg-slate-100 rounded w-2/3" />
              </div>
            ) : output ? (
              <div className="whitespace-pre-wrap text-sm text-slate-800 leading-relaxed font-sans">
                {output}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 text-slate-500">
                <FileText className="w-8 h-8 text-slate-300 mb-3" />
                <p className="text-sm font-medium text-slate-700">
                  Select a corporate workflow and run the assistant
                </p>
                <p className="text-xs text-slate-500 mt-1 max-w-md">
                  Outputs incorporate verified FILS CORP holding metrics, regulatory prerequisites, and multi-currency ledger records.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
