import React, { useEffect, useMemo, useState } from 'react';
import {
  Mail,
  Send,
  X,
  CheckCircle2,
  AlertCircle,
  User as UserIcon,
  MessageSquareText,
  Tag,
  Phone,
  AtSign,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { PortalSettings, QuickContactMessage, User } from '../types';
import { StorageService } from '../services/storage';
import { auth } from '../firebase';
import { FirebaseSync } from '../services/firebaseSync';

interface QuickContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'ur' | 'en';
  settings: PortalSettings;
  currentUser: User | null;
  initialSubject?: string;
  onMessageSubmitted?: () => void;
}

interface QuickContactSubmitResult {
  record: QuickContactMessage;
  emailSent: boolean;
  smtpConfigured: boolean;
  recipientEmail: string;
  mailtoUrl: string;
  feedbackMessage: string;
}

const SUBJECT_SUGGESTIONS = [
  {
    id: 'vendor',
    en: 'Vendor Package & Account',
    ur: 'وینڈر پیکج و اکاؤنٹ',
  },
  {
    id: 'draft',
    en: 'Custom Legal Draft Request',
    ur: 'نیا قانونی ڈرافٹ / فارم',
  },
  {
    id: 'billing',
    en: 'Payment & Renewal Support',
    ur: 'ادائیگی و تجدید مدد',
  },
  {
    id: 'support',
    en: 'General / Technical Inquiry',
    ur: 'عمومی یا تکنیکی استفسار',
  },
];

