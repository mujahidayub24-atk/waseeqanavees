import type { User, VendorStatus, VendorVerificationStatus } from '../types';

export const VENDOR_TERMS_VERSION = 'DW-VENDOR-TERMS-2025.1';
export const VENDOR_PRIVACY_VERSION = 'DW-PRIVACY-2025.1';

/** Section 8 — Exact verbatim Urdu mandatory affirmation before finalizing or printing any document */
export const MANDATORY_DOCUMENT_AFFIRMATION_UR =
  'میں تصدیق کرتا ہوں کہ یہ دستاویز صارف کی فراہم کردہ معلومات اور ہدایات کے مطابق تیار کی گئی ہے۔ میں نے جان بوجھ کر کوئی جعلی، غلط یا گمراہ کن معلومات شامل نہیں کیں اور اس دستاویز کے غیر قانونی استعمال میں معاونت نہیں کر رہا۔';

export const MANDATORY_DOCUMENT_AFFIRMATION_EN =
  'I certify that this document has been prepared strictly according to the information and instructions provided by the client. I have not knowingly included any forged, false, or misleading details, nor am I assisting in any unlawful use of this document.';

/** Section 6 — Vendor Terms & Conditions (7 clauses) */
export const VENDOR_TERMS_CLAUSES: Array<{ id: number; ur: string; en: string }> = [
  {
    id: 1,
    ur: 'میں اپنی ذاتی، شناختی اور کاروباری معلومات درست فراہم کر رہا ہوں۔',
    en: 'I am providing accurate and truthful personal, identity, and business information.',
  },
  {
    id: 2,
    ur: 'میں کسی دوسرے شخص کا شناختی کارڈ، تصویر، نام یا کاروباری معلومات بغیر اجازت استعمال نہیں کروں گا۔',
    en: 'I will not use another person’s CNIC, photograph, name, or business particulars without lawful authorization.',
  },
  {
    id: 3,
    ur: 'میں جعلی، تبدیل شدہ یا گمراہ کن دستاویزات اپ لوڈ نہیں کروں گا۔',
    en: 'I will not upload forged, altered, fabricated, or misleading documents or images.',
  },
  {
    id: 4,
    ur: 'میں اپنے دفتر اور کاروباری مقام کی درست معلومات فراہم کروں گا۔',
    en: 'I will provide accurate details and verified location information for my office or place of business.',
  },
  {
    id: 5,
    ur: 'میں کسی دوسرے وینڈر کی شناخت یا کاروباری نام استعمال نہیں کروں گا۔',
    en: 'I will not impersonate or use another vendor’s identity, credentials, or business title.',
  },
  {
    id: 6,
    ur: 'میں اپنے اکاؤنٹ اور پاس ورڈ کی حفاظت کا ذمہ دار ہوں۔',
    en: 'I am responsible for safeguarding my account credentials and password against unauthorized use.',
  },
  {
    id: 7,
    ur: 'میں پورٹل کو کسی دھوکہ دہی یا غیر قانونی سرگرمی کے لیے استعمال نہیں کروں گا۔',
    en: 'I will not use the portal for any fraud, forgery, deception, or unlawful activity.',
  },
];

