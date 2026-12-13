import React, { useMemo, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Edit3,
  FileText,
  Italic,
  Plus,
  Printer,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import {
  OfficeDocumentKind,
  OfficeLetterDocument,
  OfficeLetterhead,
  OfficePrintJob,
  OfficeTextAlign,
} from '../../types/officeManagement';
import {
  generateNextSequenceNumber,
  generateRecordId,
  getTodayIsoDate,
} from '../../services/officeManagementService';
import { OfficeLetterheadHeader } from './OfficeLetterheadPreview';

interface OfficeLetterWriterTabProps {
  vendorId: string;
  letters: OfficeLetterDocument[];
  letterheads: OfficeLetterhead[];
  defaultLetterhead: OfficeLetterhead;
  lang: 'ur' | 'en';
  onSaveLetter: (doc: OfficeLetterDocument, isNew: boolean) => void;
  onDeleteLetter: (id: string, title: string) => void;
  onPrintJob: (job: OfficePrintJob) => void;
}

const DOC_TYPES: Array<{ value: OfficeDocumentKind; ur: string; en: string }> = [
  { value: 'letter', ur: 'دفتری خط', en: 'Official Letter' },
  { value: 'application', ur: 'درخواست', en: 'Application' },
  { value: 'notice', ur: 'نوٹس / اطلاع نامہ', en: 'Notice' },
  { value: 'memo', ur: 'یادداشت / میمو', en: 'Office Memo' },
];

export const OfficeLetterWriterTab: React.FC<OfficeLetterWriterTabProps> = ({
  vendorId,
  letters,
  letterheads,
  defaultLetterhead,
  lang,
  onSaveLetter,
  onDeleteLetter,
  onPrintJob,
}) => {
  const isUrdu = lang === 'ur';

  const buildBlankDraft = (): OfficeLetterDocument => {
    const now = new Date().toISOString();
    return {
      id: generateRecordId('ltr'),
      vendor_id: vendorId,
      doc_type: 'letter',
      letterhead_id: defaultLetterhead.id,
      language: lang,
      date: getTodayIsoDate(),
      ref_number: generateNextSequenceNumber(
        'LTR',
        letters.map((l) => l.ref_number)
      ),
      recipient_name: '',
      recipient_title: '',
      recipient_address: '',
      subject: '',
      body_text: '',
      is_bold: false,
      is_italic: false,
      text_align: lang === 'ur' ? 'right' : 'left',
      font_size_px: lang === 'ur' ? 18 : 14,
      created_at: now,
      updated_at: now,
    };
  };

  const [draft, setDraft] = useState<OfficeLetterDocument>(buildBlankDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const activeLetterhead = useMemo(
    () => letterheads.find((lh) => lh.id === draft.letterhead_id) || defaultLetterhead,
    [letterheads, draft.letterhead_id, defaultLetterhead]
  );

  const filteredLetters = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return [...letters]
      .filter((l) => {
        if (!q) return true;
        return (
          l.subject.toLowerCase().includes(q) ||
          l.recipient_name.toLowerCase().includes(q) ||
          l.ref_number.toLowerCase().includes(q) ||
          l.body_text.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [letters, searchTerm]);

  const handleLanguageChange = (nextLang: 'ur' | 'en') => {
    setDraft((prev) => ({
      ...prev,
      language: nextLang,
      text_align: nextLang === 'ur' ? 'right' : 'left',
      font_size_px: nextLang === 'ur' ? Math.max(16, prev.font_size_px) : Math.min(16, prev.font_size_px),
    }));
  };

  const handleNewBlank = () => {
    setEditingId(null);
    setDraft(buildBlankDraft());
  };

  const handleLoadEdit = (doc: OfficeLetterDocument) => {
    setEditingId(doc.id);
    setDraft(doc);
    setShowLivePreview(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const record: OfficeLetterDocument = {
      ...draft,
      vendor_id: vendorId,
      subject: draft.subject.trim() || (draft.language === 'ur' ? 'دفتری تحریر' : 'Office Document'),
      updated_at: new Date().toISOString(),
    };
    const isNew = !editingId;
    onSaveLetter(record, isNew);
    setEditingId(record.id);
    setDraft(record);
    setSavedBanner(
      isUrdu ? 'دستاویز محفوظ ہو گئی۔ اب آپ پرنٹ یا PDF لے سکتے ہیں۔' : 'Document saved. Ready to print or download PDF.'
    );
    window.setTimeout(() => setSavedBanner(null), 3200);
  };

  const isDocUrdu = draft.language === 'ur';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Editor Column */}
      <form
        onSubmit={handleSave}
        className="xl:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-emerald-700" />
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {editingId
                ? isUrdu
                  ? 'محفوظ خط / دستاویز میں ترمیم'
                  : 'Edit Saved Document'
                : isUrdu
                ? 'نیا خط / درخواست لکھیں (خالی A4 صفحہ)'
                : 'Write New Letter / Application (Blank A4 Page)'}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLivePreview((v) => !v)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {showLivePreview
                ? isUrdu
                  ? 'ایڈیٹر دکھائیں'
                  : 'Show Editor'
                : isUrdu
                ? 'A4 پری ویو دیکھیں'
                : 'Preview A4'}
            </button>
            <button
              type="button"
              onClick={handleNewBlank}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'نیا خالی صفحہ' : 'New Blank'}</span>
            </button>
          </div>
        </div>

        {savedBanner && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 px-3.5 py-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
            {savedBanner}
          </div>
        )}

        {/* Metadata Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'دستاویز کی قسم' : 'Document Type'}
            </label>
            <select
              value={draft.doc_type}
              onChange={(e) => setDraft({ ...draft, doc_type: e.target.value as OfficeDocumentKind })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              {DOC_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {isUrdu ? t.ur : t.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'تحریر کی زبان' : 'Writing Language'}
            </label>
            <div className="grid grid-cols-2 rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden text-xs font-bold">
              <button
                type="button"
                onClick={() => handleLanguageChange('ur')}
                className={`py-2 cursor-pointer ${
                  draft.language === 'ur'
                    ? 'bg-emerald-800 text-white'
                    : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                }`}
              >
                اردو (RTL)
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('en')}
                className={`py-2 cursor-pointer ${
                  draft.language === 'en'
                    ? 'bg-emerald-800 text-white'
                    : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'تاریخ' : 'Date'}
            </label>
            <input
              type="date"
              required
              value={draft.date}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'حوالہ نمبر' : 'Ref Number'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={draft.ref_number}
              onChange={(e) => setDraft({ ...draft, ref_number: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>
        </div>

        {letterheads.length > 1 && (
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'لیٹر ہیڈ منتخب کریں' : 'Select Letterhead'}
            </label>
            <select
              value={draft.letterhead_id}
              onChange={(e) => setDraft({ ...draft, letterhead_id: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              {letterheads.map((lh) => (
                <option key={lh.id} value={lh.id}>
                  {lh.name} — {lh.office_name}
                </option>
              ))}
            </select>
          </div>
        )}

        {showLivePreview ? (
          <div
            dir={isDocUrdu ? 'rtl' : 'ltr'}
            className={`bg-white text-slate-900 rounded-xl border border-slate-300 shadow-inner overflow-hidden ${
              isDocUrdu ? 'font-urdu' : 'font-sans'
            }`}
          >
            <OfficeLetterheadHeader letterhead={activeLetterhead} language={draft.language} />
            <div className="p-6 space-y-4">
              <div className="flex justify-between text-xs text-slate-600 border-b pb-2">
                <span>
                  {isDocUrdu ? 'حوالہ نمبر:' : 'Ref:'} {draft.ref_number}
                </span>
                <span>
                  {isDocUrdu ? 'تاریخ:' : 'Date:'} {draft.date}
                </span>
              </div>
              {draft.recipient_name && (
                <div className="text-sm">
                  <div className="text-xs text-slate-500">{isDocUrdu ? 'بخدمت:' : 'To:'}</div>
                  <div className="font-bold">{draft.recipient_name}</div>
                  {draft.recipient_title && <div>{draft.recipient_title}</div>}
                  {draft.recipient_address && (
                    <div className="text-slate-600 whitespace-pre-line">{draft.recipient_address}</div>
                  )}
                </div>
              )}
              {draft.subject && (
                <div className="px-3 py-2 bg-slate-50 border-s-4 border-emerald-800 text-sm font-bold">
                  {isDocUrdu ? 'عنوان: ' : 'Subject: '}
                  {draft.subject}
                </div>
              )}
              <div
                style={{
                  fontSize: `${draft.font_size_px}px`,
                  fontWeight: draft.is_bold ? 700 : 400,
                  fontStyle: draft.is_italic ? 'italic' : 'normal',
                  textAlign: draft.text_align,
                  lineHeight: isDocUrdu ? 2.1 : 1.75,
                }}
                className="whitespace-pre-wrap min-h-[240px]"
              >
                {draft.body_text || (isDocUrdu ? '(متن خالی ہے)' : '(Body is empty)')}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3" dir={isDocUrdu ? 'rtl' : 'ltr'}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {isDocUrdu ? 'وصول کنندہ کا نام / عہدہ (بخدمت)' : 'Recipient Name / Authority'}
                </label>
                <input
                  type="text"
                  value={draft.recipient_name}
                  onChange={(e) => setDraft({ ...draft, recipient_name: e.target.value })}
                  placeholder={isDocUrdu ? 'مثلاً: جناب اسسٹنٹ کمشنر صاحب' : 'e.g. The Assistant Commissioner'}
                  className={`w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs ${
                    isDocUrdu ? 'font-urdu' : 'font-sans'
                  }`}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {isDocUrdu ? 'دفتر / پتہ (اختیاری)' : 'Office / Address (Optional)'}
                </label>
                <input
                  type="text"
                  value={draft.recipient_address}
                  onChange={(e) => setDraft({ ...draft, recipient_address: e.target.value })}
                  placeholder={isDocUrdu ? 'تحصیل و ضلع ...' : 'City / Office Address'}
                  className={`w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs ${
                    isDocUrdu ? 'font-urdu' : 'font-sans'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isDocUrdu ? 'موضوع / عنوان' : 'Subject / Title'}
              </label>
              <input
                type="text"
                required
                value={draft.subject}
                onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                placeholder={isDocUrdu ? 'خط یا درخواست کا موضوع تحریر کریں' : 'Enter letter or application subject'}
                className={`w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-bold ${
                  isDocUrdu ? 'font-urdu' : 'font-sans'
                }`}
              />
            </div>

            {/* Formatting Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  title="Bold"
                  onClick={() => setDraft({ ...draft, is_bold: !draft.is_bold })}
                  className={`p-1.5 rounded-lg border cursor-pointer ${
                    draft.is_bold
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  title="Italic"
                  onClick={() => setDraft({ ...draft, is_italic: !draft.is_italic })}
                  className={`p-1.5 rounded-lg border cursor-pointer ${
                    draft.is_italic
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>

                <span className="h-4 w-px bg-slate-300 dark:bg-slate-700 mx-1" />

                {(
                  [
                    { key: 'right', Icon: AlignRight },
                    { key: 'center', Icon: AlignCenter },
                    { key: 'left', Icon: AlignLeft },
                    { key: 'justify', Icon: AlignJustify },
                  ] as Array<{ key: OfficeTextAlign; Icon: React.FC<{ className?: string }> }>
                ).map(({ key, Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDraft({ ...draft, text_align: key })}
                    className={`p-1.5 rounded-lg border cursor-pointer ${
                      draft.text_align === key
                        ? 'bg-emerald-800 text-white border-emerald-800'
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-600 dark:text-slate-300 font-semibold">
                  {isUrdu ? 'فونٹ سائز:' : 'Font Size:'}
                </span>
                <select
                  value={draft.font_size_px}
                  onChange={(e) => setDraft({ ...draft, font_size_px: Number(e.target.value) })}
                  className="px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                >
                  {[12, 13, 14, 15, 16, 18, 20, 22, 24].map((sz) => (
                    <option key={sz} value={sz}>
                      {sz}px
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Body Editor */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isDocUrdu ? 'خط / درخواست کا متن' : 'Document Body'}
              </label>
              <textarea
                rows={12}
                required
                value={draft.body_text}
                onChange={(e) => setDraft({ ...draft, body_text: e.target.value })}
                placeholder={
                  isDocUrdu
                    ? 'یہاں اپنا خط، درخواست یا نوٹس اردو نستعلیق میں تحریر کریں...'
                    : 'Type your official letter, application, or notice here...'
                }
                style={{
                  fontSize: `${draft.font_size_px}px`,
                  fontWeight: draft.is_bold ? 700 : 400,
                  fontStyle: draft.is_italic ? 'italic' : 'normal',
                  textAlign: draft.text_align,
                  lineHeight: isDocUrdu ? 2.0 : 1.7,
                }}
                className={`w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                  isDocUrdu ? 'font-urdu' : 'font-sans'
                }`}
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{editingId ? (isUrdu ? 'تبدیلیاں محفوظ کریں' : 'Update Document') : isUrdu ? 'محفوظ کریں' : 'Save Document'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onPrintJob({
                kind: 'letter',
                letter: draft,
                letterhead: activeLetterhead,
              })
            }
            className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{isUrdu ? 'A4 پرنٹ / PDF ڈاؤن لوڈ' : 'Print A4 / Download PDF'}</span>
          </button>
        </div>
      </form>

      {/* Saved Letters List Column */}
      <div className="xl:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {isUrdu ? 'محفوظ خطوط و دستاویزات' : 'Saved Letters & Docs'}
            </h4>
            <span className="text-xs font-mono text-slate-500">{letters.length}</span>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isUrdu ? 'موضوع، نام یا حوالہ نمبر تلاش کریں...' : 'Search subject, recipient, ref...'}
              className="w-full ps-8 pe-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
        </div>

        <div className="max-h-[640px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {filteredLetters.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              {isUrdu ? 'کوئی محفوظ دستاویز نہیں ملی۔' : 'No saved documents found.'}
            </div>
          ) : (
            filteredLetters.map((doc) => (
              <div
                key={doc.id}
                className={`p-3.5 space-y-2 hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                  editingId === doc.id ? 'bg-emerald-50/60 dark:bg-emerald-950/30' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {doc.subject}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                      {doc.recipient_name || '—'} · <span className="font-mono">{doc.date}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                    {doc.ref_number}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleLoadEdit(doc)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-white cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3 text-emerald-700" />
                    <span>{isUrdu ? 'ترمیم' : 'Edit'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onPrintJob({
                        kind: 'letter',
                        letter: doc,
                        letterhead:
                          letterheads.find((lh) => lh.id === doc.letterhead_id) || defaultLetterhead,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-amber-50 cursor-pointer"
                  >
                    <Printer className="w-3 h-3 text-amber-700" />
                    <span>{isUrdu ? 'پرنٹ' : 'Print'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLetter(doc.id, doc.subject)}
                    className="ms-auto p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    title={isUrdu ? 'حذف کریں' : 'Delete'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