export const QuickContactModal: React.FC<QuickContactModalProps> = ({
  isOpen,
  onClose,
  lang,
  settings,
  currentUser,
  initialSubject = '',
  onMessageSubmitted,
}) => {
  const isUrdu = lang === 'ur';
  const adminRecipientEmail = (settings.contact_email || 'mujahidayub24@gmail.com').trim();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<QuickContactSubmitResult | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setSubmitResult(null);
    if (currentUser) {
      setName((prev) => prev || currentUser.full_name || '');
      setEmail((prev) => prev || currentUser.email || '');
      setPhone((prev) => prev || currentUser.mobile || '');
    }
    if (initialSubject) {
      setSubject(initialSubject);
    }
  }, [isOpen, currentUser, initialSubject]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const liveMailtoPreview = useMemo(() => {
    const cleanSubject = subject.trim()
      ? `[DEED WRITER · Visitor Inquiry] ${subject.trim()}`
      : '[DEED WRITER · Visitor Inquiry]';
    const bodyLines = [
      `Name: ${name.trim() || 'Visitor'}`,
      email.trim() ? `Reply Email: ${email.trim()}` : '',
      phone.trim() ? `Phone: ${phone.trim()}` : '',
      '',
      message.trim(),
    ]
      .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
      .join('\n');
    return `mailto:${encodeURIComponent(adminRecipientEmail)}?subject=${encodeURIComponent(
      cleanSubject
    )}&body=${encodeURIComponent(bodyLines)}`;
  }, [adminRecipientEmail, email, message, name, phone, subject]);

  if (!isOpen) return null;

  const resetForm = () => {
    setSubject('');
    setMessage('');
    setErrorMsg(null);
    setSubmitResult(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedName = name.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setErrorMsg(
        isUrdu
          ? 'براہِ کرم اپنا مکمل نام درج کریں (کم از کم 2 حروف)۔'
          : 'Please enter your name (at least 2 characters).'
      );
      return;
    }
    if (trimmedSubject.length < 2) {
      setErrorMsg(
        isUrdu ? 'براہِ کرم پیغام کا موضوع درج کریں۔' : 'Please enter a subject for your message.'
      );
      return;
    }
    if (trimmedMessage.length < 5) {
      setErrorMsg(
        isUrdu
          ? 'براہِ کرم اپنا پیغام تفصیل سے تحریر کریں (کم از کم 5 حروف)۔'
          : 'Please enter your message (at least 5 characters).'
      );
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg(
        isUrdu ? 'براہِ کرم درست ای میل ایڈریس درج کریں۔' : 'Please enter a valid email address.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact/quick-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          subject: trimmedSubject,
          message: trimmedMessage,
          email: trimmedEmail || undefined,
          phone: trimmedPhone || undefined,
          adminEmail: adminRecipientEmail,
          source: 'quick_modal',
        }),
      });
      const data = await response.json();
      if (!response.ok || !data?.record) {
        throw new Error(data?.error || 'Unable to send message.');
      }

      const savedRecord = StorageService.saveQuickContactMessage(
        data.record as QuickContactMessage
      );
      if (auth.currentUser?.emailVerified) {
        FirebaseSync.syncContactInquiry(savedRecord).catch(() => {});
      }
      onMessageSubmitted?.();

      setSubmitResult({
        record: savedRecord,
        emailSent: Boolean(data.emailSent),
        smtpConfigured: Boolean(data.smtpConfigured),
        recipientEmail: String(data.recipientEmail || adminRecipientEmail),
        mailtoUrl: String(data.mailtoUrl || liveMailtoPreview),
        feedbackMessage: String(data.feedbackMessage || ''),
      });
    } catch {
      const localRecord: QuickContactMessage = {
        id: `qc-local-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: trimmedName,
        subject: trimmedSubject,
        message: trimmedMessage,
        email: trimmedEmail || undefined,
        phone: trimmedPhone || undefined,
        recipient_email: adminRecipientEmail,
        email_sent: false,
        smtp_configured: false,
        source: 'quick_modal',
        created_at: new Date().toISOString(),
        status: 'new',
      };
      StorageService.saveQuickContactMessage(localRecord);
      if (auth.currentUser?.emailVerified) {
        FirebaseSync.syncContactInquiry(localRecord).catch(() => {});
      }
      onMessageSubmitted?.();
      setSubmitResult({
        record: localRecord,
        emailSent: false,
        smtpConfigured: false,
        recipientEmail: adminRecipientEmail,
        mailtoUrl: liveMailtoPreview,
        feedbackMessage: isUrdu
          ? 'آپ کا پیغام ایڈمن پورٹل ان باکس میں محفوظ کر لیا گیا ہے۔'
          : 'Your message was saved to the Admin Portal Inbox.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 dark:bg-black/75 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-contact-modal-title"
    >
      <div
        dir={isUrdu ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-900 via-emerald-800 to-slate-900 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h3 id="quick-contact-modal-title" className="text-base font-bold leading-snug">
                {isUrdu ? 'ایڈمن سے فوری رابطہ (ای میل پیغام)' : 'Quick Contact Admin'}
              </h3>
              <p className="text-[11px] text-emerald-100/90 truncate">
                {isUrdu
                  ? `براہِ راست ایڈمن ان باکس اور ای میل: ${adminRecipientEmail}`
                  : `Direct Admin Inbox & Email Ready · ${adminRecipientEmail}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isUrdu ? 'بند کریں' : 'Close'}
            className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/15 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {submitResult ? (
          <div className="p-6 space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'آپ کا پیغام ایڈمن کو ارسال کر دیا گیا ہے!' : 'Message Sent to Admin!'}
                </h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {submitResult.emailSent
                    ? isUrdu
                      ? `ای میل کامیابی سے (${submitResult.recipientEmail}) پر بھیج دی گئی ہے اور ایڈمن ان باکس میں بھی محفوظ ہو گئی ہے۔`
                      : `Email dispatched to ${submitResult.recipientEmail} and logged inside the Admin Portal Inbox.`
                    : isUrdu
                    ? 'آپ کا پیغام ایڈمن پورٹل کے نوٹیفکیشن ان باکس میں محفوظ ہو گیا ہے۔ آپ چاہیں تو نیچے بٹن سے اپنی ای میل ایپ کے ذریعے بھی فوراً بھیج سکتے ہیں۔'
                    : 'Your message has been logged in the Admin Portal Inbox. You can also launch your email app below with all fields pre-filled.'}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                <span>REF: {submitResult.record.id}</span>
                <span>{submitResult.recipientEmail}</span>
              </div>
              <div className="font-bold text-slate-900 dark:text-white">
                {submitResult.record.subject}
              </div>
              <div className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap line-clamp-4">
                {submitResult.record.message}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <a
                href={submitResult.mailtoUrl}
                className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? 'ای میل ایپ سے بھیجیں' : 'Open in Email App'}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  {isUrdu ? 'نیا پیغام لکھیں' : 'Send Another'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition-colors"
                >
                  {isUrdu ? 'مکمل / بند کریں' : 'Done'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Quick Subject Presets */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isUrdu ? 'فوری موضوع منتخب کریں (اختیاری):' : 'Quick Topic (Optional):'}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {SUBJECT_SUGGESTIONS.map((item) => {
                  const label = isUrdu ? item.ur : item.en;
                  const active = subject === label;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSubject(label)}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold text-start transition-colors truncate ${
                        active
                          ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-500 text-emerald-800 dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-400'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                {isUrdu ? 'آپ کا نام *' : 'Your Name *'}
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={120}
                  placeholder={isUrdu ? 'اپنا پورا نام درج کریں' : 'Enter your full name'}
                  className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Optional Reply Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isUrdu ? 'جوابی ای میل (اختیاری)' : 'Reply Email (Optional)'}
                </label>
                <div className="relative">
                  <AtSign className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={160}
                    placeholder={isUrdu ? 'name@example.com' : 'you@example.com'}
                    className="w-full ps-8 pe-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isUrdu ? 'فون / واٹس ایپ (اختیاری)' : 'Phone / WhatsApp (Optional)'}
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    maxLength={40}
                    placeholder="03XX-XXXXXXX"
                    className="w-full ps-8 pe-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>
            </div>

            {/* Subject Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                {isUrdu ? 'موضوع (Subject) *' : 'Subject *'}
              </label>
              <div className="relative">
                <Tag className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  maxLength={200}
                  placeholder={
                    isUrdu
                      ? 'مثلاً: وینڈر اکاؤنٹ کی معلومات یا نیا ڈرافٹ'
                      : 'e.g. Vendor package inquiry or custom draft request'
                  }
                  className="w-full ps-9 pe-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            {/* Message Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <MessageSquareText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>{isUrdu ? 'پیغام (Message) *' : 'Message *'}</span>
                </label>
                <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                  {message.length}/4000
                </span>
              </div>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={4000}
                placeholder={
                  isUrdu
                    ? 'ایڈمن کے لیے اپنا پیغام، سوال یا ضرورت یہاں لکھیں...'
                    : 'Write your message, question, or chamber requirement for the admin...'
                }
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 resize-y min-h-[96px]"
              />
            </div>

            {/* Email-ready target summary strip */}
            <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {isUrdu ? 'ایڈمن وصول کنندہ:' : 'To Admin:'}{' '}
                  <strong className="font-mono text-slate-900 dark:text-white">
                    {adminRecipientEmail}
                  </strong>
                </span>
              </span>
              <a
                href={liveMailtoPreview}
                className="text-emerald-700 dark:text-emerald-400 hover:underline font-semibold inline-flex items-center gap-1"
              >
                <Mail className="w-3 h-3" />
                <span>{isUrdu ? 'ای میل ایپ میں کھولیں' : 'Compose in Mail App'}</span>
              </a>
            </div>

            {/* Footer Submit Buttons */}
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
              >
                {isUrdu ? 'منسوخ کریں' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{isUrdu ? 'ارسال ہو رہا ہے...' : 'Sending...'}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'ایڈمن کو پیغام بھیجیں' : 'Send Message'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
