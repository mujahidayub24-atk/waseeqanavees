import React, { useMemo, useState } from 'react';
import {
  X,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Loader2,
  Send,
  FileText,
} from 'lucide-react';
import { StorageService } from '../services/storage';
import type { VendorComplaintCategory, VendorComplaintRecord } from '../types';

interface VendorComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'ur' | 'en';
}

const COMPLAINT_CATEGORIES: Array<{
  value: VendorComplaintCategory;
  ur: string;
  en: string;
}> = [
  { value: 'fake_identity', ur: 'جعلی شناخت یا فرضی کاروبار', en: 'Fake Identity or Business' },
  { value: 'fake_documents', ur: 'جعلی دستاویزات / جعلی مہر و دستخط', en: 'Fake Documents / Forgery' },
  {
    value: 'incorrect_legal_agreement',
    ur: 'غلط یا گمراہ کن قانونی معاہدہ / دستاویز',
    en: 'Incorrect or Misleading Legal Agreement',
  },
  {
    value: 'fraud_financial_loss',
    ur: 'دھوکہ دہی یا مالی نقصان',
    en: 'Fraud or Financial Loss',
  },
  { value: 'illegal_services', ur: 'غیر قانونی سرگرمی یا خدمات', en: 'Illegal Services or Activity' },
  { value: 'other', ur: 'دیگر شکایت', en: 'Other Complaint' },
];

