import React, { useId } from 'react';

interface DeedWriterEmblemProps {
  size?: number;
  className?: string;
}

/**
 * Bespoke Deed Writer (وثیقہ نویس) Emblem:
 * Royal octagonal emerald-and-gold crest uniting a calligraphic fountain pen nib (Qalam),
 * balanced Scales of Justice, and an unrolled Legal Deed Scroll.
 */
export const DeedWriterEmblem: React.FC<DeedWriterEmblemProps> = ({
  size = 42,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const emeraldGrad = `dw-em-${uid}`;
  const goldGrad = `dw-gd-${uid}`;
  const goldDeepGrad = `dw-gdd-${uid}`;
  const sheenGrad = `dw-sh-${uid}`;

  return (
    <div
      style={{ width: size, height: size, minWidth: size, minHeight: size }}
      className={`portal-logo-icon relative shrink-0 aspect-square flex items-center justify-center group-hover:scale-105 transition-transform duration-200 ${className}`}
    >
      <svg
        viewBox="0 0 80 80"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_3px_8px_rgba(2,44,34,0.32)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={emeraldGrad} x1="8" y1="6" x2="72" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#065F46" />
            <stop offset="48%" stopColor="#044233" />
            <stop offset="100%" stopColor="#02231B" />
          </linearGradient>

          <linearGradient id={goldGrad} x1="12" y1="8" x2="68" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="28%" stopColor="#FBBF24" />
            <stop offset="55%" stopColor="#FDE68A" />
            <stop offset="82%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>

          <linearGradient id={goldDeepGrad} x1="40" y1="14" x2="40" y2="68" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>

          <linearGradient id={sheenGrad} x1="16" y1="8" x2="54" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Outer Royal Heritage Octagonal Shield (Rub-el-Hizb inspired geometry) */}
        <path
          d="M40 3.5 L64.5 11.5 L74.5 34.5 L68.5 59.5 L40 76.5 L11.5 59.5 L5.5 34.5 L15.5 11.5 Z"
          fill={`url(#${emeraldGrad})`}
          stroke={`url(#${goldGrad})`}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Fine Inner Filigree Frame */}
        <path
          d="M40 8 L60.8 14.8 L69.5 34.8 L64.2 56.4 L40 71 L15.8 56.4 L10.5 34.8 L19.2 14.8 Z"
          fill="none"
          stroke={`url(#${goldGrad})`}
          strokeWidth="0.9"
          strokeOpacity="0.65"
          strokeLinejoin="round"
        />

        {/* Subtle Top Glass Sheen */}
        <path
          d="M40 5 L63.5 12.6 L72.5 33.5 C56 28 32 28 8 34.5 L16.5 12.6 Z"
          fill={`url(#${sheenGrad})`}
        />

        {/* Top Crest Star Finial */}
        <polygon
          points="40,12 41.3,15.1 44.6,15.3 42.1,17.4 42.9,20.6 40,18.9 37.1,20.6 37.9,17.4 35.4,15.3 38.7,15.1"
          fill={`url(#${goldGrad})`}
        />

        {/* Arched Balance Beam of Justice */}
        <path
          d="M19.5 31.5 C26 27.5 33 27 40 28.5 C47 27 54 27.5 60.5 31.5"
          stroke={`url(#${goldGrad})`}
          strokeWidth="2.3"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="19.5" cy="31.5" r="2" fill={`url(#${goldGrad})`} />
        <circle cx="60.5" cy="31.5" r="2" fill={`url(#${goldGrad})`} />

        {/* Left Justice Pan */}
        <line x1="19.5" y1="33" x2="14.5" y2="45.5" stroke={`url(#${goldGrad})`} strokeWidth="1.25" />
        <line x1="19.5" y1="33" x2="24.5" y2="45.5" stroke={`url(#${goldGrad})`} strokeWidth="1.25" />
        <path
          d="M12.5 45.5 C13.5 50.2 25.5 50.2 26.5 45.5 Z"
          fill={`url(#${goldDeepGrad})`}
        />

        {/* Right Justice Pan */}
        <line x1="60.5" y1="33" x2="55.5" y2="45.5" stroke={`url(#${goldGrad})`} strokeWidth="1.25" />
        <line x1="60.5" y1="33" x2="65.5" y2="45.5" stroke={`url(#${goldGrad})`} strokeWidth="1.25" />
        <path
          d="M53.5 45.5 C54.5 50.2 66.5 50.2 67.5 45.5 Z"
          fill={`url(#${goldDeepGrad})`}
        />

        {/* Central Signature Calligraphic Fountain Pen Nib (Qalam / Waseeqa Naveesi) */}
        <path
          d="M40 22.5 L49 38.5 L44.6 52.5 H35.4 L31 38.5 Z"
          fill={`url(#${goldGrad})`}
          stroke="#02231B"
          strokeWidth="0.7"
          strokeLinejoin="round"
        />
        {/* Nib Center Slit & Breather Hole */}
        <line x1="40" y1="23.5" x2="40" y2="38.2" stroke="#022C22" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="40" cy="39.5" r="2.2" fill="#022C22" />
        {/* Nib Collar Band */}
        <rect x="34.2" y="51.2" width="11.6" height="3.2" rx="1.2" fill="#FEF3C7" />

        {/* Unfurled Legal Deed Parchment Scroll Base */}
        <path
          d="M22.5 58.2 C28.5 55.2 34.5 55.8 40 57.6 C45.5 55.8 51.5 55.2 57.5 58.2 L55.5 63.6 C50 61.2 44.8 61.8 40 63.8 C35.2 61.8 30 61.2 24.5 63.6 Z"
          fill={`url(#${goldDeepGrad})`}
        />
        <circle cx="40" cy="59.8" r="2.2" fill="#022C22" stroke="#FEF08A" strokeWidth="1.1" />
      </svg>
    </div>
  );
};

