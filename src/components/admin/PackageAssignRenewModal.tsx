import React, { useState, useEffect } from 'react';
import {
  User,
  Package,
  DurationType,
  PaymentMethod,
  PaymentStatus,
} from '../../types';
import {
  StorageService,
  parsePricePkr,
  formatPricePkr,
  getDurationDaysForType,
  todayIsoDate,
  addDaysIsoDate,
} from '../../services/storage';
import { X, PackageCheck, RefreshCw, UserCheck, Calendar, DollarSign, Shield } from 'lucide-react';

interface PackageAssignRenewModalProps {
  isOpen: boolean;
  mode: 'approve_assign' | 'assign' | 'renew';
  vendor: User | null;
  packages: Package[];
  adminName: string;
  lang: 'ur' | 'en';
  onClose: () => void;
  onSuccess: () => void;
}

export const PackageAssignRenewModal: React.FC<PackageAssignRenewModalProps> = ({
  isOpen,
  mode,
  vendor,
  packages,
  adminName,
  lang,
  onClose,
  onSuccess,
}) => {
  const isUrdu = lang === 'ur';

  const [packageId, setPackageId] = useState<string>('');
  const [durationType, setDurationType] = useState<DurationType>('monthly');
  const [customDays, setCustomDays] = useState<number>(30);
  const [startDate, setStartDate] = useState<string>(todayIsoDate());
  const [endDate, setEndDate] = useState<string>(addDaysIsoDate(todayIsoDate(), 30));
  const [maxDocs, setMaxDocs] = useState<number>(50);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [transactionReference, setTransactionReference] = useState<string>('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Pending');
  const [adminNotes, setAdminNotes] = useState<string>('');
  const [allowPdfDownload, setAllowPdfDownload] = useState<boolean>(true);
  const [allowPrint, setAllowPrint] = useState<boolean>(true);
  const [allowSavedDocuments, setAllowSavedDocuments] = useState<boolean>(true);
  const [exportAllowed, setExportAllowed] = useState<boolean>(true);
  const [resetUsage, setResetUsage] = useState<boolean>(true);

  const selectedPkg = packages.find((p) => p.id === packageId) || packages[0];
  const originalPrice = parsePricePkr(selectedPkg?.price_pkr, selectedPkg?.price_amount);
  const finalAmount = Math.max(0, originalPrice - Math.max(0, discountAmount));

  // Initialize form whenever modal opens or vendor changes
  useEffect(() => {
    if (!isOpen || !vendor || packages.length === 0) return;

    const preferredPkg =
      packages.find((p) => p.id === vendor.package_id) ||
      packages.find((p) => p.id === 'pkg-standard') ||
      packages[0];

    setPackageId(preferredPkg.id);
    const dType: DurationType = preferredPkg.duration_type || 'monthly';
    setDurationType(dType);
    const dDays = getDurationDaysForType(dType, preferredPkg.duration_days);
    setCustomDays(dDays);

    if (mode === 'renew') {
      const computed = StorageService.computeRenewalDates(vendor, dDays);
      setStartDate(computed.startDate);
      setEndDate(computed.endDate);
    } else {
      const today = todayIsoDate();
      setStartDate(today);
      setEndDate(addDaysIsoDate(today, dDays));
    }

    setMaxDocs(preferredPkg.max_documents || 50);
    setDiscountAmount(0);
    setPaidAmount(0);
    setPaymentMethod('Cash');
    setTransactionReference('');
    setPaymentStatus('Pending');
    setAdminNotes('');
    setAllowPdfDownload(preferredPkg.allow_pdf_download ?? true);
    setAllowPrint(preferredPkg.allow_print ?? true);
    setAllowSavedDocuments(preferredPkg.allow_saved_documents ?? true);
    setExportAllowed(preferredPkg.export_allowed ?? true);
    setResetUsage(true);
  }, [isOpen, vendor, mode, packages]);

  // Auto recalculate dates when package/duration/start changes
  const handlePackageChange = (pid: string) => {
    setPackageId(pid);
    const p = packages.find((x) => x.id === pid);
    if (!p || !vendor) return;
    const dType: DurationType = p.duration_type || 'custom';
    const dDays = getDurationDaysForType(dType, p.duration_days);
    setDurationType(dType);
    setCustomDays(dDays);
    setMaxDocs(p.max_documents);
    setAllowPdfDownload(p.allow_pdf_download ?? true);
    setAllowPrint(p.allow_print ?? true);
    setAllowSavedDocuments(p.allow_saved_documents ?? true);
    setExportAllowed(p.export_allowed ?? true);

    if (mode === 'renew') {
      const computed = StorageService.computeRenewalDates(vendor, dDays);
      setStartDate(computed.startDate);
      setEndDate(computed.endDate);
    } else {
      setEndDate(addDaysIsoDate(startDate, dDays));
    }
  };

  const handleDurationTypeChange = (dType: DurationType) => {
    setDurationType(dType);
    const dDays = getDurationDaysForType(dType, customDays);
    setCustomDays(dDays);
    if (mode === 'renew' && vendor) {
      const computed = StorageService.computeRenewalDates(vendor, dDays);
      setStartDate(computed.startDate);
      setEndDate(computed.endDate);
    } else {
      setEndDate(addDaysIsoDate(startDate, dDays));
    }
  };

  const handleStartDateChange = (nextStart: string) => {
    setStartDate(nextStart);
    const dDays = getDurationDaysForType(durationType, customDays);
    setEndDate(addDaysIsoDate(nextStart, dDays));
  };

  const handleCustomDaysChange = (days: number) => {
    const safeDays = Math.max(1, days || 1);
    setCustomDays(safeDays);
    if (durationType === 'custom') {
      setEndDate(addDaysIsoDate(startDate, safeDays));
    }
  };

  if (!isOpen || !vendor) return null;

  const renewalCalc =
    mode === 'renew'
      ? StorageService.computeRenewalDates(vendor, getDurationDaysForType(durationType, customDays))
      : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!packageId) return;

    const effectiveDays = getDurationDaysForType(durationType, customDays);

    if (mode === 'renew') {
      StorageService.adminRenewVendorPackage(
        vendor.id,
        {
          packageId,
          durationType,
          durationDays: effectiveDays,
          startDate,
          expiryDate: endDate,
          maxDocs,
          discountAmount,
          paidAmount,
          paymentMethod,
          transactionReference: transactionReference.trim() || undefined,
          paymentStatus,
          adminNotes: adminNotes.trim() || undefined,
        },
        adminName
      );
    } else {
      StorageService.assignPackageToVendor(
        vendor.id,
        packageId,
        {
          startDate,
          expiryDate: endDate,
          durationType,
          durationDays: effectiveDays,
          maxDocs,
          discountAmount,
          paidAmount,
          paymentMethod,
          transactionReference: transactionReference.trim() || undefined,
          paymentStatus,
          adminNotes: adminNotes.trim() || undefined,
          allowPdfDownload,
          allowPrint,
          allowSavedDocuments,
          exportAllowed,
          actionType: 'assignment',
          activateVendor: true,
          resetUsage,
        },
        adminName
      );
    }

    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className={`bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100 ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            {mode === 'renew' ? (
              <RefreshCw className="w-5 h-5 text-sky-400" />
            ) : mode === 'approve_assign' ? (
              <UserCheck className="w-5 h-5 text-emerald-400" />
            ) : (
              <PackageCheck className="w-5 h-5 text-amber-400" />
            )}
            <div>
              <h3 className="text-base font-bold text-white font-serif">
                {mode === 'renew'
                  ? isUrdu
                    ? 'وینڈر پیکج کی تجدید (Renew Package)'
                    : 'Renew Vendor Package'
                  : mode === 'approve_assign'
                  ? isUrdu
                    ? 'وینڈر منظوری و پیکج تفویض'
                    : 'Approve Vendor & Assign Package'
                  : isUrdu
                  ? 'نیا پیکج تفویض کریں (Assign Package)'
                  : 'Assign Package to Vendor'}
              </h3>
              <p className="text-[11px] font-mono text-amber-400">
                {vendor.full_name} ({vendor.vendor_code || vendor.email})
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Renewal Date Logic Notice */}
          {mode === 'renew' && renewalCalc && (
            <div className="p-3 rounded-xl bg-sky-950/40 border border-sky-700/50 text-sky-200 flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="font-bold">
                  {renewalCalc.extendsExisting
                    ? isUrdu
                      ? 'فعال پیکج میں توسیع (Active Package Extension)'
                      : 'Active Package Extension Rule Applied'
                    : isUrdu
                    ? 'میعاد ختم شدہ پیکج کی نئی تجدید (Expired Package Renewal)'
                    : 'Expired Package Renewal Rule Applied'}
                </div>
                <div className="text-[11px] text-sky-300/90">
                  {renewalCalc.extendsExisting
                    ? isUrdu
                      ? `موجودہ میعاد (${vendor.package_expiry_date}) کے اگلے دن سے نیا دورانیہ شروع ہوگا۔`
                      : `Starts the day after current expiry (${vendor.package_expiry_date}).`
                    : isUrdu
                    ? 'چونکہ سابقہ پیکج کی میعاد ختم ہو چکی ہے، نیا دورانیہ آج کی منظوری سے شروع ہوگا۔'
                    : 'Previous package has expired; new period starts from today.'}
                </div>
              </div>
            </div>
          )}

          {/* Package & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 block mb-1 font-semibold">
                {isUrdu ? 'پیکج منتخب کریں *' : 'Select Package *'}
              </label>
              <select
                value={packageId}
                onChange={(e) => handlePackageChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
              >
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {isUrdu ? pkg.name_ur : pkg.name} — {pkg.price_pkr} ({pkg.max_documents} Docs)
                    {pkg.is_active ? '' : ' [Inactive]'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-slate-300 block mb-1 font-semibold">
                {isUrdu ? 'مدت کا انتخاب (Duration Preset)' : 'Duration Preset'}
              </label>
              <select
                value={durationType}
                onChange={(e) => handleDurationTypeChange(e.target.value as DurationType)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-400"
              >
                <option value="monthly">{isUrdu ? 'ماہانہ (30 دن / Monthly)' : 'Monthly (30 Days)'}</option>
                <option value="quarterly">{isUrdu ? 'سہ ماہی (90 دن / Quarterly)' : 'Quarterly (90 Days)'}</option>
                <option value="six_monthly">{isUrdu ? 'ششماہی (180 دن / 6 Months)' : 'Six Monthly (180 Days)'}</option>
                <option value="yearly">{isUrdu ? 'سالانہ (365 دن / Yearly)' : 'Yearly (365 Days)'}</option>
                <option value="custom">{isUrdu ? 'کسٹم دن (Custom Days)' : 'Custom Days'}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-slate-300 block mb-1 font-semibold">
                {isUrdu ? 'دن (Days)' : 'Duration Days'}
              </label>
              <input
                type="number"
                min={1}
                value={getDurationDaysForType(durationType, customDays)}
                disabled={durationType !== 'custom'}
                onChange={(e) => handleCustomDaysChange(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-white font-mono tabular-nums disabled:opacity-60"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1 font-semibold">
                {isUrdu ? 'شروع کی تاریخ' : 'Start Date'}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-white font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1 font-semibold">
                {isUrdu ? 'اختتام کی تاریخ' : 'End / Expiry Date'}
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-white font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="text-slate-300 block mb-1 font-semibold">
                {isUrdu ? 'دستاویزات کوٹہ' : 'Document Limit'}
              </label>
              <input
                type="number"
                min={1}
                value={maxDocs}
                onChange={(e) => setMaxDocs(Math.max(1, Number(e.target.value)))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-white font-mono tabular-nums"
              />
            </div>
          </div>

          {/* Financial & Payment Section */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-amber-400 text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'فیس، رعایت اور ادائیگی کی تفصیلات' : 'Billing, Discount & Payment Details'}</span>
              </h4>
              <span className="text-[11px] font-mono tabular-nums text-slate-400">
                {isUrdu ? 'اصل قیمت:' : 'Original:'} <strong className="text-white">{formatPricePkr(originalPrice)}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-slate-300 block mb-1 font-medium">
                  {isUrdu ? 'رعایت (Discount PKR)' : 'Discount (PKR)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={originalPrice}
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-medium">
                  {isUrdu ? 'حتمی قابلِ ادا رقم' : 'Final Payable Amount'}
                </label>
                <div className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-3 py-2 text-emerald-400 font-bold font-mono tabular-nums">
                  {formatPricePkr(finalAmount)}
                </div>
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-medium">
                  {isUrdu ? 'ادائیگی کا اسٹیٹس *' : 'Payment Status *'}
                </label>
                <select
                  value={paymentStatus}
                  onChange={(e) => {
                    const st = e.target.value as PaymentStatus;
                    setPaymentStatus(st);
                    if (st === 'Paid') setPaidAmount(finalAmount);
                    else if (st === 'Pending') setPaidAmount(0);
                  }}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-semibold"
                >
                  <option value="Pending">Pending (غیر ادا شدہ)</option>
                  <option value="Partial">Partial (جزوی ادائیگی)</option>
                  <option value="Paid">Paid (مکمل ادا شدہ - Admin Confirmed)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-slate-300 block mb-1 font-medium">
                  {isUrdu ? 'وصول شدہ رقم (Paid PKR)' : 'Paid Amount (PKR)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={finalAmount}
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-medium">
                  {isUrdu ? 'طریقہ ادائیگی (Method)' : 'Payment Method'}
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="Cash">Cash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Easypaisa">Easypaisa</option>
                  <option value="JazzCash">JazzCash</option>
                  <option value="Card">Card</option>
                  <option value="Online">Online</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-medium">
                  {isUrdu ? 'ٹرانزیکشن حوالہ (Tx Ref)' : 'Transaction Reference'}
                </label>
                <input
                  type="text"
                  value={transactionReference}
                  onChange={(e) => setTransactionReference(e.target.value)}
                  placeholder="Optional ref / slip #"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Granular Feature Overrides */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="text-[11px] font-mono uppercase text-slate-400 font-bold flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isUrdu ? 'اجازت نامے و اختیارات (Permissions)' : 'Package Feature Permissions'}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={allowPdfDownload}
                  onChange={(e) => setAllowPdfDownload(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span>{isUrdu ? 'PDF ڈاؤن لوڈ' : 'PDF Download'}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={allowPrint}
                  onChange={(e) => setAllowPrint(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span>{isUrdu ? 'پرنٹنگ' : 'Printing'}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={allowSavedDocuments}
                  onChange={(e) => setAllowSavedDocuments(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span>{isUrdu ? 'محفوظ دستاویزات' : 'Saved Docs'}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={resetUsage}
                  onChange={(e) => setResetUsage(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span>{isUrdu ? 'کوٹہ 0 سے شروع کریں' : 'Reset Used Quota'}</span>
              </label>
            </div>
          </div>

          <div>
            <label className="text-slate-300 block mb-1 font-semibold">
              {isUrdu ? 'ایڈمن نوٹس (Admin Notes)' : 'Admin Notes'}
            </label>
            <textarea
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder={isUrdu ? 'پیکج تفویض یا ادائیگی سے متعلق نوٹ...' : 'Notes on package assignment or payment...'}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
            >
              {isUrdu ? 'منسوخ کریں' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold shadow-md"
            >
              {mode === 'renew'
                ? isUrdu
                  ? 'پیکج کی تجدید مکمل کریں'
                  : 'Confirm Package Renewal'
                : mode === 'approve_assign'
                ? isUrdu
                  ? 'منظور کریں اور پیکج فعال کریں'
                  : 'Approve & Activate Package'
                : isUrdu
                ? 'پیکج تفویض کریں'
                : 'Assign Package'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