export const VendorComplaintModal: React.FC<VendorComplaintModalProps> = ({
  isOpen,
  onClose,
  lang,
}) => {
  const isUrdu = lang === 'ur';
  const publicVendors = useMemo(() => (isOpen ? StorageService.getPublicSafeVendors() : []), [isOpen]);

  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [manualVendorName, setManualVendorName] = useState('');
  const [manualVendorCode, setManualVendorCode] = useState('');
  const [category, setCategory] = useState<VendorComplaintCategory>('fake_documents');
  const [complainantName, setComplainantName] = useState('');
  const [complainantMobile, setComplainantMobile] = useState('');
  const [complainantEmail, setComplainantEmail] = useState('');
  const [documentSerialNo, setDocumentSerialNo] = useState('');
  const [description, setDescription] = useState('');
  const [evidenceName, setEvidenceName] = useState('');
  const [evidenceData, setEvidenceData] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<VendorComplaintRecord | null>(null);

  if (!isOpen) return null;

  const selectedVendor = publicVendors.find((v) => v.id === selectedVendorId);

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 350 * 1024) {
      setError(
        isUrdu
          ? 'ثبوت کی فائل 350 KB سے کم ہونی چاہیے (تصویر یا PDF)۔'
          : 'Evidence file must be under 350 KB (image or PDF).'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setEvidenceName(file.name);
      setEvidenceData(String(reader.result || ''));
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const finalVendorName = selectedVendor
      ? `${selectedVendor.full_name} — ${selectedVendor.business_name}`
      : manualVendorName.trim();
    const finalVendorCode = selectedVendor?.vendor_code || manualVendorCode.trim() || undefined;

    if (!finalVendorName) {
      setError(
        isUrdu
          ? 'براہِ کرم فہرست سے وینڈر منتخب کریں یا وینڈر/دفتر کا نام درج کریں۔'
          : 'Please select a vendor or enter the vendor/office name.'
      );
      return;
    }
    if (!complainantName.trim() || !complainantMobile.trim()) {
      setError(
        isUrdu
          ? 'شکایت کنندہ کا نام اور موبائل نمبر لازمی ہے۔'
          : 'Your full name and mobile number are required.'
      );
      return;
    }
    if (description.trim().length < 15) {
      setError(
        isUrdu
          ? 'براہِ کرم شکایت کی تفصیل کم از کم 15 حروف میں بیان کریں۔'
          : 'Please provide at least 15 characters describing the issue.'
      );
      return;
    }

    setBusy(true);
    try {
      const localRecord = StorageService.submitVendorComplaint({
        vendor_id: selectedVendor?.id,
        vendor_code: finalVendorCode,
        vendor_name: finalVendorName,
        category,
        complainant_name: complainantName.trim(),
        complainant_mobile: complainantMobile.trim(),
        complainant_email: complainantEmail.trim() || undefined,
        document_serial_no: documentSerialNo.trim() || undefined,
        description: description.trim(),
        evidence_name: evidenceName || undefined,
        evidence_data: evidenceData || undefined,
      });

      // Also persist to backend server store (best-effort)
      try {
        await fetch('/api/vendor-complaints', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            vendor_id: selectedVendor?.id,
            vendor_code: finalVendorCode,
            vendor_name: finalVendorName,
            category,
            complainant_name: complainantName.trim(),
            complainant_mobile: complainantMobile.trim(),
            complainant_email: complainantEmail.trim() || undefined,
            document_serial_no: documentSerialNo.trim() || undefined,
            description: description.trim(),
            evidence_name: evidenceName || undefined,
            evidence_data: evidenceData || undefined,
          }),
        });
      } catch {
        // local storage record is already safely logged
      }

      setSubmittedRecord(localRecord);
    } catch {
      setError(isUrdu ? 'شکایت درج کرنے میں خرابی آئی۔' : 'Failed to submit complaint.');
    } finally {
      setBusy(false);
    }
  };

  const resetAndClose = () => {
    setSubmittedRecord(null);
    setSelectedVendorId('');
    setManualVendorName('');
    setManualVendorCode('');
    setComplainantName('');
    setComplainantMobile('');
    setComplainantEmail('');
    setDocumentSerialNo('');
    setDescription('');
    setEvidenceName('');
    setEvidenceData('');
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={resetAndClose}
    >
      <div
        className={`bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl text-white ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 sm:p-5 bg-rose-950/50 border-b border-rose-800/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-300 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isUrdu
                  ? 'وینڈر کے خلاف شکایت یا فراڈ رپورٹ درج کریں'
                  : 'Report a Vendor — Fraud & Misconduct Complaint'}
              </h3>
              <p className="text-xs text-rose-200/80">
                {isUrdu
                  ? 'جعلی دستاویزات، غلط معاہدے، فراڈ یا غیر قانونی سرگرمی کی اطلاع ایڈمن کو دیں'
                  : 'Report fake identity, forged documents, misleading agreements, or fraud directly to Administration'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {submittedRecord ? (
            <div className="p-6 rounded-2xl bg-emerald-950/40 border border-emerald-700/60 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h4 className="text-lg font-bold text-white">
                {isUrdu ? 'آپ کی شکایت کامیابی سے درج کر لی گئی ہے!' : 'Complaint Successfully Filed!'}
              </h4>
              <div className="inline-block px-4 py-2 rounded-xl bg-slate-950 border border-emerald-700 font-mono text-sm text-amber-300 font-bold">
                Reference No: {submittedRecord.reference_no}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
                {isUrdu
                  ? 'پورٹل ایڈمنسٹریشن آپ کی شکایت اور فراہم کردہ ثبوت کا جائزہ لے کر تحقیقات کرے گی اور ضرورت کے مطابق قانونی و انتظامی کارروائی عمل میں لائے گی۔'
                  : 'Portal Administration has received your report and will investigate the vendor account and take appropriate enforcement action.'}
              </p>
              <button
                type="button"
                onClick={resetAndClose}
                className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
              >
                {isUrdu ? 'بند کریں' : 'Close'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-700 text-rose-200 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Vendor Selector (Public-Safe — ZERO PII exposed) */}
              <div className="space-y-2.5 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <label className="block text-xs font-bold text-amber-300">
                  {isUrdu ? 'متعلقہ وینڈر منتخب کریں (یا نیچے دستی درج کریں)' : 'Select Registered Vendor (or enter manually below)'}
                </label>
                <select
                  value={selectedVendorId}
                  onChange={(e) => setSelectedVendorId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                >
                  <option value="">
                    {isUrdu ? '-- دستی طور پر وینڈر کا نام / کوڈ درج کروں گا --' : '-- Enter Vendor Name / Code Manually --'}
                  </option>
                  {publicVendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.vendor_code ? `[${v.vendor_code}] ` : ''}
                      {v.full_name} — {v.business_name}
                      {v.city ? ` (${v.city})` : ''}
                    </option>
                  ))}
                </select>

                {!selectedVendorId && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={manualVendorName}
                        onChange={(e) => setManualVendorName(e.target.value)}
                        placeholder={isUrdu ? 'وینڈر یا دفتر کا نام *' : 'Vendor or Chamber Name *'}
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        dir="ltr"
                        value={manualVendorCode}
                        onChange={(e) => setManualVendorCode(e.target.value)}
                        placeholder="Vendor ID (e.g. V001)"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {isUrdu ? 'شکایت کی نوعیت *' : 'Complaint Category *'}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as VendorComplaintCategory)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  >
                    {COMPLAINT_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {isUrdu ? c.ur : c.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {isUrdu ? 'دستاویز کا سیریل نمبر (اگر موجود ہو)' : 'Document Serial No. (If applicable)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={documentSerialNo}
                    onChange={(e) => setDocumentSerialNo(e.target.value)}
                    placeholder="e.g. V001-000012"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {isUrdu ? 'آپ کا مکمل نام *' : 'Your Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={complainantName}
                    onChange={(e) => setComplainantName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {isUrdu ? 'موبائل نمبر *' : 'Mobile Number *'}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={complainantMobile}
                    onChange={(e) => setComplainantMobile(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {isUrdu ? 'ای میل (اختیاری)' : 'Email (Optional)'}
                  </label>
                  <input
                    type="email"
                    dir="ltr"
                    value={complainantEmail}
                    onChange={(e) => setComplainantEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {isUrdu ? 'شکایت کی مکمل تفصیل *' : 'Detailed Description of Complaint / Fraud *'}
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isUrdu
                      ? 'واقعہ کی تاریخ، معاملے کی نوعیت اور تمام حقائق تفصیل سے لکھیں...'
                      : 'Describe the date, incident details, and facts clearly...'
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {isUrdu ? 'متعلقہ ثبوت / دستاویز کی تصویر منسلک کریں (اختیاری)' : 'Attach Evidence / Screenshot (Optional, max 350 KB)'}
                </label>
                <label className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-dashed border-slate-700 hover:border-amber-500 text-xs text-slate-300 flex items-center justify-between cursor-pointer">
                  <span className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                    {evidenceName || (isUrdu ? 'فائل منتخب کریں (JPG / PNG / PDF)...' : 'Choose evidence file...')}
                  </span>
                  <Upload className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0])}
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  {isUrdu ? 'منسوخ کریں' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-lg disabled:opacity-60"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>{isUrdu ? 'شکایت درج کروائیں' : 'Submit Report'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
