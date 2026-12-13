import React, { useState } from 'react';
import { User, DurationType, PaymentMethod } from '../../types';
import { StorageService, getDurationDaysForType, formatPricePkr, parsePricePkr } from '../../services/storage';
import { X, RefreshCw, Calendar, CheckCircle2, Upload, Trash2, Layers } from 'lucide-react';

const TOPUP_PACKS = [
  { docs: 50, pricePkr: 1000, labelEn: '+50 Extra Documents', labelUr: '+50 اضافی دستاویزات' },
  { docs: 100, pricePkr: 1800, labelEn: '+100 Extra Documents', labelUr: '+100 اضافی دستاویزات' },
  { docs: 250, pricePkr: 4000, labelEn: '+250 Extra Documents', labelUr: '+250 اضافی دستاویزات' },
] as const;

interface VendorRenewalModalProps {
  isOpen: boolean;
  currentUser: User;
  lang: 'ur' | 'en';
  initialPackageId?: string | null;
  onClose: () => void;
  onSubmitted: () => void;
}

export const VendorRenewalModal: React.FC<VendorRenewalModalProps> = ({
  isOpen,
  currentUser,
  lang,
  initialPackageId,
  onClose,
  onSubmitted,
}) => {
  const isUrdu = lang === 'ur';
  const packages = StorageService.getPackages().filter((p) => p.is_active);
  const [requestMode, setRequestMode] = useState<'package_renewal' | 'quota_topup'>('package_renewal');
  const [selectedTopupDocs, setSelectedTopupDocs] = useState<number>(50);
  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    initialPackageId || currentUser.package_id || packages[0]?.id || 'pkg-standard'
  );
  const [durationType, setDurationType] = useState<DurationType>('monthly');
  const [customDays, setCustomDays] = useState<number>(30);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Bank Transfer');
  const [txRef, setTxRef] = useState<string>('');
  const [vendorNotes, setVendorNotes] = useState<string>('');
  const [receiptImageData, setReceiptImageData] = useState<string | undefined>(undefined);
  const [receiptFilename, setReceiptFilename] = useState<string | undefined>(undefined);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);

  React.useEffect(() => {
    if (!isOpen) return;
    setSubmitted(false);
    if (initialPackageId) {
      setSelectedPkgId(initialPackageId);
      setRequestMode('package_renewal');
    } else if (currentUser.package_id) {
      setSelectedPkgId(currentUser.package_id);
    }
  }, [isOpen, initialPackageId, currentUser.package_id]);

  const billingCfg = StorageService.getNormalUserBillingSettings();

  if (!isOpen) return null;

  const selectedPkg = packages.find((p) => p.id === selectedPkgId) || packages[0];
  const selectedTopupPack = TOPUP_PACKS.find((t) => t.docs === selectedTopupDocs) || TOPUP_PACKS[0];
  const durDays = getDurationDaysForType(durationType, customDays);
  const previewDates = StorageService.computeRenewalDates(currentUser, durDays);
  const quotedPrice = parsePricePkr(selectedPkg?.price_pkr, selectedPkg?.price_amount);

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReceiptError(null);

    if (!file.type.startsWith('image/')) {
      setReceiptError(isUrdu ? 'براہ کرم صرف تصویر (JPG/PNG) اپ لوڈ کریں۔' : 'Please upload a valid receipt image (JPG/PNG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setReceiptError(isUrdu ? 'تصویر پراسیس نہیں ہو سکی۔' : 'Could not process image.');
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        let compressed = canvas.toDataURL('image/jpeg', 0.72);
        if (compressed.length > 240_000) {
          compressed = canvas.toDataURL('image/jpeg', 0.48);
        }
        if (compressed.length > 260_000) {
          setReceiptError(
            isUrdu
              ? 'رسید کی تصویر بہت بڑی ہے، براہ کرم چھوٹی تصویر منتخب کریں۔'
              : 'Receipt image is too large after compression. Please pick a smaller image.'
          );
          return;
        }
        setReceiptImageData(compressed);
        setReceiptFilename(file.name);
      };
      img.onerror = () => {
        setReceiptError(isUrdu ? 'تصویر لوڈ نہیں ہو سکی۔' : 'Failed to load image.');
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkg) return;
    const res =
      requestMode === 'quota_topup'
        ? StorageService.submitRenewalRequest(currentUser, {
            package_id: currentUser.package_id || selectedPkg.id,
            duration_type: 'monthly',
            request_type: 'quota_topup',
            topup_docs_count: selectedTopupPack.docs,
            topup_price_pkr: selectedTopupPack.pricePkr,
            payment_method: paymentMethod,
            transaction_reference: txRef.trim() || undefined,
            vendor_notes: vendorNotes.trim() || undefined,
            receipt_image_data: receiptImageData,
            receipt_filename: receiptFilename,
          })
        : StorageService.submitRenewalRequest(currentUser, {
            package_id: selectedPkg.id,
            duration_type: durationType,
            duration_days: durDays,
            request_type: 'package_renewal',
            payment_method: paymentMethod,
            transaction_reference: txRef.trim() || undefined,
            vendor_notes: vendorNotes.trim() || undefined,
            receipt_image_data: receiptImageData,
            receipt_filename: receiptFilename,
          });

    if (res.success) {
      setSubmitted(true);
      onSubmitted();
      setTimeout(() => {
        setSubmitted(false);
        onClose();
      }, 1200);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        <div className="p-5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <RefreshCw className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
                {isUrdu ? 'پیکج تجدید کی درخواست (Renewal Request)' : 'Submit Package Renewal Request'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isUrdu
                  ? 'ایڈمن کی منظوری اور ادائیگی کی تصدیق کے بعد پیکج خودکار فعال ہو جائے گا'
                  : 'Your renewal activates upon Admin approval & payment verification'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          {submitted ? (
            <div className="p-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/40 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {isUrdu ? 'تجدید کی درخواست ایڈمن کو ارسال کر دی گئی!' : 'Renewal Request Submitted to Admin!'}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {isUrdu
                  ? 'منظوری ملنے پر آپ کو پورٹل پر اطلاع موصول ہو جائے گی۔'
                  : 'You will receive an in-portal notification once approved.'}
              </p>
            </div>
          ) : (
            <>
              {/* Request Mode Switcher */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setRequestMode('package_renewal')}
                  className={`py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    requestMode === 'package_renewal'
                      ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-amber-300 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'پیکج کی تجدید' : 'Package Renewal'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRequestMode('quota_topup')}
                  className={`py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-colors ${
                    requestMode === 'quota_topup'
                      ? 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-amber-300 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'اضافی کوٹہ ٹاپ اپ' : 'Extra Quota Top-Up'}</span>
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-slate-500 dark:text-slate-400 text-[11px]">{isUrdu ? 'موجودہ پیکج و کوٹہ:' : 'Current Package & Quota:'}</div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {currentUser.package_name || 'None'} ({currentUser.used_documents || 0}/{currentUser.max_documents || 0})
                  </div>
                </div>
                <div className="text-end font-mono tabular-nums">
                  <div className="text-slate-500 dark:text-slate-400 text-[11px]">{isUrdu ? 'موجودہ میعاد:' : 'Current Expiry:'}</div>
                  <div className="font-bold text-amber-700 dark:text-amber-300">{currentUser.package_expiry_date || 'N/A'}</div>
                </div>
              </div>

              {requestMode === 'quota_topup' ? (
                <div className="space-y-2.5">
                  <label className="text-slate-700 dark:text-slate-300 block font-semibold">
                    {isUrdu ? 'اضافی دستاویزات کوٹہ پیکیج منتخب کریں *' : 'Select Extra Document Quota Pack *'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {TOPUP_PACKS.map((pack) => {
                      const active = selectedTopupDocs === pack.docs;
                      return (
                        <button
                          key={pack.docs}
                          type="button"
                          onClick={() => setSelectedTopupDocs(pack.docs)}
                          className={`p-3 rounded-xl border text-start transition-all ${
                            active
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 dark:border-amber-400 text-slate-900 dark:text-white shadow-2xs'
                              : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <div className="font-bold text-sm font-mono tabular-nums text-emerald-700 dark:text-amber-300">
                            +{pack.docs} Docs
                          </div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                            {isUrdu ? pack.labelUr : pack.labelEn}
                          </div>
                          <div className="font-mono font-bold tabular-nums text-slate-900 dark:text-white mt-1.5">
                            {formatPricePkr(pack.pricePkr)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-700/40 text-sky-900 dark:text-sky-200 text-[11px]">
                    {isUrdu
                      ? `منظوری کے بعد آپ کے موجودہ کوٹہ (${currentUser.max_documents || 0}) میں +${selectedTopupPack.docs} دستاویزات شامل ہو جائیں گی (میعاد تبدیل نہیں ہوگی)۔`
                      : `Upon Admin approval, +${selectedTopupPack.docs} documents will be added immediately to your quota (new limit: ${(currentUser.max_documents || 0) + selectedTopupPack.docs}) without altering your expiry date.`}
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                        {isUrdu ? 'پیکج منتخب کریں *' : 'Package *'}
                      </label>
                      <select
                        value={selectedPkgId}
                        onChange={(e) => setSelectedPkgId(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                      >
                        {packages.map((p) => (
                          <option key={p.id} value={p.id}>
                            {isUrdu ? p.name_ur : p.name} ({p.price_pkr})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                        {isUrdu ? 'مدت (Duration)' : 'Duration'}
                      </label>
                      <select
                        value={durationType}
                        onChange={(e) => setDurationType(e.target.value as DurationType)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                      >
                        <option value="monthly">{isUrdu ? 'ماہانہ (30 دن)' : 'Monthly (30 Days)'}</option>
                        <option value="quarterly">{isUrdu ? 'سہ ماہی (90 دن)' : 'Quarterly (90 Days)'}</option>
                        <option value="six_monthly">{isUrdu ? 'ششماہی (180 دن)' : 'Six Monthly (180 Days)'}</option>
                        <option value="yearly">{isUrdu ? 'سالانہ (365 دن)' : 'Yearly (365 Days)'}</option>
                        <option value="custom">{isUrdu ? 'کسٹم دن' : 'Custom Days'}</option>
                      </select>
                    </div>
                  </div>

                  {durationType === 'custom' && (
                    <div>
                      <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">Custom Days</label>
                      <input
                        type="number"
                        min={1}
                        value={customDays}
                        onChange={(e) => setCustomDays(Math.max(1, Number(e.target.value)))}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono tabular-nums"
                      />
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-700/40 text-sky-900 dark:text-sky-200 flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <div className="font-semibold">
                        {isUrdu ? 'متوقع نیا دورانیہ:' : 'Estimated New Period:'}{' '}
                        <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                          {previewDates.startDate} → {previewDates.endDate}
                        </span>
                      </div>
                      <div className="text-[11px] text-sky-700 dark:text-sky-300/90 font-mono tabular-nums">
                        {isUrdu ? 'پیکج فیس:' : 'Package Fee:'} <strong>{formatPricePkr(quotedPrice)}</strong>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {(() => {
                const hasJc = Boolean(billingCfg?.jazzcash_number?.trim());
                const hasEp = Boolean(billingCfg?.easypaisa_number?.trim());
                const hasBank = Boolean(billingCfg?.bank_iban?.trim() || billingCfg?.bank_name?.trim());
                const hasLegacy = Boolean(billingCfg?.payment_account_number?.trim());
                return (
                  <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 space-y-1 text-[11px]">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {isUrdu ? 'ادائیگی وصولی اکاؤنٹس' : 'Portal Payout Accounts'} —{' '}
                      {billingCfg?.payment_account_title || 'Mujahid Ayub Enterprises'}
                    </div>
                    {!hasJc && !hasEp && !hasBank && !hasLegacy ? (
                      <div className="text-amber-700 dark:text-amber-300">
                        {isUrdu
                          ? 'ادائیگی اکاؤنٹ نمبر ایڈمن سیٹنگز میں درج کیے جا رہے ہیں۔ براہِ کرم ایڈمنسٹریشن سے تصدیق کریں۔'
                          : 'Account numbers are not configured in Admin Settings yet. Contact administration for payment coordinates.'}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-emerald-800 dark:text-emerald-300">
                        {hasJc && <span>JazzCash: {billingCfg.jazzcash_number}</span>}
                        {hasEp && <span>Easypaisa: {billingCfg.easypaisa_number}</span>}
                        {hasBank && (
                          <span>
                            {billingCfg.bank_name ? `${billingCfg.bank_name}: ` : 'Bank IBAN: '}
                            {billingCfg.bank_iban}
                          </span>
                        )}
                        {hasLegacy && !hasJc && !hasEp && <span>{billingCfg.payment_account_number}</span>}
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                    {isUrdu ? 'طریقہ ادائیگی' : 'Payment Method'}
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Easypaisa">Easypaisa</option>
                    <option value="JazzCash">JazzCash</option>
                    <option value="Cash">Cash</option>
                    <option value="Online">Online</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                    {isUrdu ? 'ٹرانزیکشن / سلپ نمبر' : 'Transaction Reference'}
                  </label>
                  <input
                    type="text"
                    value={txRef}
                    onChange={(e) => setTxRef(e.target.value)}
                    placeholder="e.g. TXN-88991"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  {isUrdu ? 'ادائیگی کی رسید / اسکرین شاٹ (اختیاری)' : 'Payment Receipt Screenshot (Optional)'}
                </label>
                {receiptImageData ? (
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-emerald-300 dark:border-emerald-700/60 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={receiptImageData}
                        alt="Payment Receipt"
                        className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-white truncate">
                          {receiptFilename || 'receipt.jpg'}
                        </div>
                        <div className="text-[10px] text-emerald-700 dark:text-emerald-400">
                          {isUrdu ? 'رسید منسلک ہو گئی' : 'Receipt attached & compressed'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setReceiptImageData(undefined);
                        setReceiptFilename(undefined);
                      }}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 shrink-0"
                      title={isUrdu ? 'رسید ہٹائیں' : 'Remove receipt'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50 hover:border-emerald-500 transition-colors text-slate-600 dark:text-slate-300">
                    <Upload className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="font-medium">
                      {isUrdu
                        ? 'بینک سلپ یا ایزی پیسہ/جاز کیش اسکرین شاٹ اپ لوڈ کریں'
                        : 'Upload Bank Slip / Easypaisa / JazzCash Screenshot'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleReceiptUpload}
                      className="hidden"
                    />
                  </label>
                )}
                {receiptError && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 font-medium">{receiptError}</p>
                )}
              </div>

              <div>
                <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                  {isUrdu ? 'وینڈر نوٹ (اختیاری)' : 'Notes for Admin (Optional)'}
                </label>
                <textarea
                  rows={2}
                  value={vendorNotes}
                  onChange={(e) => setVendorNotes(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-slate-900 dark:text-white resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold">
                  {isUrdu ? 'منسوخ' : 'Cancel'}
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold">
                  {isUrdu ? 'درخواست جمع کروائیں' : 'Submit Renewal Request'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
