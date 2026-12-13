import React, { useEffect, useState } from 'react';
import {
  User,
  PaymentRecord,
  PaymentStatus,
  PaymentMethod,
  VendorStatus,
  VendorVerificationStatus,
} from '../../types';
import { StorageService, formatPricePkr } from '../../services/storage';
import {
  VENDOR_VERIFICATION_STATUS_META,
  getEffectiveVerificationStatus,
  calculateVendorProfileCompletion,
} from '../../constants/vendorCompliance';
import { LocationMapPicker } from '../LocationMapPicker';
import { HalafNamaPreviewModal } from '../HalafNamaPreviewModal';
import { UserProfilePrintModal } from '../UserProfilePrintModal';
import {
  X,
  User as UserIcon,
  Shield,
  ShieldCheck,
  ShieldAlert,
  PackageCheck,
  CreditCard,
  History,
  FileText,
  RefreshCw,
  CheckCircle,
  PauseCircle,
  PowerOff,
  RotateCcw,
  Mail,
  FileCheck2,
  Printer,
  BadgeCheck,
  Lock,
  AlertTriangle,
  Camera,
  MapPin,
} from 'lucide-react';

interface VendorProfileModalProps {
  isOpen: boolean;
  vendorId: string | null;
  adminName: string;
  lang: 'ur' | 'en';
  onClose: () => void;
  onRefresh: () => void;
  onOpenAssignRenew: (vendor: User, mode: 'assign' | 'renew') => void;
}

