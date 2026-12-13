import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LegalFormTemplate,
  FormField,
  Category,
  Subcategory,
  ClientRecord,
  User as AppUser,
  DraftPersonEntry,
  DynamicVariable,
} from '../../types';
import { StorageService } from '../../services/storage';
import { getTemplateVariants, resolveActiveTemplateVariant } from '../../data/propertyCategories';
import {
  FileText,
  CreditCard,
  Phone,
  Calendar,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Eye,
  Copy,
  Check,
  Printer,
  Save,
  PenLine,
  Trash2,
  RefreshCw,
  UserCheck,
  MessageCircle,
} from 'lucide-react';
import { PersonsRepeaterSection } from './PersonsRepeaterSection';
import { DynamicPartitionBuilder } from './DynamicPartitionBuilder';
import { ClientDraftPickerPanel } from './ClientDraftPickerPanel';
import { buildLiveDraftTextForAudit } from '../../services/legalAudit';
import {
  getInitialPersonEntries,
  syncPersonsToFormValues,
} from '../../services/personFormHelpers';
import {
  PARTITION_TEMPLATE_ID,
  PartitionPartyEntry,
  PartitionPropertyEntry,
  buildDynamicPartitionDraftText,
  getDefaultPartitionParties,
  getDefaultPartitionProperties,
} from '../../services/propertyFourPartyPartitionTemplate';
import { mapClientToDraftFormValues } from '../../services/clientMapping';
import {
  isMonetaryField,
  numberToEnglishWordsPak,
  numberToUrduWordsPak,
  parseNumericAmount,
} from '../../services/numberToWords';

interface DynamicFormFillerProps {
  template: LegalFormTemplate;
  category: Category;
  subcategory: Subcategory;
  vendorId?: string;
  currentUser?: AppUser;
  preselectedClient?: ClientRecord | null;
  lang: 'ur' | 'en';
  initialValues?: Record<string, any>;
  onBack: () => void;
  onOpenTemplateLibrary?: () => void;
  onPreviewDraft: (
    renderedText: string,
    formValues: Record<string, any>,
    overrideLanguage?: 'ur' | 'en'
  ) => void;
}

const getSimpleInputsStorageKey = (templateId: string) => `mae_simple_deed_inputs_${templateId}`;
const getSimpleTextStorageKey = (templateId: string, variantId: string) =>
  `mae_simple_deed_text_${templateId}_${variantId}`;

const buildEmptyTemplateValues = (
  tpl: LegalFormTemplate,
  initial: Record<string, any> = {}
): Record<string, any> => {
  const vals: Record<string, any> = { ...initial };
  tpl.fields.forEach((f) => {
    if (vals[f.placeholder_key] === undefined) {
      if (f.default_value !== undefined) {
        vals[f.placeholder_key] = f.default_value;
      } else if (f.field_type === 'date') {
        vals[f.placeholder_key] = new Date().toISOString().split('T')[0];
      } else if (f.field_type === 'checkbox') {
        vals[f.placeholder_key] = false;
      } else {
        vals[f.placeholder_key] = '';
      }
    }
  });
  if (vals.__additional_clauses === undefined) {
    vals.__additional_clauses = '';
  }
  if (tpl.id === PARTITION_TEMPLATE_ID) {
    vals.__partition_parties = getDefaultPartitionParties(vals);
    vals.__partition_properties = getDefaultPartitionProperties(vals);
  }
  const initPersons = getInitialPersonEntries(tpl, vals);
  return syncPersonsToFormValues(initPersons, tpl.person_form_config, tpl.language, vals);
};

const loadSavedInputsForTemplate = (
  tpl: LegalFormTemplate,
  explicitInitial: Record<string, any>
): Record<string, any> => {
  if (explicitInitial && Object.keys(explicitInitial).length > 0) {
    return buildEmptyTemplateValues(tpl, explicitInitial);
  }
  try {
    const raw = localStorage.getItem(getSimpleInputsStorageKey(tpl.id));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return buildEmptyTemplateValues(tpl, parsed);
      }
    }
  } catch {
    // ignore storage errors
  }
  return buildEmptyTemplateValues(tpl, {});
};

const loadSavedCustomText = (templateId: string, variantId: string): string | null => {
  try {
    const saved = localStorage.getItem(getSimpleTextStorageKey(templateId, variantId));
    if (saved && saved.trim().length > 0) return saved;
  } catch {
    // ignore
  }
  return null;
};