/** Section 7 — Special Legal Document Preparation Terms (8 clauses) */
export const LEGAL_DRAFTING_TERMS_CLAUSES: Array<{ id: number; ur: string; en: string }> = [
  {
    id: 1,
    ur: 'بیع نامہ، ہبہ نامہ، مختار نامہ، اقرار نامہ، کرایہ نامہ، حلف نامہ، معاہدہ، رسید یا کسی بھی قانونی و ریونیو دستاویز میں جان بوجھ کر غلط نام، شناختی کارڈ، ولدیت، پتہ، جائیداد، رقبہ، خسرہ نمبر، ملکیت، قیمت، ادائیگی یا قبضے کی غلط معلومات درج نہیں کرے گا۔',
    en: 'Shall not knowingly enter false names, CNICs, parentage, addresses, property descriptions, area, Khasra numbers, ownership, price, payments, or possession details in any Sale Deed, Gift Deed, Power of Attorney, Agreement, Lease, Affidavit, Receipt, or legal/revenue document.',
  },
  {
    id: 2,
    ur: 'کسی دوسرے شخص کے جعلی دستخط، انگوٹھے، شناختی کارڈ، مہر، سرکاری لیٹر ہیڈ، رجسٹری یا ریونیو ریکارڈ کو جعلی طور پر تیار، تبدیل یا استعمال نہیں کرے گا۔',
    en: 'Shall not forge, alter, fabricate, or misuse another person’s signature, thumbprint, CNIC, stamp, official letterhead, registry, or revenue record.',
  },
  {
    id: 3,
    ur: 'کسی فریق کے حقوق متاثر کرنے، ناجائز فائدہ حاصل کرنے یا دھوکہ دینے کے لیے جعلی، فرضی، غیر قانونی یا گمراہ کن دستاویز تیار، تبدیل، فروخت یا فراہم نہیں کرے گا۔',
    en: 'Shall not prepare, alter, sell, or issue any fictitious, unlawful, or misleading document to prejudice any party’s rights, gain unlawful benefit, or commit fraud.',
  },
  {
    id: 4,
    ur: 'کسی شخص کی رضامندی اور قانونی اختیار کے بغیر اس کے نام سے دستاویز تیار یا جاری نہیں کرے گا۔',
    en: 'Shall not prepare or issue a document in any person’s name without their consent and lawful authority.',
  },
  {
    id: 5,
    ur: 'معاہدے کی اہم شرائط، ادائیگیوں، ذمہ داریوں اور قانونی نکات کو دانستہ طور پر نہیں چھپائے گا۔',
    en: 'Shall not deliberately conceal material contract terms, payment clauses, liabilities, or legal points.',
  },
  {
    id: 6,
    ur: 'صارف کی فراہم کردہ معلومات کی مناسب جانچ کرے گا اور مشکوک یا غیر قانونی کام سے انکار کرے گا۔',
    en: 'Shall conduct reasonable verification of client-supplied particulars and refuse any suspicious or unlawful drafting request.',
  },
  {
    id: 7,
    ur: 'کسی جعلی سرکاری منظوری، رجسٹریشن یا تصدیق کا دعویٰ نہیں کرے گا۔',
    en: 'Shall not claim any fake government approval, official registration, or unauthorized endorsement.',
  },
  {
    id: 8,
    ur: 'پورٹل پر تیار کردہ ڈرافٹ کو سرکاری طور پر رجسٹرڈ یا تصدیق شدہ دستاویز ظاہر نہیں کرے گا جب تک حقیقتاً متعلقہ کارروائی مکمل نہ ہوئی ہو۔',
    en: 'Shall not represent any portal-generated draft as an officially registered or attested government document unless the requisite official procedure has genuinely been completed.',
  },
];

/** Section 14 — Enforcement & Accountability Clauses */
export const VIOLATION_ACTION_CLAUSES: Array<{ ur: string; en: string }> = [
  { ur: 'رجسٹریشن مسترد کی جا سکتی ہے۔', en: 'Registration may be rejected.' },
  { ur: 'اکاؤنٹ عارضی یا مستقل معطل / بلاک کیا جا سکتا ہے۔', en: 'Account may be temporarily suspended or permanently blocked.' },
  { ur: 'متعلقہ ثبوت اور ریکارڈ محفوظ کیا جا سکتا ہے۔', en: 'Relevant evidence and audit logs may be preserved.' },
  { ur: 'متاثرہ صارف کی شکایت پر تحقیقات کی جا سکتی ہیں۔', en: 'Investigations may be initiated upon an affected client’s complaint.' },
  { ur: 'ضرورت پڑنے پر معاملہ متعلقہ مجاز ادارے کو بھیجا جا سکتا ہے۔', en: 'Where required, the matter may be referred to competent lawful authorities.' },
];

export const VENDOR_PRIVACY_DISCLOSURES: Array<{ ur: string; en: string }> = [
  {
    ur: 'شناختی کارڈ نمبر، سامنے و پیچھے کی تصاویر اور ذاتی دستاویزات صرف وینڈر کی شناخت اور دھوکہ دہی کی روک تھام کے لیے جمع کی جاتی ہیں۔',
    en: 'CNIC number, CNIC images, and identity documents are collected strictly for vendor identity verification and fraud prevention.',
  },
  {
    ur: 'شناختی کارڈ اور نجی دستاویزات کبھی بھی عوامی پروفائل، ویب سائٹ یا QR تصدیق پر ظاہر نہیں کی جائیں گی۔',
    en: 'CNIC copies and private documents are never displayed on public profiles, storefront listings, or public QR verification pages.',
  },
  {
    ur: 'حساس شناختی دستاویزات تک رسائی صرف مجاز ایڈمنسٹریشن اور متعلقہ اکاؤنٹ ہولڈر تک محدود ہے۔',
    en: 'Access to sensitive KYC documents is restricted strictly to authorized portal administrators and the account holder.',
  },
  {
    ur: 'GPS مقام صرف کاروباری دفتر کی تصدیق کے لیے آپ کی اجازت سے ایک مرتبہ حاصل کیا جاتا ہے؛ مسلسل GPS ٹریکنگ نہیں کی جاتی۔',
    en: 'GPS coordinates are captured only once with your explicit permission to verify your office location; continuous GPS tracking is never performed.',
  },
];

