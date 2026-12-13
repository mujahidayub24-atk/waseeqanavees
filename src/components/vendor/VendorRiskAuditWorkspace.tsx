import React, { useMemo, useState } from 'react';
import {
  LegalAuditFinding,
  LegalAuditReport,
  LegalClause,
  VendorGeneratedDocument,
} from '../../types';
import {
  LOCAL_REGULATION_PROFILES,
  runLegalRiskAudit,
} from '../../services/legalAudit';
import { StorageService } from '../../services/storage';
import { LegalRiskAuditPanel } from './LegalRiskAuditPanel';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  FileText,
  RotateCcw,
  Scale,
  ShieldAlert,
  Trash2,
} from 'lucide-react';

interface VendorRiskAuditWorkspaceProps {
  lang: 'ur' | 'en';
  vendorDocuments: VendorGeneratedDocument[];
  allowClauseLibrary: boolean;
}

const SAMPLE_DRAFT_EN = `RESIDENTIAL TENANCY AGREEMENT (UNREGISTERED)

This Agreement is made between Landlord (First Party) and Tenant (Second Party) for House No. 14, Block C.
1. Term: The lease shall remain valid for 24 months starting immediately.
2. Rent & Security: Monthly rent is Rs. 45,000. Security deposit of Rs. 90,000 shall be completely forfeited at the Landlord's sole discretion if the Tenant leaves for any reason, without any notice or accounting.
3. Vacating Notice: The Landlord may evict the Tenant immediately with 24 hours verbal notice without refunding advance rent.
4. No witness signatures or CNIC details are required for this agreement.`;

const SAMPLE_DRAFT_UR = `کرایہ نامہ مکان (غیر رجسٹرڈ)

یہ معاہدہ کرایہ داری فریق اول (مالک مکان) اور فریق دوم (کرایہ دار) کے درمیان طے پایا۔
1۔ مدت: یہ معاہدہ کرایہ داری دو سال (24 ماہ) کی مدت کے لیے ہوگا۔
2۔ کرایہ و سیکیورٹی: ماہانہ کرایہ 45,000 روپے ہوگا۔ اگر کرایہ دار کسی بھی وجہ سے مکان خالی کرے تو پوری سیکیورٹی رقم 90,000 روپے بغیر کسی نوٹس یا حساب کے مالک مکان ضبط کر لے گا۔
3۔ انخلاء: مالک مکان کو اختیار ہوگا کہ وہ 24 گھنٹے کے زبانی نوٹس پر کرایہ دار کو فوراً بے دخل کر دے۔`;

