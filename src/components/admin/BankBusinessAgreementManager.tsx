import React, { useMemo, useState } from 'react';
import {
  BankBusinessDocCategoryId,
  BankBusinessDocNature,
  BankBusinessGroupCode,
  BankBusinessModuleBackupSnapshot,
  FormField,
  FormFieldType,
  LegalFormTemplate,
  PropertyTemplateVariant,
  User,
} from '../../types';
import { StorageService } from '../../services/storage';
import {
  BANK_BUSINESS_AGREEMENT_GROUPS,
  BANK_BUSINESS_DOC_CATEGORIES,
  getTemplateBankBusinessCategoryIds,
} from '../../data/bankBusinessCategories';
import {
  getTemplateVariants,
  isProtectedSystemTemplate,
} from '../../data/propertyCategories';
import {
  Database,
  Edit,
  Eye,
  FileText,
  History,
  Landmark,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Star,
  ToggleLeft,
  ToggleRight,
  Trash2,
  X,
} from 'lucide-react';

interface BankBusinessAgreementManagerProps {
  currentUser: User;
  lang: 'ur' | 'en';
  canWrite: boolean;
  onRefreshAll: () => void;
}

const FIELD_TYPES: FormFieldType[] = [
  'short_text',
  'long_text',
  'name',
  'father_name',
  'cnic',
  'mobile',
  'address',
  'date',
  'amount',
  'dropdown',
  'radio',
  'checkbox',
];

const GROUP_CODES: BankBusinessGroupCode[] = ['A', 'B', 'C', 'D', 'E'];

const DOC_NATURE_LABELS: Record<BankBusinessDocNature, { en: string; ur: string; badgeClass: string }> = {
  bank_application: {
    en: 'Customer Application',
    ur: 'صارف درخواست (بینک)',
    badgeClass:
      'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800',
  },
  private_agreement: {
    en: 'Private Agreement',
    ur: 'نجی معاہدہ',
    badgeClass:
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800',
  },
  affidavit_declaration: {
    en: 'Affidavit / Declaration',
    ur: 'بیانِ حلفی / اقرارنامہ',
    badgeClass:
      'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800',
  },
};

