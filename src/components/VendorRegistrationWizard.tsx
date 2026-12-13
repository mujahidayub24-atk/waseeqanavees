import React, { useEffect, useMemo, useState } from 'react';
import {
  User,
  UserAffidavitRecord,
  VendorAdditionalDocument,
  VendorGpsLocationRecord,
  VendorVerificationProfile,
} from '../types';
import {
  VENDOR_TERMS_VERSION,
  VENDOR_PRIVACY_VERSION,
  VENDOR_TERMS_CLAUSES,
  LEGAL_DRAFTING_TERMS_CLAUSES,
  VIOLATION_ACTION_CLAUSES,
  VENDOR_PRIVACY_DISCLOSURES,
  VENDOR_BUSINESS_TYPES,
  VENDOR_BUSINESS_CATEGORIES,
  VENDOR_SERVICE_OPTIONS,
  compressVerificationImageFile,
} from '../constants/vendorCompliance';
import { LocationMapPicker } from './LocationMapPicker';
import {
  HalafNamaPreviewModal,
  buildBilingualHalafNamaText,
  HalafNamaDeponentDetails,
} from './HalafNamaPreviewModal';
import { UserProfilePrintModal } from './UserProfilePrintModal';
import {
  User as UserIcon,
  Building2,
  Camera,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Save,
  Upload,
  Trash2,
  AlertTriangle,
  Loader2,
  Lock,
  Printer,
  FileCheck2,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  Edit3,
  Scale,
} from 'lucide-react';

const DRAFT_STORAGE_KEY = 'mae_vendor_registration_draft_v1';

const PAKISTAN_PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad Capital Territory (ICT)',
  'Azad Jammu & Kashmir (AJK)',
  'Gilgit-Baltistan (GB)',
];

const ADDITIONAL_DOC_TYPES: Array<{
  value: VendorAdditionalDocument['doc_type'];
  ur: string;
  en: string;
}> = [
  { value: 'business_registration', ur: 'کاروباری رجسٹریشن سرٹیفکیٹ', en: 'Business Registration' },
  { value: 'professional_license', ur: 'پیشہ ورانہ لائسنس (وثیقہ نویس / بار)', en: 'Professional License' },
  { value: 'certificate', ur: 'متعلقہ سرٹیفکیٹ / ڈپلومہ', en: 'Relevant Certificate' },
  { value: 'rent_agreement', ur: 'دفتر / دکان کا کرایہ نامہ', en: 'Office Rent Agreement' },
  { value: 'ownership_proof', ur: 'دفتر کی ملکیت کا ثبوت', en: 'Office Ownership Proof' },
  { value: 'other', ur: 'دیگر اضافی ثبوت', en: 'Other Proof' },
];

export interface VendorWizardSubmissionPayload {
  full_name: string;
  full_name_ur: string;
  father_or_husband_name: string;
  cnic: string;
  mobile: string;
  alternate_mobile: string;
  whatsapp_number: string;
  email: string;
  password?: string;
  permanent_address: string;
  current_address: string;
  address: string;
  province: string;
  district: string;
  tehsil: string;
  city: string;
  business_name: string;
  professional_designation: string;
  license_number: string;
  court_or_tehsil_office: string;
  experience_years: string;
  specialization_areas: string[];
  affidavit: UserAffidavitRecord;
  verification_profile: VendorVerificationProfile;
}

interface VendorRegistrationWizardProps {
  mode: 'register' | 'complete_profile';
  existingUser?: User | null;
  lang: 'ur' | 'en';
  busy?: boolean;
  externalError?: string;
  onSubmit: (payload: VendorWizardSubmissionPayload) => Promise<void> | void;
  onCancel?: () => void;
}

const STEPS = [
  { num: 1, ur: 'ذاتی معلومات', en: 'Personal Info', icon: UserIcon },
  { num: 2, ur: 'کاروباری تفصیل', en: 'Business Info', icon: Building2 },
  { num: 3, ur: 'تصاویر و دستاویزات', en: 'Photos & Docs', icon: Camera },
  { num: 4, ur: 'GPS مقام', en: 'GPS Location', icon: MapPin },
  { num: 5, ur: 'شرائط و حلف نامہ', en: 'Terms & Privacy', icon: ShieldCheck },
  { num: 6, ur: 'جائزہ و جمع', en: 'Review & Submit', icon: CheckCircle2 },
];