interface BrandLogoProps {
  variant?: 'full' | 'compact' | 'icon-only' | 'stamp';
  isUrdu?: boolean;
  className?: string;
  showTagline?: boolean;
  showCompany?: boolean;
  iconSize?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'full',
  isUrdu = false,
  className = '',
  showTagline = true,
  showCompany = true,
  iconSize,
}) => {
  if (variant === 'icon-only') {
    return (
      <div className={`inline-flex items-center p-0 m-0 shrink-0 ${className}`}>
        <DeedWriterEmblem size={iconSize ?? 40} />
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`portal-logo-lockup ${className}`}>
        <DeedWriterEmblem size={iconSize ?? 38} />
        <div className="flex flex-col justify-center text-start h-10 min-w-0">
          <div className="h-5 flex items-center gap-1.5 whitespace-nowrap">
            <span className="brand-latin font-black tracking-tight text-slate-900 dark:text-white text-sm sm:text-[15px] leading-none">
              DEED WRITER
            </span>
            <span className="text-amber-500 dark:text-amber-400 font-bold leading-none">·</span>
            <span className="brand-urdu font-bold text-emerald-800 dark:text-amber-300 text-sm sm:text-[15.5px] leading-none">
              وثیقہ نویس
            </span>
          </div>
          {showCompany && (
            <span className="h-4 flex items-center text-[10.5px] leading-4 text-slate-500 dark:text-slate-400 font-medium truncate max-w-[135px] sm:max-w-[175px] 2xl:max-w-[220px]">
              {isUrdu
                ? 'مجاہد ایوب انٹرپرائزز · قانونی و ریونیو پورٹل'
                : 'Mujahid Ayub Enterprises · Legal & Revenue Portal'}
            </span>
          )}
        </div>
      </div>
    );
  }

  // Full variant with bilingual lockup & tagline
  return (
    <div className={`inline-flex items-center gap-3 p-0 m-0 shrink-0 ${className}`}>
      <DeedWriterEmblem size={iconSize ?? 48} />
      <div className="flex flex-col justify-center text-start leading-tight">
        {showCompany && (
          <div className="text-[10px] sm:text-[11px] uppercase tracking-wider font-bold text-emerald-800 dark:text-amber-300 flex items-center gap-1.5 leading-tight">
            <span className={isUrdu ? 'brand-urdu' : 'brand-latin'}>
              {isUrdu ? 'مجاہد ایوب انٹرپرائزز' : 'Mujahid Ayub Enterprises'}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 mt-0.5 whitespace-nowrap">
          <span className="brand-latin text-base sm:text-lg lg:text-xl font-black tracking-tight text-slate-900 dark:text-white leading-none">
            DEED WRITER
          </span>
          <span className="text-amber-500 font-semibold leading-none">|</span>
          <span className="brand-urdu font-bold text-emerald-800 dark:text-amber-300 text-base sm:text-lg leading-none">
            وثیقہ نویس
          </span>
        </div>

        {showTagline && (
          <p className="banner-fixed-lh text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-tight mt-0.5">
            {isUrdu
              ? 'قانونی مسودہ کاری، رجسٹری و ریونیو دستاویزات پورٹل'
              : 'Legal Drafting, Registry & Revenue Portal'}
          </p>
        )}
      </div>
    </div>
  );
};
