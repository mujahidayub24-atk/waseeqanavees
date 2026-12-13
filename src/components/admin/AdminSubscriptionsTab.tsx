import React, { useState, useEffect } from 'react';
import {
  User,
  RenewalRequest,
  PaymentRecord,
  PaymentStatus,
  PaymentMethod,
  EmailNotificationConfig,
} from '../../types';
import { StorageService, formatPricePkr } from '../../services/storage';
import { authorizedFetch } from '../../services/apiAuth';
import { sendPortalEmailAlert, getPortalEmailStatus, EmailStatusResponse } from '../../services/aiAssistant';
import {
  RefreshCw,
  CreditCard,
  AlertTriangle,
  Download,
  CheckCircle,
  XCircle,
  Mail,
  Eye,
  Clock,
  FileSpreadsheet,
  Image as ImageIcon,
  MessageCircle,
  Send,
  Loader2,
  X,
  ExternalLink,
} from 'lucide-react';

interface AdminSubscriptionsTabProps {
  currentUser: User;
  lang: 'ur' | 'en';
  initialSubTab?: 'renewals' | 'payments' | 'expiry' | 'email';
  onRefreshAll: () => void;
  onOpenVendorProfile: (vendorId: string) => void;
  onOpenRenewModal: (vendor: User) => void;
}