export const VENDOR_BUSINESS_TYPES = [
  { value: 'Deed Writer / Wasiqa Navees', ur: 'وثیقہ نویس (Deed Writer)' },
  { value: 'Advocate / Law Chamber', ur: 'ایڈووکیٹ / لا چیمبر' },
  { value: 'Stamp Vendor / Documentation Center', ur: 'اسٹامپ فروش / ڈاکومنٹیشن سینٹر' },
  { value: 'Property & Revenue Consultant', ur: 'پراپرٹی و ریونیو کنسلٹنٹ' },
  { value: 'Tax, Corporate & Typing Office', ur: 'ٹیکس، کارپوریٹ و ٹائپنگ آفس' },
  { value: 'Photostat, Printing & Legal Services', ur: 'فوٹواسٹیٹ، پرنٹنگ و قانونی خدمات' },
];

export const VENDOR_BUSINESS_CATEGORIES = [
  { value: 'Legal & Registry Drafting', ur: 'قانونی و رجسٹری دستاویزات' },
  { value: 'Revenue & Land Affairs', ur: 'ریونیو اور اراضی امور' },
  { value: 'Court & Affidavit Services', ur: 'عدالتی و حلف نامہ خدمات' },
  { value: 'Commercial & Corporate Contracts', ur: 'کاروباری و کمرشل معاہدے' },
  { value: 'Multi-Service Documentation Office', ur: 'ملٹی سروس ڈاکومنٹیشن آفس' },
];

export const VENDOR_SERVICE_OPTIONS = [
  { en: 'Property Sale, Gift & Transfer Deeds', ur: 'بیع نامہ، ہبہ نامہ اور انتقالِ جائیداد' },
  { en: 'Rent, Lease & Partnership Agreements', ur: 'کرایہ نامہ، پٹہ اور شراکت داری معاہدے' },
  { en: 'Power of Attorney (General / Special)', ur: 'مختار نامہ عام و خاص' },
  { en: 'Affidavits, Undertakings & Declarations', ur: 'حلف نامہ، اقرار نامہ اور بیانِ حلفی' },
  { en: 'Revenue, Patwar & Inheritance Drafting', ur: 'ریونیو، پٹوار اور وراثتی امور' },
  { en: 'Vehicle, Business & Commercial Agreements', ur: 'گاڑی، کاروباری اور کمرشل معاہدے' },
  { en: 'Court Applications & Petitions', ur: 'عدالتی و سرکاری درخواستیں' },
  { en: 'Stamp Duty & Revenue Calculations', ur: 'اسٹامپ ڈیوٹی اور ریونیو حساب کتاب' },
];

export const VENDOR_VERIFICATION_STATUS_META: Record<
  VendorVerificationStatus,
  { en: string; ur: string; badgeClass: string; legacyStatus: VendorStatus }
> = {
  new: {
    en: 'New',
    ur: 'نیا (New)',
    badgeClass: 'bg-sky-950 text-sky-300 border-sky-700',
    legacyStatus: 'pending',
  },
  pending: {
    en: 'Pending',
    ur: 'زیرِ التواء (Pending)',
    badgeClass: 'bg-amber-950 text-amber-300 border-amber-700',
    legacyStatus: 'pending',
  },
  under_review: {
    en: 'Under Review',
    ur: 'زیرِ جائزہ (Under Review)',
    badgeClass: 'bg-indigo-950 text-indigo-300 border-indigo-700',
    legacyStatus: 'pending',
  },
  documents_required: {
    en: 'Documents Required',
    ur: 'دستاویزات درکار (Docs Required)',
    badgeClass: 'bg-orange-950 text-orange-300 border-orange-700',
    legacyStatus: 'pending',
  },
  approved: {
    en: 'Approved',
    ur: 'منظور شدہ (Approved)',
    badgeClass: 'bg-emerald-950 text-emerald-300 border-emerald-700',
    legacyStatus: 'active',
  },
  rejected: {
    en: 'Rejected',
    ur: 'مسترد (Rejected)',
    badgeClass: 'bg-rose-950 text-rose-300 border-rose-700',
    legacyStatus: 'rejected',
  },
  suspended: {
    en: 'Suspended',
    ur: 'معطل (Suspended)',
    badgeClass: 'bg-purple-950 text-purple-300 border-purple-700',
    legacyStatus: 'suspended',
  },
  blocked: {
    en: 'Blocked',
    ur: 'بلاک شدہ (Blocked)',
    badgeClass: 'bg-red-950 text-red-300 border-red-700',
    legacyStatus: 'deactivated',
  },
};