const buildBlankBankBusinessAgreement = (nextOrder: number): LegalFormTemplate => {
  const id = `tpl-bb-custom-${Date.now()}`;
  const serial = `BB-C${String(nextOrder).padStart(2, '0')}`;
  const defaultUr = `بسم اللہ الرحمن الرحیم\nمعاہدہ کاروبار و مالیاتی لین دین\nمورخہ: {{execution_date}} | بمقام: {{execution_city}} | دائرہ اختیار: {{jurisdiction_city}}\n\nفریقِ اول: {{party1_name}} ولد {{party1_father}} شناختی کارڈ {{party1_cnic}} فون {{party1_phone}} پتہ {{party1_address}}\nفریقِ دوم: {{party2_name}} ولد {{party2_father}} شناختی کارڈ {{party2_cnic}} فون {{party2_phone}} پتہ {{party2_address}}\n\nتفصیلِ کاروبار / لین دین:\nکاروبار کا نام: {{business_name}} | کل رقم: {{total_amount}} روپے | وصول شدہ: {{amount_received}} روپے | بقایا: {{remaining_balance}} روپے\n\nشرائط و ضوابط:\n1. تمام مالیاتی شرائط، منافع یا فیس فریقین کی باہمی رضامندی اور پاکستان کے مروجہ قوانین کے تابع ہوں گی۔\n2. ...\n\nگواہ 1: {{witness1_name}} ({{witness1_cnic}})\nگواہ 2: {{witness2_name}} ({{witness2_cnic}})\n\nقانونی نوٹ: یہ معیاری نجی مسودہ صرف سہولتِ تحریر کے لیے ہے۔ حتمی دستخط سے قبل قانونی و مالیاتی شرائط کی تصدیق فریقین کی ذمہ داری ہے۔`;
  const defaultEn = `BUSINESS & FINANCIAL AGREEMENT\nExecuted on: {{execution_date}} | Place: {{execution_city}} | Jurisdiction: {{jurisdiction_city}}\n\nFirst Party: {{party1_name}}, S/o {{party1_father}}, CNIC {{party1_cnic}}, Phone {{party1_phone}}, Address: {{party1_address}}\nSecond Party: {{party2_name}}, S/o {{party2_father}}, CNIC {{party2_cnic}}, Phone {{party2_phone}}, Address: {{party2_address}}\n\nBusiness / Transaction Particulars:\nBusiness Name: {{business_name}} | Total Amount: PKR {{total_amount}} | Received: PKR {{amount_received}} | Balance: PKR {{remaining_balance}}\n\nTerms & Conditions:\n1. All financial terms, profit/markup, or fees are mutually agreed and subject to applicable laws of Pakistan.\n2. ...\n\nWitness 1: {{witness1_name}} (CNIC: {{witness1_cnic}})\nWitness 2: {{witness2_name}} (CNIC: {{witness2_cnic}})\n\nLegal Notice: Standard private draft for convenience only; not an official bank-issued document. Parties are responsible for independent verification prior to execution.`;

  const variants: PropertyTemplateVariant[] = [
    {
      id: `${id}::ur`,
      label: 'Standard Urdu Draft',
      label_ur: 'مکمل اردو مسودہ',
      language: 'ur',
      body_text: defaultUr,
      is_default: true,
    },
    {
      id: `${id}::en`,
      label: 'Standard English Draft',
      label_ur: 'مکمل انگریزی مسودہ',
      language: 'en',
      body_text: defaultEn,
      is_default: false,
    },
  ];

  const baseFields: FormField[] = [
    { id: `${id}_f1`, placeholder_key: 'execution_date', label: 'Execution Date', label_ur: 'تاریخِ تحریر', field_type: 'date', required: true, section_id: 'sec_meta', section_title: 'Document Details', section_title_ur: 'تفصیلاتِ دستاویز' },
    { id: `${id}_f2`, placeholder_key: 'execution_city', label: 'Place / City of Execution', label_ur: 'مقام / شہرِ تحریر', field_type: 'short_text', required: true, section_id: 'sec_meta', section_title: 'Document Details', section_title_ur: 'تفصیلاتِ دستاویز' },
    { id: `${id}_f3`, placeholder_key: 'jurisdiction_city', label: 'Jurisdiction City', label_ur: 'عدالتی دائرہ اختیار (شہر)', field_type: 'short_text', required: true, section_id: 'sec_meta', section_title: 'Document Details', section_title_ur: 'تفصیلاتِ دستاویز' },
    { id: `${id}_f4`, placeholder_key: 'party1_name', label: 'First Party Name', label_ur: 'فریقِ اول نام', field_type: 'name', required: true, section_id: 'sec_p1', section_title: 'First Party', section_title_ur: 'فریقِ اول' },
    { id: `${id}_f5`, placeholder_key: 'party1_father', label: 'First Party Father Name', label_ur: 'فریقِ اول ولدیت', field_type: 'father_name', required: true, section_id: 'sec_p1', section_title: 'First Party', section_title_ur: 'فریقِ اول' },
    { id: `${id}_f6`, placeholder_key: 'party1_cnic', label: 'First Party CNIC', label_ur: 'فریقِ اول شناختی کارڈ', field_type: 'cnic', required: true, section_id: 'sec_p1', section_title: 'First Party', section_title_ur: 'فریقِ اول' },
    { id: `${id}_f7`, placeholder_key: 'party1_phone', label: 'First Party Phone', label_ur: 'فریقِ اول فون', field_type: 'mobile', required: false, section_id: 'sec_p1', section_title: 'First Party', section_title_ur: 'فریقِ اول' },
    { id: `${id}_f8`, placeholder_key: 'party1_address', label: 'First Party Address', label_ur: 'فریقِ اول پتہ', field_type: 'address', required: true, section_id: 'sec_p1', section_title: 'First Party', section_title_ur: 'فریقِ اول' },
    { id: `${id}_f9`, placeholder_key: 'party2_name', label: 'Second Party Name', label_ur: 'فریقِ دوم نام', field_type: 'name', required: true, section_id: 'sec_p2', section_title: 'Second Party', section_title_ur: 'فریقِ دوم' },
    { id: `${id}_f10`, placeholder_key: 'party2_father', label: 'Second Party Father Name', label_ur: 'فریقِ دوم ولدیت', field_type: 'father_name', required: true, section_id: 'sec_p2', section_title: 'Second Party', section_title_ur: 'فریقِ دوم' },
    { id: `${id}_f11`, placeholder_key: 'party2_cnic', label: 'Second Party CNIC', label_ur: 'فریقِ دوم شناختی کارڈ', field_type: 'cnic', required: true, section_id: 'sec_p2', section_title: 'Second Party', section_title_ur: 'فریقِ دوم' },
    { id: `${id}_f12`, placeholder_key: 'party2_phone', label: 'Second Party Phone', label_ur: 'فریقِ دوم فون', field_type: 'mobile', required: false, section_id: 'sec_p2', section_title: 'Second Party', section_title_ur: 'فریقِ دوم' },
    { id: `${id}_f13`, placeholder_key: 'party2_address', label: 'Second Party Address', label_ur: 'فریقِ دوم پتہ', field_type: 'address', required: true, section_id: 'sec_p2', section_title: 'Second Party', section_title_ur: 'فریقِ دوم' },
    { id: `${id}_f14`, placeholder_key: 'business_name', label: 'Business / Entity Name', label_ur: 'کاروبار / ادارے کا نام', field_type: 'short_text', required: true, section_id: 'sec_biz', section_title: 'Business & Financial Terms', section_title_ur: 'کاروباری و مالیاتی تفصیلات' },
    { id: `${id}_f15`, placeholder_key: 'total_amount', label: 'Total Amount (PKR)', label_ur: 'کل رقم (روپے)', field_type: 'amount', required: false, section_id: 'sec_biz', section_title: 'Business & Financial Terms', section_title_ur: 'کاروباری و مالیاتی تفصیلات' },
    { id: `${id}_f16`, placeholder_key: 'amount_received', label: 'Amount Paid / Received (PKR)', label_ur: 'ادا / وصول شدہ رقم (روپے)', field_type: 'amount', required: false, section_id: 'sec_biz', section_title: 'Business & Financial Terms', section_title_ur: 'کاروباری و مالیاتی تفصیلات' },
    { id: `${id}_f17`, placeholder_key: 'remaining_balance', label: 'Remaining Balance (PKR)', label_ur: 'بقایا رقم (روپے)', field_type: 'amount', required: false, section_id: 'sec_biz', section_title: 'Business & Financial Terms', section_title_ur: 'کاروباری و مالیاتی تفصیلات' },
    { id: `${id}_f18`, placeholder_key: 'witness1_name', label: 'Witness 1 Name', label_ur: 'گواہ 1 نام', field_type: 'name', required: true, section_id: 'sec_w', section_title: 'Witnesses', section_title_ur: 'گواہان' },
    { id: `${id}_f19`, placeholder_key: 'witness1_cnic', label: 'Witness 1 CNIC', label_ur: 'گواہ 1 شناختی کارڈ', field_type: 'cnic', required: true, section_id: 'sec_w', section_title: 'Witnesses', section_title_ur: 'گواہان' },
    { id: `${id}_f20`, placeholder_key: 'witness2_name', label: 'Witness 2 Name', label_ur: 'گواہ 2 نام', field_type: 'name', required: true, section_id: 'sec_w', section_title: 'Witnesses', section_title_ur: 'گواہان' },
    { id: `${id}_f21`, placeholder_key: 'witness2_cnic', label: 'Witness 2 CNIC', label_ur: 'گواہ 2 شناختی کارڈ', field_type: 'cnic', required: true, section_id: 'sec_w', section_title: 'Witnesses', section_title_ur: 'گواہان' },
  ];

  return {
    id,
    category_id: 'cat-bank-business',
    subcategory_id: '',
    title: '',
    title_ur: '',
    description: '',
    description_ur: '',
    language: 'ur',
    version: 1,
    is_active: true,
    workflow_status: 'published',
    created_by_admin: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    allow_pdf_download: true,
    allow_print: true,
    allow_saved_documents: true,
    fixed_legal_text: defaultUr,
    body_template_ur: defaultUr,
    body_template_en: defaultEn,
    default_template_lang: 'ur',
    template_variants: variants,
    fields: baseFields,
    is_bank_business_module: true,
    bank_business_category_ids: ['bb-business'],
    bank_business_group: 'B',
    bank_business_doc_nature: 'private_agreement',
    serial_code: serial,
    display_order: nextOrder,
  };
};

