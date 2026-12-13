import React, { useState } from 'react';
import { X, Printer, Download, ShieldCheck, UserCheck, FileCheck2 } from 'lucide-react';
import { User, PortalSettings } from '../types';
import { StorageService } from '../services/storage';
import { buildBilingualHalafNamaText, HalafNamaDeponentDetails } from './HalafNamaPreviewModal';
import { PrintableLegalBody } from './PrintableLegalBody';

interface UserProfilePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  lang: 'ur' | 'en';
  portalSettings?: PortalSettings | null;
}

export const UserProfilePrintModal: React.FC<UserProfilePrintModalProps> = ({
  isOpen,
  onClose,
  user,
  lang,
  portalSettings,
}) => {
  const [includeFullHalaf, setIncludeFullHalaf] = useState(true);
  const [includeCnicImages, setIncludeCnicImages] = useState(false);

  if (!isOpen || !user) return null;
  const vp = user.verification_profile;

  const isUrdu = lang === 'ur';
  const settings = portalSettings || StorageService.getSettings();
  const isVendor = user.role === 'vendor';
  const isNormal = user.role === 'normal';

  const fatherName =
    user.father_or_husband_name || user.affidavit?.father_or_husband_name || '—';
  const cnic = user.cnic || user.affidavit?.cnic || '—';
  const locationParts = [user.address, user.tehsil, user.city, user.district, user.province]
    .map((s) => (s || '').trim())
    .filter(Boolean);
  const fullAddressLine = locationParts.length > 0 ? locationParts.join(', ') : '—';

  const deponentDetails: HalafNamaDeponentDetails = {
    fullName: user.full_name,
    fatherOrHusbandName: fatherName === '—' ? undefined : fatherName,
    cnic: cnic === '—' ? undefined : cnic,
    email: user.email,
    mobile: user.mobile,
    whatsappNumber: user.whatsapp_number,
    role: isNormal ? 'normal' : 'vendor',
    businessName: user.business_name,
    professionalDesignation: user.professional_designation,
    licenseNumber: user.license_number,
    courtOrTehsilOffice: user.court_or_tehsil_office,
    experienceYears: user.experience_years,
    specializationAreas: user.specialization_areas,
    userCategory: user.user_category,
    occupationOrOrganization: user.occupation_or_organization,
    intendedUse: user.intended_use,
    province: user.province,
    district: user.district,
    tehsil: user.tehsil,
    city: user.city,
    address: user.address,
    signedName: user.affidavit?.signed_name || user.full_name,
    signedDate: user.affidavit?.signed_at?.split('T')[0] || user.created_at.split('T')[0],
  };

  const halafText =
    user.affidavit?.affidavit_text?.trim() || buildBilingualHalafNamaText(deponentDetails);

  const accountRoleLabel = isVendor
    ? isUrdu
      ? 'وینڈر / وثیقہ نویس چیمبر (پیکج سبسکرپشن)'
      : 'Vendor / Wasiqa Navees Chamber (Package Subscription)'
    : isNormal
    ? isUrdu
      ? 'نارمل صارف (فی ٹرانزیکشن اکاؤنٹ)'
      : 'Normal User (Pay-Per-Transaction)'
    : isUrdu
    ? 'ایڈمنسٹریٹر'
    : 'Administrator';

  const buildPlainTextRecord = () => {
    const lines = [
      '====================================================================',
      `${settings.portal_name || 'DEED WRITER'} (${settings.portal_name_ur || 'وثیقہ نویس'})`,
      'OFFICIAL USER REGISTRATION PROFILE & COMPLETE RECORD',
      'صارف رجسٹریشن پروفائل اور مکمل ریکارڈ',
      '====================================================================',
      `Record ID: ${user.id}`,
      `Vendor / Account Code: ${user.vendor_code || 'N/A'}`,
      `Account Type: ${accountRoleLabel}`,
      `Account Status: ${user.status.toUpperCase()}`,
      `Registered Date: ${user.created_at.split('T')[0]}`,
      `Approved Date: ${user.approved_at ? user.approved_at.split('T')[0] : 'Pending / N/A'}`,
      '',
      '--- 1. PERSONAL & IDENTITY PARTICULARS ---',
      `Full Name (English): ${user.full_name || '—'}`,
      `Full Name (Urdu): ${user.full_name_ur || vp?.full_name_ur || '—'}`,
      `Father / Husband Name: ${fatherName}`,
      `CNIC Number: ${cnic}`,
      `Email Address: ${user.email || '—'}`,
      `Mobile Number: ${user.mobile || '—'}${vp?.otp_verified ? ' (OTP VERIFIED)' : ''}`,
      `Alternate Mobile: ${user.alternate_mobile || vp?.alternate_mobile || '—'}`,
      `WhatsApp Number: ${user.whatsapp_number || '—'}`,
      `Permanent Address: ${user.permanent_address || vp?.permanent_address || '—'}`,
      `Current Address: ${user.current_address || vp?.current_address || '—'}`,
      '',
      '--- 2. JURISDICTION & COMPLETE ADDRESS ---',
      `Province: ${user.province || '—'}`,
      `District: ${user.district || '—'}`,
      `Tehsil / Sub-Registrar: ${user.tehsil || '—'}`,
      `City: ${user.city || '—'}`,
      `Complete Address: ${user.address || '—'}`,
      '',
      isVendor
        ? '--- 3. WASIQA NAVEESI & CHAMBER CREDENTIALS ---'
        : '--- 3. APPLICANT PROFILE & PURPOSE OF USE ---',
      ...(isVendor
        ? [
            `Chamber / Firm Name: ${user.business_name || '—'}`,
            `Business Type / Category: ${vp?.business_type || user.professional_designation || '—'} / ${vp?.business_category || '—'}`,
            `Owner / Authorized Rep: ${vp?.owner_or_rep_name || user.full_name || '—'}`,
            `Established Year: ${vp?.established_year || '—'}`,
            `Business Mobile / Email: ${vp?.business_mobile || user.mobile || '—'} / ${vp?.business_email || user.email || '—'}`,
            `Business Address: ${vp?.business_address || user.address || '—'}`,
            `License / Bar Council / Stamp No.: ${user.license_number || vp?.business_registration_no || '—'}`,
            `Attached Court / Sub-Registrar Office: ${user.court_or_tehsil_office || '—'}`,
            `Practice Experience: ${user.experience_years || '—'}`,
            `Services / Specializations: ${
              (vp?.services_offered || user.specialization_areas || []).length > 0
                ? (vp?.services_offered || user.specialization_areas || []).join(', ')
                : '—'
            }`,
            `GPS Coordinates: ${
              vp?.gps_location
                ? `${vp.gps_location.latitude.toFixed(6)}, ${vp.gps_location.longitude.toFixed(6)} (${vp.gps_location.source})`
                : 'Not Captured'
            }`,
            `Verification Status: ${(user.verification_status || vp?.verification_status || user.status).toUpperCase()}${user.verified_badge || vp?.verified_badge ? ' [VERIFIED BADGE]' : ''}`,
            `Terms & Legal Consents: ${vp?.terms_accepted ? `Terms (${vp.terms_version || 'v1'})` : 'Pending'} | ${vp?.legal_drafting_pledge_accepted ? 'Legal Drafting Pledge ✓' : 'Pending'} | ${vp?.privacy_consent_accepted ? `Privacy (${vp.privacy_version || 'v1'})` : 'Pending'}`,
            `Package: ${user.package_name || 'None'} (${user.package_start_date || '—'} -> ${
              user.package_expiry_date || '—'
            })`,
            `Quota: ${user.used_documents || 0} / ${user.max_documents || 0}`,
            `Payment Status: ${user.payment_status || 'Pending'}`,
          ]
        : [
            `Applicant Category: ${user.user_category || 'Individual / Citizen'}`,
            `Occupation / Organization: ${
              user.occupation_or_organization || user.business_name || '—'
            }`,
            `Intended Portal Use: ${user.intended_use || '—'}`,
          ]),
      '',
      '--- 4. SWORN HALAF NAMA STATUS ---',
      `Accepted: ${user.affidavit?.accepted ? 'YES (Digitally Sworn)' : 'NO / Pending'}`,
      `Signed Name: ${user.affidavit?.signed_name || user.full_name}`,
      `Signed At: ${user.affidavit?.signed_at || user.created_at}`,
      ...(user.affidavit?.attachment_name
        ? [`Attachment File: ${user.affidavit.attachment_name}`]
        : []),
    ];

    if (includeFullHalaf) {
      lines.push('', halafText);
    }
    return lines.join('\n');
  };

  const handleDownloadRecord = () => {
    try {
      const content = buildPlainTextRecord();
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName = (user.full_name || user.vendor_code || 'User_Profile').replace(
        /[^a-zA-Z0-9_-]+/g,
        '_'
      );
      a.download = `Registration_Profile_${safeName}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  const handlePrintProfile = () => {
    try {
      window.print();
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="print-modal-root fixed inset-0 z-[90] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isUrdu ? 'صارف رجسٹریشن پروفائل پرنٹ' : 'User Registration Profile Print'}
      onClick={onClose}
    >
      <div
        className={`print-modal-shell bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (hidden during print) */}
        <div className="no-print px-5 py-3.5 bg-[#064E3B] text-white flex flex-wrap items-center justify-between gap-3 border-b border-emerald-700/60 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <UserCheck className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold leading-tight truncate">
                {isUrdu
                  ? 'صارف رجسٹریشن پروفائل اور مکمل ریکارڈ (پرنٹ)'
                  : 'Complete User Registration Profile & Record'}
              </h3>
              <p className="text-[11px] text-emerald-100/90">
                {isUrdu
                  ? 'رجسٹریشن فارم کا تمام ڈیٹا اور حلف نامہ ایک ساتھ پرنٹ یا PDF میں محفوظ کریں۔'
                  : 'Print or save as PDF with every submitted registration field and signed Halaf Nama.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-white/10 text-xs font-medium cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeFullHalaf}
                onChange={(e) => setIncludeFullHalaf(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-amber-400"
              />
              <span>{isUrdu ? 'مکمل حلف نامہ شامل کریں' : 'Include Full Halaf Nama'}</span>
            </label>
            {isVendor && (vp?.cnic_front_image || vp?.cnic_back_image) && (
              <label className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg bg-amber-500/20 border border-amber-400/40 text-xs font-medium cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeCnicImages}
                  onChange={(e) => setIncludeCnicImages(e.target.checked)}
                  className="w-3.5 h-3.5 rounded text-amber-400"
                />
                <span>{isUrdu ? 'شناختی کارڈ کاپی (صرف دفتری)' : 'Include CNIC Scans (Admin/Office)'}</span>
              </label>
            )}
            <button
              type="button"
              onClick={handleDownloadRecord}
              className="px-3 h-8 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'فائل محفوظ کریں' : 'Save .TXT'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrintProfile}
              className="px-3.5 h-8 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'پرنٹ / PDF محفوظ کریں' : 'Print / Save PDF'}</span>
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

        {/* Printable Sheet Body */}
        <div className="flex-1 overflow-y-auto bg-slate-100 dark:bg-slate-950 p-4 sm:p-6">
          <div
            dir={isUrdu ? 'rtl' : 'ltr'}
            className="printable-document bg-white text-slate-900 border-2 border-emerald-900/35 rounded-xl p-6 sm:p-8 shadow-sm max-w-3xl mx-auto space-y-5"
          >
            {/* Official Letterhead */}
            <div className="print-doc-header border-b-2 border-emerald-900 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print-keep-together">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-emerald-800 font-bold">
                  {settings.general?.company_name_en || 'MUJAHID AYUB ENTERPRISES'} ·{' '}
                  {settings.portal_name_ur || 'وثیقہ نویس'}
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                  {isUrdu
                    ? 'رجسٹریشن پروفائل فارم و مکمل ریکارڈ'
                    : 'USER REGISTRATION PROFILE & OFFICIAL DOSSIER'}
                </h1>
                <div className="text-xs text-slate-600 mt-0.5">
                  {isUrdu
                    ? 'رجسٹریشن فارم کے مطابق تصدیق شدہ ذاتی، علاقائی، پیشہ ورانہ اور حلف نامہ کوائف'
                    : 'Verified Registration Form Particulars, Jurisdiction, Credentials & Sworn Halaf Nama'}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {vp?.personal_photo && (
                  <img
                    src={vp.personal_photo}
                    alt={user.full_name}
                    className="w-16 h-16 rounded-lg object-cover border-2 border-emerald-800/60 shrink-0"
                  />
                )}
                <div className="text-start sm:text-end font-mono text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 shrink-0 space-y-0.5">
                  <div>
                    <span className="text-slate-500">{isUrdu ? 'کوڈ / آئی ڈی:' : 'Code / ID:'}</span>{' '}
                    <strong className="text-slate-900">{user.vendor_code || user.id}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">{isUrdu ? 'حیثیت:' : 'Status:'}</span>{' '}
                    <strong className="uppercase text-emerald-800">
                      {(user.verification_status || vp?.verification_status || user.status).replace(/_/g, ' ')}
                    </strong>
                    {(user.verified_badge || vp?.verified_badge) && (
                      <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[9px] font-bold">
                        VERIFIED
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-slate-500">{isUrdu ? 'تاریخ:' : 'Registered:'}</span>{' '}
                    <strong className="text-slate-900">{user.created_at.split('T')[0]}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs bg-emerald-50/70 border border-emerald-200 rounded-lg p-3 print-keep-together">
              <div>
                <div className="text-[10px] text-slate-500 font-semibold uppercase">
                  {isUrdu ? 'اکاؤنٹ قسم' : 'Account Type'}
                </div>
                <div className="font-bold text-slate-900 mt-0.5">{accountRoleLabel}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 font-semibold uppercase">
                  {isUrdu ? 'ریکارڈ آئی ڈی' : 'Record UID'}
                </div>
                <div className="font-mono text-slate-900 mt-0.5 break-all">{user.id}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 font-semibold uppercase">
                  {isUrdu ? 'تاریخِ منظوری' : 'Approved On'}
                </div>
                <div className="font-mono text-slate-900 mt-0.5">
                  {user.approved_at ? user.approved_at.split('T')[0] : isUrdu ? 'زیرِ التوا' : 'Pending'}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500 font-semibold uppercase">
                  {isUrdu ? 'پرنٹ کی تاریخ' : 'Printed On'}
                </div>
                <div className="font-mono text-slate-900 mt-0.5">
                  {new Date().toISOString().split('T')[0]}
                </div>
              </div>
            </div>

            {/* SECTION 1: Personal & Identity Particulars */}
            <div className="border border-slate-300 rounded-lg overflow-hidden print-keep-together">
              <div className="bg-slate-100 px-3.5 py-2 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-emerald-900">
                {isUrdu
                  ? '1. ذاتی و شناختی کوائف (Personal & Identity Particulars)'
                  : '1. Personal & Identity Particulars'}
              </div>
              <table className="w-full text-xs border-collapse">
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold w-1/4">
                      {isUrdu ? 'مکمل نام (انگریزی / اردو)' : 'Full Name (EN / UR)'}
                    </td>
                    <td className="py-2 px-3 font-bold text-slate-900 w-1/4">
                      <div>{user.full_name || '—'}</div>
                      {(user.full_name_ur || vp?.full_name_ur) && (
                        <div className="font-urdu text-sm text-emerald-900">
                          {user.full_name_ur || vp?.full_name_ur}
                        </div>
                      )}
                    </td>
                    <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold w-1/4">
                      {isUrdu ? 'ولدیت / زوجیت' : 'Father / Husband Name'}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-900 w-1/4">{fatherName}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                      {isUrdu ? 'شناختی کارڈ نمبر (CNIC)' : 'CNIC Number'}
                    </td>
                    <td className="py-2 px-3 font-mono font-bold text-slate-900">{cnic}</td>
                    <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                      {isUrdu ? 'ای میل ایڈریس' : 'Email Address'}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-900 break-all">{user.email || '—'}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                      {isUrdu ? 'موبائل نمبر / OTP' : 'Mobile / OTP'}
                    </td>
                    <td className="py-2 px-3 font-mono font-semibold text-slate-900">
                      {user.mobile || '—'}
                      {vp?.otp_verified && (
                        <span className="ml-1.5 text-[10px] text-emerald-700 font-bold">✓ OTP</span>
                      )}
                    </td>
                    <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                      {isUrdu ? 'متبادل / واٹس ایپ' : 'Alternate / WhatsApp'}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-900">
                      {user.alternate_mobile || vp?.alternate_mobile || '—'} / {user.whatsapp_number || '—'}
                    </td>
                  </tr>
                  {(user.permanent_address || vp?.permanent_address || user.current_address || vp?.current_address) && (
                    <tr>
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                        {isUrdu ? 'مستقل رہائشی پتہ' : 'Permanent Address'}
                      </td>
                      <td className="py-2 px-3 text-slate-900">
                        {user.permanent_address || vp?.permanent_address || '—'}
                      </td>
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                        {isUrdu ? 'موجودہ رہائشی پتہ' : 'Current Address'}
                      </td>
                      <td className="py-2 px-3 text-slate-900">
                        {user.current_address || vp?.current_address || '—'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* SECTION 2: Jurisdiction & Complete Address */}
            <div className="border border-slate-300 rounded-lg overflow-hidden print-keep-together">
              <div className="bg-slate-100 px-3.5 py-2 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-emerald-900">
                {isUrdu
                  ? '2. علاقہ، تحصیل، ضلع اور مکمل پتہ (Jurisdiction & Address)'
                  : '2. Jurisdiction & Complete Address'}
              </div>
              <table className="w-full text-xs border-collapse">
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold w-1/4">
                      {isUrdu ? 'صوبہ' : 'Province'}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-900 w-1/4">{user.province || '—'}</td>
                    <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold w-1/4">
                      {isUrdu ? 'ضلع (District)' : 'District'}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-900 w-1/4">{user.district || '—'}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                      {isUrdu ? 'تحصیل / سب رجسٹرار' : 'Tehsil / Sub-Registrar'}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-900">{user.tehsil || '—'}</td>
                    <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                      {isUrdu ? 'شہر' : 'City'}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-900">{user.city || '—'}</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                      {isUrdu ? 'مکمل پتہ' : 'Complete Address'}
                    </td>
                    <td colSpan={3} className="py-2 px-3 text-slate-900 font-medium">
                      {fullAddressLine}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* SECTION 3: Role-Specific Details */}
            {isVendor ? (
              <div className="border border-slate-300 rounded-lg overflow-hidden print-keep-together">
                <div className="bg-amber-50 px-3.5 py-2 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-amber-900">
                  {isUrdu
                    ? '3. پیشہ ورانہ وثیقہ نویسی، چیمبر اور پیکج تفصیلات'
                    : '3. Wasiqa Naveesi Chamber & Subscription Details'}
                </div>
                <table className="w-full text-xs border-collapse">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold w-1/4">
                        {isUrdu ? 'چیمبر / بزنس کا نام' : 'Chamber / Firm Name'}
                      </td>
                      <td className="py-2 px-3 font-bold text-slate-900 w-1/4">{user.business_name || '—'}</td>
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold w-1/4">
                        {isUrdu ? 'عہدہ / حیثیت' : 'Designation'}
                      </td>
                      <td className="py-2 px-3 text-slate-900 w-1/4">{user.professional_designation || '—'}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                        {isUrdu ? 'لائسنس / بار نمبر' : 'License / Bar No.'}
                      </td>
                      <td className="py-2 px-3 font-mono font-semibold text-slate-900">
                        {user.license_number || '—'}
                      </td>
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                        {isUrdu ? 'متعلقہ کچہری / دفتر' : 'Court / Tehsil Office'}
                      </td>
                      <td className="py-2 px-3 text-slate-900">{user.court_or_tehsil_office || '—'}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                        {isUrdu ? 'پیشہ ورانہ تجربہ' : 'Experience'}
                      </td>
                      <td className="py-2 px-3 text-slate-900">{user.experience_years || '—'}</td>
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                        {isUrdu ? 'موجودہ پیکج و کوٹہ' : 'Package & Quota'}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-900">
                        {user.package_name || 'None'} ({user.used_documents || 0}/{user.max_documents || 0})
                        {user.package_expiry_date ? ` · Exp: ${user.package_expiry_date}` : ''}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                        {isUrdu ? 'کاروباری کیٹیگری / مالک' : 'Category / Owner'}
                      </td>
                      <td className="py-2 px-3 text-slate-900">
                        {vp?.business_category || '—'} · {vp?.owner_or_rep_name || user.full_name}
                        {vp?.established_year ? ` (Est. ${vp.established_year})` : ''}
                      </td>
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                        {isUrdu ? 'کاروباری رابطہ' : 'Business Contact'}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-900">
                        {vp?.business_mobile || user.mobile || '—'} · {vp?.business_email || user.email || '—'}
                      </td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                        {isUrdu ? 'فراہم کردہ خدمات' : 'Services / Specializations'}
                      </td>
                      <td colSpan={3} className="py-2 px-3 text-slate-900">
                        {(vp?.services_offered || user.specialization_areas || []).length > 0
                          ? (vp?.services_offered || user.specialization_areas || []).join(' · ')
                          : '—'}
                      </td>
                    </tr>
                    {vp?.gps_location && (
                      <tr className="border-b border-slate-200">
                        <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                          {isUrdu ? 'دفتر کا تصدیقی GPS مقام' : 'Verified Office GPS'}
                        </td>
                        <td colSpan={3} className="py-2 px-3 font-mono text-[11px] text-slate-900">
                          LAT: {vp.gps_location.latitude.toFixed(6)}, LNG: {vp.gps_location.longitude.toFixed(6)} ·{' '}
                          {vp.gps_location.source === 'device_gps' ? 'Live GPS' : 'Map Pin'}
                          {vp.gps_location.address_match_status ? ` · Match: ${vp.gps_location.address_match_status.toUpperCase()}` : ''}
                          {vp.gps_location.reverse_address ? ` — ${vp.gps_location.reverse_address}` : ''}
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                        {isUrdu ? 'شرائط، قانونی عہد و پرائیویسی' : 'Legal Terms & Privacy Consents'}
                      </td>
                      <td colSpan={3} className="py-2 px-3 text-[11px] text-slate-900">
                        {vp?.terms_accepted ? `✓ Vendor Terms (${vp.terms_version || 'v1'})` : 'Pending Terms'} ·{' '}
                        {vp?.legal_drafting_pledge_accepted ? '✓ Legal Drafting Pledge' : 'Pending Pledge'} ·{' '}
                        {vp?.privacy_consent_accepted ? `✓ Privacy Consent (${vp.privacy_version || 'v1'})` : 'Pending Privacy'}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Office Photos & Optional Restricted CNIC Images */}
                {(vp?.office_exterior_photo || vp?.office_interior_photo || vp?.signboard_photo) && (
                  <div className="p-3 border-t border-slate-200 bg-slate-50/50 space-y-2 print-keep-together">
                    <div className="text-[11px] font-bold text-slate-700">
                      {isUrdu ? 'دفتر اور دکان کی تصدیقی تصاویر' : 'Office & Shop Verification Photographs'}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {vp.office_exterior_photo && (
                        <div className="text-center space-y-1">
                          <img
                            src={vp.office_exterior_photo}
                            alt="Office Exterior"
                            className="w-full h-24 object-cover rounded border border-slate-300"
                          />
                          <div className="text-[10px] text-slate-600">{isUrdu ? 'بیرونی منظر' : 'Exterior'}</div>
                        </div>
                      )}
                      {vp.office_interior_photo && (
                        <div className="text-center space-y-1">
                          <img
                            src={vp.office_interior_photo}
                            alt="Office Interior"
                            className="w-full h-24 object-cover rounded border border-slate-300"
                          />
                          <div className="text-[10px] text-slate-600">{isUrdu ? 'اندرونی منظر' : 'Interior'}</div>
                        </div>
                      )}
                      {vp.signboard_photo && (
                        <div className="text-center space-y-1">
                          <img
                            src={vp.signboard_photo}
                            alt="Signboard"
                            className="w-full h-24 object-cover rounded border border-slate-300"
                          />
                          <div className="text-[10px] text-slate-600">{isUrdu ? 'سائن بورڈ' : 'Signboard'}</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {includeCnicImages && (vp?.cnic_front_image || vp?.cnic_back_image) && (
                  <div className="p-3 border-t border-amber-300 bg-amber-50/40 space-y-2 print-keep-together">
                    <div className="text-[11px] font-bold text-amber-900">
                      {isUrdu
                        ? 'شناختی کارڈ تصاویر (انتہائی خفیہ — صرف مجاز ایڈمن/دفتری ریکارڈ کے لیے)'
                        : 'CNIC Scans (STRICTLY CONFIDENTIAL — ADMIN / OFFICE RECORD ONLY)'}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {vp.cnic_front_image && (
                        <img
                          src={vp.cnic_front_image}
                          alt="CNIC Front"
                          className="w-full h-32 object-contain rounded border border-slate-300 bg-white"
                        />
                      )}
                      {vp.cnic_back_image && (
                        <img
                          src={vp.cnic_back_image}
                          alt="CNIC Back"
                          className="w-full h-32 object-contain rounded border border-slate-300 bg-white"
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-slate-300 rounded-lg overflow-hidden print-keep-together">
                <div className="bg-emerald-50 px-3.5 py-2 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-emerald-900">
                  {isUrdu
                    ? '3. صارف کی پیشہ ورانہ و استعمال کی تفصیل'
                    : '3. Applicant Profile & Purpose of Use'}
                </div>
                <table className="w-full text-xs border-collapse">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold w-1/4">
                        {isUrdu ? 'صارف کی نوعیت' : 'Applicant Category'}
                      </td>
                      <td className="py-2 px-3 font-semibold text-slate-900 w-1/4">
                        {user.user_category || 'Individual / Citizen'}
                      </td>
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold w-1/4">
                        {isUrdu ? 'پیشہ / ادارہ' : 'Occupation / Org.'}
                      </td>
                      <td className="py-2 px-3 text-slate-900 w-1/4">
                        {user.occupation_or_organization || user.business_name || '—'}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 bg-slate-50 text-slate-600 font-semibold">
                        {isUrdu ? 'استعمال کا مقصد' : 'Intended Portal Use'}
                      </td>
                      <td colSpan={3} className="py-2 px-3 text-slate-900">
                        {user.intended_use || '—'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* SECTION 4: Sworn Legal Halaf Nama & Attachment */}
            <div className="border border-slate-300 rounded-lg overflow-hidden print:overflow-visible print:bg-white space-y-3 p-3.5 bg-slate-50/60">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 print-keep-together">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                  <FileCheck2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    {isUrdu
                      ? '4. منسلک قانونی حلف نامہ و دستخط (Sworn Halaf Nama Record)'
                      : '4. Sworn Legal Halaf Nama & Signature Record'}
                  </span>
                </div>
                <span className="text-[11px] font-mono font-semibold text-emerald-800">
                  {user.affidavit?.accepted
                    ? isUrdu
                      ? '✓ حلفیہ تصدیق شدہ'
                      : '✓ Digitally Sworn & Accepted'
                    : isUrdu
                    ? 'زیرِ تصدیق'
                    : 'Pending Verification'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-white border border-slate-200 rounded p-2.5 print-keep-together">
                <div>
                  <span className="text-slate-500">{isUrdu ? 'دستخط دہندہ:' : 'Signed By:'}</span>{' '}
                  <strong className="text-slate-900">
                    {user.affidavit?.signed_name || user.full_name}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">{isUrdu ? 'تاریخِ دستخط:' : 'Signed On:'}</span>{' '}
                  <strong className="font-mono text-slate-900">
                    {user.affidavit?.signed_at
                      ? new Date(user.affidavit.signed_at).toLocaleString()
                      : user.created_at.split('T')[0]}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">{isUrdu ? 'منسلک دستاویز:' : 'Attachment:'}</span>{' '}
                  <strong className="font-mono text-slate-900">
                    {user.affidavit?.attachment_name || (isUrdu ? 'کوئی نہیں' : 'None')}
                  </strong>
                </div>
              </div>

              {includeFullHalaf && (
                <div className="bg-white border border-slate-200 rounded-lg p-3.5 print:border-0 print:p-0 print:rounded-none">
                  <PrintableLegalBody text={halafText} isUrdu={isUrdu} compact />
                </div>
              )}

              {user.affidavit?.attachment_data && user.affidavit.attachment_data.startsWith('data:image/') && (
                <div className="border border-slate-200 rounded-lg p-3 bg-white space-y-1.5 print-keep-together">
                  <div className="text-[11px] font-bold text-slate-700">
                    {isUrdu ? 'منسلک شناختی / لائسنس / اسٹامپ کاپی:' : 'Attached Document / License Copy:'}{' '}
                    <span className="font-mono text-emerald-800">{user.affidavit.attachment_name || 'copy'}</span>
                  </div>
                  <img
                    src={user.affidavit.attachment_data}
                    alt="Attached Registration Document"
                    className="max-h-72 mx-auto rounded border border-slate-300 object-contain"
                  />
                </div>
              )}
            </div>

            {/* Official Signature & Verification Footer */}
            <div className="print-doc-footer pt-5 mt-2 border-t-2 border-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs print-keep-together">
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 text-emerald-800 font-semibold">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    {isUrdu
                      ? 'درخواست دہندہ / وینڈر کے دستخط و تصدیق'
                      : 'Applicant / Vendor Verification Signature'}
                  </span>
                </div>
                <div className="pt-4 border-b border-dashed border-slate-400 w-56 font-bold text-slate-900">
                  {user.affidavit?.signed_name || user.full_name}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  CNIC: {cnic} · {user.mobile || user.email}
                </div>
              </div>

              <div className="sm:text-end space-y-4">
                <div className="font-semibold text-slate-700">
                  {isUrdu
                    ? 'ایڈمنسٹریشن / رجسٹرار تصدیقی مہر'
                    : 'Portal Administration Verification Stamp'}
                </div>
                <div className="sm:ms-auto pt-4 border-b border-dashed border-slate-400 w-56 font-bold text-slate-900">
                  {user.approved_by || settings.portal_name || 'Mujahid Ayub Legal Chamber'}
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {settings.general?.website_url || 'DEED WRITER PORTAL'} · Ref: {user.vendor_code || user.id}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