function containsUrduScript(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export const VendorRiskAuditWorkspace: React.FC<VendorRiskAuditWorkspaceProps> = ({
  lang,
  vendorDocuments,
  allowClauseLibrary,
}) => {
  const isUrdu = lang === 'ur';

  const [documentTitle, setDocumentTitle] = useState('');
  const [draftText, setDraftText] = useState('');
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [docLang, setDocLang] = useState<'en' | 'ur'>(isUrdu ? 'ur' : 'en');
  const [profileId, setProfileId] = useState<string>(LOCAL_REGULATION_PROFILES[0].id);

  const [report, setReport] = useState<LegalAuditReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isStale, setIsStale] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const clauses = useMemo<LegalClause[]>(
    () => (allowClauseLibrary ? StorageService.getClauses() : []),
    [allowClauseLibrary]
  );

  const selectedProfile = useMemo(
    () =>
      LOCAL_REGULATION_PROFILES.find((p) => p.id === profileId) ||
      LOCAL_REGULATION_PROFILES[0],
    [profileId]
  );

  const pushUndoState = (prevText: string) => {
    setUndoStack((stack) => [...stack.slice(-9), prevText]);
  };

  const handleLoadSavedDocument = (docId: string) => {
    if (!docId) return;
    const doc = vendorDocuments.find((d) => d.id === docId);
    if (!doc) return;
    pushUndoState(draftText);
    const nextText = doc.final_rendered_text || '';
    setDocumentTitle(isUrdu ? doc.form_title_ur || doc.form_title : doc.form_title);
    setDraftText(nextText);
    setDocLang(doc.language === 'ur' || containsUrduScript(nextText) ? 'ur' : 'en');
    setReport(null);
    setError(null);
    setIsStale(false);
    setStatusFeedback(
      isUrdu
        ? `دستاویز "${doc.form_title_ur || doc.form_title}" لوڈ ہو گئی۔`
        : `Loaded saved draft "${doc.form_title}".`
    );
  };

  const handleAppendLibraryClause = (clauseId: string) => {
    if (!clauseId) return;
    const clause = clauses.find((c) => c.id === clauseId);
    if (!clause) return;
    const textToAdd = docLang === 'ur' ? clause.text_ur || clause.text_en : clause.text_en || clause.text_ur;
    if (!textToAdd.trim()) return;
    pushUndoState(draftText);
    const separator = draftText.trim() ? '\n\n' : '';
    setDraftText((prev) => `${prev.trimEnd()}${separator}${textToAdd.trim()}`);
    if (report) setIsStale(true);
    setStatusFeedback(
      isUrdu
        ? `شق "${clause.title_ur || clause.title}" مسودے میں شامل کر دی گئی۔`
        : `Inserted clause "${clause.title}" into draft.`
    );
  };

  const handleLoadSample = () => {
    pushUndoState(draftText);
    const sample = docLang === 'ur' ? SAMPLE_DRAFT_UR : SAMPLE_DRAFT_EN;
    setDocumentTitle(
      docLang === 'ur' ? 'نمونہ کرایہ نامہ (جانچ کے لیے)' : 'Sample Tenancy Draft (Pitfall Check)'
    );
    setProfileId('tenancy_rent');
    setDraftText(sample);
    setReport(null);
    setError(null);
    setIsStale(false);
  };

  const handleRunAudit = async () => {
    const cleanText = draftText.trim();
    if (cleanText.length < 15) {
      setError(
        isUrdu
          ? 'آڈٹ شروع کرنے سے پہلے کم از کم 15 حروف پر مشتمل مسودہ یا شقیں درج کریں۔'
          : 'Please enter or load at least 15 characters of draft clauses before running an AI Risk Audit.'
      );
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const detectedLang: 'en' | 'ur' = containsUrduScript(cleanText) ? 'ur' : docLang;
      const result = await runLegalRiskAudit({
        documentText: cleanText,
        documentTitle: documentTitle.trim() || selectedProfile.labelEn,
        categoryName: selectedProfile.labelEn,
        jurisdictionContext: selectedProfile.promptContext,
        uiLanguage: lang,
        documentLanguage: detectedLang,
      });
      setReport(result);
      setIsStale(false);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : isUrdu
          ? 'قانونی رسک آڈٹ مکمل نہ ہو سکا۔'
          : 'Unable to complete AI Risk Audit.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyCorrection = (finding: LegalAuditFinding) => {
    const correction = finding.suggestedCorrection?.trim();
    if (!correction) return;
    pushUndoState(draftText);

    const excerpt = finding.excerpt?.trim();
    let updated = draftText;
    let replaced = false;

    if (excerpt && excerpt.length >= 6) {
      if (draftText.includes(excerpt)) {
        updated = draftText.replace(excerpt, correction);
        replaced = true;
      } else {
        const idx = draftText.toLowerCase().indexOf(excerpt.toLowerCase());
        if (idx >= 0) {
          updated =
            draftText.slice(0, idx) + correction + draftText.slice(idx + excerpt.length);
          replaced = true;
        }
      }
    }

    if (!replaced) {
      const prefix = draftText.trim() ? '\n\n' : '';
      updated = `${draftText.trimEnd()}${prefix}${correction}`;
    }

    setDraftText(updated);
    setIsStale(true);
    setStatusFeedback(
      replaced
        ? isUrdu
          ? `تجویز کردہ تصحیح "${finding.title}" پر لاگو کر دی گئی۔`
          : `Replaced risky wording with correction for "${finding.title}".`
        : isUrdu
        ? `تصحیح شدہ شق مسودے کے آخر میں شامل کر دی گئی۔`
        : `Appended suggested regulatory correction for "${finding.title}".`
    );
  };

  const handleInsertMissingClause = (clauseTitle: string, suggestedText: string) => {
    if (!suggestedText.trim()) return;
    pushUndoState(draftText);
    const prefix = draftText.trim() ? '\n\n' : '';
    setDraftText((prev) => `${prev.trimEnd()}${prefix}${clauseTitle}:\n${suggestedText.trim()}`);
    setIsStale(true);
    setStatusFeedback(
      isUrdu
        ? `غائب شق "${clauseTitle}" مسودے میں شامل کر دی گئی۔`
        : `Added missing clause "${clauseTitle}" to your draft.`
    );
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((stack) => stack.slice(0, -1));
    setDraftText(prev);
    if (report) setIsStale(true);
    setStatusFeedback(isUrdu ? 'آخری تبدیلی واپس کر دی گئی۔' : 'Reverted last draft change.');
  };

  const handleCopyDraft = async () => {
    if (!draftText.trim() || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(draftText);
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2000);
    } catch {
      // ignore clipboard error
    }
  };

  const handleExportReport = () => {
    if (!report) return;
    const lines: string[] = [
      `AI LEGAL RISK AUDIT REPORT`,
      `Title: ${documentTitle || selectedProfile.labelEn}`,
      `Regulatory Profile: ${selectedProfile.labelEn} (${selectedProfile.statutes})`,
      `Overall Risk Level: ${report.overallRiskLevel.toUpperCase()}`,
      `Checked At: ${report.checkedAt}`,
      '',
      `SUMMARY:`,
      report.summary,
      '',
      `FINDINGS (${report.findings.length}):`,
      ...report.findings.flatMap((f, i) => [
        `${i + 1}. [${f.severity.toUpperCase()}] ${f.title}${f.regulationRef ? ` (${f.regulationRef})` : ''}`,
        `   Issue: ${f.description}`,
        `   Recommendation: ${f.recommendation}`,
        ...(f.suggestedCorrection ? [`   Suggested Correction: ${f.suggestedCorrection}`] : []),
        '',
      ]),
      `MISSING CLAUSES (${report.missingClauses.length}):`,
      ...report.missingClauses.flatMap((m, i) => [
        `${i + 1}. ${m.clauseTitle} — ${m.reason}`,
        `   ${m.suggestedText}`,
        '',
      ]),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `legal-risk-audit-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isTextRtl = docLang === 'ur' || containsUrduScript(draftText);
  const wordCount = draftText.trim() ? draftText.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-5">
      {/* Header Strip */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white font-serif">
              {isUrdu ? 'اے آئی قانونی رسک آڈٹ اسٹوڈیو' : 'AI Risk Audit & Regulatory Review'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
              {isUrdu
                ? 'اپنے معاہدے یا شقوں کا پاکستانی قوانین (Contract Act, Rent Laws, Qanun-e-Shahadat) کے تحت جائزہ لیں، قانونی خامیاں پکڑیں اور ایک کلک میں درست شقیں شامل کریں۔'
                : 'Audit draft clauses for common legal pitfalls, internal contradictions, and local Pakistani regulatory gaps with one-click suggested corrections.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={handleLoadSample}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{isUrdu ? 'نمونہ مسودہ لوڈ کریں' : 'Load Sample Draft'}</span>
          </button>

          {report && (
            <button
              type="button"
              onClick={handleExportReport}
              className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{isUrdu ? 'رپورٹ ڈاؤن لوڈ' : 'Export Report'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 12-Col Audit Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 7 cols: Controls & Editable Draft Clauses */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          {/* Source Loaders Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'محفوظ مسودے سے لوڈ کریں' : 'Load from Saved Documents'}
              </label>
              <select
                value=""
                onChange={(e) => handleLoadSavedDocument(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-amber-400"
              >
                <option value="">
                  {vendorDocuments.length === 0
                    ? isUrdu
                      ? 'کوئی محفوظ مسودہ موجود نہیں'
                      : 'No saved documents yet'
                    : isUrdu
                    ? `-- دستاویز منتخب کریں (${vendorDocuments.length}) --`
                    : `-- Select a saved draft (${vendorDocuments.length}) --`}
                </option>
                {vendorDocuments.slice(0, 30).map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.serial_number} · {isUrdu ? d.form_title_ur || d.form_title : d.form_title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'شقوں کی لائبریری سے شامل کریں' : 'Insert from Clause Library'}
              </label>
              <select
                value=""
                disabled={!allowClauseLibrary || clauses.length === 0}
                onChange={(e) => handleAppendLibraryClause(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white disabled:opacity-50 focus:outline-none focus:border-emerald-500 dark:focus:border-amber-400"
              >
                <option value="">
                  {!allowClauseLibrary
                    ? isUrdu
                      ? 'پیکج میں شقوں کی لائبریری شامل نہیں'
                      : 'Clause Library not in current package'
                    : isUrdu
                    ? `-- شق منتخب کر کے شامل کریں (${clauses.length}) --`
                    : `-- Append a clause to audit (${clauses.length}) --`}
                </option>
                {clauses.map((c) => (
                  <option key={c.id} value={c.id}>
                    [{c.category}] {isUrdu ? c.title_ur || c.title : c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Regulation Profile & Language Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
            <div className="sm:col-span-7">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'مقامی قانونی دائرہ کار (Regulation Profile)' : 'Local Regulatory Framework'}
              </label>
              <select
                value={profileId}
                onChange={(e) => {
                  setProfileId(e.target.value);
                  if (report) setIsStale(true);
                }}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-amber-400"
              >
                {LOCAL_REGULATION_PROFILES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {isUrdu ? p.labelUr : p.labelEn}
                  </option>
                ))}
              </select>
              <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-1 truncate">
                {selectedProfile.statutes}
              </div>
            </div>

            <div className="sm:col-span-5">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'تجویز کردہ شقوں کی زبان' : 'Correction Clause Language'}
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDocLang('en')}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    docLang === 'en'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setDocLang('ur')}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    docLang === 'ur'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  اردو
                </button>
              </div>
            </div>
          </div>

          {/* Optional Document Title */}
          <div>
            <input
              type="text"
              value={documentTitle}
              onChange={(e) => setDocumentTitle(e.target.value)}
              placeholder={
                isUrdu
                  ? 'دستاویز یا معاہدے کا عنوان (اختیاری)...'
                  : 'Document / Agreement Title (optional)...'
              }
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 dark:focus:border-amber-400"
            />
          </div>

          {/* Editable Clauses Textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{isUrdu ? 'مسودے کا متن اور قانونی شقیں' : 'Draft Text & Legal Clauses'}</span>
              </span>
              <span className="font-mono tabular-nums">
                {wordCount} {isUrdu ? 'الفاظ' : 'words'} · {draftText.length} {isUrdu ? 'حروف' : 'chars'}
              </span>
            </div>

            <textarea
              rows={13}
              dir={isTextRtl ? 'rtl' : 'ltr'}
              value={draftText}
              onChange={(e) => {
                setDraftText(e.target.value);
                if (report) setIsStale(true);
                if (error) setError(null);
              }}
              placeholder={
                isUrdu
                  ? 'یہاں اپنا قانونی مسودہ یا معاہدے کی شقیں پیسٹ کریں یا اوپر سے کوئی محفوظ دستاویز / شق لوڈ کریں...'
                  : 'Paste or write your agreement clauses here, or load a saved document / Clause Library item above...'
              }
              className={`w-full bg-slate-50/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500 dark:focus:border-amber-400 leading-relaxed ${
                isTextRtl ? 'font-urdu' : 'font-sans'
              }`}
            />
          </div>

          {statusFeedback && (
            <div className="px-3 py-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-2">
              <span>{statusFeedback}</span>
              <button
                type="button"
                onClick={() => setStatusFeedback(null)}
                className="text-emerald-700 dark:text-emerald-400 font-bold"
              >
                ×
              </button>
            </div>
          )}

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'واپس' : 'Undo'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyDraft}
                disabled={!draftText.trim()}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                {copiedDraft ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedDraft ? (isUrdu ? 'کاپی ہو گیا' : 'Copied') : isUrdu ? 'کاپی متن' : 'Copy Text'}</span>
              </button>

              {draftText.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    pushUndoState(draftText);
                    setDraftText('');
                    setReport(null);
                    setError(null);
                    setIsStale(false);
                  }}
                  className="px-3 py-2 rounded-xl bg-white hover:bg-rose-50 dark:bg-slate-900 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-slate-200 dark:border-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'صاف کریں' : 'Clear'}</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleRunAudit}
              disabled={isLoading || draftText.trim().length < 15}
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 disabled:opacity-50 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-2 shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              <Scale className="w-4 h-4 shrink-0" />
              <span>
                {isLoading
                  ? isUrdu
                    ? 'جائزہ جاری ہے...'
                    : 'Auditing Clauses...'
                  : isUrdu
                  ? 'اے آئی قانونی رسک آڈٹ چلائیں'
                  : 'Run AI Risk Audit'}
              </span>
            </button>
          </div>
        </div>

        {/* Right 5 cols: Legal Risk Audit Report & Regulatory Corrections */}
        <div className="lg:col-span-5">
          <LegalRiskAuditPanel
            lang={lang}
            report={report}
            isLoading={isLoading}
            error={error}
            isStale={isStale}
            canInsertClauses={true}
            onRunAudit={handleRunAudit}
            onApplyCorrection={handleApplyCorrection}
            onInsertSuggestedClause={handleInsertMissingClause}
          />
        </div>
      </div>
    </div>
  );
};