export const VendorProfileModal: React.FC<VendorProfileModalProps> = ({
  isOpen,
  vendorId,
  adminName,
  lang,
  onClose,
  onRefresh,
  onOpenAssignRenew,
}) => {
  const isUrdu = lang === 'ur';
  const [tab, setTab] = useState<
    'overview' | 'verification' | 'complaints' | 'history' | 'payments' | 'audit' | 'documents'
  >('overview');
  const [statusReason, setStatusReason] = useState('');
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [halafModalOpen, setHalafModalOpen] = useState(false);
  const [profilePrintModalOpen, setProfilePrintModalOpen] = useState(false);

  // Admin KYC Verification Controls State (Requirement #10)
  const [verStatus, setVerStatus] = useState<VendorVerificationStatus>('pending');
  const [verReason, setVerReason] = useState('');
  const [verBadge, setVerBadge] = useState(false);
  const [verVendorCode, setVerVendorCode] = useState('');
  const [verProofMsg, setVerProofMsg] = useState('');
  const [verReverifyMsg, setVerReverifyMsg] = useState('');
  const [verInvestFlag, setVerInvestFlag] = useState(false);
  const [verInvestNotes, setVerInvestNotes] = useState('');
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string } | null>(null);

  // Payment confirmation inline editor
  const [editingPayment, setEditingPayment] = useState<PaymentRecord | null>(null);
  const [payStatus, setPayStatus] = useState<PaymentStatus>('Paid');
  const [payPaidAmt, setPayPaidAmt] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('Bank Transfer');
  const [payRef, setPayRef] = useState<string>('');
  const [payNotes, setPayNotes] = useState<string>('');

  useEffect(() => {
    if (!isOpen || !vendorId) return;
    const found = StorageService.getUsers().find((u) => u.id === vendorId);
    if (!found) return;
    const vp = found.verification_profile;
    setVerStatus(getEffectiveVerificationStatus(found));
    setVerReason(vp?.rejection_reason || found.status_reason || '');
    setVerBadge(Boolean(found.verified_badge || vp?.verified_badge));
    setVerVendorCode(found.vendor_code || '');
    setVerProofMsg('');
    setVerReverifyMsg('');
    setVerInvestFlag(Boolean(vp?.investigation_flag));
    setVerInvestNotes(vp?.investigation_notes || '');
  }, [isOpen, vendorId]);

  if (!isOpen || !vendorId) return null;

  const vendor = StorageService.getUsers().find((u) => u.id === vendorId);
  if (!vendor) return null;

  const pkgState = StorageService.getVendorPackageStatus(vendor);
  const subscriptions = StorageService.getVendorSubscriptions(vendor.id);
  const payments = StorageService.getVendorPayments(vendor.id);
  const statusHistory = StorageService.getVendorStatusHistory(vendor.id);
  const vendorDocs = StorageService.getVendorDocuments(vendor.id);
  const perms = StorageService.getVendorEffectivePermissions(vendor);
  const emailCfg = StorageService.getEmailConfig();
  const vp = vendor.verification_profile;
  const effectiveVerStatus = getEffectiveVerificationStatus(vendor);
  const verMeta = VENDOR_VERIFICATION_STATUS_META[effectiveVerStatus];
  const completionInfo = calculateVendorProfileCompletion(vendor);
  const vendorComplaints = StorageService.getVendorComplaints().filter(
    (c) =>
      c.vendor_id === vendor.id ||
      (vendor.vendor_code && c.vendor_code?.toUpperCase() === vendor.vendor_code.toUpperCase())
  );

  const handleSaveVerificationDecision = () => {
    if (verStatus === 'rejected' && !verReason.trim()) {
      setActionNotice(
        isUrdu
          ? 'درخواست مسترد (Rejected) کرنے کے لیے واضح وجہ درج کرنا لازمی ہے۔'
          : 'A mandatory rejection reason is required when marking a vendor as Rejected.'
      );
      return;
    }
    const res = StorageService.updateVendorVerificationDecision(
      vendor.id,
      {
        verification_status: verStatus,
        reason: verReason.trim() || undefined,
        issue_verified_badge: verBadge,
        assign_vendor_code: verVendorCode.trim() || undefined,
        additional_proof_message: verProofMsg.trim() || undefined,
        reverification_reason: verReverifyMsg.trim() || undefined,
        investigation_flag: verInvestFlag,
        investigation_notes: verInvestNotes,
      },
      adminName
    );
    if (res.success) {
      setVerProofMsg('');
      setVerReverifyMsg('');
      setActionNotice(
        isUrdu
          ? `وینڈر تصدیقی فیصلہ (${VENDOR_VERIFICATION_STATUS_META[verStatus].ur}) کامیابی سے محفوظ ہو گیا!`
          : `Verification decision (${VENDOR_VERIFICATION_STATUS_META[verStatus].en}) saved!`
      );
      setTimeout(() => setActionNotice(null), 4000);
      onRefresh();
    }
  };

  const handleStatusChange = (nextStatus: VendorStatus, defaultReason: string) => {
    const reason = statusReason.trim() || defaultReason;
    const res = StorageService.changeVendorAccountStatus(vendor.id, nextStatus, reason, adminName);
    if (res.success) {
      setStatusReason('');
      setActionNotice(
        isUrdu
          ? `اکاؤنٹ اسٹیٹس "${nextStatus.toUpperCase()}" کر دیا گیا۔`
          : `Account status changed to ${nextStatus.toUpperCase()}.`
      );
      setTimeout(() => setActionNotice(null), 3000);
      onRefresh();
    }
  };

  const openPaymentConfirm = (p: PaymentRecord) => {
    setEditingPayment(p);
    setPayStatus(p.payment_status);
    setPayPaidAmt(p.paid_amount);
    setPayMethod(p.payment_method);
    setPayRef(p.transaction_reference || '');
    setPayNotes(p.admin_notes || '');
  };

  const handleSavePaymentConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPayment) return;
    StorageService.updatePaymentRecord(
      editingPayment.id,
      {
        payment_status: payStatus,
        paid_amount: payPaidAmt,
        payment_method: payMethod,
        transaction_reference: payRef.trim() || undefined,
        admin_notes: payNotes.trim() || undefined,
      },
      adminName
    );
    setEditingPayment(null);
    setActionNotice(isUrdu ? 'ادائیگی کا ریکارڈ اپ ڈیٹ ہو گیا۔' : 'Payment record updated.');
    setTimeout(() => setActionNotice(null), 3000);
    onRefresh();
  };

  const statusBadgeClass = (st: string) => {
    switch (st) {
      case 'active':
        return 'bg-emerald-950 text-emerald-300 border-emerald-800';
      case 'pending':
        return 'bg-amber-950 text-amber-300 border-amber-800';
      case 'suspended':
        return 'bg-purple-950 text-purple-300 border-purple-800';
      case 'deactivated':
        return 'bg-slate-800 text-slate-300 border-slate-600';
      default:
        return 'bg-rose-950 text-rose-300 border-rose-800';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className={`bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-100 ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Top Profile Header */}
        <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 bg-slate-950/60">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-mono font-bold text-[10px]">
                  {vendor.vendor_code || 'V-N/A'}
                </span>
                <span className={`px-2 py-0.5 rounded border font-mono font-bold text-[10px] uppercase ${verMeta.badgeClass}`}>
                  {isUrdu ? verMeta.ur : verMeta.en}
                </span>
                {(vendor.verified_badge || vp?.verified_badge) && (
                  <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px] inline-flex items-center gap-1">
                    <BadgeCheck className="w-3 h-3" /> VERIFIED
                  </span>
                )}
                {vp?.investigation_flag && (
                  <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px] inline-flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> UNDER INVESTIGATION
                  </span>
                )}
                <span
                  className={`px-2 py-0.5 rounded border font-mono font-bold text-[10px] uppercase ${
                    pkgState.status === 'active'
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : pkgState.status === 'expiring_soon'
                      ? 'bg-amber-950 text-amber-300 border-amber-800'
                      : 'bg-rose-950 text-rose-300 border-rose-800'
                  }`}
                >
                  {isUrdu ? 'پیکج:' : 'PKG:'} {pkgState.status.replace('_', ' ')}
                </span>
              </div>
              <h3 className="text-lg font-bold text-white font-serif mt-1">
                {vendor.full_name}
                {(vendor.full_name_ur || vp?.full_name_ur) && (
                  <span className="font-urdu text-amber-300 text-base ml-2">
                    ({vendor.full_name_ur || vp?.full_name_ur})
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                {vendor.business_name} · {vendor.email} · {vendor.mobile}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setProfilePrintModalOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'پروفائل پرنٹ' : 'Print Profile'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAssignRenew(vendor, 'assign')}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5"
            >
              <PackageCheck className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'پیکج تبدیل/تفویض' : 'Assign Package'}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAssignRenew(vendor, 'renew')}
              className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'تجدید کریں' : 'Renew'}</span>
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="px-5 py-2.5 border-b border-slate-800 flex items-center gap-2 overflow-x-auto text-xs bg-slate-900 shrink-0">
          {[
            { id: 'overview', icon: Shield, label: isUrdu ? 'پروفائل و کنٹرول' : 'Overview' },
            {
              id: 'verification',
              icon: ShieldCheck,
              label: isUrdu
                ? `KYC و تصدیق (${completionInfo.percent}%)`
                : `KYC & Verification (${completionInfo.percent}%)`,
            },
            {
              id: 'complaints',
              icon: ShieldAlert,
              label: isUrdu ? `شکایات (${vendorComplaints.length})` : `Complaints (${vendorComplaints.length})`,
            },
            { id: 'history', icon: RefreshCw, label: isUrdu ? `پیکج ہسٹری (${subscriptions.length})` : `Package (${subscriptions.length})` },
            { id: 'payments', icon: CreditCard, label: isUrdu ? `ادائیگیاں (${payments.length})` : `Payments (${payments.length})` },
            { id: 'audit', icon: History, label: isUrdu ? `آڈٹ لاگ (${statusHistory.length})` : `Audit (${statusHistory.length})` },
            { id: 'documents', icon: FileText, label: isUrdu ? `دستاویزات (${vendorDocs.length})` : `Docs (${vendorDocs.length})` },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Action Feedback */}
        {actionNotice && (
          <div className="mx-5 mt-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            {actionNotice}
          </div>
        )}

        {/* Body Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5 text-xs">
          {/* TAB 1: OVERVIEW & ACCOUNT LIFECYCLE CONTROLS */}
          {tab === 'overview' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Basic Info */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                  <h4 className="text-[11px] font-mono uppercase text-amber-400 font-bold">
                    {isUrdu ? 'وینڈر کی بنیادی معلومات' : 'Vendor Profile & Dates'}
                  </h4>
                  <div className="grid grid-cols-2 gap-y-2 text-xs">
                    <span className="text-slate-400">{isUrdu ? 'وینڈر کوڈ:' : 'Vendor Code:'}</span>
                    <span className="font-mono font-bold text-white">{vendor.vendor_code || 'N/A'}</span>
                    {vendor.father_or_husband_name && (
                      <>
                        <span className="text-slate-400">{isUrdu ? 'ولدیت / زوجیت:' : 'S/O, W/O:'}</span>
                        <span className="text-white">{vendor.father_or_husband_name}</span>
                      </>
                    )}
                    {vendor.cnic && (
                      <>
                        <span className="text-slate-400">{isUrdu ? 'شناختی کارڈ (CNIC):' : 'CNIC:'}</span>
                        <span className="font-mono text-white">{vendor.cnic}</span>
                      </>
                    )}
                    <span className="text-slate-400">{isUrdu ? 'کاروبار / چیمبر:' : 'Business:'}</span>
                    <span className="text-white">{vendor.business_name}</span>
                    <span className="text-slate-400">{isUrdu ? 'موبائل / واٹس ایپ:' : 'Mobile / WhatsApp:'}</span>
                    <span className="font-mono text-white">
                      {vendor.mobile || '---'}
                      {vendor.whatsapp_number ? ` / WA: ${vendor.whatsapp_number}` : ''}
                    </span>
                    <span className="text-slate-400">{isUrdu ? 'پتہ و تحصیل/ضلع:' : 'Address / District:'}</span>
                    <span className="text-slate-200">
                      {[vendor.address, vendor.tehsil, vendor.city, vendor.district, vendor.province]
                        .filter(Boolean)
                        .join(', ') || 'N/A'}
                    </span>
                    {vendor.professional_designation && (
                      <>
                        <span className="text-slate-400">{isUrdu ? 'پیشۂ و عہدہ:' : 'Designation:'}</span>
                        <span className="text-amber-300">{vendor.professional_designation}</span>
                      </>
                    )}
                    {vendor.license_number && (
                      <>
                        <span className="text-slate-400">{isUrdu ? 'لائسنس / بار نمبر:' : 'License / Bar No:'}</span>
                        <span className="font-mono text-white">{vendor.license_number}</span>
                      </>
                    )}
                    {vendor.court_or_tehsil_office && (
                      <>
                        <span className="text-slate-400">{isUrdu ? 'متعلقہ کچہری/دفتر:' : 'Court / Tehsil Office:'}</span>
                        <span className="text-slate-200">{vendor.court_or_tehsil_office}</span>
                      </>
                    )}
                    {vendor.experience_years && (
                      <>
                        <span className="text-slate-400">{isUrdu ? 'پیشہ ورانہ تجربہ:' : 'Experience:'}</span>
                        <span className="text-slate-200">{vendor.experience_years}</span>
                      </>
                    )}
                    {vendor.specialization_areas && vendor.specialization_areas.length > 0 && (
                      <>
                        <span className="text-slate-400">{isUrdu ? 'شعبے:' : 'Specializations:'}</span>
                        <span className="text-slate-200">{vendor.specialization_areas.join(' · ')}</span>
                      </>
                    )}
                    {vendor.role === 'normal' && vendor.user_category && (
                      <>
                        <span className="text-slate-400">{isUrdu ? 'صارف نوعیت:' : 'Category:'}</span>
                        <span className="text-slate-200">{vendor.user_category}</span>
                      </>
                    )}
                    {vendor.role === 'normal' && vendor.intended_use && (
                      <>
                        <span className="text-slate-400">{isUrdu ? 'استعمال کا مقصد:' : 'Intended Use:'}</span>
                        <span className="text-slate-200">{vendor.intended_use}</span>
                      </>
                    )}
                    <span className="text-slate-400">{isUrdu ? 'تاریخِ رجسٹریشن:' : 'Registered On:'}</span>
                    <span className="font-mono tabular-nums text-slate-200">{vendor.created_at.split('T')[0]}</span>
                    <span className="text-slate-400">{isUrdu ? 'تاریخِ منظوری:' : 'Approved On:'}</span>
                    <span className="font-mono tabular-nums text-emerald-300">
                      {vendor.approved_at ? vendor.approved_at.split('T')[0] : isUrdu ? 'زیرِ التوا' : 'Not yet approved'}
                    </span>
                  </div>
                  {vendor.affidavit?.accepted && (
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-emerald-300 font-semibold inline-flex items-center gap-1">
                        <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isUrdu
                            ? `حلف نامہ دستخط شدہ: ${vendor.affidavit.signed_name}`
                            : `Signed Halaf Nama: ${vendor.affidavit.signed_name}`}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setHalafModalOpen(true)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold"
                      >
                        {isUrdu ? 'حلف نامہ دیکھیں / پرنٹ' : 'Inspect / Print Halaf Nama'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Current Package & Permissions */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                  <h4 className="text-[11px] font-mono uppercase text-sky-400 font-bold">
                    {isUrdu ? 'موجودہ پیکج و اجازتیں' : 'Active Subscription & Permissions'}
                  </h4>
                  <div className="grid grid-cols-2 gap-y-2 text-xs">
                    <span className="text-slate-400">{isUrdu ? 'موجودہ پیکج:' : 'Package:'}</span>
                    <span className="font-bold text-white">{vendor.package_name || 'None'}</span>
                    <span className="text-slate-400">{isUrdu ? 'مدت:' : 'Validity:'}</span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {vendor.package_start_date || '-'} → {vendor.package_expiry_date || '-'}
                    </span>
                    <span className="text-slate-400">{isUrdu ? 'بقیہ دن:' : 'Remaining Days:'}</span>
                    <span className={`font-mono font-bold tabular-nums ${pkgState.isExpired ? 'text-rose-400' : 'text-emerald-300'}`}>
                      {pkgState.remainingDays} {isUrdu ? 'دن' : 'days'}
                    </span>
                    <span className="text-slate-400">{isUrdu ? 'دستاویزات کوٹہ:' : 'Docs Used / Max:'}</span>
                    <span className="font-mono tabular-nums text-white">
                      {vendor.used_documents || 0} / {vendor.max_documents || 0}
                    </span>
                    <span className="text-slate-400">{isUrdu ? 'ادائیگی اسٹیٹس:' : 'Payment Status:'}</span>
                    <span className="font-mono font-bold text-amber-300">{vendor.payment_status || 'Pending'}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-1.5 text-[10px] font-mono">
                    <span className={`px-2 py-0.5 rounded border ${perms.allow_pdf_download ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800' : 'bg-slate-900 text-slate-500 border-slate-800'}`}>
                      PDF: {perms.allow_pdf_download ? 'ON' : 'OFF'}
                    </span>
                    <span className={`px-2 py-0.5 rounded border ${perms.allow_print ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800' : 'bg-slate-900 text-slate-500 border-slate-800'}`}>
                      PRINT: {perms.allow_print ? 'ON' : 'OFF'}
                    </span>
                    <span className={`px-2 py-0.5 rounded border ${perms.allow_saved_documents ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800' : 'bg-slate-900 text-slate-500 border-slate-800'}`}>
                      SAVED DOCS: {perms.allow_saved_documents ? 'ON' : 'OFF'}
                    </span>
                    <span className={`px-2 py-0.5 rounded border ${emailCfg.is_configured && emailCfg.enabled ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800' : 'bg-slate-900 text-slate-400 border-slate-800'}`}>
                      <Mail className="w-3 h-3 inline me-1" />
                      {emailCfg.is_configured && emailCfg.enabled ? 'EMAIL READY' : 'EMAIL UNCONFIGURED'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Account Status Actions */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <h4 className="text-[11px] font-mono uppercase text-amber-400 font-bold">
                  {isUrdu ? 'اکاؤنٹ اسٹیٹس کنٹرول (Activate / Suspend / Deactivate / Restore)' : 'Account Status Lifecycle Actions'}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {isUrdu
                    ? 'معطل یا غیر فعال کرنے پر وینڈر لاگ اِن نہیں کر سکے گا، لیکن اس کے تمام سابقہ دستاویزات اور ریکارڈ محفوظ رہیں گے۔'
                    : 'Deactivated or suspended vendors cannot log in, while all generated documents and payment history remain intact.'}
                </p>

                <input
                  type="text"
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                  placeholder={isUrdu ? 'اسٹیٹس تبدیلی کی وجہ درج کریں (Audit Log کے لیے)...' : 'Enter reason for status change (logged to Audit Trail)...'}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />

                <div className="flex flex-wrap items-center gap-2">
                  {vendor.status !== 'active' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleStatusChange(
                          'active',
                          vendor.status === 'pending' ? 'Approved and activated by Admin' : 'Account restored by Admin'
                        )
                      }
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1.5"
                    >
                      {vendor.status === 'pending' ? <CheckCircle className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />}
                      <span>
                        {vendor.status === 'pending'
                          ? isUrdu
                            ? 'اکاؤنٹ منظور / فعال کریں'
                            : 'Activate Vendor'
                          : isUrdu
                          ? 'اکاؤنٹ بحال کریں (Restore)'
                          : 'Restore Vendor'}
                      </span>
                    </button>
                  )}

                  {vendor.status === 'active' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleStatusChange('suspended', 'Temporarily suspended by Admin')}
                        className="px-3.5 py-2 rounded-xl bg-purple-600/25 hover:bg-purple-600/40 text-purple-200 border border-purple-500/40 font-semibold flex items-center gap-1.5"
                      >
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>{isUrdu ? 'معطل کریں (Suspend)' : 'Suspend Vendor'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStatusChange('deactivated', 'Deactivated by Admin')}
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 font-semibold flex items-center gap-1.5"
                      >
                        <PowerOff className="w-3.5 h-3.5 text-rose-400" />
                        <span>{isUrdu ? 'غیر فعال کریں (Deactivate)' : 'Deactivate Vendor'}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SUBSCRIPTION / PACKAGE & RENEWAL HISTORY */}
          {tab === 'history' && (
            <div className="space-y-3">
              {subscriptions.length === 0 ? (
                <div className="p-8 text-center text-slate-500 border border-slate-800 rounded-xl">
                  {isUrdu ? 'کوئی سبسکرپشن ہسٹری موجود نہیں۔' : 'No subscription history recorded yet.'}
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-800 rounded-xl">
                  <table className="w-full text-start text-xs">
                    <thead className="bg-slate-950 text-slate-400 font-mono text-[11px]">
                      <tr>
                        <th className="py-2.5 px-3">{isUrdu ? 'پیکج' : 'Package'}</th>
                        <th className="py-2.5 px-3">{isUrdu ? 'نوعیت' : 'Type'}</th>
                        <th className="py-2.5 px-3">{isUrdu ? 'مدت' : 'Dates'}</th>
                        <th className="py-2.5 px-3">{isUrdu ? 'رقم' : 'Final PKR'}</th>
                        <th className="py-2.5 px-3">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                        <th className="py-2.5 px-3">{isUrdu ? 'ایڈمن' : 'By'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {subscriptions.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-800/30">
                          <td className="py-2.5 px-3 font-semibold text-white">
                            {isUrdu ? s.package_name_ur || s.package_name : s.package_name}
                            <div className="text-[10px] font-mono text-slate-400">{s.max_documents} Docs · {s.duration_days}d</div>
                          </td>
                          <td className="py-2.5 px-3 font-mono uppercase text-[10px] text-sky-300">{s.action_type}</td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300">
                            {s.start_date} → {s.end_date}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-amber-300">
                            {formatPricePkr(s.final_amount)}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded font-mono uppercase text-[10px] font-bold ${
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
                          <td className="py-2.5 px-3 text-slate-400">{s.assigned_by}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PAYMENT LEDGER & ADMIN CONFIRMATION */}
          {tab === 'payments' && (
            <div className="space-y-4">
              {editingPayment && (
                <form
                  onSubmit={handleSavePaymentConfirm}
                  className="p-4 rounded-xl bg-slate-950 border border-amber-500/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-amber-400 text-xs">
                      {isUrdu ? `ادائیگی کی تصدیق (${editingPayment.package_name})` : `Confirm Payment (${editingPayment.package_name})`}
                    </h4>
                    <button type="button" onClick={() => setEditingPayment(null)} className="text-slate-400 hover:text-white">
                      ✕
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="text-slate-400 block mb-1">Status</label>
                      <select
                        value={payStatus}
                        onChange={(e) => {
                          const st = e.target.value as PaymentStatus;
                          setPayStatus(st);
                          if (st === 'Paid') setPayPaidAmt(editingPayment.final_amount);
                        }}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Partial">Partial</option>
                        <option value="Paid">Paid</option>
                        <option value="Refunded">Refunded</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Paid Amount</label>
                      <input
                        type="number"
                        min={0}
                        max={editingPayment.final_amount}
                        value={payPaidAmt}
                        onChange={(e) => setPayPaidAmt(Number(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Method</label>
                      <select
                        value={payMethod}
                        onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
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
                      <label className="text-slate-400 block mb-1">Tx Reference</label>
                      <input
                        type="text"
                        value={payRef}
                        onChange={(e) => setPayRef(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={payNotes}
                      onChange={(e) => setPayNotes(e.target.value)}
                      placeholder="Admin notes..."
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                    >
                      {isUrdu ? 'محفوظ کریں' : 'Save Payment'}
                    </button>
                  </div>
                </form>
              )}

              {payments.length === 0 ? (
                <div className="p-8 text-center text-slate-500 border border-slate-800 rounded-xl">
                  {isUrdu ? 'کوئی ادائیگی ریکارڈ موجود نہیں۔' : 'No payment records found.'}
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-800 rounded-xl">
                  <table className="w-full text-start text-xs">
                    <thead className="bg-slate-950 text-slate-400 font-mono text-[11px]">
                      <tr>
                        <th className="py-2.5 px-3">{isUrdu ? 'پیکج' : 'Package'}</th>
                        <th className="py-2.5 px-3">{isUrdu ? 'اصل / رعایت / حتمی' : 'Orig / Disc / Final'}</th>
                        <th className="py-2.5 px-3">{isUrdu ? 'ادا شدہ / بقایا' : 'Paid / Rem'}</th>
                        <th className="py-2.5 px-3">{isUrdu ? 'طریقہ' : 'Method & Ref'}</th>
                        <th className="py-2.5 px-3">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                        <th className="py-2.5 px-3 text-end">{isUrdu ? 'عمل' : 'Action'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {payments.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-800/30">
                          <td className="py-2.5 px-3 font-semibold text-white">
                            {p.package_name}
                            <div className="text-[10px] font-mono text-slate-500">{p.created_at.split('T')[0]}</div>
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-slate-300">
                            {formatPricePkr(p.original_price)} / -{formatPricePkr(p.discount_amount)} /{' '}
                            <strong className="text-white">{formatPricePkr(p.final_amount)}</strong>
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums">
                            <span className="text-emerald-400">{formatPricePkr(p.paid_amount)}</span> /{' '}
                            <span className="text-rose-300">{formatPricePkr(p.remaining_amount)}</span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-300">
                            <div>{p.payment_method}</div>
                            {p.transaction_reference && (
                              <div className="text-[10px] font-mono text-slate-500">{p.transaction_reference}</div>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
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
                          <td className="py-2.5 px-3 text-end">
                            <button
                              type="button"
                              onClick={() => openPaymentConfirm(p)}
                              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-[11px] font-semibold"
                            >
                              {isUrdu ? 'اپ ڈیٹ' : 'Confirm'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: STATUS AUDIT LOG */}
          {tab === 'audit' && (
            <div className="space-y-2.5">
              {statusHistory.length === 0 ? (
                <div className="p-8 text-center text-slate-500 border border-slate-800 rounded-xl">
                  {isUrdu ? 'اسٹیٹس کی تبدیلی کا کوئی ریکارڈ نہیں۔' : 'No status history entries recorded yet.'}
                </div>
              ) : (
                statusHistory.map((h) => (
                  <div key={h.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono font-bold text-amber-400 text-[11px]">
                        {h.previous_status.toUpperCase()} → {h.new_status.toUpperCase()}
                      </div>
                      <p className="text-slate-300 mt-0.5">{h.reason}</p>
                      <div className="text-[10px] font-mono text-slate-500 mt-1">By: {h.changed_by}</div>
                    </div>
                    <span className="text-[10px] font-mono tabular-nums text-slate-500 shrink-0">
                      {new Date(h.changed_at).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: ADMIN KYC VERIFICATION, PHOTOS, GPS & DECISIONS */}
          {tab === 'verification' && (
            <div className="space-y-4">
              {/* Completion & Consent Audit Banner */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <div className="text-slate-400">{isUrdu ? 'پروفائل تکمیل' : 'Profile Completion'}</div>
                  <div className="text-lg font-mono font-bold text-amber-300">{completionInfo.percent}%</div>
                </div>
                <div>
                  <div className="text-slate-400">{isUrdu ? 'OTP تصدیق' : 'OTP Verification'}</div>
                  <div className={`font-bold ${vp?.otp_verified ? 'text-emerald-400' : 'text-amber-300'}`}>
                    {vp?.otp_verified
                      ? `✓ Verified (${vp.otp_channel?.toUpperCase() || 'OTP'})`
                      : isUrdu
                      ? 'دستی تصدیق درکار'
                      : 'Manual Verification Needed'}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">{isUrdu ? 'شرائط و پرائیویسی اقرار' : 'Legal & Privacy Consents'}</div>
                  <div className="text-[11px] text-slate-200 space-y-0.5 mt-0.5">
                    <div>Terms: {vp?.terms_accepted ? `✓ ${vp.terms_version || 'Accepted'}` : 'Missing'}</div>
                    <div>Drafting Pledge: {vp?.legal_drafting_pledge_accepted ? '✓ Accepted' : 'Missing'}</div>
                    <div>Privacy: {vp?.privacy_consent_accepted ? `✓ ${vp.privacy_version || 'Accepted'}` : 'Missing'}</div>
                  </div>
                </div>
              </div>

              {/* Admin-Only Confidential Identity & Office Photos */}
              <div className="p-4 rounded-xl bg-slate-950 border border-amber-700/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Lock className="w-4 h-4" />
                    <span>
                      {isUrdu
                        ? 'شناختی دستاویزات اور دفتر کی تصاویر (صرف مجاز ایڈمن کے لیے)'
                        : 'Identity Documents & Office Photos (Restricted — Authorized Admin Only)'}
                    </span>
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {isUrdu ? 'بڑا دیکھنے کے لیے تصویر پر کلک کریں' : 'Click any photo to zoom'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { title: 'CNIC Front (Admin Only)', src: vp?.cnic_front_image },
                    { title: 'CNIC Back (Admin Only)', src: vp?.cnic_back_image },
                    { title: 'Vendor Personal Photo', src: vp?.personal_photo },
                    { title: 'Office Exterior', src: vp?.office_exterior_photo },
                    { title: 'Office Interior', src: vp?.office_interior_photo },
                    { title: 'Signboard / Nameplate', src: vp?.signboard_photo },
                  ].map((item) => (
                    <div key={item.title} className="rounded-lg border border-slate-800 bg-slate-900 overflow-hidden">
                      <div className="px-2 py-1 text-[10px] font-semibold text-slate-300 bg-slate-950 border-b border-slate-800 truncate">
                        {item.title}
                      </div>
                      {item.src ? (
                        <button
                          type="button"
                          onClick={() => setLightboxImg({ src: item.src!, title: item.title })}
                          className="w-full h-28 block overflow-hidden hover:opacity-90 transition"
                        >
                          <img src={item.src} alt={item.title} className="w-full h-full object-cover" />
                        </button>
                      ) : (
                        <div className="h-28 flex flex-col items-center justify-center text-slate-500 text-[11px] gap-1">
                          <Camera className="w-4 h-4 opacity-50" />
                          <span>{isUrdu ? 'اپ لوڈ نہیں ہوئی' : 'Not Uploaded'}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Optional Additional Verification Documents */}
                {vp?.additional_documents && vp.additional_documents.length > 0 && (
                  <div className="pt-2 border-t border-slate-800 space-y-1.5">
                    <div className="text-[11px] font-bold text-slate-300">
                      {isUrdu ? 'اضافی تصدیقی دستاویزات:' : 'Additional Verification Documents:'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {vp.additional_documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">{doc.label}</div>
                            <div className="text-[10px] text-slate-400 truncate">{doc.file_name}</div>
                          </div>
                          {doc.data_url.startsWith('data:image/') ? (
                            <button
                              type="button"
                              onClick={() => setLightboxImg({ src: doc.data_url, title: doc.label })}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-semibold shrink-0"
                            >
                              View
                            </button>
                          ) : (
                            <a
                              href={doc.data_url}
                              download={doc.file_name}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 text-[11px] font-semibold shrink-0"
                            >
                              Download
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* GPS Location Inspection */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                <h4 className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  <span>{isUrdu ? 'دفتر کے GPS مقام کا جائزہ' : 'Office GPS Location Verification'}</span>
                </h4>
                {vp?.gps_location ? (
                  <LocationMapPicker
                    value={vp.gps_location}
                    businessAddress={vp.business_address || vendor.address}
                    district={vendor.district}
                    city={vendor.city}
                    readOnly
                    lang={lang}
                    heightClass="h-56"
                  />
                ) : (
                  <div className="p-4 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400">
                    {isUrdu
                      ? 'اس وینڈر نے ابھی دفتر کا GPS مقام محفوظ نہیں کیا۔'
                      : 'This vendor has not submitted office GPS coordinates yet.'}
                  </div>
                )}
              </div>

              {/* Admin Verification Decision & Investigation Form */}
              <div className="p-4 rounded-xl bg-slate-950 border border-emerald-700/50 space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wide">
                  {isUrdu
                    ? 'ایڈمن تصدیقی فیصلہ، بیج، اضافی ثبوت اور تحقیقات'
                    : 'Admin Verification Decision, Verified Badge & Investigation Controls'}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      {isUrdu ? 'تصدیقی اسٹیٹس (8 مراحل)' : 'Verification Status (8 States)'}
                    </label>
                    <select
                      value={verStatus}
                      onChange={(e) => setVerStatus(e.target.value as VendorVerificationStatus)}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    >
                      {(Object.keys(VENDOR_VERIFICATION_STATUS_META) as VendorVerificationStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {VENDOR_VERIFICATION_STATUS_META[st].ur}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      {isUrdu ? 'منفرد وینڈر آئی ڈی / کوڈ' : 'Unique Vendor ID / Code'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={verVendorCode}
                      onChange={(e) => setVerVendorCode(e.target.value)}
                      placeholder="e.g. V001"
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                    />
                  </div>

                  <div className="flex items-end pb-1">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-emerald-300">
                      <input
                        type="checkbox"
                        checked={verBadge}
                        onChange={(e) => setVerBadge(e.target.checked)}
                        className="accent-emerald-500 w-4 h-4"
                      />
                      <span>{isUrdu ? 'Verified Badge جاری کریں' : 'Issue Verified Badge'}</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    {isUrdu
                      ? 'فیصلے / مسترد کرنے کی وجہ (Rejected کے لیے لازمی)'
                      : 'Decision / Rejection Reason (Mandatory when Rejected)'}
                  </label>
                  <input
                    type="text"
                    value={verReason}
                    onChange={(e) => setVerReason(e.target.value)}
                    placeholder={
                      isUrdu
                        ? 'منظوری، مستردی یا معطلی کی واضح وجہ درج کریں...'
                        : 'Enter clear reason for approval, rejection, suspension, or blocking...'
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-amber-300 mb-1">
                      {isUrdu ? 'اضافی ثبوت طلب کریں (Request Additional Proof)' : 'Request Additional Proof (Optional Message)'}
                    </label>
                    <input
                      type="text"
                      value={verProofMsg}
                      onChange={(e) => setVerProofMsg(e.target.value)}
                      placeholder={
                        isUrdu
                          ? 'مثلاً: دفتر کا کرایہ نامہ یا واضح سائن بورڈ تصویر اپ لوڈ کریں'
                          : 'e.g. Upload office rent agreement or clearer signboard photo'
                      }
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-sky-300 mb-1">
                      {isUrdu ? 'دوبارہ تصدیق طلب کریں (Request Re-Verification)' : 'Request Re-Verification (Optional Reason)'}
                    </label>
                    <input
                      type="text"
                      value={verReverifyMsg}
                      onChange={(e) => setVerReverifyMsg(e.target.value)}
                      placeholder={
                        isUrdu
                          ? 'مثلاً: GPS مقام اور پتہ مطابقت نہیں رکھتا، دوبارہ تصدیق کریں'
                          : 'e.g. Office GPS location mismatch — please re-verify'
                      }
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-rose-950/25 border border-rose-800/50 space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-rose-300">
                    <input
                      type="checkbox"
                      checked={verInvestFlag}
                      onChange={(e) => setVerInvestFlag(e.target.checked)}
                      className="accent-rose-500 w-4 h-4"
                    />
                    <span>
                      {isUrdu
                        ? 'مشکوک وینڈر قرار دیں — تحقیقات جاری (Suspicious Investigation Flag)'
                        : 'Flag as Suspicious Vendor — Active Investigation'}
                    </span>
                  </label>
                  <textarea
                    rows={2}
                    value={verInvestNotes}
                    onChange={(e) => setVerInvestNotes(e.target.value)}
                    placeholder={
                      isUrdu
                        ? 'ایڈمن کے خفیہ تحقیقاتی نوٹس (صرف ایڈمن کے لیے)...'
                        : 'Internal Admin investigation notes...'
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveVerificationDecision}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow"
                  >
                    {isUrdu ? 'تصدیقی فیصلہ محفوظ کریں' : 'Save Verification Decision'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB: COMPLAINTS AGAINST THIS VENDOR */}
          {tab === 'complaints' && (
            <div className="space-y-3">
              {vendorComplaints.length === 0 ? (
                <div className="p-8 text-center text-slate-500 border border-slate-800 rounded-xl">
                  {isUrdu
                    ? 'اس وینڈر کے خلاف ابھی تک کوئی شکایت درج نہیں ہوئی۔'
                    : 'No citizen complaints or fraud reports filed against this vendor.'}
                </div>
              ) : (
                vendorComplaints.map((cmp) => (
                  <div key={cmp.id} className="p-3.5 rounded-xl bg-slate-950 border border-rose-800/50 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-amber-300">{cmp.reference_no}</span>
                      <span className="px-2 py-0.5 rounded bg-rose-950 border border-rose-700 text-rose-200 uppercase font-mono text-[10px]">
                        {cmp.status.replace(/_/g, ' ')} · {cmp.category.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-slate-200 leading-relaxed">{cmp.description}</p>
                    <div className="text-[11px] text-slate-400 font-mono">
                      Complainant: {cmp.complainant_name} ({cmp.complainant_mobile})
                      {cmp.document_serial_no ? ` · Doc Serial: ${cmp.document_serial_no}` : ''}
                    </div>
                    {cmp.action_taken && (
                      <div className="text-[11px] text-emerald-300">
                        <strong>Action Taken:</strong> {cmp.action_taken}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 5: VENDOR DOCUMENTS (PROTECTED ARCHIVE) */}
          {tab === 'documents' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-800/50 text-emerald-300 text-xs">
                {isUrdu
                  ? `کل محفوظ دستاویزات: ${vendorDocs.length} — اکاؤنٹ معطل یا غیر فعال کرنے پر بھی کوئی دستاویز حذف نہیں ہوتی۔`
                  : `Total Preserved Documents: ${vendorDocs.length} — Records remain protected regardless of account suspension or expiry.`}
              </div>
              {vendorDocs.slice(0, 20).map((d) => (
                <div key={d.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-white">{isUrdu ? d.form_title_ur : d.form_title}</div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {d.serial_number} · {d.category_name} · {d.status.toUpperCase()}
                      {d.document_affirmation?.accepted ? ' · ✓ Vendor Affirmed' : ''}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono tabular-nums text-slate-500">{d.created_at.split('T')[0]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Image Zoom for Admin KYC Inspection */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-[95] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div className="max-w-3xl w-full bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300">{lightboxImg.title}</span>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="p-1 rounded bg-slate-800 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex items-center justify-center bg-black">
              <img src={lightboxImg.src} alt={lightboxImg.title} className="max-h-[75vh] object-contain" />
            </div>
          </div>
        </div>
      )}

      <HalafNamaPreviewModal
        isOpen={halafModalOpen}
        onClose={() => setHalafModalOpen(false)}
        lang={lang}
        deponent={{
          fullName: vendor.full_name,
          fatherOrHusbandName: vendor.father_or_husband_name || vendor.affidavit?.father_or_husband_name,
          cnic: vendor.cnic || vendor.affidavit?.cnic,
          email: vendor.email,
          mobile: vendor.mobile,
          whatsappNumber: vendor.whatsapp_number,
          role: vendor.role === 'normal' ? 'normal' : 'vendor',
          businessName: vendor.business_name,
          professionalDesignation: vendor.professional_designation,
          licenseNumber: vendor.license_number,
          courtOrTehsilOffice: vendor.court_or_tehsil_office,
          experienceYears: vendor.experience_years,
          specializationAreas: vendor.specialization_areas,
          userCategory: vendor.user_category,
          occupationOrOrganization: vendor.occupation_or_organization,
          intendedUse: vendor.intended_use,
          province: vendor.province,
          district: vendor.district,
          tehsil: vendor.tehsil,
          city: vendor.city,
          address: vendor.address,
          signedName: vendor.affidavit?.signed_name || vendor.full_name,
          signedDate: vendor.affidavit?.signed_at?.split('T')[0],
        }}
        affidavit={vendor.affidavit || null}
      />

      <UserProfilePrintModal
        isOpen={profilePrintModalOpen}
        onClose={() => setProfilePrintModalOpen(false)}
        user={vendor}
        lang={lang}
      />
    </div>
  );
};
