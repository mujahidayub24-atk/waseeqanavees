import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import { StorageService } from '../../services/storage';
import { X, UserCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface VendorProfileEditModalProps {
  isOpen: boolean;
  currentUser: User;
  lang: 'ur' | 'en';
  onClose: () => void;
  onUpdated: (updatedUser: User) => void;
}

export const VendorProfileEditModal: React.FC<VendorProfileEditModalProps> = ({
  isOpen,
  currentUser,
  lang,
  onClose,
  onUpdated,
}) => {
  const isUrdu = lang === 'ur';
  const [fullName, setFullName] = useState(currentUser.full_name);
  const [mobile, setMobile] = useState(currentUser.mobile);
  const [businessName, setBusinessName] = useState(currentUser.business_name);
  const [address, setAddress] = useState(currentUser.address || '');
  const [city, setCity] = useState(currentUser.city || '');
  const [cnic, setCnic] = useState(currentUser.cnic || '');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFullName(currentUser.full_name);
    setMobile(currentUser.mobile);
    setBusinessName(currentUser.business_name);
    setAddress(currentUser.address || '');
    setCity(currentUser.city || '');
    setCnic(currentUser.cnic || '');
    setNewPassword('');
    setError('');
    setSaved(false);
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved(false);

    const res = StorageService.updateVendorOwnProfile(currentUser.id, {
      full_name: fullName,
      mobile,
      business_name: businessName,
      address,
      city,
      cnic,
      new_password: newPassword.trim() ? newPassword : undefined,
    });

    if (!res.success || !res.user) {
      if (res.error === 'MOBILE_ALREADY_EXISTS') {
        setError(
          isUrdu
            ? 'یہ موبائل نمبر پہلے سے کسی اور اکاؤنٹ میں استعمال ہو رہا ہے۔'
            : 'This mobile number is already registered with another account.'
        );
      } else {
        setError(isUrdu ? 'پروفائل محفوظ کرنے میں ناکامی۔' : 'Failed to update profile.');
      }
      return;
    }

    setSaved(true);
    onUpdated(res.user);
    setTimeout(() => {
      onClose();
    }, 900);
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
            <UserCheck className="w-5 h-5 text-emerald-700 dark:text-amber-400" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
                {isUrdu ? 'میری وینڈر پروفائل' : 'My Vendor Profile'}
              </h3>
              <p className="text-[11px] font-mono text-amber-700 dark:text-amber-400">
                {currentUser.vendor_code} · {currentUser.email}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          {/* Read-Only Account Metadata */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] font-mono">
            <div>
              <span className="text-slate-500">Vendor Code:</span>{' '}
              <strong className="text-amber-700 dark:text-amber-400">{currentUser.vendor_code || 'N/A'}</strong>
            </div>
            <div>
              <span className="text-slate-500">Account Status:</span>{' '}
              <strong className="text-emerald-700 dark:text-emerald-400 uppercase">{currentUser.status}</strong>
            </div>
            <div>
              <span className="text-slate-500">Registered:</span>{' '}
              <span className="text-slate-700 dark:text-slate-300 tabular-nums">{currentUser.created_at.split('T')[0]}</span>
            </div>
            <div>
              <span className="text-slate-500">Approved:</span>{' '}
              <span className="text-slate-700 dark:text-slate-300 tabular-nums">{currentUser.approved_at ? currentUser.approved_at.split('T')[0] : 'N/A'}</span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {saved && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{isUrdu ? 'پروفائل کامیابی سے اپ ڈیٹ ہو گئی!' : 'Profile updated successfully!'}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                {isUrdu ? 'مکمل نام *' : 'Full Name *'}
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                {isUrdu ? 'موبائل نمبر *' : 'Mobile Number *'}
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
              {isUrdu ? 'بزنس / چیمبر کا نام *' : 'Business / Chamber Name *'}
            </label>
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                {isUrdu ? 'شہر (City)' : 'City'}
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                {isUrdu ? 'شناختی کارڈ (CNIC)' : 'CNIC'}
              </label>
              <input
                type="text"
                value={cnic}
                onChange={(e) => setCnic(e.target.value)}
                placeholder="35202-1234567-1"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
              {isUrdu ? 'پتہ (Business Address)' : 'Business Address'}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
              {isUrdu ? 'نیا پاس ورڈ (تبدیل نہ کرنا ہو تو خالی چھوڑ دیں)' : 'New Password (leave blank to keep current)'}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold">
              {isUrdu ? 'بند کریں' : 'Close'}
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold">
              {isUrdu ? 'تبدیلیاں محفوظ کریں' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