export const AdminSubscriptionsTab: React.FC<AdminSubscriptionsTabProps> = ({
  currentUser,
  lang,
  initialSubTab = 'renewals',
  onRefreshAll,
  onOpenVendorProfile,
  onOpenRenewModal,
}) => {
  const isUrdu = lang === 'ur';
  const [subTab, setSubTab] = useState<'renewals' | 'payments' | 'expiry' | 'email'>(initialSubTab);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | PaymentStatus>('all');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Renewal approval inline modal state
  const [requestToReview, setRequestToReview] = useState<RenewalRequest | null>(null);
  const [reviewAction, setReviewAction] = useState<'approve' | 'reject'>('approve');
  const [reviewDiscount, setReviewDiscount] = useState<number>(0);
  const [reviewPaidAmount, setReviewPaidAmount] = useState<number>(0);
  const [reviewPayStatus, setReviewPayStatus] = useState<PaymentStatus>('Pending');
  const [reviewPayMethod, setReviewPayMethod] = useState<PaymentMethod>('Bank Transfer');
  const [reviewTxRef, setReviewTxRef] = useState<string>('');
  const [reviewNotes, setReviewNotes] = useState<string>('');

  // Confirm existing payment modal
  const [paymentToConfirm, setPaymentToConfirm] = useState<PaymentRecord | null>(null);
  const [confirmPayStatus, setConfirmPayStatus] = useState<PaymentStatus>('Paid');
  const [confirmPaidAmount, setConfirmPaidAmount] = useState<number>(0);
  const [confirmMethod, setConfirmMethod] = useState<PaymentMethod>('Bank Transfer');
  const [confirmRef, setConfirmRef] = useState<string>('');
  const [confirmNotes, setConfirmNotes] = useState<string>('');

  // Email settings
  const [emailConfig, setEmailConfig] = useState<EmailNotificationConfig>(() => StorageService.getEmailConfig());
  const [serverSmtpStatus, setServerSmtpStatus] = useState<EmailStatusResponse | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<{ src: string; filename?: string; vendorName: string } | null>(null);
  const [sendingAlertId, setSendingAlertId] = useState<string | null>(null);
  const [testEmailTo, setTestEmailTo] = useState<string>(currentUser.email || 'mujahidayub24@gmail.com');
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);

  // Server Portal & Normal User Package Bookings
  interface ServerPackageBooking {
    id: string;
    packageId: string;
    packageName: string;
    pricePkr: number;
    durationDays: number;
    maxDocuments: number;
    paymentMethod: string;
    transactionReference?: string;
    notes?: string;
    userId: string;
    userName: string;
    userEmail: string;
    userRole: string;
    status: 'pending_verification' | 'approved' | 'rejected';
    reviewedBy?: string;
    reviewedAt?: string;
    adminNotes?: string;
    expiresAt?: string;
    createdAt: string;
  }
  const [serverBookings, setServerBookings] = useState<ServerPackageBooking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingToConfirm, setBookingToConfirm] = useState<{
    booking: ServerPackageBooking;
    action: 'approved' | 'rejected';
  } | null>(null);
  const [bookingAdminNotes, setBookingAdminNotes] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  const loadServerBookings = React.useCallback(async () => {
    setLoadingBookings(true);
    try {
      const resp = await authorizedFetch('/api/packages/bookings');
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data?.bookings)) {
          setServerBookings(data.bookings);
        }
      }
    } catch {
      // ignore offline or unauthenticated fetch error
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getPortalEmailStatus()
      .then((status) => {
        if (active) setServerSmtpStatus(status);
      })
      .catch(() => {});
    if (subTab === 'renewals') {
      loadServerBookings();
    }
    return () => {
      active = false;
    };
  }, [subTab, loadServerBookings]);

  const handleConfirmServerBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingToConfirm) return;
    setBookingBusy(true);
    try {
      const resp = await authorizedFetch(`/api/packages/bookings/${encodeURIComponent(bookingToConfirm.booking.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: bookingToConfirm.action,
          adminNotes: bookingAdminNotes.trim() || undefined,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(data?.error || 'Could not update booking status.');
      }
      if (bookingToConfirm.action === 'approved') {
        StorageService.approveServerPackageBooking(bookingToConfirm.booking, currentUser);
      }
      setFeedback(
        bookingToConfirm.action === 'approved'
          ? isUrdu
            ? `پیکج بکنگ (${bookingToConfirm.booking.packageName}) منظور اور صارف کو تفویض کر دی گئی۔`
            : `Package booking approved & activated for ${bookingToConfirm.booking.userName}.`
          : isUrdu
          ? 'پیکج بکنگ مسترد کر دی گئی۔'
          : 'Package booking marked as rejected.'
      );
      setBookingToConfirm(null);
      setBookingAdminNotes('');
      await loadServerBookings();
      onRefreshAll();
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      setFeedback(err?.message || 'Booking review action failed.');
      setTimeout(() => setFeedback(null), 4000);
    } finally {
      setBookingBusy(false);
    }
  };

  const buildMailtoLink = (vendor: User, expired: boolean) => {
    const subject = expired
      ? `[DEED WRITER] Package Expired (${vendor.vendor_code || vendor.full_name})`
      : `[DEED WRITER] Package Renewal Reminder (${vendor.vendor_code || vendor.full_name})`;
    const body = expired
      ? `Assalam-o-Alaikum ${vendor.full_name},\n\nYour package (${vendor.package_name || 'Vendor Plan'}) expired on ${vendor.package_expiry_date || 'N/A'}. Please upload your renewal payment slip in the DEED WRITER portal.\n\nRegards,\nMujahid Ayub Enterprises`
      : `Assalam-o-Alaikum ${vendor.full_name},\n\nYour package (${vendor.package_name || 'Vendor Plan'}) is expiring on ${vendor.package_expiry_date || 'N/A'}. Please renew before expiry to keep your drafting active.\n\nRegards,\nMujahid Ayub Enterprises`;
    return `mailto:${encodeURIComponent(vendor.email || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const buildWhatsAppLink = (vendor: User, expired: boolean) => {
    const digits = (vendor.mobile || '').replace(/[^\d]/g, '');
    const normalized = digits.startsWith('0') ? `92${digits.slice(1)}` : digits.startsWith('92') ? digits : `92${digits}`;
    const msg = expired
      ? `Assalam-o-Alaikum ${vendor.full_name} (${vendor.vendor_code || ''}), your DEED WRITER portal package (${vendor.package_name || ''}) expired on ${vendor.package_expiry_date || ''}. Please submit your renewal slip in the portal to restore drafting access. - Mujahid Ayub Enterprises`
      : `Assalam-o-Alaikum ${vendor.full_name} (${vendor.vendor_code || ''}), your DEED WRITER portal package (${vendor.package_name || ''}) is expiring on ${vendor.package_expiry_date || ''}. Please renew soon to avoid interruption. - Mujahid Ayub Enterprises`;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
  };

  const handleSendExpiryEmailAlert = async (vendor: User, expired: boolean) => {
    if (!vendor.email) {
      setFeedback(isUrdu ? 'وینڈر کا ای میل ایڈریس موجود نہیں۔' : 'Vendor email address is missing.');
      setTimeout(() => setFeedback(null), 3000);
      return;
    }
    setSendingAlertId(vendor.id);
    try {
      const subject = expired
        ? `[DEED WRITER] Package Expired (${vendor.vendor_code || vendor.full_name})`
        : `[DEED WRITER] Package Renewal Reminder (${vendor.vendor_code || vendor.full_name})`;
      const text = expired
        ? `Dear ${vendor.full_name},\n\nYour package (${vendor.package_name || 'Vendor Plan'}) expired on ${vendor.package_expiry_date || 'N/A'}. Please upload your renewal receipt in the DEED WRITER portal.\n\nRegards,\nMujahid Ayub Enterprises`
        : `Dear ${vendor.full_name},\n\nYour package (${vendor.package_name || 'Vendor Plan'}) will expire on ${vendor.package_expiry_date || 'N/A'}. Please renew before expiry.\n\nRegards,\nMujahid Ayub Enterprises`;
      const res = await sendPortalEmailAlert({ to: vendor.email, subject, text });
      setFeedback(
        res.sent
          ? isUrdu
            ? `${vendor.full_name} کو ای میل الرٹ ارسال کر دیا گیا۔`
            : `Email alert sent to ${vendor.email}.`
          : res.message
      );
    } catch (err: any) {
      setFeedback(err?.message || 'Failed to send email alert.');
    } finally {
      setSendingAlertId(null);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handleSendTestEmail = async () => {
    if (!testEmailTo.trim()) return;
    setIsSendingTestEmail(true);
    try {
      const res = await sendPortalEmailAlert({
        to: testEmailTo.trim(),
        subject: 'DEED WRITER Portal — Live SMTP Test Alert',
        text: 'This is a live SMTP connectivity check from Mujahid Ayub Enterprises DEED WRITER Portal.',
      });
      setFeedback(res.message);
    } catch (err: any) {
      setFeedback(err?.message || 'Test email failed.');
    } finally {
      setIsSendingTestEmail(false);
      setTimeout(() => setFeedback(null), 4500);
    }
  };

  const renewalRequests = StorageService.getRenewalRequests();
  const payments = StorageService.getVendorPayments();
  const subscriptions = StorageService.getVendorSubscriptions();
  const vendors = StorageService.getUsers().filter((u) => u.role === 'vendor');
  const vendorPaymentReport = StorageService.getVendorPaymentReport(currentUser);

  const expiringSoonVendors = vendors.filter(
    (v) => StorageService.getVendorPackageStatus(v).status === 'expiring_soon'
  );
  const expiredVendors = vendors.filter(
    (v) => StorageService.getVendorPackageStatus(v).status === 'expired'
  );

  const filteredPayments = payments.filter((p) =>
    paymentStatusFilter === 'all' ? true : p.payment_status === paymentStatusFilter
  );

  const triggerDownload = (csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const openReviewModal = (req: RenewalRequest, action: 'approve' | 'reject') => {
    setRequestToReview(req);
    setReviewAction(action);
    setReviewDiscount(0);
    setReviewPaidAmount(0);
    setReviewPayStatus('Pending');
    setReviewPayMethod(req.payment_method || 'Bank Transfer');
    setReviewTxRef(req.transaction_reference || '');
    setReviewNotes('');
  };

  const handleConfirmReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestToReview) return;
    if (reviewAction === 'approve') {
      StorageService.approveRenewalRequest(
        requestToReview.id,
        {
          discountAmount: reviewDiscount,
          paidAmount: reviewPaidAmount,
          paymentMethod: reviewPayMethod,
          transactionReference: reviewTxRef.trim() || undefined,
          paymentStatus: reviewPayStatus,
          adminNotes: reviewNotes.trim() || undefined,
        },
        currentUser.full_name
      );
      setFeedback(isUrdu ? 'تجدید کی درخواست منظور اور پیکج فعال کر دیا گیا۔' : 'Renewal request approved & package updated.');
    } else {
      StorageService.rejectRenewalRequest(
        requestToReview.id,
        reviewNotes.trim() || 'Rejected by administration',
        currentUser.full_name
      );
      setFeedback(isUrdu ? 'تجدید کی درخواست مسترد کر دی گئی۔' : 'Renewal request rejected.');
    }
    setRequestToReview(null);
    setTimeout(() => setFeedback(null), 3500);
    onRefreshAll();
  };

  const handleSavePaymentConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentToConfirm) return;
    StorageService.updatePaymentRecord(
      paymentToConfirm.id,
      {
        payment_status: confirmPayStatus,
        paid_amount: confirmPaidAmount,
        payment_method: confirmMethod,
        transaction_reference: confirmRef.trim() || undefined,
        admin_notes: confirmNotes.trim() || undefined,
      },
      currentUser.full_name
    );
    setPaymentToConfirm(null);
    setFeedback(isUrdu ? 'ادائیگی کی تصدیق محفوظ کر لی گئی۔' : 'Payment confirmation saved.');
    setTimeout(() => setFeedback(null), 3500);
    onRefreshAll();
  };

  const handleSaveEmailConfig = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.saveEmailConfig(emailConfig, currentUser.full_name);
    setFeedback(isUrdu ? 'ای میل ترتیبات محفوظ ہو گئیں۔' : 'Email notification settings saved.');
    setTimeout(() => setFeedback(null), 3000);
    onRefreshAll();
  };

  return (
    <div className="space-y-5">
      {/* Header & Sub-tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-800/40 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          <button
            type="button"
            onClick={() => setSubTab('renewals')}
            className={`px-3.5 py-2 rounded-xl font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              subTab === 'renewals'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'تجدید کی درخواستیں و ہسٹری' : 'Renewals & History'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('payments')}
            className={`px-3.5 py-2 rounded-xl font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              subTab === 'payments'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'ادائیگیوں کا کھاتہ و رپورٹ' : 'Payments & Financial Report'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('expiry')}
            className={`px-3.5 py-2 rounded-xl font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              subTab === 'expiry'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>
              {isUrdu ? 'ختم ہونے والے پیکجز' : 'Expiring & Expired'} ({expiringSoonVendors.length + expiredVendors.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('email')}
            className={`px-3.5 py-2 rounded-xl font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              subTab === 'email'
                ? 'bg-amber-400 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'ای میل ترتیبات' : 'Email Config'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              triggerDownload(
                StorageService.exportPaymentsCSV(currentUser),
                `Payments_Ledger_${Date.now()}.csv`
              )
            }
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'ادائیگی CSV' : 'Payments CSV'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              triggerDownload(
                StorageService.exportRenewalHistoryCSV(currentUser),
                `Renewal_History_${Date.now()}.csv`
              )
            }
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-sky-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'تجدید ہسٹری CSV' : 'Renewals CSV'}</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
          {feedback}
        </div>
      )}

      {/* SUB-TAB 1: RENEWAL REQUESTS & SUBSCRIPTION HISTORY */}
      {subTab === 'renewals' && (
        <div className="space-y-6">
          {/* Renewal Requests Queue */}
          <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-800/30">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-serif">
                {isUrdu ? 'وینڈر تجدید درخواستیں (Renewal Requests Queue)' : 'Vendor Renewal Requests Queue'}
              </h3>
              <span className="text-xs font-mono text-amber-400">
                {renewalRequests.filter((r) => r.status === 'pending').length} Pending
              </span>
            </div>

            {renewalRequests.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                {isUrdu ? 'ابھی تک کوئی تجدید کی درخواست موصول نہیں ہوئی۔' : 'No renewal requests submitted yet.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="bg-slate-900 text-slate-400 font-mono text-[11px]">
                    <tr>
                      <th className="py-3 px-4">{isUrdu ? 'وینڈر' : 'Vendor'}</th>
                      <th className="py-3 px-4">{isUrdu ? 'مطلوبہ پیکج' : 'Requested Package'}</th>
                      <th className="py-3 px-4">{isUrdu ? 'ادائیگی حوالہ' : 'Payment Ref'}</th>
                      <th className="py-3 px-4">{isUrdu ? 'تاریخ' : 'Submitted'}</th>
                      <th className="py-3 px-4">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                      <th className="py-3 px-4 text-end">{isUrdu ? 'اختیارات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {renewalRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-800/40">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">{req.vendor_name}</div>
                          <div className="text-[10px] font-mono text-amber-400">{req.vendor_code}</div>
                        </td>
                        <td className="py-3 px-4">
                          {req.request_type === 'quota_topup' ? (
                            <>
                              <div className="font-semibold text-amber-300">
                                {isUrdu
                                  ? `اضافی کوٹہ ٹاپ اپ (+${req.topup_docs_count || 50} دستاویزات)`
                                  : `Quota Top-Up (+${req.topup_docs_count || 50} Docs)`}
                              </div>
                              <div className="text-[10px] font-mono tabular-nums text-slate-400">
                                {req.requested_package_name} · {formatPricePkr(req.topup_price_pkr ?? req.quoted_price)}
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="font-semibold text-sky-300">{req.requested_package_name}</div>
                              <div className="text-[10px] font-mono tabular-nums text-slate-400">
                                {req.requested_duration_days}d · {formatPricePkr(req.quoted_price)}
                              </div>
                            </>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          <div>{req.payment_method || 'Bank Transfer'}</div>
                          {req.transaction_reference && (
                            <div className="text-[10px] font-mono text-slate-400">{req.transaction_reference}</div>
                          )}
                          {req.receipt_image_data && (
                            <button
                              type="button"
                              onClick={() =>
                                setReceiptPreview({
                                  src: req.receipt_image_data!,
                                  filename: req.receipt_filename,
                                  vendorName: req.vendor_name,
                                })
                              }
                              className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-950/70 hover:bg-sky-900 border border-sky-700/60 text-sky-300 text-[10px] font-semibold"
                            >
                              <ImageIcon className="w-3 h-3" />
                              <span>{isUrdu ? 'رسید دیکھیں' : 'View Slip'}</span>
                            </button>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-400">
                          {req.created_at.split('T')[0]}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${
                              req.status === 'approved'
                                ? 'bg-emerald-950 text-emerald-300'
                                : req.status === 'rejected'
                                ? 'bg-rose-950 text-rose-300'
                                : 'bg-amber-950 text-amber-300'
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-end">
                          <div className="flex items-center justify-end gap-1.5">
                            {req.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openReviewModal(req, 'approve')}
                                  className="px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold flex items-center gap-1"
                                >
                                  <CheckCircle className="w-3 h-3" />
                                  <span>{isUrdu ? 'منظور' : 'Approve'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openReviewModal(req, 'reject')}
                                  className="px-2.5 py-1 rounded bg-rose-600/20 hover:bg-rose-600/35 text-rose-300 border border-rose-500/40 text-[11px] font-semibold flex items-center gap-1"
                                >
                                  <XCircle className="w-3 h-3" />
                                  <span>{isUrdu ? 'مسترد' : 'Reject'}</span>
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => onOpenVendorProfile(req.vendor_id)}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px]"
                            >
                              <Eye className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Server Portal & Normal User Package Bookings Queue */}
          <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-800/30">
            <div className="p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white font-serif">
                  {isUrdu ? 'صارفین کی پیکج بکنگ درخواستیں (Portal Bookings)' : 'Portal & Normal User Package Bookings'}
                </h3>
                {loadingBookings && <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-amber-400">
                  {serverBookings.filter((b) => b.status === 'pending_verification').length} Pending
                </span>
                <button
                  type="button"
                  onClick={loadServerBookings}
                  className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{isUrdu ? 'ریفریش' : 'Refresh'}</span>
                </button>
              </div>
            </div>

            {serverBookings.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                {isUrdu ? 'ابھی تک کوئی آن لائن پیکج بکنگ درج نہیں ہوئی۔' : 'No portal package bookings submitted yet.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="bg-slate-900 text-slate-400 font-mono text-[11px]">
                    <tr>
                      <th className="py-3 px-4">{isUrdu ? 'صارف' : 'Subscriber'}</th>
                      <th className="py-3 px-4">{isUrdu ? 'پیکج' : 'Package'}</th>
                      <th className="py-3 px-4">{isUrdu ? 'ادائیگی حوالہ' : 'Payment'}</th>
                      <th className="py-3 px-4">{isUrdu ? 'تاریخ' : 'Submitted'}</th>
                      <th className="py-3 px-4">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                      <th className="py-3 px-4 text-end">{isUrdu ? 'منظوری' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {serverBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-800/40">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">{b.userName}</div>
                          <div className="text-[10px] font-mono text-slate-400">{b.userEmail} · {b.userRole}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-sky-300">{b.packageName}</div>
                          <div className="text-[10px] font-mono tabular-nums text-slate-400">
                            {b.durationDays}d · {b.maxDocuments} Docs · {formatPricePkr(b.pricePkr)}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-300">
                          <div>{b.paymentMethod}</div>
                          {b.transactionReference && (
                            <div className="text-[10px] font-mono text-slate-400">{b.transactionReference}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-400">
                          {b.createdAt.split('T')[0]}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${
                              b.status === 'approved'
                                ? 'bg-emerald-950 text-emerald-300'
                                : b.status === 'rejected'
                                ? 'bg-rose-950 text-rose-300'
                                : 'bg-amber-950 text-amber-300'
                            }`}
                          >
                            {b.status === 'pending_verification' ? 'PENDING' : b.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-end">
                          {b.status === 'pending_verification' ? (
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setBookingAdminNotes('');
                                  setBookingToConfirm({ booking: b, action: 'approved' });
                                }}
                                className="px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold inline-flex items-center gap-1"
                              >
                                <CheckCircle className="w-3 h-3" />
                                <span>{isUrdu ? 'منظور و فعال' : 'Approve'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setBookingAdminNotes('');
                                  setBookingToConfirm({ booking: b, action: 'rejected' });
                                }}
                                className="px-2.5 py-1 rounded bg-rose-600/20 hover:bg-rose-600/35 text-rose-300 border border-rose-500/40 text-[11px] font-semibold inline-flex items-center gap-1"
                              >
                                <XCircle className="w-3 h-3" />
                                <span>{isUrdu ? 'مسترد' : 'Reject'}</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] font-mono text-slate-500">
                              {b.reviewedBy || 'Reviewed'}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Complete Immutable Subscription & Renewal History */}
          <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-800/30">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-serif">
                {isUrdu ? 'مکمل سبسکرپشن و تجدید ہسٹری (Immutable History)' : 'Complete Package & Renewal History'}
              </h3>
              <span className="text-xs font-mono text-slate-400 tabular-nums">{subscriptions.length} records</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-900 text-slate-400 font-mono text-[11px]">
                  <tr>
                    <th className="py-3 px-4">{isUrdu ? 'وینڈر' : 'Vendor'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'پیکج' : 'Package'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'عمل' : 'Action'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'آغاز / اختتام' : 'Period'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'حتمی رقم' : 'Amount'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {subscriptions.slice(0, 40).map((s) => (
                    <tr key={s.id} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-4">
                        <span className="font-semibold text-white">{s.vendor_name}</span>
                        <span className="text-[10px] font-mono text-amber-400 ms-1.5">{s.vendor_code}</span>
                      </td>
                      <td className="py-2.5 px-4 text-sky-300 font-semibold">
                        {isUrdu ? s.package_name_ur || s.package_name : s.package_name}
                      </td>
                      <td className="py-2.5 px-4 font-mono uppercase text-[10px] text-slate-300">{s.action_type}</td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-slate-300">
                        {s.start_date} → {s.end_date}
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-amber-300">
                        {formatPricePkr(s.final_amount)}
                      </td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${
                            s.status === 'active'
                              ? 'bg-emerald-950 text-emerald-300'
                              : s.status === 'expired'
                              ? 'bg-rose-950 text-rose-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: PAYMENTS LEDGER & VENDOR-WISE REPORT */}
      {subTab === 'payments' && (
        <div className="space-y-6">
          {/* Payment Filter Strip */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {(['all', 'Pending', 'Partial', 'Paid', 'Refunded'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setPaymentStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  paymentStatusFilter === st
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {st === 'all' ? (isUrdu ? 'تمام ادائیگیاں' : 'All Payments') : st}
              </button>
            ))}
          </div>

          {/* Payment Ledger Table */}
          <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-800/30">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-900 text-slate-400 font-mono text-[11px]">
                  <tr>
                    <th className="py-3 px-4">{isUrdu ? 'وینڈر' : 'Vendor'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'پیکج' : 'Package'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'اصل / رعایت / حتمی' : 'Orig / Disc / Final'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'ادا شدہ / بقایا' : 'Paid / Remaining'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'طریقہ / تاریخ' : 'Method & Date'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                    <th className="py-3 px-4 text-end">{isUrdu ? 'تصدیق' : 'Confirm'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/40">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white">{p.vendor_name}</div>
                        <div className="text-[10px] font-mono text-amber-400">{p.vendor_code}</div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-sky-300">{p.package_name}</td>
                      <td className="py-3 px-4 font-mono tabular-nums text-slate-300">
                        {formatPricePkr(p.original_price)} / -{formatPricePkr(p.discount_amount)} /{' '}
                        <strong className="text-white">{formatPricePkr(p.final_amount)}</strong>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums">
                        <span className="text-emerald-400">{formatPricePkr(p.paid_amount)}</span> /{' '}
                        <span className="text-rose-300">{formatPricePkr(p.remaining_amount)}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        <div>{p.payment_method}</div>
                        <div className="text-[10px] font-mono tabular-nums text-slate-500">
                          {p.payment_date || 'Not Paid Yet'} {p.transaction_reference ? `· ${p.transaction_reference}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                            p.payment_status === 'Paid'
                              ? 'bg-emerald-950 text-emerald-300'
                              : p.payment_status === 'Partial'
                              ? 'bg-sky-950 text-sky-300'
                              : p.payment_status === 'Refunded'
                              ? 'bg-slate-800 text-slate-300'
                              : 'bg-amber-950 text-amber-300'
                          }`}
                        >
                          {p.payment_status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-end">
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentToConfirm(p);
                            setConfirmPayStatus(p.payment_status === 'Pending' ? 'Paid' : p.payment_status);
                            setConfirmPaidAmount(p.payment_status === 'Pending' ? p.final_amount : p.paid_amount);
                            setConfirmMethod(p.payment_method);
                            setConfirmRef(p.transaction_reference || '');
                            setConfirmNotes(p.admin_notes || '');
                          }}
                          className="px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold"
                        >
                          {isUrdu ? 'تصدیق / ترمیم' : 'Confirm'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Vendor-Wise Payment Summary Report */}
          <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-800/30">
            <div className="p-4 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white font-serif">
                {isUrdu ? 'وینڈر وار ادائیگی رپورٹ (Vendor-wise Payment Report)' : 'Vendor-wise Financial Summary Report'}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-900 text-slate-400 font-mono text-[11px]">
                  <tr>
                    <th className="py-2.5 px-4">{isUrdu ? 'وینڈر' : 'Vendor'}</th>
                    <th className="py-2.5 px-4">{isUrdu ? 'پیکج / میعاد' : 'Current Pkg'}</th>
                    <th className="py-2.5 px-4">{isUrdu ? 'کل بل' : 'Total Final'}</th>
                    <th className="py-2.5 px-4">{isUrdu ? 'وصول شدہ' : 'Total Paid'}</th>
                    <th className="py-2.5 px-4">{isUrdu ? 'بقایا رقم' : 'Outstanding'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {vendorPaymentReport.map((r) => (
                    <tr key={r.vendorId} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-4">
                        <button
                          type="button"
                          onClick={() => onOpenVendorProfile(r.vendorId)}
                          className="font-semibold text-white hover:text-amber-300 text-start"
                        >
                          {r.vendorName} <span className="text-[10px] font-mono text-amber-400">({r.vendorCode})</span>
                        </button>
                      </td>
                      <td className="py-2.5 px-4 text-slate-300">
                        {r.packageName} <span className="text-[10px] font-mono text-slate-500">({r.expiryDate})</span>
                      </td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-white">{formatPricePkr(r.totalFinal)}</td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-emerald-400">{formatPricePkr(r.totalPaid)}</td>
                      <td className="py-2.5 px-4 font-mono tabular-nums text-rose-300">{formatPricePkr(r.totalRemaining)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: EXPIRING SOON & EXPIRED PACKAGES */}
      {subTab === 'expiry' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Expiring Soon */}
          <div className="border border-amber-500/30 rounded-2xl overflow-hidden bg-slate-800/30">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-amber-950/20">
              <div className="flex items-center gap-2 font-bold text-amber-300 text-sm">
                <Clock className="w-4 h-4" />
                <span>{isUrdu ? 'جلد ختم ہونے والے پیکجز (≤ 7 دن)' : 'Expiring Soon (≤ 7 Days)'}</span>
              </div>
              <span className="font-mono text-xs text-amber-400">{expiringSoonVendors.length}</span>
            </div>
            <div className="p-4 space-y-2.5">
              {expiringSoonVendors.length === 0 ? (
                <div className="text-xs text-slate-500 text-center py-6">
                  {isUrdu ? 'کوئی پیکج اگلے 7 دن میں ختم نہیں ہو رہا۔' : 'No vendor packages expiring within 7 days.'}
                </div>
              ) : (
                expiringSoonVendors.map((v) => {
                  const st = StorageService.getVendorPackageStatus(v);
                  return (
                    <div key={v.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-bold text-white">{v.full_name} ({v.vendor_code})</div>
                        <div className="text-[11px] font-mono tabular-nums text-amber-300">
                          {v.package_name} · Exp: {v.package_expiry_date} ({st.remainingDays}d left)
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {v.mobile && (
                          <a
                            href={buildWhatsAppLink(v, false)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 font-semibold text-[11px] inline-flex items-center gap-1"
                            title={isUrdu ? 'واٹس ایپ یاددہانی بھیجیں' : 'Send WhatsApp reminder'}
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>WA</span>
                          </a>
                        )}
                        <button
                          type="button"
                          disabled={sendingAlertId === v.id}
                          onClick={() => handleSendExpiryEmailAlert(v, false)}
                          className="px-2.5 py-1.5 rounded-lg bg-sky-950 hover:bg-sky-900 text-sky-300 border border-sky-700/60 font-semibold text-[11px] inline-flex items-center gap-1 disabled:opacity-50"
                          title={isUrdu ? 'ای میل الرٹ بھیجیں' : 'Send SMTP email alert'}
                        >
                          {sendingAlertId === v.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Mail className="w-3 h-3" />}
                          <span>Email</span>
                        </button>
                        {!serverSmtpStatus?.configured && v.email && (
                          <a
                            href={buildMailtoLink(v, false)}
                            className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-[11px] inline-flex items-center gap-1"
                            title={isUrdu ? 'اپنی ای میل ایپ میں کھولیں' : 'Compose in Mail / Gmail app'}
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenRenewModal(v)}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px]"
                        >
                          {isUrdu ? 'تجدید' : 'Renew'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Expired */}
          <div className="border border-rose-500/30 rounded-2xl overflow-hidden bg-slate-800/30">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-rose-950/20">
              <div className="flex items-center gap-2 font-bold text-rose-300 text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>{isUrdu ? 'میعاد ختم شدہ پیکجز' : 'Expired Packages'}</span>
              </div>
              <span className="font-mono text-xs text-rose-400">{expiredVendors.length}</span>
            </div>
            <div className="p-4 space-y-2.5">
              {expiredVendors.length === 0 ? (
                <div className="text-xs text-slate-500 text-center py-6">
                  {isUrdu ? 'کوئی میعاد ختم شدہ پیکج موجود نہیں۔' : 'No expired vendor packages.'}
                </div>
              ) : (
                expiredVendors.map((v) => (
                  <div key={v.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-white">{v.full_name} ({v.vendor_code})</div>
                      <div className="text-[11px] font-mono tabular-nums text-rose-300">
                        {v.package_name} · Expired: {v.package_expiry_date}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {v.mobile && (
                        <a
                          href={buildWhatsAppLink(v, true)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 font-semibold text-[11px] inline-flex items-center gap-1"
                          title={isUrdu ? 'واٹس ایپ یاددہانی بھیجیں' : 'Send WhatsApp notice'}
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>WA</span>
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={sendingAlertId === v.id}
                        onClick={() => handleSendExpiryEmailAlert(v, true)}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-950 hover:bg-sky-900 text-sky-300 border border-sky-700/60 font-semibold text-[11px] inline-flex items-center gap-1 disabled:opacity-50"
                        title={isUrdu ? 'ای میل الرٹ بھیجیں' : 'Send SMTP email alert'}
                      >
                        {sendingAlertId === v.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Mail className="w-3 h-3" />}
                        <span>Email</span>
                      </button>
                      {!serverSmtpStatus?.configured && v.email && (
                        <a
                          href={buildMailtoLink(v, true)}
                          className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-[11px] inline-flex items-center gap-1"
                          title={isUrdu ? 'اپنی ای میل ایپ میں کھولیں' : 'Compose in Mail / Gmail app'}
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenRenewModal(v)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]"
                      >
                        {isUrdu ? 'فوری تجدید' : 'Renew Now'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: EMAIL NOTIFICATION CONFIGURATION (HONEST DISABLED BY DEFAULT) */}
      {subTab === 'email' && (
        <form onSubmit={handleSaveEmailConfig} className="p-6 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-4 text-xs max-w-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white font-serif">
                {isUrdu ? 'ای میل نوٹیفکیشن کنفیگریشن' : 'Email Notification Configuration'}
              </h3>
              <p className="text-slate-400 text-[11px] mt-0.5">
                {isUrdu
                  ? 'ای میل سرور کنفیگر نہ ہونے کی صورت میں ای میل خودکار بند رہے گی اور پورٹل الرٹس کام کرتے رہیں گے۔'
                  : 'Email alerts remain safely disabled unless a valid SMTP/API provider configuration is supplied.'}
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded font-mono text-[10px] font-bold ${
                serverSmtpStatus?.configured
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : 'bg-slate-900 text-amber-300 border border-amber-700/60'
              }`}
            >
              {serverSmtpStatus?.configured
                ? `LIVE SMTP READY (${serverSmtpStatus.host})`
                : 'SERVER SECRETS NEEDED · MAILTO READY'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-300 space-y-1">
            <div className="font-bold text-slate-200">
              {serverSmtpStatus?.configured
                ? isUrdu
                  ? `سرور SMTP فعال ہے: ${serverSmtpStatus.host}:${serverSmtpStatus.port}`
                  : `Live Server SMTP Active: ${serverSmtpStatus.host}:${serverSmtpStatus.port} (${serverSmtpStatus.from})`
                : isUrdu
                ? 'خودکار سرور ای میلز فعال کرنے کے لیے Environment Secrets میں یہ variables سیٹ کریں:'
                : 'To enable automatic server SMTP dispatch (e.g. Gmail App Password), configure these server Environment Secrets:'}
            </div>
            {!serverSmtpStatus?.configured && (
              <div className="font-mono text-[10px] text-emerald-300">
                SMTP_HOST=smtp.gmail.com · SMTP_PORT=587 · SMTP_USER=mujahidayub24@gmail.com · SMTP_PASS=app-password
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 block mb-1">Provider / Relay</label>
              <input
                type="text"
                value={emailConfig.provider || ''}
                onChange={(e) => setEmailConfig({ ...emailConfig, provider: e.target.value })}
                placeholder="e.g. SMTP / Resend / SendGrid"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="text-slate-300 block mb-1">From Email</label>
              <input
                type="email"
                value={emailConfig.from_email || ''}
                onChange={(e) => setEmailConfig({ ...emailConfig, from_email: e.target.value })}
                placeholder="noreply@mujahidayub.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={emailConfig.is_configured}
                onChange={(e) => setEmailConfig({ ...emailConfig, is_configured: e.target.checked })}
                className="w-4 h-4 rounded text-amber-500"
              />
              <span>{isUrdu ? 'ای میل سرور کنفیگر ہے (Configured)' : 'External Email Provider Configured'}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={emailConfig.enabled}
                onChange={(e) => setEmailConfig({ ...emailConfig, enabled: e.target.checked })}
                className="w-4 h-4 rounded text-amber-500"
              />
              <span>{isUrdu ? 'ای میل الرٹس فعال کریں' : 'Enable Email Dispatch'}</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs"
            >
              {isUrdu ? 'ای میل سیٹنگز محفوظ کریں' : 'Save Email Config'}
            </button>

            <div className="flex items-center gap-2">
              <input
                type="email"
                value={testEmailTo}
                onChange={(e) => setTestEmailTo(e.target.value)}
                placeholder="recipient@example.com"
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white font-mono text-[11px] w-48"
              />
              <button
                type="button"
                disabled={isSendingTestEmail || !testEmailTo.trim()}
                onClick={handleSendTestEmail}
                className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                {isSendingTestEmail ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{isUrdu ? 'ٹیسٹ ای میل بھیجیں' : 'Send Test Email'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* MODAL: APPROVE / REJECT RENEWAL REQUEST */}
      {requestToReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleConfirmReview}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="font-bold text-white text-sm">
                {reviewAction === 'approve'
                  ? isUrdu
                    ? 'تجدید کی درخواست منظور کریں'
                    : 'Approve Renewal Request'
                  : isUrdu
                  ? 'تجدید کی درخواست مسترد کریں'
                  : 'Reject Renewal Request'}
              </h4>
              <button type="button" onClick={() => setRequestToReview(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="font-bold text-white">{requestToReview.vendor_name} ({requestToReview.vendor_code})</div>
              <div className="text-sky-300">
                {requestToReview.request_type === 'quota_topup' ? (
                  <span className="text-amber-300 font-semibold">
                    +{requestToReview.topup_docs_count || 50} Docs Quota Top-Up (Expiry Unchanged) ·{' '}
                    {formatPricePkr(requestToReview.topup_price_pkr ?? requestToReview.quoted_price)}
                  </span>
                ) : (
                  <>
                    {requestToReview.requested_package_name} · {requestToReview.requested_duration_days} Days ·{' '}
                    {formatPricePkr(requestToReview.quoted_price)}
                  </>
                )}
              </div>
              {requestToReview.receipt_image_data && (
                <div className="pt-2 border-t border-slate-800 flex items-center gap-3">
                  <img
                    src={requestToReview.receipt_image_data}
                    alt="Uploaded Receipt"
                    onClick={() =>
                      setReceiptPreview({
                        src: requestToReview.receipt_image_data!,
                        filename: requestToReview.receipt_filename,
                        vendorName: requestToReview.vendor_name,
                      })
                    }
                    className="w-16 h-16 rounded-lg object-cover border border-slate-700 cursor-pointer hover:opacity-80"
                  />
                  <div className="text-[11px] text-slate-400">
                    <div className="text-slate-200 font-semibold">{requestToReview.receipt_filename || 'Payment Slip'}</div>
                    <div>{isUrdu ? 'بڑی تصویر دیکھنے کے لیے کلک کریں' : 'Click thumbnail to inspect full slip'}</div>
                  </div>
                </div>
              )}
            </div>

            {reviewAction === 'approve' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Discount (PKR)</label>
                  <input
                    type="number"
                    min={0}
                    value={reviewDiscount}
                    onChange={(e) => setReviewDiscount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Payment Status</label>
                  <select
                    value={reviewPayStatus}
                    onChange={(e) => {
                      const st = e.target.value as PaymentStatus;
                      setReviewPayStatus(st);
                      const finalAmt = Math.max(0, requestToReview.quoted_price - reviewDiscount);
                      if (st === 'Paid') setReviewPaidAmount(finalAmt);
                      else if (st === 'Pending') setReviewPaidAmount(0);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Partial">Partial</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Paid Amount</label>
                  <input
                    type="number"
                    min={0}
                    value={reviewPaidAmount}
                    onChange={(e) => setReviewPaidAmount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Tx Reference</label>
                  <input
                    type="text"
                    value={reviewTxRef}
                    onChange={(e) => setReviewTxRef(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-slate-300 block mb-1">
                {reviewAction === 'reject' ? 'Rejection Reason *' : 'Admin Notes'}
              </label>
              <textarea
                rows={2}
                required={reviewAction === 'reject'}
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button type="button" onClick={() => setRequestToReview(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
              <button
                type="submit"
                className={`px-4 py-2 rounded-xl font-bold ${
                  reviewAction === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-rose-600 hover:bg-rose-500 text-white'
                }`}
              >
                {reviewAction === 'approve'
                  ? requestToReview.request_type === 'quota_topup'
                    ? isUrdu
                      ? 'ٹاپ اپ منظور کریں'
                      : 'Approve Top-Up'
                    : isUrdu
                    ? 'منظور و تجدید کریں'
                    : 'Approve & Renew'
                  : isUrdu
                  ? 'مسترد کریں'
                  : 'Confirm Reject'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: CONFIRM PAYMENT */}
      {paymentToConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleSavePaymentConfirm}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="font-bold text-white text-sm">
                {isUrdu ? 'ادائیگی کی تصدیق (Confirm Payment)' : 'Confirm / Update Payment'}
              </h4>
              <button type="button" onClick={() => setPaymentToConfirm(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <div className="font-bold text-white">{paymentToConfirm.vendor_name} ({paymentToConfirm.vendor_code})</div>
              <div className="text-amber-300 font-mono tabular-nums">
                {paymentToConfirm.package_name} · Final: {formatPricePkr(paymentToConfirm.final_amount)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-300 block mb-1">Status</label>
                <select
                  value={confirmPayStatus}
                  onChange={(e) => {
                    const st = e.target.value as PaymentStatus;
                    setConfirmPayStatus(st);
                    if (st === 'Paid') setConfirmPaidAmount(paymentToConfirm.final_amount);
                    else if (st === 'Pending') setConfirmPaidAmount(0);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Partial">Partial</option>
                  <option value="Paid">Paid</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Paid Amount</label>
                <input
                  type="number"
                  min={0}
                  max={paymentToConfirm.final_amount}
                  value={confirmPaidAmount}
                  onChange={(e) => setConfirmPaidAmount(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Method</label>
                <select
                  value={confirmMethod}
                  onChange={(e) => setConfirmMethod(e.target.value as PaymentMethod)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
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
                <label className="text-slate-300 block mb-1">Tx Reference</label>
                <input
                  type="text"
                  value={confirmRef}
                  onChange={(e) => setConfirmRef(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono"
                />
              </div>
            </div>
            <div>
              <label className="text-slate-300 block mb-1">Admin Notes</label>
              <input
                type="text"
                value={confirmNotes}
                onChange={(e) => setConfirmNotes(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button type="button" onClick={() => setPaymentToConfirm(null)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold">
                Save Confirmation
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RECEIPT LIGHTBOX MODAL */}
      {receiptPreview && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
          onClick={() => setReceiptPreview(null)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-4 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 text-xs">
              <div>
                <div className="font-bold text-white">{receiptPreview.vendorName} — Payment Slip</div>
                {receiptPreview.filename && (
                  <div className="text-[11px] font-mono text-slate-400">{receiptPreview.filename}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setReceiptPreview(null)}
                className="p-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[75vh] overflow-auto flex items-center justify-center bg-slate-950 rounded-xl p-2">
              <img
                src={receiptPreview.src}
                alt="Vendor Payment Slip"
                className="max-w-full max-h-[70vh] rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* SERVER PORTAL PACKAGE BOOKING CONFIRMATION MODAL */}
      {bookingToConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleConfirmServerBooking}
            className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4
                className={`font-bold text-sm flex items-center gap-2 ${
                  bookingToConfirm.action === 'approved' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {bookingToConfirm.action === 'approved' ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <XCircle className="w-4 h-4" />
                )}
                <span>
                  {bookingToConfirm.action === 'approved'
                    ? isUrdu
                      ? 'پیکج بکنگ منظور اور فعال کریں'
                      : 'Confirm Package Booking Activation'
                    : isUrdu
                    ? 'پیکج بکنگ مسترد کریں'
                    : 'Confirm Reject Package Booking'}
                </span>
              </h4>
              <button
                type="button"
                onClick={() => setBookingToConfirm(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="font-bold text-white">
                {bookingToConfirm.booking.userName}{' '}
                <span className="text-slate-400 font-mono font-normal">
                  ({bookingToConfirm.booking.userEmail})
                </span>
              </div>
              <div className="text-sky-300 font-semibold">
                {bookingToConfirm.booking.packageName} · {bookingToConfirm.booking.durationDays}d ·{' '}
                {bookingToConfirm.booking.maxDocuments} Docs ·{' '}
                {formatPricePkr(bookingToConfirm.booking.pricePkr)}
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                Ref: {bookingToConfirm.booking.id} · {bookingToConfirm.booking.paymentMethod}
                {bookingToConfirm.booking.transactionReference
                  ? ` · ${bookingToConfirm.booking.transactionReference}`
                  : ''}
              </div>
            </div>

            <div>
              <label className="text-slate-300 block mb-1 font-semibold">
                {isUrdu ? 'ایڈمن نوٹ (اختیاری)' : 'Admin Review Note (Optional)'}
              </label>
              <textarea
                rows={2}
                value={bookingAdminNotes}
                onChange={(e) => setBookingAdminNotes(e.target.value)}
                placeholder={
                  bookingToConfirm.action === 'approved'
                    ? isUrdu
                      ? 'تصدیق شدہ ادائیگی، پیکج فعال کر دیا گیا...'
                      : 'Verified payment, package subscription activated...'
                    : isUrdu
                    ? 'مسترد کرنے کی وجہ درج کریں...'
                    : 'Reason for rejecting booking...'
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={bookingBusy}
                onClick={() => setBookingToConfirm(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
              >
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={bookingBusy}
                className={`px-4 py-2 rounded-xl text-white font-bold inline-flex items-center gap-1.5 ${
                  bookingToConfirm.action === 'approved'
                    ? 'bg-emerald-600 hover:bg-emerald-500'
                    : 'bg-rose-600 hover:bg-rose-500'
                }`}
              >
                {bookingBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {bookingToConfirm.action === 'approved'
                    ? isUrdu
                      ? 'منظور و فعال کریں'
                      : 'Approve & Activate'
                    : isUrdu
                    ? 'مسترد کریں'
                    : 'Confirm Reject'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
