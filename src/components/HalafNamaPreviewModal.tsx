import React from 'react';
import { X, Printer, Download, ShieldCheck, FileCheck2 } from 'lucide-react';
import { UserAffidavitRecord } from '../types';
import { PrintableLegalBody } from './PrintableLegalBody';

export interface HalafNamaDeponentDetails {
  fullName: string;
  fatherOrHusbandName?: string;
  cnic?: string;
  email: string;
  mobile: string;
  whatsappNumber?: string;
  role: 'vendor' | 'normal';
  businessName?: string;
  professionalDesignation?: string;
  licenseNumber?: string;
  courtOrTehsilOffice?: string;
  experienceYears?: string;
  specializationAreas?: string[];
  userCategory?: string;
  occupationOrOrganization?: string;
  intendedUse?: string;
  province?: string;
  district?: string;
  tehsil?: string;
  city?: string;
  address?: string;
  signedName?: string;
  signedDate?: string;
}

export function buildBilingualHalafNamaText(d: HalafNamaDeponentDetails): string {
  const name = d.fullName.trim() || '________________';
  const father = (d.fatherOrHusbandName || '').trim() || '________________';
  const cnic = (d.cnic || '').trim() || '________________';
  const locationParts = [d.address, d.tehsil, d.city, d.district, d.province]
    .map((s) => (s || '').trim())
    .filter(Boolean);
  const fullLocation = locationParts.length > 0 ? locationParts.join('، ') : 'پاکستان';
  const signedDate = d.signedDate || new Date().toISOString().split('T')[0];
  const roleUr =
    d.role === 'vendor'
      ? `وینڈر / وثیقہ نویس چیمبر (${d.businessName?.trim() || 'مجوزہ چیمبر'})`
      : `نارمل صارف (${d.userCategory?.trim() || 'انفرادی صارف'})`;
  const roleEn =
    d.role === 'vendor'
      ? `Registered Vendor / Wasiqa Navees Chamber (${d.businessName?.trim() || 'Proposed Chamber'})`
      : `Normal Portal User (${d.userCategory?.trim() || 'Individual Citizen'})`;

  const vendorClauseUr =
    d.role === 'vendor'
      ? `4۔ یہ کہ بطور وثیقہ نویس / وینڈر (${d.professionalDesignation || 'پیشۂ وثیقہ نویسی'}، لائسنس نمبر: ${
          d.licenseNumber || 'رجسٹریشن کے تحت'
        }، متعلقہ کچہری/دفتر: ${
          d.courtOrTehsilOffice || fullLocation
        }) میں تمام سیریل نمبرز، کلائنٹ ریکارڈ اور قانونی دستاویزات کو مکمل دیانتداری سے محفوظ رکھوں گا/گی اور کسی قسم کی جعلی سازی، تاریخ کی تبدیلی (back-dating) یا غیر مجاز استعمال ہرگز نہیں کروں گا/گی۔`
      : `4۔ یہ کہ میں پورٹل سے تیار کردہ دستاویزات (${
          d.intendedUse || 'ذاتی و قانونی دستاویزات'
        }) صرف اپنے جائز اور قانونی مقاصد کے لیے استعمال کروں گا/گی اور مقررہ فی ٹرانزیکشن قواعد کی مکمل پابندی کروں گا/گی۔`;

  const vendorClauseEn =
    d.role === 'vendor'
      ? `4. As a Vendor / Deed Writer (${d.professionalDesignation || 'Legal Documentation'}, License/Bar Ref: ${
          d.licenseNumber || 'As Declared'
        }, Office/Court: ${
          d.courtOrTehsilOffice || fullLocation
        }), I shall maintain true serial numbering, client privacy, and lawful execution without forgery, back-dating, or unauthorized duplication.`
      : `4. As a Portal User (${
          d.intendedUse || 'Lawful Personal Documentation'
        }), I shall use portal templates solely for lawful personal/authorized purposes and abide by applicable transaction rules.`;

  return [
    '====================================================================',
    '            حلف نامہ برائے رجسٹریشن پورٹل وثیقہ نویس (DEED WRITER)',
    '     SWORN LEGAL AFFIDAVIT & UNDERTAKING — MUJAHID AYUB ENTERPRISES',
    '====================================================================',
    '',
    `مظہر / حلف دہندہ (Deponent): ${name}`,
    `ولدیت / زوجیت (S/O, D/O, W/O): ${father}`,
    `قومی شناختی کارڈ نمبر (CNIC): ${cnic}`,
    `موبائل / واٹس ایپ: ${d.mobile || '---'}${d.whatsappNumber ? ` / WhatsApp: ${d.whatsappNumber}` : ''}`,
    `ای میل: ${d.email || '---'}`,
    `حیثیت (Account Role): ${roleUr} / ${roleEn}`,
    `پتہ / تحصیل / ضلع: ${fullLocation}`,
    `تاریخ (Date): ${signedDate}`,
    '',
    '--- اردو بیانِ حلفی (Urdu Sworn Statement) ---',
    `منکہ ${name} ولد/زوجہ ${father} شناختی کارڈ نمبر ${cnic} ساکن ${fullLocation} بقائمی ہوش و حواس خمسہ بلا جبر و اکراہ حلفاً بیان کرتا/کرتی ہوں کہ:`,
    '1۔ یہ کہ میں نے "وثیقہ نویس (DEED WRITER – Mujahid Ayub Enterprises)" پورٹل پر رجسٹریشن فارم میں جو ذاتی، شناختی، رابطہ، ضلع/تحصیل اور پیشہ ورانہ کوائف درج کیے ہیں وہ میرے علم و یقین کے مطابق بالکل درست اور سچ پر مبنی ہیں۔',
    '2۔ یہ کہ میں اس پورٹل اور اس کے قانونی فارمیٹس کو صرف جائز، سچے اور قانونِ پاکستان (Contract Act 1872, Stamp Act 1899, Registration Act 1908, Qanun-e-Shahadat Order 1984) کے عین مطابق استعمال کروں گا/گی۔',
    '3۔ یہ کہ میں کسی جعلی اسٹامپ، فرضی ملکیت، دھوکہ دہی، جعلسازی یا کسی دوسرے شخص کی شناخت استعمال کرنے (impersonation) میں ہرگز ملوث نہیں ہوں گا/گی۔',
    vendorClauseUr,
    '5۔ یہ کہ اگر میری فراہم کردہ کوئی اطلاع غلط ثابت ہوئی یا میں نے پورٹل قواعد کی خلاف ورزی کی تو انتظامیہ کو میرا اکاؤنٹ فوری معطل/منسوخ کرنے اور قانونی کارروائی کا مکمل اختیار ہوگا۔',
    '',
    '--- English Sworn Undertaking ---',
    `I, ${name} (S/O, W/O ${father}, CNIC: ${cnic}), residing/practicing at ${fullLocation}, do hereby solemnly affirm and declare on oath:`,
    '1. All identity, contact, jurisdictional, and professional particulars submitted in this registration form are true, complete, and authentic.',
    '2. I shall strictly use DEED WRITER (Mujahid Ayub Enterprises) services for lawful documentation compliant with Pakistani statutory laws and portal governance.',
    '3. I shall never misuse this portal for forged deeds, fraudulent transfers, fake stamps, or misrepresentation.',
    vendorClauseEn,
    '5. Any false declaration or violation of ethics entitles portal administration to suspend or permanently revoke access alongside legal accountability.',
    '',
    `دستخط مظہر (Digital Signature): ${d.signedName?.trim() || name}`,
    `تاریخِ تصدیق: ${signedDate}`,
  ].join('\n');
}

