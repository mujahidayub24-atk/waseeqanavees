import React, { useState } from 'react';
import { Package, PaymentMethod, User } from '../types';
import { StorageService, parsePricePkr, formatPricePkr } from '../services/storage';
import { authorizedFetch } from '../services/apiAuth';
import { X, CheckCircle2, Package as PackageIcon, ShieldCheck, Loader2, CreditCard, AlertCircle } from 'lucide-react';

interface PackageBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPackage: Package | null;
  packages: Package[];
  currentUser: User;
  lang: 'ur' | 'en';
  onBooked: () => void;
}

export const PackageBookingModal: React.FC<PackageBookingModalProps> = ({
  isOpen,
  onClose,
  selectedPackage,
  packages,
  currentUser,
  lang,
  onBooked,
}) => {
  const isUrdu = lang === 'ur';
  const activePackages = packages.filter((p) => p.is_active);
  const [pkgId, setPkgId] = useState<string>(selectedPackage?.id || activePackages[0]?.id || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Bank Transfer');
  const [txRef, setTxRef] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<{
    bookingId: string;
    packageName: string;
    pricePkr: number;
    status: string;
  } | null>(null);

  React.useEffect(() => {
    if (selectedPackage?.id) {
      setPkgId(selectedPackage.id);
    } else if (activePackages[0]?.id) {
      setPkgId(activePackages[0].id);
    }
    setBookingSuccess(null);
    setError(null);
  }, [selectedPackage?.id, isOpen]);

  if (!isOpen) return null;

  const pkg = activePackages.find((p) => p.id === pkgId) || selectedPackage || activePackages[0];
  if (!pkg) return null;

  const priceAmount = parsePricePkr(pkg.price_pkr, pkg.price_amount);
  const billingCfg = StorageService.getNormalUserBillingSettings();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const resp = await authorizedFetch('/api/packages/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: pkg.id,
          packageName: pkg.name,
          pricePkr: priceAmount,
          durationDays: pkg.duration_days,
          maxDocuments: pkg.max_documents,
          paymentMethod,
          transactionReference: txRef.trim() || undefined,
          notes: notes.trim() || undefined,
          userId: currentUser.id,
          userName: currentUser.full_name,
          userRole: currentUser.role,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(data?.error || (isUrdu ? 'پیکج بکنگ مکمل نہیں ہو سکی۔' : 'Package booking request failed.'));
      }

      if (currentUser.role === 'vendor') {
        StorageService.submitRenewalRequest(currentUser, {
          package_id: pkg.id,
          duration_type: 'monthly',
          duration_days: pkg.duration_days,
          request_type: 'package_renewal',
          payment_method: paymentMethod,
          transaction_reference: txRef.trim() || undefined,
          vendor_notes: notes.trim() || undefined,
        });
      }

      setBookingSuccess({
        bookingId: data.booking?.id || `PKG-${Date.now().toString().slice(-6)}`,
        packageName: isUrdu ? pkg.name_ur : pkg.name,
        pricePkr: priceAmount,
        status: data.booking?.status || 'pending_verification',
      });
      onBooked();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit package request.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div
        className={`bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden text-slate-900 dark:text-white ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        <div className="p-4 sm:p-5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
              <PackageIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base">
                {isUrdu ? 'پیکج سروس بکنگ و منظوری' : 'Package Service Request & Activation'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isUrdu
                  ? `صارف: ${currentUser.full_name} · تصدیق شدہ سیشن`
                  : `Authenticated Account: ${currentUser.full_name}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[82vh] overflow-y-auto space-y-4">
          {bookingSuccess ? (
            <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-emerald-900 dark:text-emerald-200">
                  {isUrdu ? 'پیکج درخواست کامیابی سے محفوظ ہو گئی!' : 'Package Request Submitted Successfully!'}
                </h4>
                <p className="text-xs text-emerald-800 dark:text-emerald-300">
                  {isUrdu
                    ? `${bookingSuccess.packageName} (${formatPricePkr(bookingSuccess.pricePkr)}) کے لیے آپ کی درخواست ایڈمن تصدیق کے لیے درج کر لی گئی ہے۔`
                    : `Your request for ${bookingSuccess.packageName} (${formatPricePkr(bookingSuccess.pricePkr)}) has been logged for verification.`}
                </p>
              </div>
              <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3 py-2">
                Ref ID: <strong>{bookingSuccess.bookingId}</strong>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold"
              >
                {isUrdu ? 'بند کریں' : 'Done'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  {isUrdu ? 'منتخب پیکج' : 'Selected Package'}
                </label>
                <select
                  value={pkg.id}
                  onChange={(e) => setPkgId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold"
                >
                  {activePackages.map((item) => (
                    <option key={item.id} value={item.id}>
                      {isUrdu ? item.name_ur : item.name} — {item.price_pkr} ({item.max_documents} Docs / {item.duration_days}d)
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{isUrdu ? pkg.name_ur : pkg.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {pkg.max_documents} {isUrdu ? 'دستاویزات' : 'Documents'} · {pkg.duration_days} {isUrdu ? 'دن' : 'Days'}
                  </div>
                </div>
                <div className="text-right font-mono">
                  <div className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                    {formatPricePkr(priceAmount)}
                  </div>
                </div>
              </div>

              {currentUser.role === 'normal' && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>
                    {isUrdu
                      ? 'آپ نارمل یوزر اکاؤنٹ پر ہیں: پیکج بکنگ کے بعد ایڈمن آپ کا اکاؤنٹ وینڈر پیکج پر اپ گریڈ یا منظور کر سکے گا۔'
                      : 'Signed in as Normal User: booking submits an activation request for Admin review to enable vendor package quota.'}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isUrdu ? 'ادائیگی کا طریقہ' : 'Payment Method'}
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="JazzCash">JazzCash</option>
                    <option value="Easypaisa">Easypaisa</option>
                    <option value="Online">Online Checkout</option>
                    <option value="Cash">Cash / Counter</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isUrdu ? 'ٹرانزیکشن ریفرنس (اختیاری)' : 'Transaction Reference (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={txRef}
                    onChange={(e) => setTxRef(e.target.value)}
                    placeholder="TID / IBFT / Ref #"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              {(billingCfg.jazzcash_number || billingCfg.easypaisa_number || billingCfg.bank_iban) && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] font-mono space-y-0.5 text-slate-600 dark:text-slate-300">
                  {billingCfg.bank_name && <div>Bank: {billingCfg.bank_name} · {billingCfg.bank_iban}</div>}
                  {billingCfg.jazzcash_number && <div>JazzCash: {billingCfg.jazzcash_number}</div>}
                  {billingCfg.easypaisa_number && <div>EasyPaisa: {billingCfg.easypaisa_number}</div>}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {isUrdu ? 'اضافی نوٹ (اختیاری)' : 'Notes (Optional)'}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={isUrdu ? 'پیکج یا رابطہ نمبر کے بارے میں نوٹ...' : 'Additional instructions or contact info...'}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {isUrdu ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CreditCard className="w-3.5 h-3.5" />}
                  <span>{isUrdu ? 'پیکج کی درخواست جمع کروائیں' : 'Confirm Package Request'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
