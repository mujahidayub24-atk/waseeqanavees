import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { PortalView } from '../services/portalRouting';
import { StorageService } from '../services/storage';
import { User } from '../types';
import { DeedWriterEmblem } from './BrandLogo';
import { VendorComplaintModal } from './VendorComplaintModal';

interface FooterProps {
  portalName: string;
  portalNameUr: string;
  contactPhone: string;
  contactEmail: string;
  address: string;
  addressUr: string;
  onNavigate: (view: PortalView) => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
  lang: 'ur' | 'en';
  statsRefreshKey?: number;
  currentUser?: User | null;
  onOpenQuickContact?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  portalName,
  portalNameUr,
  contactPhone,
  contactEmail,
  address,
  addressUr,
  onNavigate,
  onOpenTerms,
  onOpenPrivacy,
  lang,
  currentUser = null,
  onOpenQuickContact,
}) => {
  const isUrdu = lang === 'ur';
  const [complaintModalOpen, setComplaintModalOpen] = useState(false);
  const canResume = StorageService.canUserAccessFeature(currentUser, 'resume_builder').allowed;
  const canCalculator = StorageService.canUserAccessFeature(currentUser, 'calculators').allowed;

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 no-print mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
        {/* Column 1: Portal Brand */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-white font-extrabold text-sm hover:text-amber-300 transition-colors group"
          >
            <DeedWriterEmblem size={36} />
            <span>{isUrdu ? portalNameUr : portalName}</span>
          </button>
          <p className="text-slate-400 leading-relaxed">
            {isUrdu
              ? 'پاکستان بھر کے وثیقہ نویسوں، قانونی ماہرین اور شہریوں کے لیے نجی معاہدات، ڈیڈ حکم اور ریونیو کیلکولیٹر کا مستند ڈیجیٹل پورٹل۔'
              : 'Dedicated digital drafting portal for deed writers, chambers, and citizens across Pakistan for legal agreements and revenue tools.'}
          </p>
        </div>

        {/* Column 2: Quick Navigation */}
        <div className="space-y-3">
          <h4 className="text-white font-bold uppercase tracking-wider text-[11px]">
            {isUrdu ? 'فوری روابط' : 'Quick Links'}
          </h4>
          <ul className="space-y-2">
            <li>
              <a href="#services" className="hover:text-emerald-400 transition-colors">
                {isUrdu ? 'خدمات و کیٹیگریز' : 'Services & Categories'}
              </a>
            </li>
            <li>
              <a href="#packages" className="hover:text-emerald-400 transition-colors">
                {isUrdu ? 'پیکجز اور نرخ' : 'Packages & Pricing'}
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('calculator')}
                className="inline-flex items-center gap-1.5 hover:text-emerald-400 transition-colors"
              >
                <span>{isUrdu ? 'ریونیو کیلکولیٹر' : 'Revenue Calculator'}</span>
                {!canCalculator && <Lock className="w-3 h-3 text-amber-400" />}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('resume')}
                className="inline-flex items-center gap-1.5 hover:text-emerald-400 transition-colors"
              >
                <span>{isUrdu ? 'ریزیومے بلڈر' : 'Resume Builder'}</span>
                {!canResume && <Lock className="w-3 h-3 text-amber-400" />}
              </button>
            </li>
          </ul>
        </div>

        {/* Column 3: Legal & Policies */}
        <div className="space-y-3">
          <h4 className="text-white font-bold uppercase tracking-wider text-[11px]">
            {isUrdu ? 'قانونی و پالیسیاں' : 'Legal & Policies'}
          </h4>
          <ul className="space-y-2">
            <li>
              <button
                type="button"
                onClick={onOpenTerms}
                className="hover:text-emerald-400 transition-colors"
              >
                {isUrdu ? 'شرائط و ضوابط' : 'Terms & Conditions'}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="hover:text-emerald-400 transition-colors"
              >
                {isUrdu ? 'پرائیویسی پالیسی' : 'Privacy Policy'}
              </button>
            </li>
            <li>
              <a href="#about" className="hover:text-emerald-400 transition-colors">
                {isUrdu ? 'ہمارا تعارف' : 'Our Introduction'}
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setComplaintModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-rose-400 hover:text-rose-300 font-semibold transition-colors"
              >
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? 'وینڈر کے خلاف شکایت / فراڈ رپورٹ' : 'Report a Vendor / Fraud'}</span>
              </button>
            </li>
            {onOpenQuickContact && (
              <li>
                <button
                  type="button"
                  onClick={onOpenQuickContact}
                  className="text-amber-300 hover:text-amber-200 font-semibold transition-colors"
                >
                  {isUrdu ? 'فوری پیغام بھیجیں' : 'Quick Contact Form'}
                </button>
              </li>
            )}
          </ul>
        </div>

        {/* Column 4: Contact Info */}
        <div className="space-y-3">
          <h4 className="text-white font-bold uppercase tracking-wider text-[11px]">
            {isUrdu ? 'رابطہ کی تفصیلات' : 'Contact Information'}
          </h4>
          <ul className="space-y-2.5 text-slate-400">
            <li className="flex items-start gap-2">
              <Phone className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
              <span className="font-mono">{contactPhone}</span>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
              <span className="font-mono break-all">{contactEmail}</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
              <span>{isUrdu ? addressUr : address}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            © {new Date().getFullYear()} {isUrdu ? portalNameUr : portalName}.{' '}
            {isUrdu ? 'جملہ حقوق محفوظ ہیں۔' : 'All rights reserved.'}
          </span>
          <span>Mujahid Ayub Enterprises · DEED WRITER</span>
        </div>
      </div>

      <VendorComplaintModal
        isOpen={complaintModalOpen}
        onClose={() => setComplaintModalOpen(false)}
        lang={lang}
      />
    </footer>
  );
};