export const DynamicFormFiller: React.FC<DynamicFormFillerProps> = ({
  template,
  category,
  subcategory,
  currentUser,
  preselectedClient,
  lang,
  initialValues = {},
  onBack,
  onPreviewDraft,
}) => {
  const isUrdu = lang === 'ur';
  const actingUser = currentUser || StorageService.getCurrentUser();
  const previewTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const dynamicVariables = useMemo<DynamicVariable[]>(
    () => StorageService.getDynamicVariables(),
    [template.id]
  );

  // Bilingual / Multi-Variant Template Selector (Urdu / English)
  const availableVariants = useMemo(() => getTemplateVariants(template), [template]);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    () => resolveActiveTemplateVariant(template, template.default_template_lang || template.language).id
  );
  const activeVariant = useMemo(
    () => resolveActiveTemplateVariant(template, selectedVariantId),
    [template, selectedVariantId]
  );
  const effectiveTemplate = useMemo<LegalFormTemplate>(
    () => ({
      ...template,
      language: activeVariant.language,
      fixed_legal_text: activeVariant.body_text || template.fixed_legal_text,
    }),
    [template, activeVariant]
  );

  const [formValues, setFormValues] = useState<Record<string, any>>(() =>
    loadSavedInputsForTemplate(template, initialValues)
  );
  const [customEditedText, setCustomEditedText] = useState<string | null>(() =>
    loadSavedCustomText(template.id, activeVariant.id)
  );
  const [formChangedAfterManualEdit, setFormChangedAfterManualEdit] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [toastNotice, setToastNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showClientAutofill, setShowClientAutofill] = useState(Boolean(preselectedClient));

  const autofillUser = useMemo<AppUser>(
    () =>
      actingUser || {
        id: 'guest-local-drafter',
        full_name: isUrdu ? 'مقامی ڈرافٹر' : 'Local Drafter',
        email: 'local@deedwriter.pk',
        mobile: '',
        business_name: 'Deed Writer Portal',
        password_hash: '',
        role: 'vendor',
        status: 'active',
        created_at: new Date().toISOString(),
        credits: 0,
      },
    [actingUser, isUrdu]
  );

  const savedClients = useMemo(
    () => StorageService.getClientsForUser(autofillUser),
    [autofillUser, template.id, showClientAutofill]
  );

  const handleApplyClientAutofill = (client: ClientRecord, targetRoleId: string) => {
    const mapped = mapClientToDraftFormValues(client, template.fields, targetRoleId, formValues);
    const nextVals = { ...mapped.nextValues };
    let extraCount = 0;
    if (template.id === PARTITION_TEMPLATE_ID) {
      const currentParties = getDefaultPartitionParties(nextVals);
      const targetIdx = targetRoleId === 'secondary' ? 1 : 0;
      const updatedParties = currentParties.map((p, idx) =>
        idx === targetIdx
          ? {
              ...p,
              name: client.full_name || p.name,
              father_name: client.father_or_representative_name || p.father_name,
              cnic: client.cnic || p.cnic,
              address: client.address || p.address,
            }
          : p
      );
      nextVals.__partition_parties = updatedParties;
      extraCount = 4;
    }
    setFormValues(nextVals);
    if (customEditedText !== null) {
      setFormChangedAfterManualEdit(true);
    }
    const totalUpdated = Math.max(mapped.updatedKeys.length, extraCount);
    const updatedLabels = mapped.updatedKeys.map((k) => {
      const f = template.fields.find((fld) => fld.placeholder_key === k);
      return f ? (isUrdu ? f.label_ur : f.label) : k;
    });
    showToast(
      isUrdu
        ? `کلائنٹ "${client.full_name}" کی تفصیلات ${totalUpdated} خانوں میں آٹو فل ہو گئیں!`
        : `Auto-filled ${totalUpdated} field(s) for ${client.full_name}!`
    );
    return {
      fieldsUpdated: totalUpdated,
      updatedLabels,
    };
  };

  const buildLiveWhatsAppShareHref = () => {
    const rawMobile =
      formValues.mobile ||
      formValues.applicant_mobile ||
      formValues.party1_mobile ||
      formValues.seller_mobile ||
      formValues.phone ||
      formValues.contact_number ||
      '';
    const digits = String(rawMobile || '').replace(/\D/g, '');
    const normalizedPhone = digits.startsWith('0') && digits.length >= 10 ? `92${digits.slice(1)}` : digits;
    const title = isUrdu ? template.title_ur : template.title;
    const sender = actingUser?.business_name || actingUser?.full_name || 'Deed Writer Portal';
    const snippet = activeSheetText.trim().slice(0, 380);
    const verifyPortal = typeof window !== 'undefined' ? window.location.origin : '';
    const msg = [
      `*${sender}*`,
      `${isUrdu ? 'دستاویز' : 'Document'}: ${title}`,
      `${isUrdu ? 'تصدیقی پورٹل' : 'Verify Portal'}: ${verifyPortal}`,
      '',
      `${snippet}${activeSheetText.trim().length > 380 ? '...' : ''}`,
    ].join('\n');
    return normalizedPhone
      ? `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const showToast = (msg: string) => {
    setToastNotice(msg);
    window.setTimeout(() => {
      setToastNotice((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // Sync cleanly when switching to a different template
  const prevTemplateIdRef = useRef<string>(template.id);
  useEffect(() => {
    if (prevTemplateIdRef.current !== template.id) {
      prevTemplateIdRef.current = template.id;
      const defaultVar = resolveActiveTemplateVariant(
        template,
        template.default_template_lang || template.language
      );
      setSelectedVariantId(defaultVar.id);
      setFormValues(loadSavedInputsForTemplate(template, initialValues));
      setCustomEditedText(loadSavedCustomText(template.id, defaultVar.id));
      setFormChangedAfterManualEdit(false);
      setFieldErrors({});
    }
  }, [template, initialValues]);

  // Apply preselected client if passed from Vendor Client Directory
  useEffect(() => {
    if (!preselectedClient) return;
    const mapped = mapClientToDraftFormValues(preselectedClient, template.fields, 'primary', formValues);
    if (mapped.updatedKeys.length > 0) {
      setFormValues(mapped.nextValues);
    }
  }, [preselectedClient?.id]);

  const isDynamicPartitionTemplate = template.id === PARTITION_TEMPLATE_ID;

  // Auto-generated live preview text from all filled fields
  const liveDraftPreviewText = useMemo(() => {
    const base = isDynamicPartitionTemplate
      ? buildDynamicPartitionDraftText(formValues, effectiveTemplate.language)
      : buildLiveDraftTextForAudit(effectiveTemplate, formValues, dynamicVariables);
    const extra =
      typeof formValues.__additional_clauses === 'string'
        ? formValues.__additional_clauses.trim()
        : '';
    if (!extra) return base;
    const heading =
      effectiveTemplate.language === 'ur'
        ? 'اضافی شرائط و ضوابط:'
        : 'ADDITIONAL TERMS & CONDITIONS:';
    return `${base}\n\n${heading}\n${extra}`;
  }, [isDynamicPartitionTemplate, effectiveTemplate, formValues, dynamicVariables]);

  // Active sheet text: direct manual edits if user edited preview, otherwise live auto-generated text
  const activeSheetText = customEditedText !== null ? customEditedText : liveDraftPreviewText;
  const previewIsUrdu = effectiveTemplate.language === 'ur';

  const parseNumericAmount = (raw: unknown): number => {
    if (typeof raw === 'number') return Number.isFinite(raw) ? Math.max(0, raw) : 0;
    const str = String(raw ?? '')
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[^\d.]/g, '');
    const parsed = parseFloat(str);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  };

  const formatEnglishInt = (n: number): string => {
    return Math.max(0, Math.round(n)).toLocaleString('en-US');
  };

  const buildAutoInstallmentSchedule = (
    remaining: number,
    count: number,
    startDateRaw: unknown,
    urduDoc: boolean
  ): string => {
    const safeCount = Math.min(120, Math.max(1, Math.floor(count)));
    const safeRemaining = Math.max(0, Math.round(remaining));
    if (safeRemaining <= 0 || safeCount <= 0) return '';

    const rawDate = String(startDateRaw || '').trim();
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDate);
    const today = new Date();
    const startYear = m ? parseInt(m[1], 10) : today.getFullYear();
    const startMonth = m ? parseInt(m[2], 10) - 1 : today.getMonth();
    const startDay = m ? parseInt(m[3], 10) : today.getDate();

    const regularAmount = Math.floor(safeRemaining / safeCount);
    const lastAmount = safeRemaining - regularAmount * (safeCount - 1);

    const lines: string[] = [];
    for (let i = 0; i < safeCount; i++) {
      const targetMonthIdx = startMonth + i;
      const year = startYear + Math.floor(targetMonthIdx / 12);
      const month = ((targetMonthIdx % 12) + 12) % 12;
      const maxDayInMonth = new Date(year, month + 1, 0).getDate();
      const day = Math.min(startDay, maxDayInMonth);
      const dateIso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const amt = i === safeCount - 1 ? lastAmount : regularAmount;
      if (urduDoc) {
        lines.push(`قسط نمبر ${i + 1} — تاریخ: ${dateIso} — رقم: ${formatEnglishInt(amt)} روپے`);
      } else {
        lines.push(`Installment #${i + 1} — Due Date: ${dateIso} — Amount: PKR ${formatEnglishInt(amt)}`);
      }
    }
    return lines.join('\n');
  };

  const handleFieldChange = (key: string, value: any) => {
    setFormValues((prev) => {
      const next: Record<string, any> = { ...prev, [key]: value };

      // Auto-calculate remaining balance, monthly installment, and payment schedule for Vehicle/Installment & Category 8 Financial forms
      const calcTriggers = new Set([
        'sale_price',
        'token_amount',
        'advance_payment',
        'installment_count',
        'installment_start_date',
        'total_amount',
        'amount_received',
        'advance_or_security',
        'loan_amount',
        'number_of_installments',
      ]);
      if (calcTriggers.has(key)) {
        const fieldKeys = new Set(template.fields.map((f) => f.placeholder_key));
        const hasRemaining = fieldKeys.has('remaining_balance');
        const hasMonthly = fieldKeys.has('monthly_installment');
        const hasSchedule = fieldKeys.has('installment_schedule');

        if (fieldKeys.has('sale_price') && (hasRemaining || hasMonthly || hasSchedule)) {
          const totalPrice = parseNumericAmount(next.sale_price);
          const tokenAmt = parseNumericAmount(next.token_amount);
          const advanceAmt = parseNumericAmount(next.advance_payment);

          if (totalPrice > 0) {
            const remaining = Math.max(0, Math.round(totalPrice - tokenAmt - advanceAmt));
            if (hasRemaining) {
              next.remaining_balance = formatEnglishInt(remaining);
            }

            const count = Math.floor(parseNumericAmount(next.installment_count));
            if (count > 0 && count <= 120) {
              const monthly = Math.ceil(remaining / count);
              if (hasMonthly) {
                next.monthly_installment = formatEnglishInt(monthly);
              }
              if (hasSchedule && remaining > 0) {
                next.installment_schedule = buildAutoInstallmentSchedule(
                  remaining,
                  count,
                  next.installment_start_date,
                  effectiveTemplate.language === 'ur'
                );
              }
            }
          }
        } else if (fieldKeys.has('total_amount') && hasRemaining) {
          const totalAmt = parseNumericAmount(next.total_amount);
          const receivedAmt = parseNumericAmount(next.amount_received);
          const advanceSecAmt = parseNumericAmount(next.advance_or_security);
          if (totalAmt > 0) {
            const remaining = Math.max(0, Math.round(totalAmt - receivedAmt - advanceSecAmt));
            next.remaining_balance = formatEnglishInt(remaining);
          }
        }

        if (
          (key === 'loan_amount' || key === 'number_of_installments') &&
          fieldKeys.has('loan_amount') &&
          fieldKeys.has('number_of_installments') &&
          fieldKeys.has('installment_amount')
        ) {
          const principal = parseNumericAmount(next.loan_amount);
          const instCount = Math.floor(parseNumericAmount(next.number_of_installments));
          if (principal > 0 && instCount > 0 && instCount <= 360) {
            next.installment_amount = formatEnglishInt(Math.ceil(principal / instCount));
          }
        }
      }

      return next;
    });
    if (customEditedText !== null) {
      setFormChangedAfterManualEdit(true);
    }
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleCnicChange = (key: string, raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 13);
    let formatted = digits;
    if (digits.length > 5 && digits.length <= 12) {
      formatted = `${digits.slice(0, 5)}-${digits.slice(5)}`;
    } else if (digits.length > 12) {
      formatted = `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
    }
    handleFieldChange(key, formatted);
  };

  const handlePersonsChange = (entries: DraftPersonEntry[]) => {
    setFormValues((prev) =>
      syncPersonsToFormValues(entries, template.person_form_config, effectiveTemplate.language, prev)
    );
    if (customEditedText !== null) {
      setFormChangedAfterManualEdit(true);
    }
  };

  const handlePartitionPartiesChange = (nextParties: PartitionPartyEntry[]) => {
    setFormValues((prev) => {
      const next: Record<string, any> = {
        ...prev,
        __partition_parties: nextParties,
      };
      if (nextParties[0]) {
        next.party1_name = nextParties[0].name;
        next.party1_father = nextParties[0].father_name;
        next.party1_cnic = nextParties[0].cnic;
        next.party1_address = nextParties[0].address;
      }
      if (nextParties[1]) {
        next.party2_name = nextParties[1].name;
        next.party2_father = nextParties[1].father_name;
        next.party2_cnic = nextParties[1].cnic;
        next.party2_address = nextParties[1].address;
      }
      return next;
    });
    if (customEditedText !== null) {
      setFormChangedAfterManualEdit(true);
    }
  };

  const handlePartitionPropertiesChange = (nextProperties: PartitionPropertyEntry[]) => {
    setFormValues((prev) => ({
      ...prev,
      __partition_properties: nextProperties,
    }));
    if (customEditedText !== null) {
      setFormChangedAfterManualEdit(true);
    }
  };

  const handleInsertAmountWords = (fieldKey: string, enWords: string, urWords: string) => {
    const wordsKeyEn = `${fieldKey}_words`;
    const wordsKeyUr = `${fieldKey}_words_ur`;
    const hasEnWordsField = template.fields.some((fld) => fld.placeholder_key === wordsKeyEn);
    const hasUrWordsField = template.fields.some((fld) => fld.placeholder_key === wordsKeyUr);
    if (hasEnWordsField || hasUrWordsField) {
      if (hasEnWordsField) handleFieldChange(wordsKeyEn, enWords);
      if (hasUrWordsField) handleFieldChange(wordsKeyUr, urWords);
      return;
    }
    const line =
      effectiveTemplate.language === 'ur'
        ? `مبلغ (لفظوں میں): ${urWords} (${enWords})`
        : `Amount in Words: ${enWords} (${urWords})`;
    const existingExtra =
      typeof formValues.__additional_clauses === 'string'
        ? formValues.__additional_clauses.trim()
        : '';
    if (!existingExtra.includes(enWords)) {
      handleFieldChange(
        '__additional_clauses',
        existingExtra ? `${existingExtra}\n${line}` : line
      );
    }
  };

  // Clear Form (فارم خالی کریں)
  const handleClearForm = () => {
    try {
      localStorage.removeItem(getSimpleInputsStorageKey(template.id));
      localStorage.removeItem(getSimpleTextStorageKey(template.id, activeVariant.id));
    } catch {
      // ignore
    }
    setFormValues(buildEmptyTemplateValues(template, {}));
    setCustomEditedText(null);
    setFormChangedAfterManualEdit(false);
    setFieldErrors({});
    showToast(isUrdu ? 'فارم کے تمام خانے خالی کر دیے گئے۔' : 'Form cleared.');
  };

  // Focus Preview for Direct Editing (ایڈٹ کریں)
  const handleFocusPreviewEdit = () => {
    if (previewTextareaRef.current) {
      previewTextareaRef.current.focus();
    }
    showToast(
      isUrdu
        ? 'اب آپ براہِ راست دستاویز میں ترمیم کر سکتے ہیں۔'
        : 'You can now edit the document text directly.'
    );
  };

  // Save Inputs & Edited Text (محفوظ کریں)
  const handleSaveDraftLocal = () => {
    try {
      localStorage.setItem(getSimpleInputsStorageKey(template.id), JSON.stringify(formValues));
      if (customEditedText !== null) {
        localStorage.setItem(
          getSimpleTextStorageKey(template.id, activeVariant.id),
          customEditedText
        );
      } else {
        localStorage.removeItem(getSimpleTextStorageKey(template.id, activeVariant.id));
      }
      showToast(isUrdu ? 'ڈیٹا اور متن محفوظ ہو گیا!' : 'Form & draft text saved!');
    } catch {
      showToast(isUrdu ? 'محفوظ کرنے میں دشواری پیش آئی۔' : 'Could not save to browser storage.');
    }
  };

  // Reset Preview to Auto-Generated Text (اصل ری سیٹ)
  const handleResetToAutoText = () => {
    try {
      localStorage.removeItem(getSimpleTextStorageKey(template.id, activeVariant.id));
    } catch {
      // ignore
    }
    setCustomEditedText(null);
    setFormChangedAfterManualEdit(false);
    showToast(isUrdu ? 'اصل خودکار متن بحال کر دیا گیا۔' : 'Synced with live form text.');
  };

  // Copy Full Text (کاپی)
  const handleCopyText = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(activeSheetText);
      }
      setCopied(true);
      showToast(isUrdu ? 'مکمل دستاویز کاپی ہو گئی!' : 'Document text copied!');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(isUrdu ? 'کاپی نہیں ہو سکا۔' : 'Copy failed.');
    }
  };

  // Open Print / PDF View (پرنٹ / PDF)
  const handleOpenPrintPreview = () => {
    void StorageService.recordCompletedService(
      'draft',
      `${effectiveTemplate.id}:${effectiveTemplate.language}:${activeSheetText.trim()}`
    );
    onPreviewDraft(activeSheetText, formValues, effectiveTemplate.language);
  };

  const filledFieldCount = template.fields.filter((f) => {
    const v = formValues[f.placeholder_key];
    return typeof v === 'boolean' ? v : String(v ?? '').trim().length > 0;
  }).length;

  const isDeedHukamVehicle =
    template.is_vehicle_module === true ||
    category.id === 'cat-stamps' ||
    template.is_bank_business_module === true ||
    category.id === 'cat-bank-business' ||
    template.is_court_legal_module === true ||
    category.id === 'cat-courts' ||
    template.is_overseas_module === true ||
    category.id === 'cat-overseas' ||
    template.is_taxation_module === true ||
    category.id === 'cat-taxation' ||
    template.is_local_govt_module === true ||
    category.id === 'cat-local-govt' ||
    template.is_identity_passport_module === true ||
    template.is_employment_hr_module === true ||
    category.id === 'cat-employment-hr' ||
    template.is_revenue_dept_module === true ||
    category.id === 'cat-patwar';

  const baseInputClasses = (hasError: boolean, isEmptyRequired = false) =>
    `w-full min-h-[40px] border rounded-lg text-[13px] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-colors ${
      hasError
        ? 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/20'
        : isDeedHukamVehicle && isEmptyRequired
        ? 'border-red-300 bg-red-50/50 dark:bg-red-950/20 dark:border-red-800/70 focus:border-emerald-700'
        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 focus:border-emerald-700 dark:focus:border-amber-400'
    }`;

  const renderFieldControl = (field: FormField) => {
    const hasError = !!fieldErrors[field.placeholder_key];
    const value = formValues[field.placeholder_key] ?? '';
    const isLong = field.field_type === 'long_text' || field.field_type === 'address';
    const isEmptyRequired =
      Boolean(field.required) &&
      (typeof value === 'boolean' ? !value : String(value ?? '').trim().length === 0);

    return (
      <div key={field.id} className={isLong ? 'sm:col-span-2' : ''}>
        <label
          className={`block font-bold text-slate-800 dark:text-slate-200 mb-1.5 ${
            isUrdu ? 'text-[14px] leading-snug' : 'text-[12.5px]'
          }`}
        >
          <span>{isUrdu ? field.label_ur : field.label}</span>
          {field.required && <span className="text-rose-600 dark:text-amber-400 ms-1">*</span>}
        </label>

        {field.field_type === 'cnic' ? (
          <div className="relative">
            <CreditCard className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              dir="ltr"
              value={value}
              onChange={(e) => handleCnicChange(field.placeholder_key, e.target.value)}
              placeholder={field.placeholder || '35202-1234567-1'}
              className={`${baseInputClasses(hasError, isEmptyRequired)} ps-9 pe-3 py-2 font-mono tabular-nums`}
            />
          </div>
        ) : field.field_type === 'mobile' ? (
          <div className="relative">
            <Phone className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              dir="ltr"
              value={value}
              onChange={(e) => handleFieldChange(field.placeholder_key, e.target.value)}
              placeholder={field.placeholder || '0300-1234567'}
              className={`${baseInputClasses(hasError, isEmptyRequired)} ps-9 pe-3 py-2 font-mono tabular-nums`}
            />
          </div>
        ) : field.field_type === 'date' ? (
          <div className="relative">
            <Calendar className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="date"
              value={value}
              onChange={(e) => handleFieldChange(field.placeholder_key, e.target.value)}
              className={`${baseInputClasses(hasError, isEmptyRequired)} ps-9 pe-3 py-2 font-mono tabular-nums`}
            />
          </div>
        ) : field.field_type === 'amount' ? (
          <div className="relative">
            <span className="absolute start-3 top-1/2 -translate-y-1/2 text-[11px] font-mono font-bold text-amber-700 dark:text-amber-400 pointer-events-none">
              PKR
            </span>
            <input
              type="text"
              dir="ltr"
              value={value}
              onChange={(e) => handleFieldChange(field.placeholder_key, e.target.value)}
              placeholder={field.placeholder || '50,000'}
              className={`${baseInputClasses(hasError, isEmptyRequired)} ps-12 pe-3 py-2 font-mono tabular-nums`}
            />
          </div>
        ) : field.field_type === 'dropdown' ? (
          <select
            value={value}
            onChange={(e) => handleFieldChange(field.placeholder_key, e.target.value)}
            className={`${baseInputClasses(hasError, isEmptyRequired)} px-3 py-2 cursor-pointer`}
          >
            <option value="">{isUrdu ? 'انتخاب کریں...' : 'Select...'}</option>
            {(isUrdu && field.options_ur ? field.options_ur : field.options || []).map((opt, i) => (
              <option key={i} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        ) : field.field_type === 'radio' ? (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {(isUrdu && field.options_ur ? field.options_ur : field.options || []).map((opt, i) => (
              <label
                key={i}
                className="flex items-center gap-2 cursor-pointer bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-lg text-xs text-slate-800 dark:text-slate-200"
              >
                <input
                  type="radio"
                  name={field.placeholder_key}
                  value={opt}
                  checked={value === opt}
                  onChange={(e) => handleFieldChange(field.placeholder_key, e.target.value)}
                  className="w-3.5 h-3.5 text-emerald-700"
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        ) : field.field_type === 'checkbox' ? (
          <label className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={!!value}
              onChange={(e) => handleFieldChange(field.placeholder_key, e.target.checked)}
              className="w-4 h-4 text-emerald-700 rounded"
            />
            <span className="text-xs text-slate-800 dark:text-slate-200">
              {isUrdu ? field.label_ur : field.label}
            </span>
          </label>
        ) : isLong ? (
          <textarea
            rows={field.field_type === 'address' ? 2 : 3}
            value={value}
            onChange={(e) => handleFieldChange(field.placeholder_key, e.target.value)}
            placeholder={isUrdu && field.placeholder_ur ? field.placeholder_ur : field.placeholder}
            className={`${baseInputClasses(hasError, isEmptyRequired)} p-2.5 leading-relaxed`}
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => handleFieldChange(field.placeholder_key, e.target.value)}
            placeholder={isUrdu && field.placeholder_ur ? field.placeholder_ur : field.placeholder}
            className={`${baseInputClasses(hasError, isEmptyRequired)} px-3 py-2`}
          />
        )}

        {/* Quick Amount-in-Words Helper for Monetary Fields */}
        {(() => {
          if (!isMonetaryField(field)) return null;
          const numeric = parseNumericAmount(value);
          if (numeric === null || numeric <= 0) return null;
          const enWords = numberToEnglishWordsPak(numeric);
          const urWords = numberToUrduWordsPak(numeric);
          if (!enWords) return null;
          return (
            <div className="mt-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-center justify-between gap-2 text-[11.5px]">
              <span className="truncate text-emerald-950 dark:text-amber-200 font-medium">
                {isUrdu ? urWords : enWords}
              </span>
              <button
                type="button"
                onClick={() => handleInsertAmountWords(field.placeholder_key, enWords, urWords)}
                className="text-[11px] font-bold text-amber-800 dark:text-amber-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isUrdu ? 'الفاظ میں درج کریں' : 'Insert Words'}
              </button>
            </div>
          );
        })()}

        {hasError && (
          <p className="text-[11.5px] text-rose-600 dark:text-rose-400 mt-1 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{fieldErrors[field.placeholder_key]}</span>
          </p>
        )}
      </div>
    );
  };

  // Group fields cleanly by section if defined
  const groupedSections = useMemo(() => {
    const hasSections = template.fields.some((f) => Boolean(f.section_id));
    if (!hasSections) return null;
    const sections: Array<{
      id: string;
      title?: string;
      title_ur?: string;
      fields: FormField[];
    }> = [];
    template.fields.forEach((f) => {
      const sid = f.section_id || 'general';
      let sec = sections.find((s) => s.id === sid);
      if (!sec) {
        sec = { id: sid, title: f.section_title, title_ur: f.section_title_ur, fields: [] };
        sections.push(sec);
      }
      sec.fields.push(f);
    });
    return sections;
  }, [template.fields]);

  return (
    <div
      className={`flex flex-col gap-3 w-full lg:h-full ${isUrdu ? 'font-urdu' : 'font-sans'}`}
    >
      {/* Single-Row Traditional Court Deed Top Bar — Title, Draft Language Switch & Back */}
      <div className="px-4 sm:px-5 py-2.5 rounded-xl bg-emerald-950 text-white border border-emerald-900 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-[11px] text-emerald-200/90 font-mono truncate">
              <span>{isUrdu ? category.name_ur : category.name}</span>
              {template.serial_code ? (
                <>
                  <span className="mx-1.5 text-emerald-500" aria-hidden="true">·</span>
                  <span>{template.serial_code}</span>
                </>
              ) : !template.serial_code &&
                subcategory?.name_ur &&
                subcategory.name_ur !== category.name_ur ? (
                <>
                  <span className="mx-1.5 text-emerald-500" aria-hidden="true">·</span>
                  <span>{isUrdu ? subcategory.name_ur : subcategory.name}</span>
                </>
              ) : null}
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-white truncate leading-snug">
              {isUrdu ? template.title_ur : template.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {availableVariants.length > 1 && (
            <div className="inline-flex items-center p-1 rounded-lg bg-emerald-900 border border-emerald-800 gap-1">
              {availableVariants.slice(0, 3).map((variant) => {
                const active = variant.id === activeVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(variant.id);
                      setCustomEditedText(loadSavedCustomText(template.id, variant.id));
                      setFormChangedAfterManualEdit(false);
                    }}
                    className={`px-3 h-8 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-emerald-100 hover:bg-emerald-800'
                    }`}
                  >
                    {variant.language === 'ur' ? (isUrdu ? 'اردو' : 'Urdu') : 'English'}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={onBack}
            className="px-3.5 h-10 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isUrdu ? <ArrowRight className="w-4 h-4 shrink-0" /> : <ArrowLeft className="w-4 h-4 shrink-0" />}
            <span>{isUrdu ? 'واپس' : 'Back'}</span>
          </button>
        </div>
      </div>

      {/* Transient Confirmation Notice */}
      {toastNotice && (
        <div className="px-4 py-2 rounded-lg bg-slate-900 text-amber-300 border border-amber-500/50 text-xs font-bold flex items-center gap-2 shrink-0">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastNotice}</span>
        </div>
      )}

      {/* Direct Single-Screen 2-Panel Court Deed Workspace: Data Entry Form + Live Editable Court Sheet */}
      <div
        className={`grid grid-cols-1 ${
          isDeedHukamVehicle ? 'lg:grid-cols-2 gap-4 lg:gap-5' : 'lg:grid-cols-12 gap-3.5'
        } flex-1 min-h-0 items-stretch`}
      >
        {/* PANEL 1: Direct Deed Data Entry Form (ڈیٹا ان پٹ فارم) */}
        <div
          className={`${
            isDeedHukamVehicle
              ? 'bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800'
              : 'lg:col-span-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800'
          } flex flex-col overflow-hidden min-h-0`}
        >
          <div
            className={`bg-emerald-900 text-white ${
              isDeedHukamVehicle ? 'px-4 sm:px-6 py-3 sm:py-3.5' : 'px-4 py-2.5'
            } border-b border-emerald-800 flex flex-wrap items-center justify-between gap-2 shrink-0`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <PenLine className="w-4 h-4 text-amber-300 shrink-0" />
              <h3 className="font-bold text-sm sm:text-base text-amber-300 truncate">
                {isUrdu ? 'ڈیٹا ان پٹ فارم' : 'Deed Entry Form'}
              </h3>
              <span
                className={
                  isDeedHukamVehicle
                    ? 'text-[11px] bg-emerald-800 px-2.5 py-0.5 rounded-full text-emerald-100 font-mono tabular-nums shrink-0'
                    : 'text-[11px] font-mono tabular-nums text-emerald-200/90 shrink-0'
                }
              >
                {isDeedHukamVehicle
                  ? `${isUrdu ? 'فیلڈز پُر کریں' : 'Fill Fields'} · ${filledFieldCount}/${template.fields.length}`
                  : `${filledFieldCount}/${template.fields.length}`}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowClientAutofill((prev) => !prev)}
                className={`px-3 h-8 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs ${
                  showClientAutofill
                    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                    : 'bg-emerald-700 hover:bg-emerald-600 text-white border border-emerald-500/50'
                }`}
                title={
                  isUrdu
                    ? 'محفوظ کلائنٹ کی تفصیلات ایک کلک میں آٹو فل کریں'
                    : 'Auto-fill saved client details in 1 click'
                }
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isUrdu ? 'کلائنٹ آٹو فل' : 'Client Auto-Fill'}
                  {savedClients.length > 0 ? ` (${savedClients.length})` : ''}
                </span>
              </button>

              <button
                type="button"
                onClick={handleClearForm}
                className="px-3 h-8 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                title={isUrdu ? 'فارم کے تمام خانے خالی کریں' : 'Clear all form inputs'}
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? 'فارم خالی کریں' : 'Clear Form'}</span>
              </button>
            </div>
          </div>

          <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4">
            {showClientAutofill && (
              <ClientDraftPickerPanel
                currentUser={autofillUser}
                lang={lang}
                templateFields={template.fields}
                formValues={formValues}
                preselectedClient={preselectedClient}
                onApplyClient={handleApplyClientAutofill}
                onClose={() => setShowClientAutofill(false)}
              />
            )}
            {groupedSections ? (
              groupedSections.map((sec, idx) => (
                <React.Fragment key={sec.id}>
                  <div className="space-y-3 pb-4 border-b border-slate-200/80 dark:border-slate-800 last:border-b-0 last:pb-0">
                    {(sec.title || sec.title_ur) && (
                      <h4
                        className={
                          isDeedHukamVehicle
                            ? 'text-xs sm:text-[13px] font-extrabold text-emerald-900 dark:text-amber-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/70 px-3 py-1.5 rounded-lg flex items-center gap-2'
                            : 'text-[13px] font-extrabold text-emerald-950 dark:text-amber-300 flex items-center gap-2 pb-1 border-b border-slate-100 dark:border-slate-800/80'
                        }
                      >
                        <span className="font-mono tabular-nums text-emerald-700 dark:text-amber-400">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{isUrdu ? sec.title_ur || sec.title : sec.title}</span>
                      </h4>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {sec.fields.map(renderFieldControl)}
                    </div>
                  </div>
                  {isDynamicPartitionTemplate && sec.id === 'sec_meta' && (
                    <DynamicPartitionBuilder
                      parties={getDefaultPartitionParties(formValues)}
                      properties={getDefaultPartitionProperties(formValues)}
                      isUrdu={isUrdu}
                      onChangeParties={handlePartitionPartiesChange}
                      onChangeProperties={handlePartitionPropertiesChange}
                    />
                  )}
                </React.Fragment>
              ))
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {template.fields.map(renderFieldControl)}
              </div>
            )}

            {/* Repeatable Parties / Witnesses Section (when configured on template) */}
            {template.person_form_config?.enabled && (
              <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800">
                <PersonsRepeaterSection
                  config={template.person_form_config}
                  entries={
                    Array.isArray(formValues.__persons_entries) ? formValues.__persons_entries : []
                  }
                  onChange={handlePersonsChange}
                  fieldErrors={fieldErrors}
                  savedClients={savedClients}
                  actingUser={actingUser}
                  templateLanguage={effectiveTemplate.language}
                  isUrdu={isUrdu}
                />
              </div>
            )}

            {/* Optional Additional Conditions */}
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
              <label
                className={`block font-bold text-slate-800 dark:text-slate-200 ${
                  isUrdu ? 'text-[14px]' : 'text-[12.5px]'
                }`}
              >
                {isUrdu ? 'اضافی شرائط (اختیاری)' : 'Additional Conditions (Optional)'}
              </label>
              <textarea
                rows={3}
                dir={previewIsUrdu ? 'rtl' : 'ltr'}
                value={formValues.__additional_clauses || ''}
                onChange={(e) => handleFieldChange('__additional_clauses', e.target.value)}
                placeholder={
                  isUrdu
                    ? 'اگر کوئی اضافی شرط شامل کرنی ہو تو یہاں لکھیں...'
                    : 'Type any extra terms or conditions here...'
                }
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 focus:border-emerald-700 rounded-lg p-2.5 text-[13px] text-slate-900 dark:text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-500/35"
              />
            </div>
          </div>
        </div>

        {/* PANEL 2: Live Editable Traditional Court Deed Paper (لائیو پریویو) */}
        <div
          className={`${
            isDeedHukamVehicle
              ? 'bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800'
              : 'lg:col-span-7 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800'
          } flex flex-col overflow-hidden min-h-0`}
        >
          <div
            className={`bg-emerald-900 text-white ${
              isDeedHukamVehicle ? 'px-4 sm:px-6 py-3 sm:py-3.5' : 'px-4 py-2.5'
            } border-b border-emerald-800 flex flex-wrap items-center justify-between gap-2 shrink-0`}
          >
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <Eye className="w-4 h-4 text-amber-300 shrink-0" />
              <h3 className="font-bold text-sm sm:text-base text-amber-300 whitespace-nowrap">
                {isDeedHukamVehicle
                  ? isUrdu
                    ? 'لائیو پریویو'
                    : 'Live Preview'
                  : isUrdu
                  ? 'لائیو دستاویز'
                  : 'Live Deed Sheet'}
              </h3>
              <span
                className={
                  isDeedHukamVehicle
                    ? 'text-[11px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-0.5 rounded-full font-bold whitespace-nowrap'
                    : 'text-[11px] text-emerald-200/90 truncate hidden sm:inline'
                }
              >
                {isDeedHukamVehicle
                  ? customEditedText !== null
                    ? isUrdu
                      ? 'براہ راست ترمیم فعال'
                      : 'Direct Edit Active'
                    : isUrdu
                    ? 'براہ راست ترمیم فعال'
                    : 'Auto-Synced · Direct Edit'
                  : `· ${
                      customEditedText !== null
                        ? isUrdu
                          ? 'دستی ترمیم فعال'
                          : 'Manual Edit Mode'
                        : isUrdu
                        ? 'فارم کے ساتھ خودکار اپڈیٹ'
                        : 'Auto-Synced with Form'
                    }`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleFocusPreviewEdit}
                className="px-2.5 h-8 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PenLine className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? 'ایڈٹ کریں' : 'Edit'}</span>
              </button>

              <button
                type="button"
                onClick={handleSaveDraftLocal}
                className="px-2.5 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? 'محفوظ کریں' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetToAutoText}
                disabled={customEditedText === null}
                className="px-2.5 h-8 rounded-lg bg-emerald-950 hover:bg-emerald-800 disabled:opacity-45 text-emerald-100 border border-emerald-700 text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                title={isUrdu ? 'اصل خودکار متن پر واپس لائیں' : 'Reset back to auto-generated draft'}
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? 'اصل ری سیٹ' : 'Reset'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className="px-2.5 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
                <span>{copied ? (isUrdu ? 'کاپی ہو گیا' : 'Copied') : isUrdu ? 'کاپی' : 'Copy'}</span>
              </button>

              <a
                href={buildLiveWhatsAppShareHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 h-8 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 text-xs font-extrabold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                title={isUrdu ? 'کلائنٹ کو واٹس ایپ پر خلاصہ بھیجیں' : 'Share draft summary via WhatsApp'}
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? 'واٹس ایپ' : 'WhatsApp'}</span>
              </a>

              <button
                type="button"
                onClick={handleOpenPrintPreview}
                className="px-3 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? 'پرنٹ / PDF' : 'Print / PDF'}</span>
              </button>
            </div>
          </div>

          <div
            className={`flex-1 ${
              isDeedHukamVehicle
                ? 'p-3 sm:p-5 bg-amber-50/50 dark:bg-slate-950'
                : 'p-3 sm:p-4 bg-[#f4f1e8] dark:bg-slate-950'
            } flex flex-col gap-2.5 min-h-0`}
          >
            {formChangedAfterManualEdit && customEditedText !== null ? (
              <div className="px-3 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950 dark:text-amber-200 shrink-0">
                <span>
                  {isUrdu
                    ? 'آپ نے فارم میں تبدیلی کی ہے، مگر دستاویز دستی ترمیم کی حالت میں ہے۔'
                    : 'Form fields changed while manual text edits are active.'}
                </span>
                <button
                  type="button"
                  onClick={handleResetToAutoText}
                  className="px-2.5 py-1 rounded-md bg-emerald-800 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3 shrink-0" />
                  <span>{isUrdu ? 'فارم سے اپڈیٹ کریں' : 'Sync from Form'}</span>
                </button>
              </div>
            ) : isDeedHukamVehicle ? (
              <div className="text-xs text-amber-950 dark:text-amber-200 bg-amber-100/90 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/70 px-3 py-2 rounded-xl flex items-center justify-between gap-2 shadow-2xs shrink-0">
                <span className="flex items-center gap-2">
                  <PenLine className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span>
                    {isUrdu
                      ? 'سہولت برائے متن: آپ نیچے سفید باکس میں موجود کسی بھی جملے یا لفظ پر کلک کر کے اپنی مرضی سے لکھ سکتے ہیں۔'
                      : 'Direct Text Editing: Click anywhere inside the sheet below to edit any word or sentence directly.'}
                  </span>
                </span>
                <span className="font-mono text-[10.5px] text-amber-900/80 dark:text-amber-300 tabular-nums shrink-0">
                  {previewIsUrdu ? 'RTL · اردو' : 'LTR · English'}
                </span>
              </div>
            ) : (
              <div className="text-xs text-slate-700 dark:text-slate-300 flex items-center justify-between gap-2 px-1 shrink-0">
                <span>
                  {isUrdu
                    ? 'براہِ راست دستاویز میں کہیں بھی کلک کر کے عبارت تبدیل کر سکتے ہیں۔'
                    : 'Click anywhere on the deed paper below to edit wording directly.'}
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  {previewIsUrdu ? 'RTL · اردو' : 'LTR · English'}
                </span>
              </div>
            )}

            <textarea
              ref={previewTextareaRef}
              dir={previewIsUrdu ? 'rtl' : 'ltr'}
              spellCheck={false}
              value={activeSheetText}
              onChange={(e) => {
                setCustomEditedText(e.target.value);
                setFormChangedAfterManualEdit(false);
              }}
              className={`w-full flex-1 min-h-[500px] lg:min-h-0 ${
                isDeedHukamVehicle
                  ? 'p-4 sm:p-6 bg-[#fffdf5] dark:bg-slate-900 border-2 border-dashed border-amber-400 dark:border-amber-500/60 rounded-xl shadow-sm focus:ring-2 focus:ring-amber-500/50'
                  : 'p-5 sm:p-7 bg-[#fffdf7] dark:bg-slate-900 border border-amber-300/90 dark:border-amber-500/40 rounded-lg shadow-2xs focus:ring-2 focus:ring-amber-500/40'
              } text-slate-900 dark:text-slate-100 focus:outline-none resize-none whitespace-pre-wrap ${
                previewIsUrdu
                  ? 'font-urdu text-[18px] leading-[2.25]'
                  : 'font-serif text-[14.5px] leading-[1.9]'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
