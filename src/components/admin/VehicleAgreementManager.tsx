import React, { useMemo, useState } from 'react';
import {
  FormField,
  FormFieldType,
  LegalFormTemplate,
  PropertyTemplateVariant,
  User,
  VehicleAgreementGroupCode,
  VehicleDocCategoryId,
  VehicleModuleBackupSnapshot,
} from '../../types';
import { StorageService } from '../../services/storage';
import {
  VEHICLE_AGREEMENT_GROUPS,
  VEHICLE_DOC_CATEGORIES,
  getTemplateVehicleCategoryIds,
} from '../../data/vehicleCategories';
import {
  getTemplateVariants,
  isProtectedSystemTemplate,
} from '../../data/propertyCategories';
import {
  Car,
  Database,
  Edit,
  Eye,
  FileText,
  History,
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

interface VehicleAgreementManagerProps {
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

const GROUP_CODES: VehicleAgreementGroupCode[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];

const buildBlankVehicleAgreement = (nextOrder: number): LegalFormTemplate => {
  const id = `tpl-vm-custom-${Date.now()}`;
  const serial = `VM-C${String(nextOrder).padStart(2, '0')}`;
  const defaultUr = `بسم اللہ الرحمن الرحیم\nمعاہدہ گاڑی\nمورخہ: {{execution_date}} | بمقام: {{execution_city}}\n\nفریقِ اول: {{party1_name}} ولد {{party1_father}} شناختی کارڈ {{party1_cnic}} فون {{party1_phone}} پتہ {{party1_address}}\nفریقِ دوم: {{party2_name}} ولد {{party2_father}} شناختی کارڈ {{party2_cnic}} فون {{party2_phone}} پتہ {{party2_address}}\n\nتفصیلاتِ گاڑی:\nقسم: {{vehicle_type}} | کمپنی و ماڈل: {{vehicle_make}} {{vehicle_model}} | سال: {{vehicle_year}} | رنگ: {{vehicle_color}}\nرجسٹریشن نمبر: {{registration_no}} | انجن نمبر: {{engine_no}} | چیسس نمبر: {{chassis_no}} | میٹر ریڈنگ: {{mileage_km}} کلومیٹر\n\nشرائط و ضوابط:\n1. ...\n\nگواہ 1: {{witness1_name}} ({{witness1_cnic}})\nگواہ 2: {{witness2_name}} ({{witness2_cnic}})\n\nقانونی تنبیہ: یہ معیاری مسودہ صرف سہولتِ تحریر کے لیے ہے؛ حتمی قانونی کارروائی سے قبل اصل دستاویزات اور ایکسائز ریکارڈ کی تصدیق فریقین کی ذمہ داری ہے۔`;
  const defaultEn = `VEHICLE AGREEMENT\nExecuted on: {{execution_date}} | Place: {{execution_city}}\n\nFirst Party: {{party1_name}}, S/o {{party1_father}}, CNIC {{party1_cnic}}, Phone {{party1_phone}}, Address: {{party1_address}}\nSecond Party: {{party2_name}}, S/o {{party2_father}}, CNIC {{party2_cnic}}, Phone {{party2_phone}}, Address: {{party2_address}}\n\nVehicle Particulars:\nType: {{vehicle_type}} | Make & Model: {{vehicle_make}} {{vehicle_model}} | Year: {{vehicle_year}} | Color: {{vehicle_color}}\nRegistration No.: {{registration_no}} | Engine No.: {{engine_no}} | Chassis No.: {{chassis_no}} | Mileage: {{mileage_km}} KM\n\nTerms & Conditions:\n1. ...\n\nWitness 1: {{witness1_name}} (CNIC: {{witness1_cnic}})\nWitness 2: {{witness2_name}} (CNIC: {{witness2_cnic}})\n\nDisclaimer: Standard legal draft for convenience only; parties are responsible for verifying original Excise records and vehicle documents.`;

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
    { id: `${id}_f2`, placeholder_key: 'execution_city', label: 'City', label_ur: 'شہر', field_type: 'short_text', required: true, section_id: 'sec_meta', section_title: 'Document Details', section_title_ur: 'تفصیلاتِ دستاویز' },
    { id: `${id}_f3`, placeholder_key: 'party1_name', label: 'First Party Name', label_ur: 'فریقِ اول نام', field_type: 'name', required: true, section_id: 'sec_p1', section_title: 'First Party', section_title_ur: 'فریقِ اول' },
    { id: `${id}_f4`, placeholder_key: 'party1_father', label: 'First Party Father Name', label_ur: 'فریقِ اول ولدیت', field_type: 'father_name', required: true, section_id: 'sec_p1', section_title: 'First Party', section_title_ur: 'فریقِ اول' },
    { id: `${id}_f5`, placeholder_key: 'party1_cnic', label: 'First Party CNIC', label_ur: 'فریقِ اول شناختی کارڈ', field_type: 'cnic', required: true, section_id: 'sec_p1', section_title: 'First Party', section_title_ur: 'فریقِ اول' },
    { id: `${id}_f6`, placeholder_key: 'party1_phone', label: 'First Party Phone', label_ur: 'فریقِ اول فون', field_type: 'mobile', required: false, section_id: 'sec_p1', section_title: 'First Party', section_title_ur: 'فریقِ اول' },
    { id: `${id}_f7`, placeholder_key: 'party1_address', label: 'First Party Address', label_ur: 'فریقِ اول پتہ', field_type: 'address', required: true, section_id: 'sec_p1', section_title: 'First Party', section_title_ur: 'فریقِ اول' },
    { id: `${id}_f8`, placeholder_key: 'party2_name', label: 'Second Party Name', label_ur: 'فریقِ دوم نام', field_type: 'name', required: true, section_id: 'sec_p2', section_title: 'Second Party', section_title_ur: 'فریقِ دوم' },
    { id: `${id}_f9`, placeholder_key: 'party2_father', label: 'Second Party Father Name', label_ur: 'فریقِ دوم ولدیت', field_type: 'father_name', required: true, section_id: 'sec_p2', section_title: 'Second Party', section_title_ur: 'فریقِ دوم' },
    { id: `${id}_f10`, placeholder_key: 'party2_cnic', label: 'Second Party CNIC', label_ur: 'فریقِ دوم شناختی کارڈ', field_type: 'cnic', required: true, section_id: 'sec_p2', section_title: 'Second Party', section_title_ur: 'فریقِ دوم' },
    { id: `${id}_f11`, placeholder_key: 'party2_phone', label: 'Second Party Phone', label_ur: 'فریقِ دوم فون', field_type: 'mobile', required: false, section_id: 'sec_p2', section_title: 'Second Party', section_title_ur: 'فریقِ دوم' },
    { id: `${id}_f12`, placeholder_key: 'party2_address', label: 'Second Party Address', label_ur: 'فریقِ دوم پتہ', field_type: 'address', required: true, section_id: 'sec_p2', section_title: 'Second Party', section_title_ur: 'فریقِ دوم' },
    { id: `${id}_f13`, placeholder_key: 'vehicle_type', label: 'Vehicle Type', label_ur: 'گاڑی کی قسم', field_type: 'short_text', required: true, default_value: 'Car / Motor Car', section_id: 'sec_veh', section_title: 'Vehicle Information', section_title_ur: 'تفصیلاتِ گاڑی' },
    { id: `${id}_f14`, placeholder_key: 'vehicle_make', label: 'Make / Brand', label_ur: 'کمپنی / برانڈ', field_type: 'short_text', required: true, section_id: 'sec_veh', section_title: 'Vehicle Information', section_title_ur: 'تفصیلاتِ گاڑی' },
    { id: `${id}_f15`, placeholder_key: 'vehicle_model', label: 'Model', label_ur: 'ماڈل', field_type: 'short_text', required: true, section_id: 'sec_veh', section_title: 'Vehicle Information', section_title_ur: 'تفصیلاتِ گاڑی' },
    { id: `${id}_f16`, placeholder_key: 'vehicle_year', label: 'Model Year', label_ur: 'ماڈل سال', field_type: 'short_text', required: true, section_id: 'sec_veh', section_title: 'Vehicle Information', section_title_ur: 'تفصیلاتِ گاڑی' },
    { id: `${id}_f17`, placeholder_key: 'vehicle_color', label: 'Color', label_ur: 'رنگ', field_type: 'short_text', required: false, section_id: 'sec_veh', section_title: 'Vehicle Information', section_title_ur: 'تفصیلاتِ گاڑی' },
    { id: `${id}_f18`, placeholder_key: 'registration_no', label: 'Registration Number', label_ur: 'رجسٹریشن نمبر', field_type: 'short_text', required: true, section_id: 'sec_veh', section_title: 'Vehicle Information', section_title_ur: 'تفصیلاتِ گاڑی' },
    { id: `${id}_f19`, placeholder_key: 'engine_no', label: 'Engine Number', label_ur: 'انجن نمبر', field_type: 'short_text', required: true, section_id: 'sec_veh', section_title: 'Vehicle Information', section_title_ur: 'تفصیلاتِ گاڑی' },
    { id: `${id}_f20`, placeholder_key: 'chassis_no', label: 'Chassis Number', label_ur: 'چیسس نمبر', field_type: 'short_text', required: true, section_id: 'sec_veh', section_title: 'Vehicle Information', section_title_ur: 'تفصیلاتِ گاڑی' },
    { id: `${id}_f21`, placeholder_key: 'mileage_km', label: 'Mileage (KM)', label_ur: 'میٹر ریڈنگ (کلومیٹر)', field_type: 'short_text', required: false, section_id: 'sec_veh', section_title: 'Vehicle Information', section_title_ur: 'تفصیلاتِ گاڑی' },
    { id: `${id}_f22`, placeholder_key: 'witness1_name', label: 'Witness 1 Name', label_ur: 'گواہ 1 نام', field_type: 'name', required: true, section_id: 'sec_w', section_title: 'Witnesses', section_title_ur: 'گواہان' },
    { id: `${id}_f23`, placeholder_key: 'witness1_cnic', label: 'Witness 1 CNIC', label_ur: 'گواہ 1 شناختی کارڈ', field_type: 'cnic', required: true, section_id: 'sec_w', section_title: 'Witnesses', section_title_ur: 'گواہان' },
    { id: `${id}_f24`, placeholder_key: 'witness2_name', label: 'Witness 2 Name', label_ur: 'گواہ 2 نام', field_type: 'name', required: true, section_id: 'sec_w', section_title: 'Witnesses', section_title_ur: 'گواہان' },
    { id: `${id}_f25`, placeholder_key: 'witness2_cnic', label: 'Witness 2 CNIC', label_ur: 'گواہ 2 شناختی کارڈ', field_type: 'cnic', required: true, section_id: 'sec_w', section_title: 'Witnesses', section_title_ur: 'گواہان' },
  ];

  return {
    id,
    category_id: 'cat-stamps',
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
    is_vehicle_module: true,
    vehicle_category_ids: ['veh-car'],
    vehicle_group: 'A',
    serial_code: serial,
    display_order: nextOrder,
  };
};

export const VehicleAgreementManager: React.FC<VehicleAgreementManagerProps> = ({
  currentUser,
  lang,
  canWrite,
  onRefreshAll,
}) => {
  const isUrdu = lang === 'ur';
  const [tick, setTick] = useState(0);
  const [selectedVehCat, setSelectedVehCat] = useState<VehicleDocCategoryId | 'all'>('all');
  const [selectedGroup, setSelectedGroup] = useState<VehicleAgreementGroupCode | 'all'>('all');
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

  const allVehicleTemplates = useMemo(() => {
    void tick;
    const all = StorageService.getLegalTemplates('cat-stamps');
    return [...all].sort((a, b) => {
      const oa = a.display_order ?? 9999;
      const ob = b.display_order ?? 9999;
      if (oa !== ob) return oa - ob;
      return (a.title || '').localeCompare(b.title || '');
    });
  }, [tick]);

  const backups: VehicleModuleBackupSnapshot[] = useMemo(() => {
    void tick;
    return StorageService.getVehicleModuleBackups();
  }, [tick]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allVehicleTemplates.filter((tpl) => {
      if (selectedVehCat !== 'all') {
        const cats = getTemplateVehicleCategoryIds(tpl);
        if (!cats.includes(selectedVehCat)) return false;
      }
      if (selectedGroup !== 'all' && tpl.vehicle_group !== selectedGroup) {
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
  }, [allVehicleTemplates, selectedVehCat, selectedGroup, statusFilter, search]);

  const countsByVehCat = useMemo(() => {
    const map: Record<string, number> = {};
    VEHICLE_DOC_CATEGORIES.forEach((c) => {
      map[c.id] = allVehicleTemplates.filter((t) => getTemplateVehicleCategoryIds(t).includes(c.id)).length;
    });
    return map;
  }, [allVehicleTemplates]);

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
        vehicle_category_ids: getTemplateVehicleCategoryIds(tpl),
        template_variants: variants,
      });
    } else {
      const nextOrder =
        allVehicleTemplates.reduce((max, t) => Math.max(max, t.display_order || 0), 71) + 1;
      setEditingTpl(buildBlankVehicleAgreement(nextOrder));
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
          : 'Both Urdu and English agreement titles are required.'
      );
      return;
    }
    if (!editingTpl.vehicle_category_ids || editingTpl.vehicle_category_ids.length === 0) {
      showToast(
        false,
        isUrdu
          ? 'کم از کم ایک گاڑی کی قسم منتخب کریں۔'
          : 'Select at least one Vehicle Type.'
      );
      return;
    }
    const res = StorageService.saveVehicleAgreementAdmin(editingTpl, currentUser);
    if (!res.success) {
      showToast(false, res.error || 'Unable to save vehicle agreement.');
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
    const res = StorageService.toggleVehicleAgreementStatusAdmin(tpl.id, !tpl.is_active, currentUser);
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
    const res = StorageService.deleteVehicleAgreementAdmin(tpl.id, currentUser);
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
    const snap = StorageService.createVehicleModuleBackup(
      'Manual Admin Snapshot (Category 4 Vehicles)',
      currentUser.full_name || 'Admin'
    );
    setTick((t) => t + 1);
    showToast(
      true,
      isUrdu
        ? `بیک اپ محفوظ ہو گیا (${snap.template_count} ٹیمپلیٹس)۔`
        : `Backup snapshot created (${snap.template_count} templates).`
    );
  };

  const handleRestoreBackup = (backupId: string) => {
    if (!canWrite) return;
    const res = StorageService.restoreVehicleModuleBackup(backupId, currentUser);
    if (!res.success) {
      showToast(false, res.error || 'Restore failed.');
      return;
    }
    setTick((t) => t + 1);
    onRefreshAll();
    showToast(
      true,
      isUrdu
        ? `بیک اپ بحال ہو گیا (${res.restoredCount} ٹیمپلیٹس)۔`
        : `Restored snapshot (${res.restoredCount} templates).`
    );
  };

  const handleReseedMissing = () => {
    if (!canWrite) return;
    const res = StorageService.seedVehicleDocumentationModule({
      createBackupFirst: true,
      actingUser: currentUser,
    });
    setTick((t) => t + 1);
    onRefreshAll();
    showToast(
      true,
      isUrdu
        ? `سنک مکمل: ${res.inserted} معاہدے بحال ہوئے، ${res.skippedDuplicates} پہلے سے موجود (محفوظ) رہے۔`
        : `Sync complete: ${res.inserted} missing agreements restored, ${res.skippedDuplicates} existing preserved.`
    );
  };

  const activeCount = allVehicleTemplates.filter((t) => t.is_active).length;
  const bilingualCount = allVehicleTemplates.filter((t) => getTemplateVariants(t).length >= 2).length;

  return (
    <div className="space-y-5">
      {/* Header Strip */}
      <div className="rounded-2xl bg-emerald-950 text-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border border-emerald-900">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-300">
            <Car className="w-4 h-4" />
            <span>
              {isUrdu
                ? 'کیٹیگری 4 — گاڑیاں اور قانونی معاہدے مینجمنٹ ماڈیول'
                : 'CATEGORY 4 — VEHICLE DOCUMENTATION & AGREEMENTS MODULE'}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold">
            {isUrdu
              ? '12 اقسامِ گاڑیاں اور 71 دو لسانی (اردو / انگریزی) قانونی معاہدے'
              : '12 Vehicle Types & 71 Bilingual (Urdu / English) Vehicle Agreements'}
          </h3>
          <p className="text-xs text-emerald-100/90 max-w-3xl">
            {isUrdu
              ? 'بغیر کسی ذیلی کیٹیگری کے تمام گاڑیوں کے معاہدے، 12 اقسامِ گاڑیوں پر کثیر تفویض، اردو و انگریزی ٹیمپلیٹس، خودکار اقساط کیلکولیٹر، ڈائنامک فیلڈز اور بیک اپ کنٹرول۔ دیگر تمام کیٹیگریز مکمل محفوظ ہیں۔'
              : 'Manage all Category 4 vehicle agreements with zero subcategories, multi-vehicle-type assignment across 12 Vehicle Types, multiple Urdu & English templates, automatic installment calculator, dynamic fields, and backups.'}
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
                <span>{isUrdu ? '71 معاہدے تصدیق/سنک' : 'Verify 71 Seed'}</span>
              </button>
              <button
                type="button"
                onClick={() => openEditor()}
                className="px-3.5 h-9 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{isUrdu ? 'نیا گاڑی معاہدہ' : 'New Vehicle Agreement'}</span>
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
            {isUrdu ? 'کل کیٹیگری 4 دستاویزات' : 'Total Cat 4 Agreements'}
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {allVehicleTemplates.length}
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
            {isUrdu ? 'اقسامِ گاڑیاں (بغیر ذیلی زمرہ)' : 'Vehicle Types (0 Sub)'}
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {VEHICLE_DOC_CATEGORIES.length}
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
                {isUrdu ? 'کیٹیگری 4 خودکار و دستی بیک اپ اسنیپ شاٹس' : 'Category 4 Automatic & Manual Backup Snapshots'}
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
                      {new Date(b.created_at).toLocaleString()} · {b.template_count} templates · {b.created_by}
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

      {/* 12 Vehicle Types Filter Grid (NO Subcategories) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        <button
          type="button"
          onClick={() => setSelectedVehCat('all')}
          className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
            selectedVehCat === 'all'
              ? 'bg-emerald-900 text-white border-emerald-800 shadow-xs'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-emerald-500'
          }`}
        >
          <div className="text-xs font-extrabold">{isUrdu ? 'تمام 12 اقسام' : 'All 12 Types'}</div>
          <div className="text-[11px] font-mono tabular-nums opacity-80 mt-0.5">
            {allVehicleTemplates.length} {isUrdu ? 'فائلیں' : 'Docs'}
          </div>
        </button>

        {VEHICLE_DOC_CATEGORIES.map((cat) => {
          const active = selectedVehCat === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedVehCat(cat.id)}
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
                {countsByVehCat[cat.id] || 0} {isUrdu ? 'معاہدے' : 'Docs'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Search, Group & Status Filter Bar */}
      <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isUrdu
                ? 'گاڑی معاہدہ کا اردو یا انگریزی نام، سیریل کوڈ (VM-A01) تلاش کریں...'
                : 'Search vehicle agreement by Urdu/English title or serial code (VM-A01)...'
            }
            className="w-full h-9 ps-9 pe-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
          />
        </div>
        <select
          value={selectedGroup}
          onChange={(e) => setSelectedGroup(e.target.value as VehicleAgreementGroupCode | 'all')}
          className="h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
        >
          <option value="all">{isUrdu ? 'تمام گروپس (A–G)' : 'All Groups (A–G)'}</option>
          {GROUP_CODES.map((code) => (
            <option key={code} value={code}>
              {code}. {isUrdu ? VEHICLE_AGREEMENT_GROUPS[code].name_ur : VEHICLE_AGREEMENT_GROUPS[code].name}
            </option>
          ))}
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

      {/* Agreements Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="py-3 px-3 font-bold text-start">{isUrdu ? 'ترتیب / کوڈ' : 'Order / Code'}</th>
                <th className="py-3 px-3 font-bold text-start">{isUrdu ? 'معاہدہ (اردو و انگریزی)' : 'Agreement (UR & EN)'}</th>
                <th className="py-3 px-3 font-bold text-start">{isUrdu ? 'گاڑیوں کی اقسام' : 'Vehicle Types'}</th>
                <th className="py-3 px-3 font-bold text-start">{isUrdu ? 'ٹیمپلیٹس و فیلڈز' : 'Templates & Fields'}</th>
                <th className="py-3 px-3 font-bold text-start">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                <th className="py-3 px-3 font-bold text-end">{isUrdu ? 'انتظام' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredList.map((tpl, idx) => {
                const isProtected = isProtectedSystemTemplate(tpl);
                const assignedCats = getTemplateVehicleCategoryIds(tpl);
                const variants = getTemplateVariants(tpl);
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
                      <div className="flex flex-wrap gap-1 max-w-[260px]">
                        {assignedCats.length === VEHICLE_DOC_CATEGORIES.length ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
                            {isUrdu ? 'تمام 12 گاڑیاں' : 'All 12 Vehicle Types'}
                          </span>
                        ) : (
                          assignedCats.map((cid) => {
                            const meta = VEHICLE_DOC_CATEGORIES.find((c) => c.id === cid);
                            if (!meta) return null;
                            return (
                              <span
                                key={cid}
                                className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-700 dark:text-slate-300"
                              >
                                {isUrdu ? meta.shortName_ur : meta.shortName}
                              </span>
                            );
                          })
                        )}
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
                              title={isUrdu ? 'ترمیم کریں' : 'Edit Agreement'}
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

      {/* Full Admin Create / Edit Vehicle Agreement Modal */}
      {editingTpl && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
          <div className="w-full max-w-5xl max-h-[92vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-emerald-950 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <h4 className="text-sm font-extrabold truncate">
                    {editingTpl.title_ur || (isUrdu ? 'نیا گاڑی معاہدہ' : 'New Vehicle Agreement')}
                  </h4>
                  <p className="text-[11px] text-emerald-200 font-mono">
                    ID: {editingTpl.id} · {editingTpl.serial_code || 'VM'}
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
                  { id: 'general', labelUr: '1. عمومی تفصیل و 12 اقسامِ گاڑیاں', labelEn: '1. Details & 12 Vehicle Types' },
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

                  {/* Multi-Vehicle-Type Assignment (12 Vehicle Types) */}
                  <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="text-xs font-extrabold text-emerald-950 dark:text-emerald-200">
                        {isUrdu
                          ? 'گاڑیوں کی اقسام تفویض کریں (ایک معاہدہ متعدد گاڑیوں کی اقسام میں شامل ہو سکتا ہے):'
                          : 'Assign to Vehicle Types (Multi-Type Supported — Zero Subcategories):'}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingTpl({
                              ...editingTpl,
                              vehicle_category_ids: VEHICLE_DOC_CATEGORIES.map((c) => c.id),
                            })
                          }
                          className="px-2.5 h-7 rounded-md bg-emerald-700 text-white text-[10px] font-bold cursor-pointer"
                        >
                          {isUrdu ? 'تمام 12 منتخب کریں' : 'Select All 12'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingTpl({
                              ...editingTpl,
                              vehicle_category_ids: ['veh-car'],
                            })
                          }
                          className="px-2.5 h-7 rounded-md bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-[10px] font-bold cursor-pointer"
                        >
                          {isUrdu ? 'صرف کار' : 'Car Only'}
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {VEHICLE_DOC_CATEGORIES.map((cat) => {
                        const checked = (editingTpl.vehicle_category_ids || []).includes(cat.id);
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
                                const cur = new Set(editingTpl.vehicle_category_ids || []);
                                if (e.target.checked) cur.add(cat.id);
                                else cur.delete(cat.id);
                                setEditingTpl({
                                  ...editingTpl,
                                  vehicle_category_ids: Array.from(cur),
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

                  {/* Serial Number, Order, Group, Status, Default Language */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                        {isUrdu ? 'سیریل کوڈ' : 'Serial Code'}
                      </label>
                      <input
                        type="text"
                        value={editingTpl.serial_code || ''}
                        onChange={(e) => setEditingTpl({ ...editingTpl, serial_code: e.target.value })}
                        placeholder="VM-A01"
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
                        {isUrdu ? 'گروپ (A–G)' : 'Group (A–G)'}
                      </label>
                      <select
                        value={editingTpl.vehicle_group || 'A'}
                        onChange={(e) =>
                          setEditingTpl({
                            ...editingTpl,
                            vehicle_group: e.target.value as VehicleAgreementGroupCode,
                          })
                        }
                        className="w-full h-9 px-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs"
                      >
                        {GROUP_CODES.map((c) => (
                          <option key={c} value={c}>
                            {c}. {isUrdu ? VEHICLE_AGREEMENT_GROUPS[c].name_ur : VEHICLE_AGREEMENT_GROUPS[c].name}
                          </option>
                        ))}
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
                        ? 'ڈائنامک فارم فیلڈز اور لازمی/اختیاری ترتیبات:'
                        : 'Configure Dynamic Form Fields & Required / Optional Validation:'}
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
                    ? 'محفوظ کرنے پر یہ معاہدہ کیٹیگری 4 میں فوری دستیاب ہو جائے گا۔'
                    : 'Saving publishes immediately into Category 4 and syncs with Vendor Dashboard.'}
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
