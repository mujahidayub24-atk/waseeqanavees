import React, { useMemo, useState } from 'react';
import {
  LegalAuditFinding,
  LegalAuditFindingCategory,
  LegalAuditMissingClause,
  LegalAuditReport,
  LegalAuditRiskLevel,
} from '../../types';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  FilePlus2,
  Loader2,
  RefreshCw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';

interface LegalRiskAuditPanelProps {
  lang: 'ur' | 'en';
  report: LegalAuditReport | null;
  isLoading: boolean;
  error: string | null;
  isStale?: boolean;
  canInsertClauses?: boolean;
  onRunAudit: () => void;
  onInsertSuggestedClause?: (clauseTitle: string, suggestedText: string) => void;
  onApplyCorrection?: (finding: LegalAuditFinding) => void;
  onClose?: () => void;
  className?: string;
}

type CategoryFilter = 'all' | LegalAuditFindingCategory;

export const LegalRiskAuditPanel: React.FC<LegalRiskAuditPanelProps> = ({
  lang,
  report,
  isLoading,
  error,
  isStale = false,
  canInsertClauses = true,
  onRunAudit,
  onInsertSuggestedClause,
  onApplyCorrection,
  onClose,
  className = '',
}) => {
  const isUrdu = lang === 'ur';
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [insertedIndices, setInsertedIndices] = useState<Record<number, boolean>>({});
  const [appliedFindingIds, setAppliedFindingIds] = useState<Record<string, boolean>>({});

  const filteredFindings = useMemo(() => {
    if (!report) return [];
    if (activeCategory === 'all') return report.findings;
    return report.findings.filter((f) => f.category === activeCategory);
  }, [report, activeCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: 0,
      legal_risk: 0,
      contradiction: 0,
      missing_clause: 0,
      ambiguity: 0,
      compliance: 0,
    };
    if (!report) return counts;
    counts.all = report.findings.length;
    for (const f of report.findings) {
      counts[f.category] = (counts[f.category] || 0) + 1;
    }
    return counts;
  }, [report]);

  const getRiskMeta = (level: LegalAuditRiskLevel) => {
    switch (level) {
      case 'critical':
        return {
          label: isUrdu ? 'انتہائی سنگین خطرہ (Critical Risk)' : 'Critical Legal Risk',
          container: 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-500/50 text-rose-900 dark:text-rose-200',
          icon: <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />,
        };
      case 'high':
        return {
          label: isUrdu ? 'زیادہ قانونی خطرہ (High Risk)' : 'High Legal Risk',
          container: 'bg-rose-50/70 dark:bg-rose-950/40 border-rose-200 dark:border-rose-500/40 text-rose-900 dark:text-rose-200',
          icon: <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />,
        };
      case 'medium':
        return {
          label: isUrdu ? 'درمیانہ قانونی خطرہ (Moderate Risk)' : 'Moderate Legal Risk',
          container: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-500/40 text-amber-900 dark:text-amber-100',
          icon: <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />,
        };
      case 'low':
      default:
        return {
          label: isUrdu ? 'کم قانونی خطرہ (Low Risk)' : 'Low Legal Risk',
          container: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-500/40 text-emerald-900 dark:text-emerald-100',
          icon: <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />,
        };
    }
  };

  const getCategoryLabel = (cat: LegalAuditFindingCategory) => {
    switch (cat) {
      case 'legal_risk':
        return isUrdu ? 'قانونی خطرہ' : 'Legal Risk';
      case 'contradiction':
        return isUrdu ? 'تضاد / عدم مطابقت' : 'Contradiction';
      case 'missing_clause':
        return isUrdu ? 'غائب شق' : 'Missing Clause';
      case 'ambiguity':
        return isUrdu ? 'ابہام' : 'Ambiguity';
      case 'compliance':
      default:
        return isUrdu ? 'قانونی تعمیل' : 'Compliance';
    }
  };

  const getSeverityLabel = (sev: LegalAuditFinding['severity']) => {
    switch (sev) {
      case 'high':
        return {
          text: isUrdu ? 'زیادہ شدت' : 'High Severity',
          cls: 'text-rose-600 dark:text-rose-400 font-semibold',
        };
      case 'medium':
        return {
          text: isUrdu ? 'درمیانی شدت' : 'Medium Severity',
          cls: 'text-amber-700 dark:text-amber-400 font-semibold',
        };
      case 'low':
      default:
        return {
          text: isUrdu ? 'کم شدت' : 'Low Severity',
          cls: 'text-sky-700 dark:text-sky-400 font-semibold',
        };
    }
  };

  const handleInsertClause = (clause: LegalAuditMissingClause, idx: number) => {
    if (!onInsertSuggestedClause || !clause.suggestedText.trim()) return;
    onInsertSuggestedClause(clause.clauseTitle, clause.suggestedText);
    setInsertedIndices((prev) => ({ ...prev, [idx]: true }));
  };

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700/80 flex flex-col overflow-hidden text-slate-900 dark:text-slate-100 ${
        isUrdu ? 'font-urdu' : 'font-sans'
      } ${className}`}
    >
      {/* Header */}
      <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
            <Scale className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {isUrdu ? 'اے آئی قانونی رسک آڈٹ' : 'Legal Risk Audit'}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {isUrdu
                ? 'قانونی خطرات، تضادات اور غائب شقوں کی جانچ'
                : 'Risks, contradictions & missing clause check'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setInsertedIndices({});
              setAppliedFindingIds({});
              onRunAudit();
            }}
            disabled={isLoading}
            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 disabled:opacity-50 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>
              {isLoading
                ? isUrdu
                  ? 'جائزہ جاری...'
                  : 'Reviewing...'
                : report
                ? isUrdu
                  ? 'دوبارہ جائزہ'
                  : 'Re-Review'
                : isUrdu
                ? 'جائزہ لیں'
                : 'Review'}
            </span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={isUrdu ? 'آڈٹ بند کریں' : 'Close audit panel'}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-4 overflow-y-auto max-h-[650px]">
        {/* Stale notice when draft edited after last review */}
        {isStale && report && !isLoading && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs flex items-center justify-between gap-2">
            <span>
              {isUrdu
                ? 'مسودے میں تبدیلی کے بعد نیا جائزہ درکار ہو سکتا ہے۔'
                : 'Draft changed since the last review. Run Re-Review for updated findings.'}
            </span>
            <button
              type="button"
              onClick={() => {
                setInsertedIndices({});
                setAppliedFindingIds({});
                onRunAudit();
              }}
              className="px-2.5 py-1 rounded-md bg-amber-600 text-white dark:bg-amber-400 dark:text-slate-950 font-bold text-[11px] whitespace-nowrap shrink-0 hover:bg-amber-700 dark:hover:bg-amber-300 transition-colors"
            >
              {isUrdu ? 'اپ ڈیٹ کریں' : 'Update'}
            </button>
          </div>
        )}

        {/* 1. Loading State (Skeleton placeholders) */}
        {isLoading && (
          <div className="space-y-3" aria-busy="true" aria-live="polite">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-amber-600 dark:text-amber-400 animate-spin shrink-0" />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {isUrdu
                    ? 'اے آئی قانونی معاون مسودے کا تفصیلی جائزہ لے رہا ہے...'
                    : 'AI legal assistant is auditing your draft...'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isUrdu
                    ? 'ممکنہ خطرات، تضادات اور ضروری شقوں کی تصدیق ہو رہی ہے۔'
                    : 'Checking legal risks, internal contradictions, and missing clauses.'}
                </p>
              </div>
            </div>

            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2 animate-pulse"
              >
                <div className="h-3 w-1/3 bg-slate-200 dark:bg-slate-700/80 rounded" />
                <div className="h-3.5 w-3/4 bg-slate-200 dark:bg-slate-700/80 rounded" />
                <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded" />
                <div className="h-3 w-5/6 bg-slate-100 dark:bg-slate-800 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* 2. Error State */}
        {!isLoading && error && (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 space-y-3">
            <div className="flex items-start gap-2.5 text-rose-900 dark:text-rose-200">
              <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'قانونی جائزہ مکمل نہ ہو سکا' : 'Legal Audit Could Not Complete'}
                </h4>
                <p className="text-xs text-rose-800 dark:text-rose-200/90 leading-relaxed break-words">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRunAudit}
              className="px-3.5 py-2 rounded-lg bg-rose-100 hover:bg-rose-200 dark:bg-rose-500/20 dark:hover:bg-rose-500/30 text-rose-800 dark:text-rose-100 border border-rose-300 dark:border-rose-500/40 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'دوبارہ کوشش کریں' : 'Try Again'}</span>
            </button>
          </div>
        )}

        {/* 3. Empty / Ready State */}
        {!isLoading && !error && !report && (
          <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-center space-y-3">
            <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 mx-auto">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {isUrdu ? 'مسودے کا اے آئی قانونی آڈٹ' : 'Audit Your Draft Before Finalizing'}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {isUrdu
                  ? 'موجودہ متن کو قانونی خطرات، باہمی تضادات، ادھورے اندراجات اور غائب ضروری شقوں کے لیے چیک کریں۔'
                  : 'Send the current document text to the AI assistant to detect potential legal risks, internal contradictions, and missing clauses.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onRunAudit}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <Scale className="w-4 h-4" />
              <span>{isUrdu ? 'قانونی جائزہ شروع کریں (Review)' : 'Run Legal Review'}</span>
            </button>
          </div>
        )}

        {/* 4. Populated Audit Report */}
        {!isLoading && !error && report && (
          <div className="space-y-4">
            {/* Risk Classification & Summary */}
            {(() => {
              const meta = getRiskMeta(report.overallRiskLevel);
              return (
                <div className={`p-3.5 rounded-xl border space-y-2 ${meta.container}`}>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      {meta.icon}
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{meta.label}</span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {report.findings.length}{' '}
                      {isUrdu ? 'نکات' : report.findings.length === 1 ? 'Finding' : 'Findings'} ·{' '}
                      {report.missingClauses.length}{' '}
                      {isUrdu ? 'تجویز کردہ شقیں' : 'Missing Clauses'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">{report.summary}</p>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap">
                    <span>
                      {isUrdu ? 'جائزہ شدہ حروف:' : 'Audited:'} {report.auditedCharCount} chars
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {new Date(report.checkedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Category Filter Segmented Control */}
            <div className="flex items-center flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
              {(
                [
                  { key: 'all', en: 'All', ur: 'سب' },
                  { key: 'legal_risk', en: 'Risks', ur: 'خطرات' },
                  { key: 'compliance', en: 'Compliance', ur: 'قانونی تعمیل' },
                  { key: 'contradiction', en: 'Contradictions', ur: 'تضادات' },
                  { key: 'missing_clause', en: 'Missing', ur: 'غائب شقیں' },
                  { key: 'ambiguity', en: 'Ambiguity', ur: 'ابہام' },
                ] as const
              ).map((tab) => {
                const count = categoryCounts[tab.key];
                const active = activeCategory === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveCategory(tab.key)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {isUrdu ? tab.ur : tab.en} ({count})
                  </button>
                );
              })}
            </div>

            {/* Findings List */}
            {filteredFindings.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-800 text-center space-y-1.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mx-auto" />
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {activeCategory === 'all'
                    ? isUrdu
                      ? 'اس مسودے میں کوئی نمایاں قانونی خطرہ یا تضاد نہیں ملا۔'
                      : 'No significant risks or contradictions detected.'
                    : isUrdu
                    ? 'اس زمرے میں کوئی مسئلہ نہیں ملا۔'
                    : 'No findings in this category.'}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredFindings.map((finding) => {
                  const sev = getSeverityLabel(finding.severity);
                  const isApplied = !!appliedFindingIds[finding.id];
                  return (
                    <div
                      key={finding.id}
                      className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-2"
                    >
                      <div className="flex items-center gap-2 text-[11px] flex-wrap">
                        <span className={sev.cls}>{sev.text}</span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">{getCategoryLabel(finding.category)}</span>
                        {finding.regulationRef && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                              ·
                            </span>
                            <span className="font-mono text-sky-700 dark:text-sky-400 font-medium">
                              {finding.regulationRef}
                            </span>
                          </>
                        )}
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                        {finding.title}
                      </h4>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {finding.description}
                      </p>
                      {finding.excerpt && (
                        <div className="p-2 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 font-mono break-words">
                          “{finding.excerpt}”
                        </div>
                      )}
                      <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-700/60 text-xs text-emerald-800 dark:text-emerald-300/95 leading-relaxed">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {isUrdu ? 'تجویز: ' : 'Recommendation: '}
                        </span>
                        {finding.recommendation}
                      </div>
                      {finding.suggestedCorrection && (
                        <div className="p-2.5 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/60 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                              {isUrdu ? 'مقامی قانون کے مطابق مجوزہ تصحیح:' : 'Suggested Regulatory Correction:'}
                            </span>
                            {onApplyCorrection && canInsertClauses && (
                              <button
                                type="button"
                                disabled={isApplied}
                                onClick={() => {
                                  onApplyCorrection(finding);
                                  setAppliedFindingIds((prev) => ({ ...prev, [finding.id]: true }));
                                }}
                                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                                  isApplied
                                    ? 'bg-emerald-100 dark:bg-emerald-600/20 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/40'
                                    : 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white'
                                }`}
                              >
                                {isApplied ? (
                                  <>
                                    <Check className="w-3 h-3" />
                                    <span>{isUrdu ? 'تصحیح لاگو ہو گئی' : 'Applied'}</span>
                                  </>
                                ) : (
                                  <>
                                    <FilePlus2 className="w-3 h-3" />
                                    <span>{isUrdu ? 'تصحیح لاگو کریں' : 'Apply Correction'}</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                          <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                            {finding.suggestedCorrection}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Recommended Missing Clauses with Direct Insert */}
            {report.missingClauses.length > 0 && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {isUrdu
                      ? 'شامل کرنے کے لیے تجویز کردہ غائب شقیں'
                      : 'Suggested Missing Clauses'}
                  </h4>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {report.missingClauses.length}
                  </span>
                </div>

                {report.missingClauses.map((mc, idx) => {
                  const isInserted = !!insertedIndices[idx];
                  return (
                    <div
                      key={`${mc.clauseTitle}-${idx}`}
                      className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-amber-800 dark:text-amber-300">{mc.clauseTitle}</h5>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                            {mc.reason}
                          </p>
                        </div>
                        {onInsertSuggestedClause && canInsertClauses && (
                          <button
                            type="button"
                            onClick={() => handleInsertClause(mc, idx)}
                            disabled={isInserted}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                              isInserted
                                ? 'bg-emerald-50 dark:bg-emerald-600/20 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/40'
                                : 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white'
                            }`}
                          >
                            {isInserted ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>{isUrdu ? 'شامل ہو گئی' : 'Inserted'}</span>
                              </>
                            ) : (
                              <>
                                <FilePlus2 className="w-3 h-3" />
                                <span>{isUrdu ? 'مسودے میں شامل کریں' : 'Insert Clause'}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {mc.suggestedText}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