interface HalafNamaPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'ur' | 'en';
  deponent: HalafNamaDeponentDetails;
  affidavit?: UserAffidavitRecord | null;
}

export const HalafNamaPreviewModal: React.FC<HalafNamaPreviewModalProps> = ({
  isOpen,
  onClose,
  lang,
  deponent,
  affidavit,
}) => {
  if (!isOpen) return null;
  const isUrdu = lang === 'ur';

  const fullText =
    affidavit?.affidavit_text?.trim() ||
    buildBilingualHalafNamaText({
      ...deponent,
      signedName: affidavit?.signed_name || deponent.signedName || deponent.fullName,
      signedDate:
        (affidavit?.signed_at ? affidavit.signed_at.split('T')[0] : undefined) ||
        deponent.signedDate ||
        new Date().toISOString().split('T')[0],
    });

  const handleDownloadText = () => {
    try {
      const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Halaf_Nama_${(deponent.fullName || 'Applicant').replace(/[^a-zA-Z0-9_-]+/g, '_')}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="print-modal-root fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isUrdu ? 'منسلک حلف نامہ' : 'Sworn Legal Halaf Nama'}
      onClick={onClose}
    >
      <div
        className={`print-modal-shell bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print px-5 py-3.5 bg-[#064E3B] text-white flex flex-wrap items-center justify-between gap-3 border-b border-emerald-700/60 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileCheck2 className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold leading-tight truncate">
                {isUrdu ? 'حلف نامہ برائے رجسٹریشن (Halaf Nama)' : 'Sworn Registration Halaf Nama (Affidavit)'}
              </h3>
              <p className="text-[11px] text-emerald-100/90">
                {isUrdu
                  ? 'آپ اسے براہِ راست پرنٹ کر سکتے ہیں یا اپنے ریکارڈ کے لیے محفوظ کر سکتے ہیں۔'
                  : 'Print or save a signed copy of this sworn registration undertaking.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadText}
              className="px-3 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'فائل ڈاؤن لوڈ' : 'Download'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                try {
                  window.print();
                } catch {
                  // ignore
                }
              }}
              className="px-3.5 h-8 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'پرنٹ / PDF' : 'Print / PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-emerald-950/50 hover:bg-emerald-950 text-white"
              aria-label={isUrdu ? 'بند کریں' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-100 dark:bg-slate-950 p-4 sm:p-6">
          <div
            dir={isUrdu ? 'rtl' : 'ltr'}
            className="printable-document bg-white text-slate-900 border-2 border-emerald-900/40 rounded-xl p-6 sm:p-8 shadow-sm max-w-2xl mx-auto space-y-5"
          >
            {/* Official Stamp-Paper Style Header */}
            <div className="print-doc-header border-b-2 border-emerald-900 pb-4 text-center space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-widest text-emerald-800 font-bold">
                MUJAHID AYUB ENTERPRISES · DEED WRITER (وثیقہ نویس)
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                حلف نامہ / اقرار نامہ برائے رجسٹریشن
              </h2>
              <div className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                SWORN LEGAL AFFIDAVIT &amp; UNDERTAKING
              </div>
            </div>

            {/* Particulars Table */}
            <div className="print-keep-together grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              <div>
                <span className="text-slate-500 font-semibold">{isUrdu ? 'نام مظہر:' : 'Deponent Name:'}</span>{' '}
                <strong className="text-slate-900">{deponent.fullName || '---'}</strong>
              </div>
              <div>
                <span className="text-slate-500 font-semibold">{isUrdu ? 'ولدیت / زوجیت:' : 'Father/Husband:'}</span>{' '}
                <strong className="text-slate-900">{deponent.fatherOrHusbandName || affidavit?.father_or_husband_name || '---'}</strong>
              </div>
              <div>
                <span className="text-slate-500 font-semibold">{isUrdu ? 'شناختی کارڈ:' : 'CNIC:'}</span>{' '}
                <strong dir="ltr" className="font-mono text-slate-900">{deponent.cnic || affidavit?.cnic || '---'}</strong>
              </div>
              <div>
                <span className="text-slate-500 font-semibold">{isUrdu ? 'موبائل / ای میل:' : 'Contact:'}</span>{' '}
                <strong dir="ltr" className="font-mono text-slate-900">{deponent.mobile || deponent.email}</strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500 font-semibold">{isUrdu ? 'تحصیل / ضلع / پتہ:' : 'Jurisdiction / Address:'}</span>{' '}
                <strong className="text-slate-900">
                  {[deponent.address, deponent.tehsil, deponent.city, deponent.district, deponent.province]
                    .filter(Boolean)
                    .join(', ') || 'Pakistan'}
                </strong>
              </div>
              {deponent.role === 'vendor' && (
                <div className="sm:col-span-2">
                  <span className="text-slate-500 font-semibold">{isUrdu ? 'چیمبر / عہدہ / لائسنس:' : 'Chamber / Designation / License:'}</span>{' '}
                  <strong className="text-slate-900">
                    {[deponent.businessName, deponent.professionalDesignation, deponent.licenseNumber]
                      .filter(Boolean)
                      .join(' · ') || 'Vendor Chamber'}
                  </strong>
                </div>
              )}
            </div>

            {/* Verbatim Sworn Text (Paginated Semantic Blocks) */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 print:border-0 print:p-0 print:rounded-none">
              <PrintableLegalBody text={fullText} isUrdu={isUrdu} compact />
            </div>

            {/* Attached Document Preview (if uploaded) */}
            {affidavit?.attachment_data && (
              <div className="print-keep-together border border-slate-200 rounded-lg p-3 space-y-2 bg-slate-50">
                <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                  <span>
                    {isUrdu ? 'منسلک دستاویزی کاپی (Attached Copy):' : 'Attached Signed / License Document:'}{' '}
                    <span className="font-mono text-emerald-800">{affidavit.attachment_name || 'attachment'}</span>
                  </span>
                </div>
                {affidavit.attachment_data.startsWith('data:image/') ? (
                  <img
                    src={affidavit.attachment_data}
                    alt="Attached Halaf Nama Copy"
                    className="max-h-72 mx-auto rounded border border-slate-300 object-contain bg-white"
                  />
                ) : (
                  <a
                    href={affidavit.attachment_data}
                    download={affidavit.attachment_name || 'halaf_nama_attachment.pdf'}
                    className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'منسلک PDF ڈاؤن لوڈ کریں' : 'Download Attached PDF'}</span>
                  </a>
                )}
              </div>
            )}

            {/* Signature Verification Footer */}
            <div className="print-doc-footer pt-4 border-t border-slate-300 flex flex-wrap items-center justify-between gap-4 text-xs break-inside-avoid">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {affidavit?.accepted
                    ? isUrdu
                      ? 'ڈیجیٹل حلفیہ تصدیق شدہ (Digitally Sworn & Accepted)'
                      : 'Digitally Sworn & Accepted'
                    : isUrdu
                    ? 'پرنٹ / دستخط کے لیے مسودہ'
                    : 'Draft for Signature / Verification'}
                </span>
              </div>
              <div className="text-end">
                <div className="font-bold text-slate-900">
                  {affidavit?.signed_name || deponent.signedName || deponent.fullName || '________________'}
                </div>
                <div className="text-[11px] font-mono text-slate-500">
                  {affidavit?.signed_at
                    ? new Date(affidavit.signed_at).toLocaleString()
                    : deponent.signedDate || new Date().toISOString().split('T')[0]}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