export const BankBusinessAgreementManager: React.FC<BankBusinessAgreementManagerProps> = ({
  currentUser,
  lang,
  canWrite,
  onRefreshAll,
}) => {
  const isUrdu = lang === 'ur';
  const [tick, setTick] = useState(0);
  const [selectedSection, setSelectedSection] = useState<BankBusinessDocCategoryId | 'all'>('all');
  const [selectedGroup, setSelectedGroup] = useState<BankBusinessGroupCode | 'all'>('all');
  const [selectedNature, setSelectedNature] = useState<BankBusinessDocNature | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showBackupsPanel, setShowBackupsPanel] = useState(false);

  // Editor modal state
  const [editingTpl, setEditingTpl] = useState<LegalFormTemplate | null>(null);
  const [editorTab, setEditorTab] = useState<'general' | 'templates' | 'fields'>('general');
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);
  const [previewTpl, setPreviewTpl] = useState<LegalFormTemplate | null>(null);
  const [previewLang, setPreviewLang] = useState<'ur' | 'en'>('ur');

  const allBankBusinessTemplates = useMemo(() => {
    void tick;
    const all = StorageService.getLegalTemplates('cat-bank-business');
    return [...all].sort((a, b) => {
      const oa = a.display_order ?? 9999;
      const ob = b.display_order ?? 9999;
      if (oa !== ob) return oa - ob;
      return (a.title || '').localeCompare(b.title || '');
    });
  }, [tick]);

  const backups: BankBusinessModuleBackupSnapshot[] = useMemo(() => {
    void tick;
    return StorageService.getBankBusinessModuleBackups();
  }, [tick]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allBankBusinessTemplates.filter((tpl) => {
      if (selectedSection !== 'all') {
        const cats = getTemplateBankBusinessCategoryIds(tpl);
        if (!cats.includes(selectedSection)) return false;
      }
      if (selectedGroup !== 'all' && tpl.bank_business_group !== selectedGroup) {
        return false;
      }
      if (selectedNature !== 'all' && (tpl.bank_business_doc_nature || 'private_agreement') !== selectedNature) {
        return false;
      }
      if (statusFilter === 'active' && !tpl.is_active) return false;
      if (statusFilter === 'inactive' && tpl.is_active) return false;
      if (q) {
        const hay = `${tpl.title} ${tpl.title_ur} ${tpl.serial_code || ''} ${tpl.id} ${tpl.description} ${tpl.description_ur}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allBankBusinessTemplates, selectedSection, selectedGroup, selectedNature, statusFilter, search]);

  const countsBySection = useMemo(() => {
    const map: Record<string, number> = {};
    BANK_BUSINESS_DOC_CATEGORIES.forEach((c) => {
      map[c.id] = allBankBusinessTemplates.filter((t) =>
        getTemplateBankBusinessCategoryIds(t).includes(c.id)
      ).length;
    });
    return map;
  }, [allBankBusinessTemplates]);

  const showToast = (ok: boolean, text: string) => {
    setNotice({ ok, text });
    setTimeout(() => setNotice(null), 4500);
  };

  const openEditor = (tpl?: LegalFormTemplate) => {
    if (!canWrite) return;
    if (tpl && isProtectedSystemTemplate(tpl)) {
      showToast(
        false,
        isUrdu
          ? 'محفوظ سسٹم ٹیمپلیٹ کو یہاں تبدیل یا حذف نہیں کیا جا سکتا۔'
          : 'Protected system template cannot be modified or deleted.'
      );
      return;
    }
    if (tpl) {
      const variants = getTemplateVariants(tpl);
      setEditingTpl({
        ...JSON.parse(JSON.stringify(tpl)),
        bank_business_category_ids: getTemplateBankBusinessCategoryIds(tpl),
        bank_business_doc_nature: tpl.bank_business_doc_nature || 'private_agreement',
        template_variants: variants,
      });
    } else {
      const nextOrder =
        allBankBusinessTemplates.reduce((max, t) => Math.max(max, t.display_order || 0), 90) + 1;
      setEditingTpl(buildBlankBankBusinessAgreement(nextOrder));
    }
    setEditorTab('general');
    setActiveVariantIdx(0);
  };

  const handleSaveEditor = () => {
    if (!editingTpl || !canWrite) return;
    if (!editingTpl.title.trim() || !editingTpl.title_ur.trim()) {
      showToast(
        false,
        isUrdu
          ? 'اردو اور انگریزی دونوں عنوانات درج کرنا لازمی ہے۔'
          : 'Both Urdu and English document titles are required.'
      );
      return;
    }
    if (!editingTpl.bank_business_category_ids || editingTpl.bank_business_category_ids.length === 0) {
      showToast(
        false,
        isUrdu
          ? 'کم از کم ایک سیکشن منتخب کریں۔'
          : 'Select at least one Banking & Business Section.'
      );
      return;
    }
    const res = StorageService.saveBankBusinessAgreementAdmin(editingTpl, currentUser);
    if (!res.success) {
      showToast(false, res.error || 'Unable to save document.');
      return;
    }
    setEditingTpl(null);
    setTick((t) => t + 1);
    onRefreshAll();
    showToast(
      true,
      isUrdu
        ? `"${res.template?.title_ur}" کامیابی سے محفوظ ہو گیا۔`
        : `Saved "${res.template?.title}" successfully.`
    );
  };

  const handleToggleActive = (tpl: LegalFormTemplate) => {
    if (!canWrite) return;
    const res = StorageService.toggleBankBusinessAgreementStatusAdmin(tpl.id, !tpl.is_active, currentUser);
    if (!res.success) {
      showToast(false, res.error || 'Action denied.');
      return;
    }
    setTick((t) => t + 1);
    onRefreshAll();
    showToast(
      true,
      !tpl.is_active
        ? isUrdu
          ? `"${tpl.title_ur}" فعال (Active) کر دیا گیا۔`
          : `Activated "${tpl.title}".`
        : isUrdu
        ? `"${tpl.title_ur}" غیر فعال (Inactive) کر دیا گیا۔`
        : `Deactivated "${tpl.title}".`
    );
  };

  const handleDelete = (tpl: LegalFormTemplate) => {
    if (!canWrite) return;
    const res = StorageService.deleteBankBusinessAgreementAdmin(tpl.id, currentUser);
    setConfirmDeleteId(null);
    if (!res.success) {
      showToast(false, res.error || 'Cannot delete template.');
      return;
    }
    setTick((t) => t + 1);
    onRefreshAll();
    showToast(
      true,
      isUrdu ? `"${tpl.title_ur}" حذف کر دیا گیا۔` : `Deleted "${tpl.title}".`
    );
  };

  const handleCreateManualBackup = () => {
    if (!canWrite) return;
    const snap = StorageService.createBankBusinessModuleBackup(
      'Manual Admin Snapshot (Category 8 Banking & Business)',
      currentUser.full_name || 'Admin'
    );
    setTick((t) => t + 1);
    showToast(
      true,
      isUrdu
        ? `بیک اپ محفوظ ہو گیا (${snap.template_count} دستاویزات)۔`
        : `Backup snapshot created (${snap.template_count} documents).`
    );
  };

  const handleRestoreBackup = (backupId: string) => {
    if (!canWrite) return;
    const res = StorageService.restoreBankBusinessModuleBackup(backupId, currentUser);
    if (!res.success) {
      showToast(false, res.error || 'Restore failed.');
      return;
    }
    setTick((t) => t + 1);
    onRefreshAll();
    showToast(
      true,
      isUrdu
        ? `بیک اپ بحال ہو گیا (${res.restoredCount} دستاویزات)۔`
        : `Restored snapshot (${res.restoredCount} documents).`
    );
  };

  const handleReseedMissing = () => {
    if (!canWrite) return;
    const res = StorageService.seedBankBusinessDocumentationModule({
      createBackupFirst: true,
      actingUser: currentUser,
    });
    setTick((t) => t + 1);
    onRefreshAll();
    showToast(
      true,
      isUrdu
        ? `سنک مکمل: ${res.inserted} دستاویزات بحال ہوئیں، ${res.skippedDuplicates} پہلے سے موجود (محفوظ) رہیں۔`
        : `Sync complete: ${res.inserted} missing documents restored, ${res.skippedDuplicates} existing preserved.`
    );
  };

  const activeCount = allBankBusinessTemplates.filter((t) => t.is_active).length;
  const bilingualCount = allBankBusinessTemplates.filter((t) => getTemplateVariants(t).length >= 2).length;

  return (
    <div className="space-y-5">
      {/* Header Strip */}
      <div className="rounded-2xl bg-emerald-950 text-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-emerald-900">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-300">
            <Landmark className="w-4 h-4" />
            <span>
              {isUrdu
                ? 'کیٹیگری 8 — بینکنگ اور کاروباری دستاویزات مینجمنٹ ماڈیول'
                : 'CATEGORY 8 — BANKING & BUSINESS DOCUMENTATION MODULE'}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold">
            {isUrdu
              ? '90 مکمل دو لسانی (اردو / انگریزی) بینکنگ، کاروبار، کمرشل، ادائیگی و حلف نامہ دستاویزات'
              : '90 Bilingual (Urdu / English) Banking, Business, Commercial, Payment & Affidavit Documents'}
          </h3>
          <p className="text-xs text-emerald-100/90 max-w-3xl">
            {isUrdu
              ? 'بغیر کسی ذیلی کیٹیگری کے 5 سیکشنز (A–E)، صارف کی بینک درخواستوں اور نجی معاہدوں کی واضح تفریق، مکمل اردو RTL و انگریزی LTR ٹیمپلیٹس، ڈائنامک فیلڈ بلڈر اور بیک اپ بحالی۔ دیگر تمام کیٹیگریز اور پیکجز مکمل محفوظ ہیں۔'
              : 'Manage all Category 8 documents directly with zero subcategories, clear separation between customer bank applications and private agreements, multi-variant Urdu RTL & English LTR wording, dynamic fields, and instant backup/restore.'}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2 shrink-0">
          {canWrite && (
            <>
              <button
                type="button"
                onClick={() => setShowBackupsPanel((p) => !p)}
                className="px-3 h-9 rounded-xl bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  {isUrdu ? `بیک اپ (${backups.length})` : `Backups (${backups.length})`}
                </span>
              </button>
              <button
                type="button"
                onClick={handleReseedMissing}
                className="px-3 h-9 rounded-xl bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                <span>{isUrdu ? '90 دستاویزات تصدیق/سنک' : 'Verify 90 Seed'}</span>
              </button>
              <button
                type="button"
                onClick={() => openEditor()}
                className="px-3.5 h-9 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{isUrdu ? 'نئی دستاویز' : 'New Document'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Notice Banner */}
      {notice && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 ${
            notice.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-700 text-rose-900 dark:text-rose-200'
          }`}
        >
          <span>{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} className="opacity-70 hover:opacity-100">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {isUrdu ? 'کل کیٹیگری 8 دستاویزات' : 'Total Cat 8 Documents'}
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {allBankBusinessTemplates.length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {isUrdu ? 'فعال و شائع شدہ' : 'Active & Published'}
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
            {activeCount}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {isUrdu ? 'دو لسانی (اردو + انگریزی)' : 'Bilingual (UR + EN)'}
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-700 dark:text-amber-400 mt-1">
            {bilingualCount}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            {isUrdu ? 'سیکشنز (بغیر ذیلی زمرہ)' : 'Sections (0 Subcategories)'}
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {BANK_BUSINESS_DOC_CATEGORIES.length}
          </div>
        </div>
      </div>

      {/* Backups Panel */}
      {showBackupsPanel && (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-900 dark:text-white">
              <History className="w-4 h-4 text-emerald-700 dark:text-amber-400" />
              <span>
                {isUrdu
                  ? 'کیٹیگری 8 خودکار و دستی بیک اپ اسنیپ شاٹس'
                  : 'Category 8 Automatic & Manual Backup Snapshots'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCreateManualBackup}
              className="px-3 h-8 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'ابھی بیک اپ بنائیں' : 'Create Backup Now'}</span>
            </button>
          </div>
          {backups.length === 0 ? (
            <p className="text-xs text-slate-500">
              {isUrdu ? 'کوئی بیک اپ دستیاب نہیں۔' : 'No backups saved yet.'}
            </p>
          ) : (
            <div className="space-y-2">
              {backups.map((b) => (
                <div
                  key={b.id}
                  className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 flex-wrap text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{b.reason}</div>
                    <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                      {new Date(b.created_at).toLocaleString()} · {b.template_count} docs · {b.created_by}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRestoreBackup(b.id)}
                    className="px-3 h-8 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'بحال کریں' : 'Restore'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5 Sections Filter Grid (NO Subcategories) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <button
          type="button"
          onClick={() => setSelectedSection('all')}
          className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
            selectedSection === 'all'
              ? 'bg-emerald-900 text-white border-emerald-800 shadow-xs'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-emerald-500'
          }`}
        >
          <div className="text-xs font-extrabold">{isUrdu ? 'تمام 5 سیکشنز' : 'All 5 Sections'}</div>
          <div className="text-[11px] font-mono tabular-nums opacity-80 mt-0.5">
            {allBankBusinessTemplates.length} {isUrdu ? 'فائلیں' : 'Docs'}
          </div>
        </button>

        {BANK_BUSINESS_DOC_CATEGORIES.map((cat) => {
          const active = selectedSection === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedSection(cat.id)}
              className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-900 text-white border-emerald-800 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-emerald-500'
              }`}
            >
              <div className="text-xs font-extrabold truncate">
                {cat.orderNumber}. {isUrdu ? cat.shortName_ur : cat.shortName}
              </div>
              <div className="text-[11px] font-mono tabular-nums opacity-80 mt-0.5">
                {countsBySection[cat.id] || 0} {isUrdu ? 'دستاویزات' : 'Docs'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Search, Group, Document Nature & Status Filter Bar */}
      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isUrdu
                ? 'دستاویز کا اردو یا انگریزی نام، سیریل کوڈ (BB-A01) تلاش کریں...'
                : 'Search document by Urdu/English title or serial code (BB-A01)...'
            }
            className="w-full h-9 ps-9 pe-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
          />
        </div>
        <select
          value={selectedGroup}
          onChange={(e) => setSelectedGroup(e.target.value as BankBusinessGroupCode | 'all')}
          className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
        >
          <option value="all">{isUrdu ? 'تمام گروپس (A–E)' : 'All Groups (A–E)'}</option>
          {GROUP_CODES.map((code) => (
            <option key={code} value={code}>
              {code}. {isUrdu ? BANK_BUSINESS_AGREEMENT_GROUPS[code].name_ur : BANK_BUSINESS_AGREEMENT_GROUPS[code].name}
            </option>
          ))}
        </select>
        <select
          value={selectedNature}
          onChange={(e) => setSelectedNature(e.target.value as BankBusinessDocNature | 'all')}
          className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
        >
          <option value="all">{isUrdu ? 'تمام اقسامِ قانونی نوعیت' : 'All Document Natures'}</option>
          <option value="bank_application">{isUrdu ? 'صارف بینک درخواست' : 'Customer Bank Application'}</option>
          <option value="private_agreement">{isUrdu ? 'نجی معاہدہ' : 'Private Agreement'}</option>
          <option value="affidavit_declaration">{isUrdu ? 'بیانِ حلفی / اقرارنامہ' : 'Affidavit / Declaration'}</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
          className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
        >
          <option value="all">{isUrdu ? 'تمام اسٹیٹس' : 'All Statuses'}</option>
          <option value="active">{isUrdu ? 'صرف فعال' : 'Active Only'}</option>
          <option value="inactive">{isUrdu ? 'صرف غیر فعال' : 'Inactive Only'}</option>
        </select>
      </div>

      {/* Documents Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="py-3 px-3 font-bold text-start">{isUrdu ? 'ترتیب / کوڈ' : 'Order / Code'}</th>
                <th className="py-3 px-3 font-bold text-start">{isUrdu ? 'دستاویز (اردو و انگریزی)' : 'Document (UR & EN)'}</th>
                <th className="py-3 px-3 font-bold text-start">{isUrdu ? 'سیکشن و نوعیت' : 'Section & Nature'}</th>
                <th className="py-3 px-3 font-bold text-start">{isUrdu ? 'ٹیمپلیٹس و فیلڈز' : 'Templates & Fields'}</th>
                <th className="py-3 px-3 font-bold text-start">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                <th className="py-3 px-3 font-bold text-end">{isUrdu ? 'انتظام' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredList.map((tpl, idx) => {
                const isProtected = isProtectedSystemTemplate(tpl);
                const assignedCats = getTemplateBankBusinessCategoryIds(tpl);
                const variants = getTemplateVariants(tpl);
                const nature: BankBusinessDocNature = tpl.bank_business_doc_nature || 'private_agreement';
                const natureMeta = DOC_NATURE_LABELS[nature];
                return (
                  <tr key={tpl.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap text-slate-600 dark:text-slate-300">
                      <div className="font-bold text-slate-900 dark:text-white">
                        #{tpl.display_order ?? idx + 1}
                      </div>
                      <div className="text-[10px] text-emerald-700 dark:text-emerald-400">
                        {tpl.serial_code || tpl.id.slice(0, 12)}
                      </div>
                    </td>
                    <td className="py-3 px-3 min-w-[230px]">
                      <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                        {isProtected && (
                          <span title="Protected System Template">
                            <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          </span>
                        )}
                        <span>{tpl.title_ur}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">{tpl.title}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex flex-wrap gap-1 max-w-[250px]">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${natureMeta.badgeClass}`}>
                          {isUrdu ? natureMeta.ur : natureMeta.en}
                        </span>
                        {assignedCats.map((cid) => {
                          const meta = BANK_BUSINESS_DOC_CATEGORIES.find((c) => c.id === cid);
                          if (!meta) return null;
                          return (
                            <span
                              key={cid}
                              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-700 dark:text-slate-300"
                            >
                              {isUrdu ? meta.shortName_ur : meta.shortName}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap">
                      <div className="text-slate-800 dark:text-slate-200 font-bold">
                        {variants.map((v) => v.language.toUpperCase()).join(' + ')} ({variants.length})
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {tpl.fields.length} {isUrdu ? 'فیلڈز' : 'fields'} ·{' '}
                        {tpl.fields.filter((f) => f.required).length} {isUrdu ? 'لازمی' : 'req'}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          tpl.is_active
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {tpl.is_active ? (isUrdu ? 'فعال' : 'Active') : isUrdu ? 'غیر فعال' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewTpl(tpl);
                            setPreviewLang(tpl.default_template_lang || tpl.language || 'ur');
                          }}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                          title={isUrdu ? 'مسودہ دیکھیں' : 'Preview Wording'}
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {canWrite && !isProtected && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditor(tpl)}
                              className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 cursor-pointer"
                              title={isUrdu ? 'ترمیم کریں' : 'Edit Document'}
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleActive(tpl)}
                              className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 cursor-pointer"
                              title={tpl.is_active ? 'Deactivate' : 'Activate'}
                            >
                              {tpl.is_active ? (
                                <ToggleRight className="w-3.5 h-3.5" />
                              ) : (
                                <ToggleLeft className="w-3.5 h-3.5" />
                              )}
                            </button>
                            {confirmDeleteId === tpl.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(tpl)}
                                  className="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                                >
                                  {isUrdu ? 'حذف' : 'Confirm'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="p-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(tpl.id)}
                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 cursor-pointer"
                                title={isUrdu ? 'حذف کریں' : 'Delete'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview Modal */}
      {previewTpl && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[88vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden shadow-xl">
            <div className="px-5 py-3.5 bg-emerald-950 text-white flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-extrabold truncate">{previewTpl.title_ur}</div>
                <div className="text-xs text-emerald-200 truncate">{previewTpl.title}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewLang('ur')}
                  className={`px-3 h-8 rounded-lg text-xs font-bold cursor-pointer ${
                    previewLang === 'ur' ? 'bg-amber-400 text-slate-950' : 'bg-emerald-900 text-emerald-100'
                  }`}
                >
                  اردو
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLang('en')}
                  className={`px-3 h-8 rounded-lg text-xs font-bold cursor-pointer ${
                    previewLang === 'en' ? 'bg-amber-400 text-slate-950' : 'bg-emerald-900 text-emerald-100'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTpl(null)}
                  className="p-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div
              dir={previewLang === 'ur' ? 'rtl' : 'ltr'}
              className={`p-5 overflow-y-auto whitespace-pre-wrap text-xs leading-relaxed text-slate-900 dark:text-slate-100 ${
                previewLang === 'ur' ? 'font-urdu' : 'font-serif'
              }`}
            >
              {previewLang === 'ur'
                ? previewTpl.body_template_ur ||
                  getTemplateVariants(previewTpl).find((v) => v.language === 'ur')?.body_text ||
                  previewTpl.fixed_legal_text
                : previewTpl.body_template_en ||
                  getTemplateVariants(previewTpl).find((v) => v.language === 'en')?.body_text ||
                  previewTpl.fixed_legal_text}
            </div>
          </div>
        </div>
      )}

      {/* Full Admin Create / Edit Category 8 Document Modal */}
      {editingTpl && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-emerald-950 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <h4 className="text-sm font-extrabold truncate">
                    {editingTpl.title_ur || (isUrdu ? 'نئی بینکنگ / کاروباری دستاویز' : 'New Banking & Business Document')}
                  </h4>
                  <p className="text-[11px] text-emerald-200 font-mono">
                    ID: {editingTpl.id} · {editingTpl.serial_code || 'BB'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingTpl(null)}
                className="p-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Sub-Tabs */}
            <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
              {(
                [
                  { id: 'general', labelUr: '1. عمومی تفصیل و 5 سیکشنز', labelEn: '1. Details & 5 Sections' },
                  { id: 'templates', labelUr: '2. اردو و انگریزی ٹیمپلیٹس', labelEn: '2. Urdu & English Templates' },
                  { id: 'fields', labelUr: `3. ڈائنامک فیلڈز (${editingTpl.fields.length})`, labelEn: `3. Dynamic Fields (${editingTpl.fields.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setEditorTab(tab.id)}
                  className={`px-3.5 h-8 rounded-lg text-xs font-bold cursor-pointer ${
                    editorTab === tab.id
                      ? 'bg-emerald-800 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {isUrdu ? tab.labelUr : tab.labelEn}
                </button>
              ))}
            </div>

            {/* Modal Content */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {editorTab === 'general' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {isUrdu ? 'اردو عنوان *' : 'Urdu Title *'}
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={editingTpl.title_ur}
                        onChange={(e) => setEditingTpl({ ...editingTpl, title_ur: e.target.value })}
                        className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-urdu"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {isUrdu ? 'انگریزی عنوان *' : 'English Title *'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={editingTpl.title}
                        onChange={(e) => setEditingTpl({ ...editingTpl, title: e.target.value })}
                        className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {isUrdu ? 'اردو تفصیل' : 'Urdu Description'}
                      </label>
                      <textarea
                        rows={2}
                        dir="rtl"
                        value={editingTpl.description_ur}
                        onChange={(e) => setEditingTpl({ ...editingTpl, description_ur: e.target.value })}
                        className="w-full p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-urdu"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                        {isUrdu ? 'انگریزی تفصیل' : 'English Description'}
                      </label>
                      <textarea
                        rows={2}
                        dir="ltr"
                        value={editingTpl.description}
                        onChange={(e) => setEditingTpl({ ...editingTpl, description: e.target.value })}
                        className="w-full p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                      />
                    </div>
                  </div>

                  {/* Multi-Section Assignment (5 Sections — Zero Subcategories) */}
                  <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-2.5">
                    <div className="text-xs font-extrabold text-emerald-950 dark:text-emerald-200">
                      {isUrdu
                        ? 'کیٹیگری 8 سیکشنز تفویض کریں (بغیر کسی ذیلی زمرہ کے):'
                        : 'Assign to Category 8 Sections (Zero Subcategories):'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {BANK_BUSINESS_DOC_CATEGORIES.map((cat) => {
                        const checked = (editingTpl.bank_business_category_ids || []).includes(cat.id);
                        return (
                          <label
                            key={cat.id}
                            className={`p-2.5 rounded-lg border flex items-center gap-2.5 cursor-pointer text-xs ${
                              checked
                                ? 'bg-white dark:bg-slate-900 border-emerald-600 font-bold text-emerald-900 dark:text-emerald-200'
                                : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const cur = new Set(editingTpl.bank_business_category_ids || []);
                                if (e.target.checked) cur.add(cat.id);
                                else cur.delete(cat.id);
                                setEditingTpl({
                                  ...editingTpl,
                                  bank_business_category_ids: Array.from(cur),
                                });
                              }}
                              className="accent-emerald-700"
                            />
                            <span>
                              {cat.orderNumber}. {isUrdu ? `${cat.name_ur} (${cat.shortName})` : `${cat.name} (${cat.shortName_ur})`}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Serial Code, Order, Group, Document Nature, Default Language, Status */}
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        {isUrdu ? 'سیریل کوڈ' : 'Serial Code'}
                      </label>
                      <input
                        type="text"
                        value={editingTpl.serial_code || ''}
                        onChange={(e) => setEditingTpl({ ...editingTpl, serial_code: e.target.value })}
                        placeholder="BB-A01"
                        className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        {isUrdu ? 'ڈسپلے آرڈر' : 'Display Order'}
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={editingTpl.display_order ?? 1}
                        onChange={(e) =>
                          setEditingTpl({ ...editingTpl, display_order: Number(e.target.value) || 1 })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        {isUrdu ? 'گروپ (A–E)' : 'Group (A–E)'}
                      </label>
                      <select
                        value={editingTpl.bank_business_group || 'A'}
                        onChange={(e) =>
                          setEditingTpl({
                            ...editingTpl,
                            bank_business_group: e.target.value as BankBusinessGroupCode,
                          })
                        }
                        className="w-full h-9 px-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                      >
                        {GROUP_CODES.map((c) => (
                          <option key={c} value={c}>
                            {c}. {isUrdu ? BANK_BUSINESS_AGREEMENT_GROUPS[c].name_ur : BANK_BUSINESS_AGREEMENT_GROUPS[c].name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        {isUrdu ? 'قانونی نوعیت' : 'Document Nature'}
                      </label>
                      <select
                        value={editingTpl.bank_business_doc_nature || 'private_agreement'}
                        onChange={(e) =>
                          setEditingTpl({
                            ...editingTpl,
                            bank_business_doc_nature: e.target.value as BankBusinessDocNature,
                          })
                        }
                        className="w-full h-9 px-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                      >
                        <option value="bank_application">{isUrdu ? 'صارف بینک درخواست' : 'Customer Application'}</option>
                        <option value="private_agreement">{isUrdu ? 'نجی معاہدہ' : 'Private Agreement'}</option>
                        <option value="affidavit_declaration">{isUrdu ? 'بیانِ حلفی' : 'Affidavit'}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        {isUrdu ? 'ڈیفالٹ زبان' : 'Default Lang'}
                      </label>
                      <select
                        value={editingTpl.default_template_lang || editingTpl.language || 'ur'}
                        onChange={(e) => {
                          const nextLang = e.target.value as 'ur' | 'en';
                          const updatedVars = (editingTpl.template_variants || []).map((v) => ({
                            ...v,
                            is_default: v.language === nextLang,
                          }));
                          setEditingTpl({
                            ...editingTpl,
                            default_template_lang: nextLang,
                            language: nextLang,
                            template_variants: updatedVars,
                          });
                        }}
                        className="w-full h-9 px-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                      >
                        <option value="ur">Urdu (اردو)</option>
                        <option value="en">English</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        {isUrdu ? 'اسٹیٹس' : 'Status'}
                      </label>
                      <select
                        value={editingTpl.is_active ? 'active' : 'inactive'}
                        onChange={(e) =>
                          setEditingTpl({
                            ...editingTpl,
                            is_active: e.target.value === 'active',
                            workflow_status: e.target.value === 'active' ? 'published' : 'archived',
                          })
                        }
                        className="w-full h-9 px-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                      >
                        <option value="active">{isUrdu ? 'فعال (Published)' : 'Active (Published)'}</option>
                        <option value="inactive">{isUrdu ? 'غیر فعال (Inactive)' : 'Inactive (Hidden)'}</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {editorTab === 'templates' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center flex-wrap gap-1.5">
                      {(editingTpl.template_variants || []).map((variant, vIdx) => (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => setActiveVariantIdx(vIdx)}
                          className={`px-3 h-8 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                            activeVariantIdx === vIdx
                              ? 'bg-emerald-800 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {variant.is_default && <Star className="w-3 h-3 text-amber-400 fill-amber-400" />}
                          <span>
                            {variant.language.toUpperCase()} · {isUrdu ? variant.label_ur : variant.label}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const vars = [...(editingTpl.template_variants || [])];
                          vars.push({
                            id: `${editingTpl.id}::ur-${Date.now()}`,
                            label: `Urdu Variant ${vars.length + 1}`,
                            label_ur: `اردو ٹیمپلیٹ ${vars.length + 1}`,
                            language: 'ur',
                            body_text: vars.find((v) => v.language === 'ur')?.body_text || '',
                            is_default: false,
                          });
                          setEditingTpl({ ...editingTpl, template_variants: vars });
                          setActiveVariantIdx(vars.length - 1);
                        }}
                        className="px-2.5 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isUrdu ? '+ اردو ٹیمپلیٹ' : '+ Urdu Variant'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const vars = [...(editingTpl.template_variants || [])];
                          vars.push({
                            id: `${editingTpl.id}::en-${Date.now()}`,
                            label: `English Variant ${vars.length + 1}`,
                            label_ur: `انگریزی ٹیمپلیٹ ${vars.length + 1}`,
                            language: 'en',
                            body_text: vars.find((v) => v.language === 'en')?.body_text || '',
                            is_default: false,
                          });
                          setEditingTpl({ ...editingTpl, template_variants: vars });
                          setActiveVariantIdx(vars.length - 1);
                        }}
                        className="px-2.5 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-700 text-amber-900 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isUrdu ? '+ انگریزی ٹیمپلیٹ' : '+ English Variant'}</span>
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const vars = editingTpl.template_variants || [];
                    const currentVar = vars[activeVariantIdx] || vars[0];
                    if (!currentVar) return null;
                    const updateCurrent = (patch: Partial<PropertyTemplateVariant>) => {
                      const nextVars = vars.map((v, idx) =>
                        idx === activeVariantIdx ? { ...v, ...patch } : v
                      );
                      setEditingTpl({ ...editingTpl, template_variants: nextVars });
                    };
                    return (
                      <div className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                          <div>
                            <label className="block text-[11px] font-bold mb-1">Variant Label (EN)</label>
                            <input
                              type="text"
                              value={currentVar.label}
                              onChange={(e) => updateCurrent({ label: e.target.value })}
                              className="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1">ٹیمپلیٹ نام (UR)</label>
                            <input
                              type="text"
                              dir="rtl"
                              value={currentVar.label_ur}
                              onChange={(e) => updateCurrent({ label_ur: e.target.value })}
                              className="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-urdu"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold mb-1">Language</label>
                            <select
                              value={currentVar.language}
                              onChange={(e) => updateCurrent({ language: e.target.value as 'ur' | 'en' })}
                              className="w-full h-8 px-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                            >
                              <option value="ur">Urdu (RTL)</option>
                              <option value="en">English (LTR)</option>
                            </select>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                const nextVars = vars.map((v, idx) => ({
                                  ...v,
                                  is_default: idx === activeVariantIdx,
                                }));
                                setEditingTpl({
                                  ...editingTpl,
                                  default_template_lang: currentVar.language,
                                  language: currentVar.language,
                                  template_variants: nextVars,
                                });
                              }}
                              className={`flex-1 h-8 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer ${
                                currentVar.is_default
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              <Star className="w-3.5 h-3.5" />
                              <span>{currentVar.is_default ? 'Default' : 'Set Default'}</span>
                            </button>
                            {vars.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const nextVars = vars.filter((_, idx) => idx !== activeVariantIdx);
                                  if (!nextVars.some((v) => v.is_default) && nextVars[0]) {
                                    nextVars[0].is_default = true;
                                  }
                                  setEditingTpl({ ...editingTpl, template_variants: nextVars });
                                  setActiveVariantIdx(0);
                                }}
                                className="p-2 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 cursor-pointer"
                                title="Remove Variant"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                            {currentVar.language === 'ur'
                              ? 'مکمل قانونی عبارت (اردو — {{placeholder_key}} استعمال کریں)'
                              : 'Complete Legal Wording (English — use {{placeholder_key}} placeholders)'}
                          </label>
                          <textarea
                            rows={14}
                            dir={currentVar.language === 'ur' ? 'rtl' : 'ltr'}
                            value={currentVar.body_text}
                            onChange={(e) => updateCurrent({ body_text: e.target.value })}
                            className={`w-full p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs leading-relaxed ${
                              currentVar.language === 'ur' ? 'font-urdu' : 'font-mono'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {editorTab === 'fields' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      {isUrdu
                        ? 'ڈائنامک فارم فیلڈز اور لازمی/اختیاری ترتیبات (بغیر کوڈ تبدیل کیے):'
                        : 'Configure Dynamic Form Fields & Required / Optional Validation (No Code Changes):'}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const n = editingTpl.fields.length + 1;
                        const newField: FormField = {
                          id: `${editingTpl.id}_custom_${Date.now()}`,
                          placeholder_key: `custom_field_${n}`,
                          label: `Custom Field ${n}`,
                          label_ur: `اضافی خانہ ${n}`,
                          field_type: 'short_text',
                          required: false,
                          section_id: 'sec_custom',
                          section_title: 'Additional Particulars',
                          section_title_ur: 'اضافی تفصیلات',
                        };
                        setEditingTpl({ ...editingTpl, fields: [...editingTpl.fields, newField] });
                      }}
                      className="px-3 h-8 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'نیا فیلڈ شامل کریں' : 'Add Dynamic Field'}</span>
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[420px] overflow-y-auto pe-1">
                    {editingTpl.fields.map((fld, fIdx) => (
                      <div
                        key={fld.id}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs"
                      >
                        <input
                          type="text"
                          value={fld.placeholder_key}
                          onChange={(e) => {
                            const next = [...editingTpl.fields];
                            next[fIdx] = { ...fld, placeholder_key: e.target.value };
                            setEditingTpl({ ...editingTpl, fields: next });
                          }}
                          placeholder="placeholder_key"
                          className="sm:col-span-3 h-8 px-2 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-[11px]"
                        />
                        <input
                          type="text"
                          value={fld.label}
                          onChange={(e) => {
                            const next = [...editingTpl.fields];
                            next[fIdx] = { ...fld, label: e.target.value };
                            setEditingTpl({ ...editingTpl, fields: next });
                          }}
                          placeholder="English Label"
                          className="sm:col-span-3 h-8 px-2 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-[11px]"
                        />
                        <input
                          type="text"
                          dir="rtl"
                          value={fld.label_ur}
                          onChange={(e) => {
                            const next = [...editingTpl.fields];
                            next[fIdx] = { ...fld, label_ur: e.target.value };
                            setEditingTpl({ ...editingTpl, fields: next });
                          }}
                          placeholder="اردو نام"
                          className="sm:col-span-3 h-8 px-2 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-urdu text-[11px]"
                        />
                        <select
                          value={fld.field_type}
                          onChange={(e) => {
                            const next = [...editingTpl.fields];
                            next[fIdx] = { ...fld, field_type: e.target.value as FormFieldType };
                            setEditingTpl({ ...editingTpl, fields: next });
                          }}
                          className="sm:col-span-1 h-8 px-1 rounded bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-[10px]"
                        >
                          {FIELD_TYPES.map((ft) => (
                            <option key={ft} value={ft}>
                              {ft}
                            </option>
                          ))}
                        </select>
                        <div className="sm:col-span-2 flex items-center justify-end gap-2">
                          <label className="inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={fld.required}
                              onChange={(e) => {
                                const next = [...editingTpl.fields];
                                next[fIdx] = { ...fld, required: e.target.checked };
                                setEditingTpl({ ...editingTpl, fields: next });
                              }}
                              className="accent-emerald-700"
                            />
                            <span>{isUrdu ? 'لازمی' : 'Req'}</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const next = editingTpl.fields.filter((_, i) => i !== fIdx);
                              setEditingTpl({ ...editingTpl, fields: next });
                            }}
                            className="p-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                            title="Remove Field"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-emerald-700" />
                <span>
                  {isUrdu
                    ? 'محفوظ کرنے پر یہ دستاویز کیٹیگری 8 میں فوری دستیاب ہو جائے گی۔'
                    : 'Saving publishes immediately into Category 8 and respects Vendor package permissions.'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTpl(null)}
                  className="px-4 h-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {isUrdu ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditor}
                  className="px-4 h-9 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{isUrdu ? 'محفوظ و شائع کریں' : 'Save & Publish'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