export function getEffectiveVerificationStatus(user: User): VendorVerificationStatus {
  if (user.verification_status) return user.verification_status;
  if (user.verification_profile?.verification_status) {
    return user.verification_profile.verification_status;
  }
  switch (user.status) {
    case 'active':
      return 'approved';
    case 'rejected':
      return 'rejected';
    case 'suspended':
      return 'suspended';
    case 'deactivated':
      return 'blocked';
    case 'pending':
    default:
      return 'pending';
  }
}

export function calculateVendorProfileCompletion(user: User): {
  percent: number;
  missingItems: Array<{ en: string; ur: string }>;
} {
  const vp = user.verification_profile;
  const checks: Array<{ ok: boolean; en: string; ur: string }> = [
    {
      ok: Boolean(user.full_name?.trim() && (user.full_name_ur?.trim() || vp?.full_name_ur?.trim())),
      en: 'Full Name (Urdu & English)',
      ur: 'مکمل نام (اردو و انگریزی)',
    },
    {
      ok: Boolean(user.father_or_husband_name?.trim() && user.cnic?.trim()),
      en: 'Father/Husband Name & CNIC Number',
      ur: 'ولدیت/زوجیت اور شناختی کارڈ نمبر',
    },
    {
      ok: Boolean(vp?.cnic_front_image && vp?.cnic_back_image),
      en: 'CNIC Front & Back Photos',
      ur: 'شناختی کارڈ کی سامنے و پیچھے کی تصاویر',
    },
    {
      ok: Boolean(vp?.personal_photo),
      en: 'Recent Personal Photo',
      ur: 'حالیہ ذاتی تصویر',
    },
    {
      ok: Boolean(user.mobile?.trim() && user.email?.trim() && user.district?.trim()),
      en: 'Mobile, Email & District/Address',
      ur: 'موبائل، ای میل اور ضلع/پتہ',
    },
    {
      ok: Boolean(user.business_name?.trim() && (vp?.business_type || user.professional_designation)),
      en: 'Business Name & Category',
      ur: 'دفتر/کاروبار کا نام اور نوعیت',
    },
    {
      ok: Boolean(vp?.office_exterior_photo && vp?.office_interior_photo && vp?.signboard_photo),
      en: 'Office Exterior, Interior & Signboard Photos',
      ur: 'دفتر کے بیرونی، اندرونی اور سائن بورڈ کی تصاویر',
    },
    {
      ok: Boolean(
        vp?.gps_location &&
          typeof vp.gps_location.latitude === 'number' &&
          typeof vp.gps_location.longitude === 'number'
      ),
      en: 'Verified Office GPS Location',
      ur: 'دفتر کا GPS مقام',
    },
    {
      ok: Boolean(vp?.terms_accepted && vp?.legal_drafting_pledge_accepted && vp?.privacy_consent_accepted),
      en: 'Vendor Terms, Legal Drafting Pledge & Privacy Consent',
      ur: 'وینڈر شرائط، قانونی دستاویزات عہد اور پرائیویسی رضامندی',
    },
    {
      ok: Boolean(user.affidavit?.accepted),
      en: 'Signed Sworn Halaf Nama',
      ur: 'دستخط شدہ قانونی حلف نامہ',
    },
  ];

  const completed = checks.filter((c) => c.ok).length;
  const percent = Math.round((completed / checks.length) * 100);
  const missingItems = checks.filter((c) => !c.ok).map(({ en, ur }) => ({ en, ur }));
  return { percent, missingItems };
}

/** Compress uploaded KYC / office image file cleanly for safe storage (maintaining clarity while keeping footprint lean) */
export function compressVerificationImageFile(
  file: File,
  options?: { maxDim?: number; quality?: number; maxBytes?: number }
): Promise<{ dataUrl: string; width: number; height: number; byteSize: number }> {
  const maxDim = options?.maxDim ?? 960;
  const initialQuality = options?.quality ?? 0.78;
  const maxBytes = options?.maxBytes ?? 220 * 1024;

  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('INVALID_IMAGE_TYPE'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        if (img.width < 120 || img.height < 120) {
          reject(new Error('IMAGE_TOO_SMALL'));
          return;
        }
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(120, Math.round(img.width * scale));
        const h = Math.max(120, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('CANVAS_UNAVAILABLE'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        let quality = initialQuality;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length * 0.75 > maxBytes && quality > 0.42) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        resolve({
          dataUrl,
          width: w,
          height: h,
          byteSize: Math.round(dataUrl.length * 0.75),
        });
      };
      img.onerror = () => reject(new Error('IMAGE_LOAD_FAILED'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('FILE_READ_FAILED'));
    reader.readAsDataURL(file);
  });
}
