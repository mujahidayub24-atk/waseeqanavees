import React from 'react';
import { Phone, Mail, Globe, MapPin, Hash, MessageCircle } from 'lucide-react';
import { OfficeLetterhead } from '../../types/officeManagement';

interface OfficeLetterheadHeaderProps {
  letterhead: OfficeLetterhead;
  language: 'ur' | 'en';
}

export const OfficeLetterheadHeader: React.FC<OfficeLetterheadHeaderProps> = ({
  letterhead,
  language,
}) => {
  const isUrdu = language === 'ur';
  const accent = letterhead.accent_color || '#064e3b';
  const logoSize = Math.min(120, Math.max(44, letterhead.logo_size_px || 72));
  const style = letterhead.header_style || 'emerald';

  const logoNode = letterhead.logo_data_url ? (
    <img
      src={letterhead.logo_data_url}
      alt={letterhead.office_name}
      style={{ width: `${logoSize}px`, height: `${logoSize}px` }}
      className="object-contain rounded-lg shrink-0 bg-white/95 p-1 border border-slate-200"
    />
  ) : (
    <div
      style={{
        width: `${logoSize}px`,
        height: `${logoSize}px`,
        backgroundColor: style === 'emerald' ? 'rgba(255,255,255,0.14)' : '#ecfdf5',
        borderColor: style === 'emerald' ? 'rgba(251,191,36,0.5)' : accent,
        color: style === 'emerald' ? '#fde68a' : accent,
      }}
      className="rounded-xl border-2 flex items-center justify-center font-extrabold text-xl shrink-0 select-none"
    >
      {(letterhead.office_name || 'OF').slice(0, 2).toUpperCase()}
    </div>
  );

  const isEmerald = style === 'emerald';
  const isMinimal = style === 'minimal';

  const titleColor = isEmerald ? 'text-white' : 'text-slate-900';
  const subColor = isEmerald ? 'text-emerald-100' : 'text-slate-600';
  const metaColor = isEmerald ? 'text-emerald-50/90' : 'text-slate-600';

  const infoBlock = (
    <div
      className={`flex-1 min-w-0 ${
        letterhead.logo_position === 'center' ? 'text-center' : isUrdu ? 'text-right' : 'text-left'
      }`}
    >
      <h1
        className={`text-xl sm:text-2xl font-extrabold tracking-tight leading-snug ${titleColor}`}
      >
        {letterhead.office_name || (isUrdu ? 'دفتری نام' : 'Office Name')}
      </h1>
      {letterhead.owner_name && (
        <div className={`text-xs sm:text-sm font-semibold mt-0.5 ${subColor}`}>
          {letterhead.owner_name}
          {letterhead.registration_number && (
            <span className="mx-2 opacity-85 font-mono text-[11px]">
              · {isUrdu ? 'رجسٹریشن:' : 'Reg:'} {letterhead.registration_number}
            </span>
          )}
        </div>
      )}
      {!letterhead.owner_name && letterhead.registration_number && (
        <div className={`text-xs font-mono mt-0.5 inline-flex items-center gap-1 ${subColor}`}>
          <Hash className="w-3 h-3" />
          <span>{letterhead.registration_number}</span>
        </div>
      )}
      {letterhead.address && (
        <p className={`text-[11px] sm:text-xs mt-1 leading-relaxed ${metaColor}`}>
          <MapPin className="w-3 h-3 inline-block mx-1 opacity-75" />
          {letterhead.address}
        </p>
      )}
      <div
        className={`mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] ${metaColor} ${
          letterhead.logo_position === 'center' ? 'justify-center' : ''
        }`}
      >
        {letterhead.mobile && (
          <span className="inline-flex items-center gap-1 font-mono" dir="ltr">
            <Phone className="w-3 h-3 opacity-80" />
            {letterhead.mobile}
          </span>
        )}
        {letterhead.whatsapp && letterhead.whatsapp !== letterhead.mobile && (
          <span className="inline-flex items-center gap-1 font-mono" dir="ltr">
            <MessageCircle className="w-3 h-3 opacity-80" />
            {letterhead.whatsapp}
          </span>
        )}
        {letterhead.email && (
          <span className="inline-flex items-center gap-1 font-mono" dir="ltr">
            <Mail className="w-3 h-3 opacity-80" />
            {letterhead.email}
          </span>
        )}
        {letterhead.website && (
          <span className="inline-flex items-center gap-1 font-mono" dir="ltr">
            <Globe className="w-3 h-3 opacity-80" />
            {letterhead.website}
          </span>
        )}
      </div>
    </div>
  );

  const containerStyle: React.CSSProperties = isEmerald
    ? { backgroundColor: accent, borderBottom: '4px solid #f59e0b' }
    : isMinimal
    ? { backgroundColor: '#ffffff', borderBottom: `2px solid ${accent}` }
    : { backgroundColor: '#f8fafc', borderTop: `5px solid ${accent}`, borderBottom: `2px solid ${accent}` };

  return (
    <header
      dir={isUrdu ? 'rtl' : 'ltr'}
      style={containerStyle}
      className={`print-office-header ${isMinimal ? 'print-office-header--minimal' : ''} px-6 py-5 ${
        isUrdu ? 'font-urdu' : 'font-sans'
      }`}
    >
      {letterhead.logo_position === 'center' ? (
        <div className="flex flex-col items-center gap-2.5">
          {logoNode}
          {infoBlock}
        </div>
      ) : (
        <div
          className={`flex items-center gap-4 ${
            letterhead.logo_position === 'left'
              ? isUrdu
                ? 'flex-row-reverse'
                : 'flex-row'
              : isUrdu
              ? 'flex-row'
              : 'flex-row-reverse'
          }`}
        >
          {logoNode}
          {infoBlock}
        </div>
      )}
    </header>
  );
};

interface OfficeLetterheadFooterProps {
  letterhead: OfficeLetterhead;
  language: 'ur' | 'en';
}

export const OfficeLetterheadFooter: React.FC<OfficeLetterheadFooterProps> = ({
  letterhead,
  language,
}) => {
  const isUrdu = language === 'ur';
  return (
    <footer
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`print-keep print-office-footer mt-auto pt-3 pb-4 px-6 border-t border-slate-300 text-[10.5px] text-slate-600 flex flex-wrap items-center justify-between gap-2 ${
        isUrdu ? 'font-urdu' : 'font-sans'
      }`}
    >
      <span>
        {letterhead.footer_note ||
          (isUrdu
            ? 'کمپیوٹر سے تیار کردہ دفتری ریکارڈ'
            : 'Computer Generated Official Office Record')}
      </span>
      <span className="font-mono text-[10px]" dir="ltr">
        {letterhead.mobile || letterhead.email || letterhead.office_name}
      </span>
    </footer>
  );
};
