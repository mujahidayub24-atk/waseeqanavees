import React, { useState } from 'react';
import { User, TemplateRequest } from '../../types';
import { StorageService } from '../../services/storage';
import { FilePlus2, X, CheckCircle2, Clock } from 'lucide-react';

interface TemplateRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  lang: 'ur' | 'en';
}

export const TemplateRequestModal: React.FC<TemplateRequestModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  lang,
}) => {
  const isUrdu = lang === 'ur';
  const [requests, setRequests] = useState<TemplateRequest[]>(() =>
    StorageService.getTemplateRequests(currentUser.id)
  );
  const [title, setTitle] = useState('');
  const [titleUr, setTitleUr] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [preferredLang, setPreferredLang] = useState<'ur' | 'en' | 'bilingual'>('bilingual');
  const [notes, setNotes] = useState('');
  const [submittedOk, setSubmittedOk] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !categoryName.trim()) return;
    StorageService.submitTemplateRequest(currentUser, {
      requested_title: title,
      requested_title_ur: titleUr,
      category_name: categoryName,
      preferred_language: preferredLang,
      sample_clauses_or_notes: notes,
    });
    setRequests(StorageService.getTemplateRequests(currentUser.id));
    setTitle('');
    setTitleUr('');
    setCategoryName('');
    setNotes('');
    setSubmittedOk(true);
    setTimeout(() => setSubmittedOk(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div
        dir={isUrdu ? 'rtl' : 'ltr'}
        className={`w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-xs ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FilePlus2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                {isUrdu ? 'ایڈمن سے نئے ٹیمپلیٹ کی درخواست' : 'Request Custom Deed Template from Admin'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isUrdu
                  ? 'اگر آپ کو کوئی نیا معاہدہ یا مقامی فارم درکار ہو تو تفصیل ارسال کریں۔'
                  : 'Need a new regional deed or agreement format? Submit details directly to the Admin catalog team.'}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-900 dark:hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {submittedOk && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {isUrdu ? 'نئے ٹیمپلیٹ کی درخواست ایڈمن کو موصول ہو گئی ہے۔' : 'Your custom template request has been sent to Admin.'}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">{isUrdu ? 'ٹیمپلیٹ نام (English) *' : 'Template Title (English) *'}</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Agricultural Land Lease Deed"
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{isUrdu ? 'ٹیمپلیٹ اردو نام' : 'Template Title (Urdu)'}</label>
                <input
                  type="text"
                  dir="rtl"
                  value={titleUr}
                  onChange={(e) => setTitleUr(e.target.value)}
                  placeholder="مثلاً: زرعی زمین پٹہ نامہ"
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-urdu"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{isUrdu ? 'متعلقہ زمرہ *' : 'Suggested Category *'}</label>
                <input
                  type="text"
                  required
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder={isUrdu ? 'مثلاً: پراپرٹی / کاروبار' : 'e.g. Property / Commercial'}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{isUrdu ? 'مطلوبہ زبان' : 'Preferred Language'}</label>
                <select
                  value={preferredLang}
                  onChange={(e) => setPreferredLang(e.target.value as any)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2"
                >
                  <option value="bilingual">{isUrdu ? 'دو لسانی (اردو + انگریزی)' : 'Bilingual (Urdu & English)'}</option>
                  <option value="ur">{isUrdu ? 'صرف اردو' : 'Urdu Only'}</option>
                  <option value="en">{isUrdu ? 'صرف انگریزی' : 'English Only'}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1">{isUrdu ? 'ضروری شقیں یا تفصیل' : 'Required Clauses / Fields Summary'}</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={isUrdu ? 'اس دستاویز میں کون کون سے کوائف اور شقیں شامل ہونی چاہئیں...' : 'Describe parties, required variables, or specific clauses...'}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 resize-none"
              />
            </div>

            <div className="flex justify-end">
              <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold">
                {isUrdu ? 'درخواست ارسال کریں' : 'Submit Template Request'}
              </button>
            </div>
          </form>

          {/* Past Requests */}
          {requests.length > 0 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>{isUrdu ? 'آپ کی سابقہ درخواستیں' : 'Your Previous Requests'}</span>
              </div>
              <div className="space-y-2">
                {requests.map((r) => (
                  <div key={r.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {isUrdu && r.requested_title_ur ? r.requested_title_ur : r.requested_title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {r.category_name} · {r.preferred_language} · {r.created_at.slice(0, 10)}
                      </div>
                      {r.admin_notes && (
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                          Admin: {r.admin_notes}
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-mono font-bold uppercase shrink-0 ${
                        r.status === 'completed'
                          ? 'text-emerald-600'
                          : r.status === 'declined'
                          ? 'text-rose-600'
                          : 'text-amber-600'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