export const VendorRegistrationWizard: React.FC<VendorRegistrationWizardProps> = ({
  mode,
  existingUser,
  lang,
  busy = false,
  externalError = '',
  onSubmit,
  onCancel,
}) => {
  const isUrdu = lang === 'ur';
  const existingVp = existingUser?.verification_profile;

  const [step, setStep] = useState(1);
  const [stepError, setStepError] = useState('');
  const [draftSavedNotice, setDraftSavedNotice] = useState('');

  // Step 1 — Personal Information
  const [fullNameEn, setFullNameEn] = useState(existingUser?.full_name || '');
  const [fullNameUr, setFullNameUr] = useState(
    existingUser?.full_name_ur || existingVp?.full_name_ur || ''
  );
  const [fatherName, setFatherName] = useState(existingUser?.father_or_husband_name || '');
  const [cnic, setCnic] = useState(existingUser?.cnic || '');
  const [cnicFrontImage, setCnicFrontImage] = useState(existingVp?.cnic_front_image || '');
  const [cnicBackImage, setCnicBackImage] = useState(existingVp?.cnic_back_image || '');
  const [personalPhoto, setPersonalPhoto] = useState(existingVp?.personal_photo || '');
  const [mobile, setMobile] = useState(existingUser?.mobile || '');
  const [alternateMobile, setAlternateMobile] = useState(
    existingUser?.alternate_mobile || existingVp?.alternate_mobile || ''
  );
  const [email, setEmail] = useState(existingUser?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [permanentAddress, setPermanentAddress] = useState(
    existingUser?.permanent_address || existingVp?.permanent_address || existingUser?.address || ''
  );
  const [currentAddress, setCurrentAddress] = useState(
    existingUser?.current_address || existingVp?.current_address || existingUser?.address || ''
  );
  const [province, setProvince] = useState(existingUser?.province || 'Punjab');
  const [district, setDistrict] = useState(existingUser?.district || '');
  const [tehsil, setTehsil] = useState(existingUser?.tehsil || '');
  const [city, setCity] = useState(existingUser?.city || '');

  // Real Server-Side OTP Verification State (Never Faked)
  const [otpConfig, setOtpConfig] = useState<{ smsConfigured: boolean; emailConfigured: boolean } | null>(
    null
  );
  const [otpChannel, setOtpChannel] = useState<'sms' | 'email'>('sms');
  const [otpCodeInput, setOtpCodeInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpStatusMsg, setOtpStatusMsg] = useState('');
  const [otpErrorMsg, setOtpErrorMsg] = useState('');
  const [otpVerified, setOtpVerified] = useState(Boolean(existingVp?.otp_verified));
  const [otpVerifiedAt, setOtpVerifiedAt] = useState(existingVp?.otp_verified_at || '');
  const [otpVerifiedChannel, setOtpVerifiedChannel] = useState<'sms' | 'email' | undefined>(
    existingVp?.otp_channel
  );
  const [otpVerifiedTarget, setOtpVerifiedTarget] = useState(existingVp?.otp_target || '');

  // Step 2 — Business Information
  const [businessName, setBusinessName] = useState(existingUser?.business_name || '');
  const [businessType, setBusinessType] = useState(
    existingVp?.business_type || existingUser?.professional_designation || VENDOR_BUSINESS_TYPES[0].value
  );
  const [businessCategory, setBusinessCategory] = useState(
    existingVp?.business_category || VENDOR_BUSINESS_CATEGORIES[0].value
  );
  const [ownerOrRepName, setOwnerOrRepName] = useState(
    existingVp?.owner_or_rep_name || existingUser?.full_name || ''
  );
  const [establishedYear, setEstablishedYear] = useState(existingVp?.established_year || '');
  const [businessMobile, setBusinessMobile] = useState(
    existingVp?.business_mobile || existingUser?.mobile || ''
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    existingUser?.whatsapp_number || existingUser?.mobile || ''
  );
  const [businessEmail, setBusinessEmail] = useState(
    existingVp?.business_email || existingUser?.email || ''
  );
  const [businessAddress, setBusinessAddress] = useState(
    existingVp?.business_address || existingUser?.address || ''
  );
  const [experienceYears, setExperienceYears] = useState(existingUser?.experience_years || '');
  const [courtOrOffice, setCourtOrOffice] = useState(existingUser?.court_or_tehsil_office || '');
  const [servicesOffered, setServicesOffered] = useState<string[]>(
    existingVp?.services_offered ||
      existingUser?.specialization_areas || [VENDOR_SERVICE_OPTIONS[0].en]
  );
  const [licenseNumber, setLicenseNumber] = useState(existingUser?.license_number || '');
  const [businessRegNo, setBusinessRegNo] = useState(existingVp?.business_registration_no || '');
  const [certificateDetails, setCertificateDetails] = useState(existingVp?.certificate_details || '');

  // Step 3 — Office Photos & Optional Additional Verification Documents
  const [officeExteriorPhoto, setOfficeExteriorPhoto] = useState(
    existingVp?.office_exterior_photo || ''
  );
  const [officeInteriorPhoto, setOfficeInteriorPhoto] = useState(
    existingVp?.office_interior_photo || ''
  );
  const [signboardPhoto, setSignboardPhoto] = useState(existingVp?.signboard_photo || '');
  const [additionalDocs, setAdditionalDocs] = useState<VendorAdditionalDocument[]>(
    existingVp?.additional_documents || []
  );
  const [newDocType, setNewDocType] =
    useState<VendorAdditionalDocument['doc_type']>('professional_license');
  const [newDocLabel, setNewDocLabel] = useState('');
  const [uploadBusyKey, setUploadBusyKey] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState('');

  // Step 4 — Live GPS Location
  const [gpsLocation, setGpsLocation] = useState<VendorGpsLocationRecord | undefined>(
    existingVp?.gps_location
  );

  // Step 5 — Separate Consents & Halaf Nama
  const [termsAccepted, setTermsAccepted] = useState(Boolean(existingVp?.terms_accepted));
  const [legalDraftingAccepted, setLegalDraftingAccepted] = useState(
    Boolean(existingVp?.legal_drafting_pledge_accepted)
  );
  const [privacyAccepted, setPrivacyAccepted] = useState(Boolean(existingVp?.privacy_consent_accepted));
  const [halafAccepted, setHalafAccepted] = useState(Boolean(existingUser?.affidavit?.accepted));
  const [halafSignedName, setHalafSignedName] = useState(
    existingUser?.affidavit?.signed_name || existingUser?.full_name || ''
  );
  const [halafAttachmentName, setHalafAttachmentName] = useState(
    existingUser?.affidavit?.attachment_name || ''
  );
  const [halafAttachmentData, setHalafAttachmentData] = useState(
    existingUser?.affidavit?.attachment_data || ''
  );

  // Preview Modals (Halaf Nama + Profile Print Preview)
  const [halafPreviewOpen, setHalafPreviewOpen] = useState(false);
  const [profilePrintPreviewOpen, setProfilePrintPreviewOpen] = useState(false);

  // Check real OTP provider configuration on mount
  useEffect(() => {
    let active = true;
    fetch('/api/vendor-otp/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setOtpConfig({
          smsConfigured: Boolean(data.smsConfigured),
          emailConfigured: Boolean(data.emailConfigured),
        });
        if (!data.smsConfigured && data.emailConfigured) {
          setOtpChannel('email');
        }
      })
      .catch(() => {
        if (active) setOtpConfig({ smsConfigured: false, emailConfigured: false });
      });
    return () => {
      active = false;
    };
  }, []);

  // Load saved draft in register mode if present
  useEffect(() => {
    if (mode !== 'register') return;
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return;
      if (d.fullNameEn) setFullNameEn(d.fullNameEn);
      if (d.fullNameUr) setFullNameUr(d.fullNameUr);
      if (d.fatherName) setFatherName(d.fatherName);
      if (d.cnic) setCnic(d.cnic);
      if (d.mobile) setMobile(d.mobile);
      if (d.alternateMobile) setAlternateMobile(d.alternateMobile);
      if (d.email) setEmail(d.email);
      if (d.permanentAddress) setPermanentAddress(d.permanentAddress);
      if (d.currentAddress) setCurrentAddress(d.currentAddress);
      if (d.province) setProvince(d.province);
      if (d.district) setDistrict(d.district);
      if (d.tehsil) setTehsil(d.tehsil);
      if (d.city) setCity(d.city);
      if (d.businessName) setBusinessName(d.businessName);
      if (d.businessType) setBusinessType(d.businessType);
      if (d.businessCategory) setBusinessCategory(d.businessCategory);
      if (d.ownerOrRepName) setOwnerOrRepName(d.ownerOrRepName);
      if (d.establishedYear) setEstablishedYear(d.establishedYear);
      if (d.businessMobile) setBusinessMobile(d.businessMobile);
      if (d.whatsappNumber) setWhatsappNumber(d.whatsappNumber);
      if (d.businessEmail) setBusinessEmail(d.businessEmail);
      if (d.businessAddress) setBusinessAddress(d.businessAddress);
      if (d.experienceYears) setExperienceYears(d.experienceYears);
      if (d.courtOrOffice) setCourtOrOffice(d.courtOrOffice);
      if (Array.isArray(d.servicesOffered) && d.servicesOffered.length) {
        setServicesOffered(d.servicesOffered);
      }
      if (d.licenseNumber) setLicenseNumber(d.licenseNumber);
      if (d.businessRegNo) setBusinessRegNo(d.businessRegNo);
      if (d.certificateDetails) setCertificateDetails(d.certificateDetails);
      if (d.gpsLocation) setGpsLocation(d.gpsLocation);
      if (d.halafSignedName) setHalafSignedName(d.halafSignedName);
      // Images are intentionally kept lightweight in draft only if small
      if (d.cnicFrontImage) setCnicFrontImage(d.cnicFrontImage);
      if (d.cnicBackImage) setCnicBackImage(d.cnicBackImage);
      if (d.personalPhoto) setPersonalPhoto(d.personalPhoto);
      if (d.officeExteriorPhoto) setOfficeExteriorPhoto(d.officeExteriorPhoto);
      if (d.officeInteriorPhoto) setOfficeInteriorPhoto(d.officeInteriorPhoto);
      if (d.signboardPhoto) setSignboardPhoto(d.signboardPhoto);
    } catch {
      // ignore corrupted draft
    }
  }, [mode]);

  const handleSaveDraft = () => {
    try {
      const draft = {
        savedAt: new Date().toISOString(),
        fullNameEn,
        fullNameUr,
        fatherName,
        cnic,
        mobile,
        alternateMobile,
        email,
        permanentAddress,
        currentAddress,
        province,
        district,
        tehsil,
        city,
        businessName,
        businessType,
        businessCategory,
        ownerOrRepName,
        establishedYear,
        businessMobile,
        whatsappNumber,
        businessEmail,
        businessAddress,
        experienceYears,
        courtOrOffice,
        servicesOffered,
        licenseNumber,
        businessRegNo,
        certificateDetails,
        gpsLocation,
        halafSignedName,
        cnicFrontImage,
        cnicBackImage,
        personalPhoto,
        officeExteriorPhoto,
        officeInteriorPhoto,
        signboardPhoto,
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      setDraftSavedNotice(
        isUrdu
          ? 'ڈرافٹ محفوظ ہو گیا! آپ بعد میں یہیں سے فارم مکمل کر سکتے ہیں۔'
          : 'Draft saved locally! You can resume filling this form anytime.'
      );
      setTimeout(() => setDraftSavedNotice(''), 4000);
    } catch {
      setDraftSavedNotice(
        isUrdu
          ? 'براؤزر اسٹوریج کم ہونے کی وجہ سے صرف بنیادی ڈرافٹ محفوظ ہو سکا۔'
          : 'Storage limit reached — please complete submission directly.'
      );
    }
  };

  const handleImageUpload = async (
    file: File | undefined,
    key: string,
    setter: (dataUrl: string) => void
  ) => {
    if (!file) return;
    setUploadError('');
    setUploadBusyKey(key);
    try {
      const result = await compressVerificationImageFile(file, {
        maxDim: 960,
        quality: 0.78,
        maxBytes: 210 * 1024,
      });
      setter(result.dataUrl);
    } catch (err: any) {
      const code = String(err?.message || '');
      if (code === 'IMAGE_TOO_SMALL') {
        setUploadError(
          isUrdu
            ? 'تصویر بہت چھوٹی یا دھندلی ہے۔ براہِ کرم واضح تصویر (کم از کم 120×120 پکسل) اپ لوڈ کریں۔'
            : 'Image resolution is too low. Please upload a clear photo (at least 120×120 px).'
        );
      } else {
        setUploadError(
          isUrdu
            ? 'صرف درست تصویر (JPG / PNG / WebP) اپ لوڈ کی جا سکتی ہے۔'
            : 'Please upload a valid image file (JPG, PNG, or WebP).'
        );
      }
    } finally {
      setUploadBusyKey(null);
    }
  };

  const handleAddOptionalDocument = async (file: File | undefined) => {
    if (!file) return;
    setUploadError('');
    setUploadBusyKey('additional_doc');
    try {
      let dataUrl = '';
      if (file.type.startsWith('image/')) {
        const res = await compressVerificationImageFile(file, {
          maxDim: 1000,
          quality: 0.76,
          maxBytes: 220 * 1024,
        });
        dataUrl = res.dataUrl;
      } else if (file.type === 'application/pdf') {
        if (file.size > 450 * 1024) {
          setUploadError(
            isUrdu
              ? 'PDF فائل 450 KB سے کم ہونی چاہیے یا اس کی واضح تصویر اپ لوڈ کریں۔'
              : 'PDF attachment must be under 450 KB, or upload a clear photo instead.'
          );
          setUploadBusyKey(null);
          return;
        }
        dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('READ_FAILED'));
          reader.readAsDataURL(file);
        });
      } else {
        setUploadError(
          isUrdu
            ? 'اضافی دستاویز کے لیے صرف تصویر (JPG/PNG) یا PDF فائل اپ لوڈ کریں۔'
            : 'Only image (JPG/PNG) or PDF files are accepted.'
        );
        setUploadBusyKey(null);
        return;
      }

      const meta = ADDITIONAL_DOC_TYPES.find((t) => t.value === newDocType);
      const doc: VendorAdditionalDocument = {
        id: `vdoc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        doc_type: newDocType,
        label: newDocLabel.trim() || (isUrdu ? meta?.ur : meta?.en) || newDocType,
        file_name: file.name,
        data_url: dataUrl,
        uploaded_at: new Date().toISOString(),
      };
      setAdditionalDocs((prev) => [...prev, doc]);
      setNewDocLabel('');
    } catch {
      setUploadError(
        isUrdu ? 'دستاویز اپ لوڈ کرنے میں خرابی آئی۔' : 'Failed to process the uploaded file.'
      );
    } finally {
      setUploadBusyKey(null);
    }
  };

  // Real Server-Side OTP Handlers (strictly authentic — no fake/demo code)
  const handleSendOtp = async () => {
    setOtpErrorMsg('');
    setOtpStatusMsg('');
    const target = otpChannel === 'sms' ? mobile.trim() : email.trim();
    if (!target) {
      setOtpErrorMsg(
        otpChannel === 'sms'
          ? isUrdu
            ? 'پہلے اپنا درست موبائل نمبر درج کریں۔'
            : 'Please enter your mobile number first.'
          : isUrdu
          ? 'پہلے اپنا درست ای میل درج کریں۔'
          : 'Please enter your email address first.'
      );
      return;
    }

    setOtpBusy(true);
    try {
      const resp = await fetch('/api/vendor-otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: otpChannel, target }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        if (data?.code === 'SMS_GATEWAY_NOT_CONFIGURED' || data?.code === 'SMTP_NOT_CONFIGURED') {
          setOtpErrorMsg(
            isUrdu
              ? 'اس سرور پر لائیو OTP سروس ابھی کنفیگر نہیں (SMS/SMTP گیٹ وے سیٹنگ درکار ہے)۔ آپ رجسٹریشن جمع کروا سکتے ہیں — ایڈمن دستی کال / WhatsApp پر تصدیق کرے گا۔'
              : 'Live OTP gateway is not configured on this server yet. You can still submit your registration — Admin will verify your mobile manually via call/WhatsApp.'
          );
        } else {
          setOtpErrorMsg(String(data?.error || 'Could not send OTP right now.'));
        }
        return;
      }
      setOtpSent(true);
      setOtpStatusMsg(
        isUrdu
          ? `${otpChannel === 'sms' ? 'موبائل' : 'ای میل'} (${target}) پر 6 ہندسوں کا تصدیقی کوڈ بھیج دیا گیا ہے۔`
          : `A 6-digit verification code has been sent to ${target}.`
      );
    } catch {
      setOtpErrorMsg(
        isUrdu
          ? 'OTP سروس سے رابطہ نہیں ہو سکا۔ آپ فارم مکمل کر کے جمع کروا سکتے ہیں، ایڈمن دستی تصدیق کر لے گا۔'
          : 'Could not reach the OTP service. You may proceed and Admin will verify your contact.'
      );
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpErrorMsg('');
    setOtpStatusMsg('');
    const target = otpChannel === 'sms' ? mobile.trim() : email.trim();
    const code = otpCodeInput.trim();
    if (code.length < 6) {
      setOtpErrorMsg(isUrdu ? '6 ہندسوں کا OTP کوڈ درج کریں۔' : 'Enter the 6-digit OTP code.');
      return;
    }
    setOtpBusy(true);
    try {
      const resp = await fetch('/api/vendor-otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: otpChannel, target, code }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data?.verified) {
        setOtpErrorMsg(
          String(
            data?.error ||
              (isUrdu ? 'OTP کوڈ غلط ہے یا معیاد ختم ہو گئی ہے۔' : 'Invalid or expired OTP code.')
          )
        );
        return;
      }
      setOtpVerified(true);
      setOtpVerifiedAt(String(data.verifiedAt || new Date().toISOString()));
      setOtpVerifiedChannel(otpChannel);
      setOtpVerifiedTarget(target);
      setOtpStatusMsg(
        isUrdu ? 'موبائل / رابطہ OTP تصدیق کامیابی سے مکمل ہو گئی!' : 'OTP verification succeeded!'
      );
    } catch {
      setOtpErrorMsg(isUrdu ? 'OTP تصدیق کے دوران خرابی آئی۔' : 'OTP verification request failed.');
    } finally {
      setOtpBusy(false);
    }
  };

  const toggleService = (serviceEn: string) => {
    setServicesOffered((prev) =>
      prev.includes(serviceEn) ? prev.filter((s) => s !== serviceEn) : [...prev, serviceEn]
    );
  };

  const halafDeponentDetails: HalafNamaDeponentDetails = useMemo(
    () => ({
      fullName: fullNameEn.trim() || fullNameUr.trim() || '---',
      fatherOrHusbandName: fatherName.trim() || '---',
      cnic: cnic.trim() || '---',
      mobile: mobile.trim() || '---',
      whatsappNumber: whatsappNumber.trim() || undefined,
      email: email.trim() || '---',
      role: 'vendor',
      businessName: businessName.trim() || undefined,
      professionalDesignation: businessType || undefined,
      licenseNumber: licenseNumber.trim() || businessRegNo.trim() || undefined,
      courtOrTehsilOffice: courtOrOffice.trim() || undefined,
      experienceYears: experienceYears.trim() || undefined,
      specializationAreas: servicesOffered,
      city: city.trim() || undefined,
      tehsil: tehsil.trim() || undefined,
      district: district.trim() || undefined,
      province: province || undefined,
      address: businessAddress.trim() || currentAddress.trim() || undefined,
      signedName: halafSignedName.trim() || fullNameEn.trim() || undefined,
      signedDate:
        existingUser?.affidavit?.signed_at?.split('T')[0] ||
        new Date().toISOString().split('T')[0],
    }),
    [
      fullNameEn,
      fullNameUr,
      fatherName,
      cnic,
      mobile,
      whatsappNumber,
      email,
      businessName,
      businessType,
      licenseNumber,
      businessRegNo,
      courtOrOffice,
      experienceYears,
      servicesOffered,
      city,
      tehsil,
      district,
      province,
      businessAddress,
      currentAddress,
      halafSignedName,
      existingUser?.affidavit?.signed_at,
    ]
  );

  // Build synthetic User object for live Profile Print Preview before submission
  const previewProfileUser: User = useMemo(() => {
    const nowIso = new Date().toISOString();
    return {
      ...(existingUser || {
        id: 'draft-preview',
        role: 'vendor' as const,
        status: 'pending' as const,
        created_at: nowIso,
      }),
      full_name: fullNameEn.trim() || existingUser?.full_name || '---',
      full_name_ur: fullNameUr.trim() || undefined,
      father_or_husband_name: fatherName.trim() || undefined,
      cnic: cnic.trim() || undefined,
      mobile: mobile.trim() || '---',
      alternate_mobile: alternateMobile.trim() || undefined,
      whatsapp_number: whatsappNumber.trim() || undefined,
      email: email.trim() || existingUser?.email || '---',
      permanent_address: permanentAddress.trim() || undefined,
      current_address: currentAddress.trim() || undefined,
      address: businessAddress.trim() || currentAddress.trim() || undefined,
      province,
      district: district.trim() || undefined,
      tehsil: tehsil.trim() || undefined,
      city: city.trim() || undefined,
      business_name: businessName.trim() || '---',
      professional_designation: businessType,
      license_number: licenseNumber.trim() || undefined,
      court_or_tehsil_office: courtOrOffice.trim() || undefined,
      experience_years: experienceYears.trim() || undefined,
      specialization_areas: servicesOffered,
      affidavit: {
        accepted: halafAccepted,
        signed_name: halafSignedName.trim() || fullNameEn.trim(),
        signed_at: existingUser?.affidavit?.signed_at || nowIso,
        affidavit_text: buildBilingualHalafNamaText(halafDeponentDetails),
        cnic: cnic.trim(),
        father_or_husband_name: fatherName.trim(),
        city_or_tehsil: [city, tehsil, district].filter(Boolean).join(', '),
        attachment_name: halafAttachmentName || undefined,
        attachment_data: halafAttachmentData || undefined,
      },
      verification_profile: {
        ...(existingVp || {}),
        full_name_ur: fullNameUr.trim() || undefined,
        full_name_en: fullNameEn.trim() || undefined,
        alternate_mobile: alternateMobile.trim() || undefined,
        permanent_address: permanentAddress.trim() || undefined,
        current_address: currentAddress.trim() || undefined,
        otp_verified: otpVerified,
        otp_verified_at: otpVerifiedAt || undefined,
        otp_channel: otpVerifiedChannel,
        otp_target: otpVerifiedTarget || undefined,
        business_type: businessType,
        business_category: businessCategory,
        owner_or_rep_name: ownerOrRepName.trim() || undefined,
        established_year: establishedYear.trim() || undefined,
        business_mobile: businessMobile.trim() || undefined,
        business_email: businessEmail.trim() || undefined,
        business_address: businessAddress.trim() || undefined,
        services_offered: servicesOffered,
        business_registration_no: businessRegNo.trim() || undefined,
        certificate_details: certificateDetails.trim() || undefined,
        cnic_front_image: cnicFrontImage || undefined,
        cnic_back_image: cnicBackImage || undefined,
        personal_photo: personalPhoto || undefined,
        office_exterior_photo: officeExteriorPhoto || undefined,
        office_interior_photo: officeInteriorPhoto || undefined,
        signboard_photo: signboardPhoto || undefined,
        additional_documents: additionalDocs,
        gps_location: gpsLocation,
        terms_accepted: termsAccepted,
        terms_version: VENDOR_TERMS_VERSION,
        terms_accepted_at: existingVp?.terms_accepted_at || (termsAccepted ? nowIso : undefined),
        legal_drafting_pledge_accepted: legalDraftingAccepted,
        legal_drafting_pledge_at:
          existingVp?.legal_drafting_pledge_at || (legalDraftingAccepted ? nowIso : undefined),
        privacy_consent_accepted: privacyAccepted,
        privacy_version: VENDOR_PRIVACY_VERSION,
        privacy_consent_at: existingVp?.privacy_consent_at || (privacyAccepted ? nowIso : undefined),
      },
    };
  }, [
    existingUser,
    existingVp,
    fullNameEn,
    fullNameUr,
    fatherName,
    cnic,
    mobile,
    alternateMobile,
    whatsappNumber,
    email,
    permanentAddress,
    currentAddress,
    businessAddress,
    province,
    district,
    tehsil,
    city,
    businessName,
    businessType,
    businessCategory,
    ownerOrRepName,
    establishedYear,
    businessMobile,
    businessEmail,
    experienceYears,
    courtOrOffice,
    servicesOffered,
    licenseNumber,
    businessRegNo,
    certificateDetails,
    cnicFrontImage,
    cnicBackImage,
    personalPhoto,
    officeExteriorPhoto,
    officeInteriorPhoto,
    signboardPhoto,
    additionalDocs,
    gpsLocation,
    termsAccepted,
    legalDraftingAccepted,
    privacyAccepted,
    halafAccepted,
    halafSignedName,
    halafAttachmentName,
    halafAttachmentData,
    halafDeponentDetails,
    otpVerified,
    otpVerifiedAt,
    otpVerifiedChannel,
    otpVerifiedTarget,
  ]);

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (!fullNameEn.trim() || !fullNameUr.trim()) {
        return isUrdu
          ? 'مکمل نام انگریزی اور اردو دونوں میں درج کرنا لازمی ہے۔'
          : 'Full Name in both English and Urdu is required.';
      }
      if (!fatherName.trim()) {
        return isUrdu ? 'والد یا شوہر کا نام لازمی ہے۔' : 'Father or Husband Name is required.';
      }
      if (cnic.replace(/\D/g, '').length < 13) {
        return isUrdu
          ? 'درست 13 ہندسوں کا شناختی کارڈ نمبر (XXXXX-XXXXXXX-X) درج کریں۔'
          : 'Please enter a valid 13-digit CNIC number (XXXXX-XXXXXXX-X).';
      }
      if (!cnicFrontImage || !cnicBackImage) {
        return isUrdu
          ? 'شناختی کارڈ کی سامنے اور پیچھے دونوں تصاویر اپ لوڈ کرنا لازمی ہے۔'
          : 'Both CNIC Front and CNIC Back photos are mandatory.';
      }
      if (!personalPhoto) {
        return isUrdu ? 'حالیہ ذاتی تصویر اپ لوڈ کرنا لازمی ہے۔' : 'A recent personal photograph is required.';
      }
      if (!mobile.trim() || mobile.replace(/\D/g, '').length < 10) {
        return isUrdu ? 'درست موبائل نمبر درج کریں۔' : 'Please enter a valid mobile number.';
      }
      if (!email.trim() || !email.includes('@')) {
        return isUrdu ? 'درست ای میل ایڈریس درج کریں۔' : 'Please enter a valid email address.';
      }
      if (mode === 'register') {
        if (password.length < 6) {
          return isUrdu
            ? 'پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔'
            : 'Password must be at least 6 characters.';
        }
        if (password !== confirmPassword) {
          return isUrdu ? 'پاس ورڈ اور تصدیقی پاس ورڈ مماثل نہیں ہیں۔' : 'Passwords do not match.';
        }
      }
      if (!permanentAddress.trim() || !currentAddress.trim()) {
        return isUrdu
          ? 'مستقل اور موجودہ رہائشی پتہ دونوں درج کرنا لازمی ہے۔'
          : 'Both Permanent and Current Residential Addresses are required.';
      }
      if (!province.trim() || !district.trim() || !tehsil.trim() || !city.trim()) {
        return isUrdu
          ? 'صوبہ، ضلع، تحصیل اور شہر کی تفصیل مکمل کریں۔'
          : 'Please fill in Province, District, Tehsil, and City.';
      }
      // If real OTP service IS configured on the server and user hasn't verified yet in register mode, enforce it
      if (
        mode === 'register' &&
        otpConfig &&
        (otpConfig.smsConfigured || otpConfig.emailConfigured) &&
        !otpVerified
      ) {
        return isUrdu
          ? 'لائیو OTP سروس فعال ہے۔ آگے بڑھنے سے پہلے اپنا OTP کوڈ تصدیق کریں۔'
          : 'Live OTP verification is active. Please verify your OTP code before proceeding.';
      }
    }

    if (targetStep === 2) {
      if (!businessName.trim()) {
        return isUrdu ? 'دفتر یا کاروبار کا مکمل نام لازمی ہے۔' : 'Office / Business Name is required.';
      }
      if (!ownerOrRepName.trim()) {
        return isUrdu
          ? 'مالک یا مجاز نمائندے کا نام لازمی ہے۔'
          : 'Owner or Authorized Representative Name is required.';
      }
      if (!businessMobile.trim() || !businessAddress.trim()) {
        return isUrdu
          ? 'کاروباری موبائل نمبر اور مکمل کاروباری پتہ لازمی ہے۔'
          : 'Business Mobile and Complete Business Address are required.';
      }
      if (servicesOffered.length === 0) {
        return isUrdu
          ? 'کم از کم ایک فراہم کردہ خدمت منتخب کریں۔'
          : 'Select at least one service offered.';
      }
    }

    if (targetStep === 3) {
      if (!officeExteriorPhoto || !officeInteriorPhoto || !signboardPhoto || !personalPhoto) {
        return isUrdu
          ? 'چاروں لازمی تصاویر (دفتر کا بیرونی منظر، اندرونی منظر، سائن بورڈ، اور وینڈر کی ذاتی تصویر) اپ لوڈ کرنا ضروری ہے۔'
          : 'All 4 mandatory photos (Office Exterior, Office Interior, Signboard, and Vendor Personal Photo) are required.';
      }
    }

    if (targetStep === 4) {
      if (
        !gpsLocation ||
        typeof gpsLocation.latitude !== 'number' ||
        typeof gpsLocation.longitude !== 'number'
      ) {
        return isUrdu
          ? 'کاروباری دفتر کا GPS مقام حاصل کریں یا نقشے پر دستی طور پر مقام منتخب کریں۔'
          : 'Please capture your office Live GPS location or select your pin manually on the map.';
      }
    }

    if (targetStep === 5) {
      if (!termsAccepted) {
        return isUrdu
          ? 'وینڈر شرائط و ضوابط (7 نکات) سے اتفاق کرنا لازمی ہے۔'
          : 'You must accept the Vendor Terms & Conditions.';
      }
      if (!legalDraftingAccepted) {
        return isUrdu
          ? 'قانونی دستاویزات کی تیاری سے متعلق خصوصی شرائط (8 نکات) سے اتفاق کرنا لازمی ہے۔'
          : 'You must accept the Legal Document Preparation Special Terms.';
      }
      if (!privacyAccepted) {
        return isUrdu
          ? 'پرائیویسی اور ڈیٹا سیکیورٹی رضامندی الگ سے منظور کرنا لازمی ہے۔'
          : 'You must separately accept the Privacy & Data Security Consent.';
      }
      if (!halafAccepted || halafSignedName.trim().length < 3) {
        return isUrdu
          ? 'قانونی حلف نامے کی تصدیق اور اپنا مکمل نام بطور ڈیجیٹل دستخط درج کریں۔'
          : 'Please accept the Sworn Halaf Nama and type your full name as digital signature.';
      }
    }

    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError('');
    setStep((s) => Math.min(6, s + 1));
  };

  const handlePrevious = () => {
    setStepError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleFinalSubmit = async () => {
    for (let s = 1; s <= 5; s++) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setStepError(err);
        return;
      }
    }
    setStepError('');

    const nowIso = new Date().toISOString();
    const affidavit: UserAffidavitRecord = {
      accepted: true,
      signed_name: halafSignedName.trim(),
      signed_at: existingUser?.affidavit?.signed_at || nowIso,
      affidavit_text: buildBilingualHalafNamaText(halafDeponentDetails),
      cnic: cnic.trim(),
      father_or_husband_name: fatherName.trim(),
      city_or_tehsil: [city, tehsil, district].filter(Boolean).join(', '),
      attachment_name: halafAttachmentName || undefined,
      attachment_data: halafAttachmentData || undefined,
    };

    const verification_profile: VendorVerificationProfile = {
      ...(existingVp || {}),
      full_name_ur: fullNameUr.trim(),
      full_name_en: fullNameEn.trim(),
      alternate_mobile: alternateMobile.trim() || undefined,
      permanent_address: permanentAddress.trim(),
      current_address: currentAddress.trim(),
      otp_verified: otpVerified,
      otp_verified_at: otpVerifiedAt || undefined,
      otp_channel: otpVerifiedChannel,
      otp_target: otpVerifiedTarget || undefined,
      business_type: businessType,
      business_category: businessCategory,
      owner_or_rep_name: ownerOrRepName.trim(),
      established_year: establishedYear.trim() || undefined,
      business_mobile: businessMobile.trim(),
      business_email: businessEmail.trim() || undefined,
      business_address: businessAddress.trim(),
      services_offered: servicesOffered,
      business_registration_no: businessRegNo.trim() || undefined,
      certificate_details: certificateDetails.trim() || undefined,
      cnic_front_image: cnicFrontImage,
      cnic_back_image: cnicBackImage,
      personal_photo: personalPhoto,
      office_exterior_photo: officeExteriorPhoto,
      office_interior_photo: officeInteriorPhoto,
      signboard_photo: signboardPhoto,
      additional_documents: additionalDocs,
      gps_location: gpsLocation,
      terms_accepted: true,
      terms_version: VENDOR_TERMS_VERSION,
      terms_accepted_at: existingVp?.terms_accepted_at || nowIso,
      legal_drafting_pledge_accepted: true,
      legal_drafting_pledge_at: existingVp?.legal_drafting_pledge_at || nowIso,
      privacy_consent_accepted: true,
      privacy_version: VENDOR_PRIVACY_VERSION,
      privacy_consent_at: existingVp?.privacy_consent_at || nowIso,
      verification_status:
        mode === 'register'
          ? 'new'
          : existingUser?.verification_status === 'documents_required'
          ? 'under_review'
          : existingUser?.verification_status || 'pending',
    };

    const payload: VendorWizardSubmissionPayload = {
      full_name: fullNameEn.trim(),
      full_name_ur: fullNameUr.trim(),
      father_or_husband_name: fatherName.trim(),
      cnic: cnic.trim(),
      mobile: mobile.trim(),
      alternate_mobile: alternateMobile.trim(),
      whatsapp_number: whatsappNumber.trim() || mobile.trim(),
      email: email.trim(),
      password: mode === 'register' ? password : undefined,
      permanent_address: permanentAddress.trim(),
      current_address: currentAddress.trim(),
      address: businessAddress.trim() || currentAddress.trim(),
      province,
      district: district.trim(),
      tehsil: tehsil.trim(),
      city: city.trim(),
      business_name: businessName.trim(),
      professional_designation: businessType,
      license_number: licenseNumber.trim(),
      court_or_tehsil_office: courtOrOffice.trim(),
      experience_years: experienceYears.trim(),
      specialization_areas: servicesOffered,
      affidavit,
      verification_profile,
    };

    await onSubmit(payload);
    if (mode === 'register') {
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  };

  const progressPct = Math.round((step / STEPS.length) * 100);

  const renderPhotoUploadCard = (
    key: string,
    titleUr: string,
    titleEn: string,
    subtitleUr: string,
    imageValue: string,
    setter: (v: string) => void,
    isPrivate = false
  ) => (
    <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-700/80 flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className={`text-xs font-bold text-white ${isUrdu ? 'font-urdu text-sm' : ''}`}>
            {isUrdu ? titleUr : titleEn} <span className="text-rose-400">*</span>
          </p>
          <p className={`text-[11px] text-slate-400 ${isUrdu ? 'font-urdu' : ''}`}>{subtitleUr}</p>
        </div>
        {isPrivate && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-950/70 border border-amber-700/60 text-amber-300 text-[10px] font-semibold shrink-0">
            <Lock className="w-2.5 h-2.5" />
            Admin Only
          </span>
        )}
      </div>

      {imageValue ? (
        <div className="relative rounded-lg overflow-hidden border border-emerald-700/60 bg-slate-900 h-32">
          <img src={imageValue} alt={titleEn} className="w-full h-full object-cover" />
          <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
            <span className="px-2 py-0.5 rounded bg-emerald-700/90 text-white text-[10px] font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> OK
            </span>
            <button
              type="button"
              onClick={() => setter('')}
              className="p-1 rounded bg-rose-700/90 hover:bg-rose-600 text-white"
              title="Remove"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      ) : (
        <label className="h-32 rounded-lg border border-dashed border-slate-600 hover:border-amber-500 bg-slate-900/60 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition">
          {uploadBusyKey === key ? (
            <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
          ) : (
            <Upload className="w-5 h-5 text-amber-400" />
          )}
          <span className={`text-xs text-slate-300 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
            {isUrdu ? 'تصویر منتخب کریں' : 'Upload Clear Photo'}
          </span>
          <span className="text-[10px] text-slate-500">JPG / PNG / WebP</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              void handleImageUpload(e.target.files?.[0], key, setter);
              e.target.value = '';
            }}
          />
        </label>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Progress Bar & 6-Step Indicator */}
      <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className={`text-xs font-bold text-amber-300 ${isUrdu ? 'font-urdu text-base' : ''}`}>
              {mode === 'register'
                ? isUrdu
                  ? `وینڈر رجسٹریشن — مرحلہ ${step} از 6`
                  : `Vendor Registration — Step ${step} of 6`
                : isUrdu
                ? `پروفائل تکمیل و تصدیق — مرحلہ ${step} از 6`
                : `Vendor Profile Completion — Step ${step} of 6`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {mode === 'register' && (
              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-amber-300 font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                <span className={isUrdu ? 'font-urdu' : ''}>{isUrdu ? 'ڈرافٹ محفوظ کریں' : 'Save Draft'}</span>
              </button>
            )}
            <span className="px-2.5 py-1 rounded-lg bg-emerald-950 border border-emerald-700/70 text-emerald-300 text-xs font-mono font-bold">
              {progressPct}%
            </span>
          </div>
        </div>

        {/* Visual Progress Track */}
        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Stepper Pills */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {STEPS.map((st) => {
            const Icon = st.icon;
            const active = st.num === step;
            const done = st.num < step;
            return (
              <button
                key={st.num}
                type="button"
                onClick={() => {
                  if (st.num <= step || mode === 'complete_profile') {
                    setStepError('');
                    setStep(st.num);
                  }
                }}
                className={`px-2 py-2 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                  active
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow'
                    : done
                    ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-300 cursor-pointer'
                    : mode === 'complete_profile'
                    ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    : 'bg-slate-900/60 border-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-mono font-bold">{st.num}.</span>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className={`text-[10px] leading-tight ${isUrdu ? 'font-urdu text-xs' : 'font-medium'}`}>
                  {isUrdu ? st.ur : st.en}
                </span>
              </button>
            );
          })}
        </div>

        {draftSavedNotice && (
          <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-700/60 text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span className={isUrdu ? 'font-urdu text-sm' : ''}>{draftSavedNotice}</span>
          </div>
        )}
      </div>

      {/* Global / Step Error Banner */}
      {(stepError || externalError || uploadError) && (
        <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-700/70 text-rose-200 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span className={isUrdu ? 'font-urdu text-sm leading-relaxed' : ''}>
            {stepError || externalError || uploadError}
          </span>
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 1: PERSONAL INFORMATION                                       */}
      {/* ================================================================= */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-700/50 flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className={`text-xs text-amber-100 leading-relaxed ${isUrdu ? 'font-urdu text-sm leading-loose' : ''}`}>
              {isUrdu
                ? 'پرائیویسی تحفظ: آپ کا شناختی کارڈ نمبر، تصاویر اور رہائشی معلومات مکمل طور پر خفیہ رہیں گی اور صرف مجاز ایڈمنسٹریشن کو تصدیق کے لیے دستیاب ہوں گی۔ یہ کبھی عوامی پروفائل پر ظاہر نہیں ہوں گی۔'
                : 'Strict Privacy Notice: Your CNIC, CNIC images, and private residential details are encrypted/restricted exclusively to authorized Administration for verification and are NEVER shown publicly.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Full Name (English) <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                dir="ltr"
                value={fullNameEn}
                onChange={(e) => {
                  setFullNameEn(e.target.value);
                  if (!ownerOrRepName) setOwnerOrRepName(e.target.value);
                  if (!halafSignedName) setHalafSignedName(e.target.value);
                }}
                placeholder="e.g. Muhammad Tariq Mahmood"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 font-urdu text-sm">
                مکمل نام (اردو) <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                dir="rtl"
                value={fullNameUr}
                onChange={(e) => setFullNameUr(e.target.value)}
                placeholder="مثلاً: محمد طارق محمود"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-base font-urdu"
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'والد یا شوہر کا نام' : 'Father / Husband Name'} <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={fatherName}
                onChange={(e) => setFatherName(e.target.value)}
                placeholder={isUrdu ? 'ولدیت / زوجیت درج کریں' : 'Father or Husband full name'}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'قومی شناختی کارڈ نمبر (CNIC)' : 'CNIC Number'} <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                dir="ltr"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="35202-1234567-1"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm font-mono"
              />
            </div>
          </div>

          {/* Mandatory Identity Images */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {renderPhotoUploadCard(
              'cnic_front',
              'شناختی کارڈ — سامنے کی تصویر',
              'CNIC Front Photo',
              'واضح اور مکمل شناختی کارڈ',
              cnicFrontImage,
              setCnicFrontImage,
              true
            )}
            {renderPhotoUploadCard(
              'cnic_back',
              'شناختی کارڈ — پیچھے کی تصویر',
              'CNIC Back Photo',
              'پتہ اور مہر واضح نظر آئے',
              cnicBackImage,
              setCnicBackImage,
              true
            )}
            {renderPhotoUploadCard(
              'personal_photo',
              'حالیہ ذاتی تصویر (پاسپورٹ سائز)',
              'Recent Personal Photo',
              'چہرہ واضح اور تازہ تصویر ہو',
              personalPhoto,
              setPersonalPhoto,
              false
            )}
          </div>

          {/* Contact & Real OTP Verification */}
          <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                  {isUrdu ? 'موبائل نمبر' : 'Mobile Number'} <span className="text-rose-400">*</span>
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value);
                    if (!businessMobile) setBusinessMobile(e.target.value);
                    if (!whatsappNumber) setWhatsappNumber(e.target.value);
                    if (otpVerified && otpVerifiedChannel === 'sms') setOtpVerified(false);
                  }}
                  placeholder="0300-1234567"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                  {isUrdu ? 'متبادل موبائل نمبر' : 'Alternate Mobile'}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={alternateMobile}
                  onChange={(e) => setAlternateMobile(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm font-mono"
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                  {isUrdu ? 'ای میل ایڈریس' : 'Email Address'} <span className="text-rose-400">*</span>
                </label>
                <input
                  type="email"
                  dir="ltr"
                  disabled={mode === 'complete_profile'}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (!businessEmail) setBusinessEmail(e.target.value);
                    if (otpVerified && otpVerifiedChannel === 'email') setOtpVerified(false);
                  }}
                  placeholder="vendor@example.com"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm disabled:opacity-60"
                />
              </div>
            </div>

            {/* Authentic Server-Side OTP Verification Panel */}
            <div className="pt-2.5 border-t border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-amber-400" />
                  <span className={`text-xs font-bold text-amber-200 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                    {isUrdu ? 'موبائل / ای میل OTP تصدیق' : 'Mobile / Email OTP Verification'}
                  </span>
                  {otpVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 text-[11px] font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      {isUrdu ? 'OTP تصدیق شدہ' : 'OTP Verified'}
                    </span>
                  )}
                </div>

                {!otpVerified && (
                  <div className="flex items-center gap-2">
                    <select
                      value={otpChannel}
                      onChange={(e) => setOtpChannel(e.target.value as 'sms' | 'email')}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200"
                    >
                      <option value="sms">SMS OTP ({mobile || 'Mobile'})</option>
                      <option value="email">Email OTP ({email || 'Email'})</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={otpBusy}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 disabled:opacity-60"
                    >
                      {otpBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span className={isUrdu ? 'font-urdu text-sm' : ''}>
                        {otpSent ? (isUrdu ? 'دوبارہ کوڈ بھیجیں' : 'Resend OTP') : isUrdu ? 'OTP کوڈ بھیجیں' : 'Send OTP'}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {otpSent && !otpVerified && (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    maxLength={6}
                    value={otpCodeInput}
                    onChange={(e) => setOtpCodeInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP"
                    className="w-44 px-3 py-1.5 rounded-lg bg-slate-900 border border-amber-600 text-white text-sm font-mono tracking-widest"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={otpBusy}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    {isUrdu ? 'کوڈ کی تصدیق کریں' : 'Verify Code'}
                  </button>
                </div>
              )}

              {otpStatusMsg && (
                <p className={`text-xs text-emerald-300 ${isUrdu ? 'font-urdu text-sm' : ''}`}>{otpStatusMsg}</p>
              )}
              {otpErrorMsg && (
                <p className={`text-xs text-amber-300 ${isUrdu ? 'font-urdu text-sm leading-relaxed' : ''}`}>
                  {otpErrorMsg}
                </p>
              )}
              {otpConfig && !otpConfig.smsConfigured && !otpConfig.emailConfigured && !otpErrorMsg && !otpVerified && (
                <p className={`text-[11px] text-slate-400 ${isUrdu ? 'font-urdu text-xs' : ''}`}>
                  {isUrdu
                    ? 'نوٹ: اس وقت SMS/Email OTP گیٹ وے سیٹ نہیں ہے۔ رجسٹریشن کے بعد ایڈمن موبائل نمبر کی براہِ راست تصدیق کرے گا۔'
                    : 'Note: Live SMS/Email OTP gateway is not configured on this server; Admin will verify your mobile number directly during review.'}
                </p>
              )}
            </div>
          </div>

          {/* Passwords (Register Mode Only) */}
          {mode === 'register' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                  {isUrdu ? 'اکاؤنٹ پاس ورڈ' : 'Account Password'} <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3 py-2.5 pr-10 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                  {isUrdu ? 'پاس ورڈ کی تصدیق' : 'Confirm Password'} <span className="text-rose-400">*</span>
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
                />
              </div>
            </div>
          )}

          {/* Residential Addresses & Jurisdiction */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'مستقل رہائشی پتہ (شناختی کارڈ کے مطابق)' : 'Permanent Residential Address'}{' '}
                <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={2}
                value={permanentAddress}
                onChange={(e) => setPermanentAddress(e.target.value)}
                placeholder={isUrdu ? 'مکان، گلی، محلہ، شہر...' : 'House, street, area, city...'}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'موجودہ رہائشی پتہ' : 'Current Residential Address'} <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={2}
                value={currentAddress}
                onChange={(e) => setCurrentAddress(e.target.value)}
                placeholder={isUrdu ? 'موجودہ رہائش کا مکمل پتہ...' : 'Current residential address...'}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'صوبہ' : 'Province'} <span className="text-rose-400">*</span>
              </label>
              <select
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
              >
                {PAKISTAN_PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'ضلع' : 'District'} <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Lahore"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'تحصیل' : 'Tehsil'} <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={tehsil}
                onChange={(e) => setTehsil(e.target.value)}
                placeholder="e.g. Model Town"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'شہر' : 'City'} <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Lahore"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 2: BUSINESS INFORMATION                                       */}
      {/* ================================================================= */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'دفتر یا کاروبار کا مکمل نام' : 'Office / Business Full Name'}{' '}
                <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder={isUrdu ? 'مثلاً: المصطفیٰ وثیقہ و لیگل چیمبر' : 'e.g. Al-Mustafa Wasiqa & Legal Chamber'}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'مالک یا مجاز نمائندے کا نام' : 'Owner / Authorized Representative Name'}{' '}
                <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={ownerOrRepName}
                onChange={(e) => setOwnerOrRepName(e.target.value)}
                placeholder={isUrdu ? 'مالک یا نمائندے کا پورا نام' : 'Owner or representative name'}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'کاروبار کی نوعیت' : 'Business Type'} <span className="text-rose-400">*</span>
              </label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
              >
                {VENDOR_BUSINESS_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.ur} — {t.value}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'کاروباری کیٹیگری' : 'Business Category'} <span className="text-rose-400">*</span>
              </label>
              <select
                value={businessCategory}
                onChange={(e) => setBusinessCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
              >
                {VENDOR_BUSINESS_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.ur} — {c.value}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'کاروبار شروع کرنے کا سال' : 'Year Established'}
              </label>
              <input
                type="text"
                dir="ltr"
                maxLength={4}
                value={establishedYear}
                onChange={(e) => setEstablishedYear(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 2016"
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm font-mono"
              />
            </div>

            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'پیشہ ورانہ تجربہ (سال)' : 'Professional Experience (Years)'}
              </label>
              <input
                type="text"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
                placeholder={isUrdu ? 'مثلاً: 8 سال' : 'e.g. 8 Years'}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'کاروباری موبائل نمبر' : 'Business Mobile'} <span className="text-rose-400">*</span>
              </label>
              <input
                type="tel"
                dir="ltr"
                value={businessMobile}
                onChange={(e) => setBusinessMobile(e.target.value)}
                placeholder="0300-1234567"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm font-mono"
              />
            </div>
            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'واٹس ایپ نمبر (WhatsApp)' : 'WhatsApp Number'}
              </label>
              <input
                type="tel"
                dir="ltr"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="0300-1234567"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm font-mono"
              />
            </div>
            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'کاروباری ای میل' : 'Business Email'}
              </label>
              <input
                type="email"
                dir="ltr"
                value={businessEmail}
                onChange={(e) => setBusinessEmail(e.target.value)}
                placeholder="office@chamber.pk"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
              {isUrdu ? 'مکمل کاروباری پتہ (دکان / چیمبر / کچہری / تحصیل)' : 'Complete Business Address'}{' '}
              <span className="text-rose-400">*</span>
            </label>
            <textarea
              rows={2}
              value={businessAddress}
              onChange={(e) => setBusinessAddress(e.target.value)}
              placeholder={
                isUrdu
                  ? 'چیمبر/دکان نمبر، پلازہ/کچہری، سڑک، تحصیل و ضلع...'
                  : 'Shop/Chamber No., Plaza/Kachehri, Road, Tehsil & District...'
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'متعلقہ عدالت / سب رجسٹرار / تحصیل آفس' : 'Attached Court / Sub-Registrar Office'}
              </label>
              <input
                type="text"
                value={courtOrOffice}
                onChange={(e) => setCourtOrOffice(e.target.value)}
                placeholder={isUrdu ? 'مثلاً: تحصیل کچہری لاہور' : 'e.g. Tehsil Courts Lahore'}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>
            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'لائسنس / رجسٹریشن نمبر (جہاں لاگو ہو)' : 'License / Registration No. (If applicable)'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="e.g. DW-LHR-2024 / Bar ID"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm font-mono"
              />
            </div>
            <div>
              <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu ? 'کاروباری رجسٹریشن / سرٹیفکیٹ تفصیل' : 'Business Reg. / Certificate Details'}
              </label>
              <input
                type="text"
                value={businessRegNo || certificateDetails}
                onChange={(e) => {
                  setBusinessRegNo(e.target.value);
                  setCertificateDetails(e.target.value);
                }}
                placeholder={isUrdu ? 'NTN / چیمبر / سرٹیفکیٹ نمبر (اختیاری)' : 'NTN / Chamber / Certificate (Optional)'}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
              />
            </div>
          </div>

          {/* Services Offered */}
          <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <p className={`text-xs font-bold text-amber-300 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
              {isUrdu ? 'فراہم کردہ خدمات منتخب کریں (کم از کم 1 لازمی)' : 'Services Offered (Select at least 1)'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {VENDOR_SERVICE_OPTIONS.map((srv) => {
                const checked = servicesOffered.includes(srv.en);
                return (
                  <label
                    key={srv.en}
                    className={`flex items-center gap-2.5 p-2 rounded-lg border cursor-pointer transition ${
                      checked
                        ? 'bg-emerald-950/50 border-emerald-700 text-emerald-200'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleService(srv.en)}
                      className="accent-emerald-500 w-4 h-4 shrink-0"
                    />
                    <span className={`text-xs ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                      {isUrdu ? srv.ur : srv.en}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 3: OFFICE PHOTOS & ADDITIONAL VERIFICATION DOCS              */}
      {/* ================================================================= */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-sky-950/40 border border-sky-700/50 flex items-start gap-2.5">
            <Camera className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <p className={`text-xs text-sky-100 leading-relaxed ${isUrdu ? 'font-urdu text-sm leading-loose' : ''}`}>
              {isUrdu
                ? 'تصاویر واضح، تازہ اور حقیقی دفتر/دکان کی ہونی چاہئیں۔ جعلی، انٹرنیٹ سے لی گئی یا غیر متعلقہ تصاویر اپ لوڈ کرنے پر ایڈمن اضافی ثبوت طلب کر سکتا ہے یا درخواست مسترد کر سکتا ہے۔'
                : 'All 4 mandatory photos must be clear, authentic, and recent. Uploading stock, edited, or irrelevant photos may lead to additional proof requests or rejection.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {renderPhotoUploadCard(
              'office_exterior',
              'دفتر یا دکان کا بیرونی منظر',
              'Office / Shop Exterior Photo',
              'عمارت/دکان کے باہر کا واضح منظر',
              officeExteriorPhoto,
              setOfficeExteriorPhoto
            )}
            {renderPhotoUploadCard(
              'office_interior',
              'دفتر کا اندرونی منظر',
              'Office Interior Photo',
              'کام کی میز، کمپیوٹر یا بیٹھنے کی جگہ',
              officeInteriorPhoto,
              setOfficeInteriorPhoto
            )}
            {renderPhotoUploadCard(
              'signboard',
              'سائن بورڈ / نیم پلیٹ کی تصویر',
              'Signboard / Nameplate Photo',
              'دفتر/چیمبر کا نام واضح پڑھا جا سکے',
              signboardPhoto,
              setSignboardPhoto
            )}
            {renderPhotoUploadCard(
              'personal_photo_step3',
              'وینڈر کی ذاتی تصویر',
              'Vendor Personal Photo',
              'مرحلہ 1 سے خودکار منسلک — یہاں بھی تبدیل کر سکتے ہیں',
              personalPhoto,
              setPersonalPhoto
            )}
          </div>

          {/* Optional Additional Verification Documents (Requirement #5) */}
          <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
            <div>
              <h4 className={`text-xs font-bold text-amber-300 ${isUrdu ? 'font-urdu text-base' : ''}`}>
                {isUrdu
                  ? 'اضافی تصدیقی دستاویزات (اختیاری — ضرورت کے مطابق)'
                  : 'Additional Verification Documents (Optional — As Applicable)'}
              </h4>
              <p className={`text-[11px] text-slate-400 mt-0.5 ${isUrdu ? 'font-urdu text-xs' : ''}`}>
                {isUrdu
                  ? 'یہ تمام دستاویزات ہر وینڈر کے لیے لازمی نہیں۔ اگر آپ کے پاس کاروباری رجسٹریشن، لائسنس، سرٹیفکیٹ، کرایہ نامہ یا دفتر کی ملکیت کا ثبوت موجود ہو تو شامل کر سکتے ہیں (یا ایڈمن ضرورت پر طلب کر سکتا ہے)۔'
                  : 'Not all documents are mandatory for every vendor. Upload any relevant license, registration, certificate, rent agreement, or ownership proof if available.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  {isUrdu ? 'دستاویز کی قسم' : 'Document Type'}
                </label>
                <select
                  value={newDocType}
                  onChange={(e) => setNewDocType(e.target.value as VendorAdditionalDocument['doc_type'])}
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                >
                  {ADDITIONAL_DOC_TYPES.map((dt) => (
                    <option key={dt.value} value={dt.value}>
                      {isUrdu ? dt.ur : dt.en}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  {isUrdu ? 'عنوان / تفصیل (اختیاری)' : 'Label / Note (Optional)'}
                </label>
                <input
                  type="text"
                  value={newDocLabel}
                  onChange={(e) => setNewDocLabel(e.target.value)}
                  placeholder={isUrdu ? 'مثلاً: وثیقہ نویس لائسنس 2025' : 'e.g. Deed Writer License 2025'}
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>
              <label className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-amber-600/60 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer">
                {uploadBusyKey === 'additional_doc' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                <span className={isUrdu ? 'font-urdu text-sm' : ''}>
                  {isUrdu ? 'دستاویز منسلک کریں' : 'Attach File'}
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    void handleAddOptionalDocument(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {additionalDocs.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                {additionalDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCheck2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-white font-semibold truncate">{doc.label}</p>
                        <p className="text-[10px] text-slate-400 truncate">{doc.file_name}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAdditionalDocs((prev) => prev.filter((x) => x.id !== doc.id))}
                      className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 4: LIVE GPS LOCATION                                          */}
      {/* ================================================================= */}
      {step === 4 && (
        <div className="space-y-3">
          <LocationMapPicker
            value={gpsLocation}
            onChange={setGpsLocation}
            businessAddress={businessAddress}
            district={district}
            city={city}
            lang={lang}
            showReverifyWarning={mode === 'complete_profile' && Boolean(existingVp?.gps_location)}
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 5: TERMS, LEGAL DRAFTING PLEDGE, SEPARATE PRIVACY & HALAF    */}
      {/* ================================================================= */}
      {step === 5 && (
        <div className="space-y-4">
          {/* 5A: Section 6 — Vendor Terms & Conditions (7 clauses) */}
          <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-700/50 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className={`text-sm font-bold text-amber-300 ${isUrdu ? 'font-urdu text-base' : ''}`}>
                {isUrdu
                  ? '1۔ وینڈر شرائط و ضوابط (Vendor Terms & Conditions)'
                  : '1. Vendor Terms & Conditions'}
              </h4>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {VENDOR_TERMS_VERSION}
              </span>
            </div>
            <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
              {VENDOR_TERMS_CLAUSES.map((clause) => (
                <p
                  key={clause.id}
                  className={`text-xs text-slate-200 leading-relaxed ${
                    isUrdu ? 'font-urdu text-sm leading-loose' : ''
                  }`}
                >
                  <span className="text-amber-400 font-mono font-bold mr-1.5">{clause.id}.</span>
                  {isUrdu ? clause.ur : clause.en}
                </p>
              ))}
            </div>
            <label className="flex items-start gap-2.5 pt-2 border-t border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="accent-amber-500 w-4 h-4 mt-1 shrink-0"
              />
              <span className={`text-xs font-bold text-white ${isUrdu ? 'font-urdu text-sm leading-relaxed' : ''}`}>
                {isUrdu
                  ? 'میں نے اوپر درج تمام 7 وینڈر شرائط و ضوابط پڑھ لی ہیں اور ان کی مکمل پابندی کا اقرار کرتا ہوں۔'
                  : 'I have read and agree to strictly abide by all 7 Vendor Terms & Conditions above.'}
              </span>
            </label>
          </div>

          {/* 5B: Section 7 + Section 14 — Legal Document Preparation Special Terms */}
          <div className="p-4 rounded-xl bg-slate-950/90 border border-emerald-700/50 space-y-2.5">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-emerald-400 shrink-0" />
              <h4 className={`text-sm font-bold text-emerald-300 ${isUrdu ? 'font-urdu text-base' : ''}`}>
                {isUrdu
                  ? '2۔ قانونی دستاویزات کی تیاری سے متعلق خصوصی شرائط اور خلاف ورزی پر کارروائی'
                  : '2. Special Terms for Legal Document Preparation & Violation Actions'}
              </h4>
            </div>
            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
              {LEGAL_DRAFTING_TERMS_CLAUSES.map((clause) => (
                <p
                  key={clause.id}
                  className={`text-xs text-slate-200 leading-relaxed ${
                    isUrdu ? 'font-urdu text-sm leading-loose' : ''
                  }`}
                >
                  <span className="text-emerald-400 font-mono font-bold mr-1.5">{clause.id}.</span>
                  {isUrdu ? clause.ur : clause.en}
                </p>
              ))}
              <div className="mt-2 pt-2 border-t border-slate-800">
                <p className={`text-xs font-bold text-rose-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                  {isUrdu ? 'خلاف ورزی کی صورت میں ممکنہ کارروائی:' : 'Enforcement & Accountability on Violation:'}
                </p>
                <ul className="space-y-1">
                  {VIOLATION_ACTION_CLAUSES.map((v, i) => (
                    <li
                      key={i}
                      className={`text-xs text-rose-200/90 ${isUrdu ? 'font-urdu text-sm' : ''}`}
                    >
                      • {isUrdu ? v.ur : v.en}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <label className="flex items-start gap-2.5 pt-2 border-t border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={legalDraftingAccepted}
                onChange={(e) => setLegalDraftingAccepted(e.target.checked)}
                className="accent-emerald-500 w-4 h-4 mt-1 shrink-0"
              />
              <span className={`text-xs font-bold text-white ${isUrdu ? 'font-urdu text-sm leading-relaxed' : ''}`}>
                {isUrdu
                  ? 'میں قانونی دستاویزات کی تیاری کی تمام 8 خصوصی شرائط اور خلاف ورزی پر قانونی/انتظامی کارروائی کا پابند ہوں۔'
                  : 'I strictly bind myself to all 8 Legal Document Preparation Special Terms and enforcement provisions above.'}
              </span>
            </label>
          </div>

          {/* 5C: Section 9 — SEPARATE Privacy & Data Security Consent */}
          <div className="p-4 rounded-xl bg-slate-950/90 border border-sky-700/60 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className={`text-sm font-bold text-sky-300 ${isUrdu ? 'font-urdu text-base' : ''}`}>
                {isUrdu
                  ? '3۔ پرائیویسی اور ڈیٹا سیکیورٹی رضامندی (الگ رضامندی)'
                  : '3. Privacy & Data Security Consent (Separate Consent)'}
              </h4>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {VENDOR_PRIVACY_VERSION}
              </span>
            </div>
            <div className="space-y-1.5">
              {VENDOR_PRIVACY_DISCLOSURES.map((d, i) => (
                <p
                  key={i}
                  className={`text-xs text-slate-200 leading-relaxed ${
                    isUrdu ? 'font-urdu text-sm leading-loose' : ''
                  }`}
                >
                  • {isUrdu ? d.ur : d.en}
                </p>
              ))}
              <p className={`text-[11px] text-amber-200/80 pt-1 ${isUrdu ? 'font-urdu text-xs' : ''}`}>
                {isUrdu
                  ? 'قانونی مشاورت نوٹ: یہ شرائط و پرائیویسی پالیسی پیشہ ورانہ نظم و ضبط کے لیے مرتب کی گئی ہیں؛ حتمی قانونی نفاذ کے لیے پاکستانی قانونی ماہر سے باقاعدہ جائزہ لینے کی سفارش کی جاتی ہے۔'
                  : 'Legal Review Notice: These terms and privacy disclosures are structured for professional compliance; formal review by a qualified Pakistani legal counsel is recommended.'}
              </p>
            </div>
            <label className="flex items-start gap-2.5 pt-2 border-t border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="accent-sky-500 w-4 h-4 mt-1 shrink-0"
              />
              <span className={`text-xs font-bold text-white ${isUrdu ? 'font-urdu text-sm leading-relaxed' : ''}`}>
                {isUrdu
                  ? 'میں پرائیویسی پالیسی اور شناختی ڈیٹا صرف ایڈمن تصدیق کے لیے استعمال ہونے کی الگ رضامندی دیتا ہوں۔'
                  : 'I separately provide my informed Privacy Consent for restricted Admin-only verification of my KYC data.'}
              </span>
            </label>
          </div>

          {/* 5D: Sworn Halaf Nama (Preserved & Integrated) */}
          <div className="p-4 rounded-xl bg-slate-950/90 border border-purple-700/50 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className={`text-sm font-bold text-purple-300 ${isUrdu ? 'font-urdu text-base' : ''}`}>
                {isUrdu ? '4۔ قانونی حلف نامہ و ڈیجیٹل دستخط (Sworn Halaf Nama)' : '4. Sworn Legal Halaf Nama & Digital Signature'}
              </h4>
              <button
                type="button"
                onClick={() => setHalafPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-950 hover:bg-purple-900 border border-purple-600 text-purple-200 text-xs font-semibold"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className={isUrdu ? 'font-urdu' : ''}>
                  {isUrdu ? 'حلف نامہ دیکھیں / پرنٹ کریں' : 'Preview / Print Halaf Nama'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                  {isUrdu ? 'مکمل نام بطور ڈیجیٹل دستخط' : 'Type Full Name as Digital Signature'}{' '}
                  <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={halafSignedName}
                  onChange={(e) => setHalafSignedName(e.target.value)}
                  placeholder={fullNameEn || 'Your full legal name'}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
                />
              </div>
              <div>
                <label className={`block text-xs font-semibold text-slate-300 mb-1 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                  {isUrdu ? 'دستخط شدہ حلف نامہ منسلک کریں (اختیاری)' : 'Attach Signed Halaf Nama Scan (Optional)'}
                </label>
                <label className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-purple-500 text-xs text-slate-300 flex items-center justify-between cursor-pointer">
                  <span className="truncate">{halafAttachmentName || (isUrdu ? 'فائل منتخب کریں...' : 'Choose image/PDF...')}</span>
                  <Upload className="w-4 h-4 text-purple-400 shrink-0" />
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      if (f.size > 450 * 1024) {
                        setUploadError(isUrdu ? 'فائل 450 KB سے کم ہونی چاہیے۔' : 'Attachment must be under 450 KB.');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => {
                        setHalafAttachmentName(f.name);
                        setHalafAttachmentData(String(reader.result || ''));
                      };
                      reader.readAsDataURL(f);
                    }}
                  />
                </label>
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={halafAccepted}
                onChange={(e) => setHalafAccepted(e.target.checked)}
                className="accent-purple-500 w-4 h-4 mt-1 shrink-0"
              />
              <span className={`text-xs font-bold text-white ${isUrdu ? 'font-urdu text-sm leading-relaxed' : ''}`}>
                {isUrdu
                  ? 'میں بحلفِ صادق اقرار کرتا ہوں کہ اس رجسٹریشن میں فراہم کردہ تمام ذاتی و کاروباری کوائف اور تصاویر درست ہیں۔'
                  : 'I solemnly affirm on oath that all personal, business, identity, and location particulars provided herein are true and correct.'}
              </span>
            </label>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* STEP 6: REVIEW & SUBMIT (+ PROFILE PRINT PREVIEW)                 */}
      {/* ================================================================= */}
      {step === 6 && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-700/60 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className={`text-sm font-bold text-emerald-300 ${isUrdu ? 'font-urdu text-base' : ''}`}>
                {isUrdu ? 'حتمی جائزہ — جمع کروانے سے پہلے کوائف چیک کر لیں' : 'Final Review — Verify All Details Before Submitting'}
              </h4>
              <p className={`text-xs text-slate-300 ${isUrdu ? 'font-urdu text-sm' : ''}`}>
                {isUrdu
                  ? 'آپ اپنی مکمل پروفائل ابھی پرنٹ یا PDF میں محفوظ بھی کر سکتے ہیں۔'
                  : 'You can also preview or print your complete profile dossier right now.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setProfilePrintPreviewOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow"
            >
              <Printer className="w-4 h-4" />
              <span className={isUrdu ? 'font-urdu text-sm' : ''}>
                {isUrdu ? 'مکمل پروفائل پرنٹ / پیش نظارہ' : 'Preview / Print Profile'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Personal Summary */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="font-bold text-amber-300">
                  {isUrdu ? '1. ذاتی معلومات' : '1. Personal Info'}
                </span>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-sky-400 hover:underline inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
              <p className="text-slate-200">
                <strong>Name:</strong> {fullNameEn} / <span className="font-urdu">{fullNameUr}</span>
              </p>
              <p className="text-slate-300">
                <strong>Father/Husband:</strong> {fatherName}
              </p>
              <p className="text-slate-300 font-mono">
                <strong>CNIC:</strong> {cnic} (Front & Back Uploaded ✓)
              </p>
              <p className="text-slate-300 font-mono">
                <strong>Mobile:</strong> {mobile} {otpVerified ? '• OTP Verified ✓' : '• Pending Admin Check'}
              </p>
              <p className="text-slate-300">
                <strong>Email:</strong> {email}
              </p>
              <p className="text-slate-300">
                <strong>Jurisdiction:</strong> {[city, tehsil, district, province].filter(Boolean).join(', ')}
              </p>
            </div>

            {/* Business Summary */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="font-bold text-amber-300">
                  {isUrdu ? '2. کاروباری معلومات' : '2. Business Info'}
                </span>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-sky-400 hover:underline inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
              <p className="text-slate-200">
                <strong>Office:</strong> {businessName}
              </p>
              <p className="text-slate-300">
                <strong>Type / Category:</strong> {businessType} • {businessCategory}
              </p>
              <p className="text-slate-300">
                <strong>Owner / Rep:</strong> {ownerOrRepName} {establishedYear ? `(Est. ${establishedYear})` : ''}
              </p>
              <p className="text-slate-300">
                <strong>Business Address:</strong> {businessAddress}
              </p>
              <p className="text-slate-300">
                <strong>Services:</strong> {servicesOffered.length} selected
              </p>
            </div>

            {/* Media & Docs Summary */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="font-bold text-amber-300">
                  {isUrdu ? '3. تصاویر و دستاویزات' : '3. Photos & Docs'}
                </span>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-sky-400 hover:underline inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: 'Personal', src: personalPhoto },
                  { label: 'Exterior', src: officeExteriorPhoto },
                  { label: 'Interior', src: officeInteriorPhoto },
                  { label: 'Signboard', src: signboardPhoto },
                ].map((ph) => (
                  <div key={ph.label} className="text-center">
                    <div className="h-14 rounded overflow-hidden border border-slate-700 bg-slate-900">
                      {ph.src && <img src={ph.src} alt={ph.label} className="w-full h-full object-cover" />}
                    </div>
                    <span className="text-[10px] text-slate-400">{ph.label}</span>
                  </div>
                ))}
              </div>
              <p className="text-slate-400 text-[11px]">
                Optional Additional Docs Attached: <strong className="text-white">{additionalDocs.length}</strong>
              </p>
            </div>

            {/* GPS & Legal Consents Summary */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                <span className="font-bold text-amber-300">
                  {isUrdu ? '4 & 5. GPS اور قانونی اقرار' : '4 & 5. GPS & Legal Consents'}
                </span>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="text-sky-400 hover:underline inline-flex items-center gap-1"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
              {gpsLocation && (
                <p className="text-emerald-300 font-mono">
                  GPS: {gpsLocation.latitude.toFixed(6)}, {gpsLocation.longitude.toFixed(6)} ({gpsLocation.source})
                </p>
              )}
              <p className="text-emerald-300">✓ Vendor Terms Accepted ({VENDOR_TERMS_VERSION})</p>
              <p className="text-emerald-300">✓ Legal Document Drafting Special Terms Accepted</p>
              <p className="text-emerald-300">✓ Separate Privacy Consent Accepted ({VENDOR_PRIVACY_VERSION})</p>
              <p className="text-emerald-300">✓ Sworn Halaf Nama Signed: {halafSignedName}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={handlePrevious}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className={isUrdu ? 'font-urdu text-sm' : ''}>{isUrdu ? 'پچھلا مرحلہ' : 'Previous'}</span>
            </button>
          ) : onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              {isUrdu ? 'منسوخ کریں' : 'Cancel'}
            </button>
          ) : (
            <div />
          )}
        </div>

        <div className="flex items-center gap-2">
          {step < 6 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold shadow-lg"
            >
              <span className={isUrdu ? 'font-urdu text-sm' : ''}>{isUrdu ? 'اگلا مرحلہ' : 'Next Step'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalSubmit}
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white text-xs font-bold shadow-lg disabled:opacity-60"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span className={isUrdu ? 'font-urdu text-sm' : ''}>
                {mode === 'register'
                  ? isUrdu
                    ? 'رجسٹریشن جمع کروائیں'
                    : 'Submit Vendor Registration'
                  : isUrdu
                  ? 'تصدیقی پروفائل محفوظ کریں'
                  : 'Save Verification Profile'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Halaf Nama Preview / Print Modal */}
      <HalafNamaPreviewModal
        isOpen={halafPreviewOpen}
        onClose={() => setHalafPreviewOpen(false)}
        deponent={halafDeponentDetails}
        lang={lang}
      />

      {/* Profile Print Preview Modal */}
      <UserProfilePrintModal
        isOpen={profilePrintPreviewOpen}
        onClose={() => setProfilePrintPreviewOpen(false)}
        user={previewProfileUser}
        lang={lang}
      />
    </div>
  );
};
