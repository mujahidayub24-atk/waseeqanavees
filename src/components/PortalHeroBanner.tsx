import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { JudicialSeal } from './JudicialSeal';
import { HERO_VISUAL_BANNER_IMG } from '../utils/portalVisuals';

export type PortalBannerRole = 'USER' | 'VENDOR' | 'ADMIN';

export type PortalBannerVariant = 'hero' | 'compact';

interface PortalHeroBannerProps {
  id?: string;
  roleType: PortalBannerRole;
  variant?: PortalBannerVariant;
  unifiedSealLabel?: boolean;
  isUrdu: boolean;
  eyebrowText?: string;
  headline: string;
  badgeText?: string;
  description: string;
  highlightsLine?: string[];
  sealTitle?: string;
  sealSubtitle?: string;
  sealTag: string;
  sealMetaLine?: string;
  actions?: React.ReactNode;
  leadingControl?: React.ReactNode;
  bottomBar?: React.ReactNode;
}

export const PortalHeroBanner: React.FC<PortalHeroBannerProps> = ({
  id = 'banner-root',
  roleType,
  variant = 'hero',
  unifiedSealLabel = false,
  isUrdu,
  eyebrowText,
  headline,
  badgeText,
  description,
  highlightsLine,
  sealTitle,
  sealSubtitle,
  sealTag,
  sealMetaLine,
  actions,
  leadingControl,
  bottomBar,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const isCompact = variant === 'compact';
  const roleLabelUrdu = unifiedSealLabel
    ? 'وثیقہ نویس پورٹل'
    : roleType === 'ADMIN'
    ? 'ایڈمن پورٹل'
    : roleType === 'VENDOR'
    ? 'وینڈر پورٹل'
    : 'صارف پورٹل';
  const roleLabelEn = unifiedSealLabel
    ? 'DEED WRITER PORTAL'
    : roleType === 'ADMIN'
    ? 'ADMIN PORTAL'
    : roleType === 'VENDOR'
    ? 'VENDOR PORTAL'
    : 'USER PORTAL';

  return (
    <section
      id={id}
      className="portal-hero-banner bg-gradient-to-br from-[#042F25] via-[#064E3B] to-[#065F46] dark:from-[#022019] dark:via-[#04372A] dark:to-[#064E3B] text-white border-b-2 border-amber-400/75 no-print"
    >
      {/* Clipped Visual Backdrop Layer (Preserves overflow-visible on parent for search popovers) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {!imgFailed && (
          <img
            src={HERO_VISUAL_BANNER_IMG}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-cover object-center select-none ${
              isCompact ? 'opacity-28' : 'opacity-52 scale-[1.01]'
            }`}
          />
        )}

        {/* Measured directional emerald contrast scrim: anchors reading side in signature deep green while letting sunlit legal imagery breathe cleanly */}
        <div
          className={`absolute inset-0 ${
            isCompact
              ? 'bg-gradient-to-r from-[#032A21]/92 via-[#054434]/84 to-[#04372A]/78'
              : 'bg-gradient-to-b from-[#03281F]/84 via-[#054233]/76 to-[#03261E]/86 md:bg-gradient-to-r md:from-[#032A21]/92 md:via-[#054434]/74 md:to-[#043528]/44 md:rtl:bg-gradient-to-l'
          }`}
        />

        {/* Subtle signature emerald sheen, warm gold corner glow & refined golden top hairline */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(16,185,129,0.16),_transparent_54%),radial-gradient(ellipse_at_bottom_right,_rgba(251,191,36,0.16),_transparent_50%)]" />
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />
      </div>

      <div
        className={`portal-hero-banner-inner ${
          isCompact ? 'portal-hero-banner-inner--compact' : ''
        } relative z-10`}
      >
        {/* Primary Content Column */}
        <div
          className={`flex-1 min-w-0 flex flex-col justify-center items-start text-start ${
            isCompact ? 'space-y-1.5' : 'space-y-2'
          }`}
        >
          {/* Institutional Eyebrow Line (Hero Banner) */}
          {!isCompact && eyebrowText && (
            <div className="flex items-center gap-2.5 text-amber-200/95">
              <span className="h-[1.5px] w-7 bg-amber-300/80 shrink-0" aria-hidden="true" />
              <span
                className={`banner-fixed-lh font-semibold tracking-wide ${
                  isUrdu ? 'brand-urdu text-xs sm:text-sm' : 'brand-latin text-[11px] sm:text-xs'
                }`}
              >
                {eyebrowText}
              </span>
            </div>
          )}

          {/* Row 1: Pure Dominant DEED WRITER Heading */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {leadingControl}

            <div className={isCompact ? 'flex items-baseline gap-3 flex-wrap' : 'flex flex-col items-start gap-1.5'}>
              <h1
                className={`banner-fixed-lh brand-latin font-black tracking-tight text-white leading-none whitespace-nowrap drop-shadow-sm ${
                  isCompact
                    ? 'text-xl sm:text-2xl lg:text-[26px]'
                    : 'text-3xl sm:text-4xl lg:text-[42px]'
                }`}
              >
                DEED WRITER
              </h1>
              {isUrdu && (
                <span
                  className={`banner-fixed-lh brand-urdu font-bold text-amber-300 leading-tight whitespace-nowrap drop-shadow-sm ${
                    isCompact ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl lg:text-[34px]'
                  }`}
                >
                  وثیقہ نویس
                </span>
              )}
            </div>
          </div>

          {/* Row 2: Page Headline + Quiet Verification Signal */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2
              className={`banner-fixed-lh font-bold text-amber-200 leading-snug ${
                isCompact ? 'text-xs sm:text-sm' : 'text-base sm:text-lg lg:text-[20px]'
              } ${isUrdu ? 'brand-urdu' : 'brand-latin'}`}
            >
              {headline}
            </h2>

            {badgeText && (
              <>
                <span className="text-amber-300/60 text-xs select-none" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-50/95 text-xs sm:text-[13px] font-medium leading-none whitespace-nowrap">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>{badgeText}</span>
                </span>
              </>
            )}
          </div>

          {/* Row 3: Rich Introductory Copy (Hero Banner) */}
          {!isCompact && (
            <p
              className={`banner-fixed-lh text-emerald-50/95 max-w-3xl ${
                isUrdu
                  ? 'brand-urdu text-sm sm:text-[16px] leading-[1.9]'
                  : 'brand-latin text-xs sm:text-sm leading-relaxed'
              }`}
            >
              {description}
            </p>
          )}

          {/* Row 3b: Clean Unboxed Scope Highlights Line (Hero Banner, Zero Pills) */}
          {!isCompact && highlightsLine && highlightsLine.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-amber-200/95">
              {highlightsLine.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && (
                    <span className="text-amber-300 select-none" aria-hidden="true">
                      •
                    </span>
                  )}
                  <span
                    className={`banner-fixed-lh font-bold ${
                      isUrdu ? 'brand-urdu text-sm sm:text-[15px]' : 'brand-latin text-xs sm:text-sm'
                    }`}
                  >
                    {item}
                  </span>
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Row 4: Actions Row */}
          {actions && (
            <div className={`flex flex-wrap items-center ${isCompact ? 'gap-2 pt-0' : 'gap-2.5 pt-1'}`}>
              {actions}
            </div>
          )}
        </div>

        {/* End Side: Judicial Seal Crest Showcase */}
        {isCompact ? (
          <div className="shrink-0 flex flex-col items-center w-full md:w-auto gap-1.5">
            <div className="shrink-0 flex items-center justify-center drop-shadow-[0_8px_18px_rgba(2,44,34,0.45)]">
              <JudicialSeal className="w-11 h-11 sm:w-12 sm:h-12 aspect-square shrink-0" />
            </div>

            <div
              className="portal-banner-seal portal-banner-seal--compact rounded-xl bg-[#022C22]/65 dark:bg-[#022C22]/80 backdrop-blur-xs border border-amber-300/30 text-center shadow-lg"
            >
              <div className="min-w-0 flex-1 space-y-1 text-center">
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <span
                    dir="auto"
                    className={`banner-fixed-lh font-extrabold leading-tight ${
                      isUrdu ? 'brand-urdu text-base sm:text-lg' : 'brand-latin text-xs sm:text-[13px] tracking-wider uppercase'
                    } text-amber-300`}
                  >
                    {isUrdu ? roleLabelUrdu : roleLabelEn}
                  </span>
                </div>

                {sealTitle && (
                  <h3
                    dir="auto"
                    className={`banner-fixed-lh font-bold text-amber-200 leading-tight truncate text-xs sm:text-sm ${
                      isUrdu ? 'brand-urdu' : 'brand-latin'
                    }`}
                  >
                    {sealTitle}
                  </h3>
                )}

                {sealSubtitle && sealSubtitle.trim().length > 0 && (
                  <p
                    dir="auto"
                    className={`banner-fixed-lh text-emerald-50/95 leading-snug truncate ${
                      sealTitle ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-[13px] font-medium text-white'
                    }`}
                  >
                    {sealSubtitle}
                  </p>
                )}

                <div className="pt-1 mt-1 border-t border-amber-300/25 space-y-0.5">
                  <div
                    dir="auto"
                    className={`text-xs font-bold text-amber-200 leading-tight break-words ${
                      /[\u0600-\u06FF]/.test(sealTag) ? 'brand-urdu' : 'brand-latin'
                    }`}
                  >
                    {sealTag}
                  </div>
                  {sealMetaLine && (
                    <div
                      dir="auto"
                      className="text-[10.5px] font-mono font-semibold text-emerald-100/95 leading-tight break-words"
                    >
                      {sealMetaLine}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="shrink-0 w-full md:w-auto flex justify-center md:justify-end">
            <div className="portal-banner-seal rounded-2xl bg-[#02231B]/78 backdrop-blur-sm border border-amber-300/40 shadow-2xl flex-col !items-center text-center relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-300/80 to-transparent"
              />

              <div className="shrink-0 flex items-center justify-center drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]">
                <JudicialSeal className="w-20 h-20 sm:w-[88px] sm:h-[88px] aspect-square shrink-0" />
              </div>

              <div className="w-full space-y-1 text-center">
                <div
                  className={`banner-fixed-lh font-extrabold text-amber-300 leading-snug ${
                    isUrdu ? 'brand-urdu text-lg sm:text-xl' : 'brand-latin text-xs sm:text-sm tracking-wider uppercase'
                  }`}
                >
                  {isUrdu ? roleLabelUrdu : roleLabelEn}
                </div>

                {sealTitle && (
                  <h3
                    className={`banner-fixed-lh font-bold text-white leading-tight truncate text-xs sm:text-sm ${
                      isUrdu ? 'brand-urdu' : 'brand-latin'
                    }`}
                  >
                    {sealTitle}
                  </h3>
                )}

                {sealSubtitle && sealSubtitle.trim().length > 0 && (
                  <p
                    className={`banner-fixed-lh text-emerald-50/95 leading-snug ${
                      isUrdu ? 'brand-urdu text-xs sm:text-[13px]' : 'brand-latin text-[11px] sm:text-xs'
                    }`}
                  >
                    {sealSubtitle}
                  </p>
                )}

                <div className="pt-1.5 mt-1.5 border-t border-amber-300/25 space-y-0.5">
                  <div
                    dir="auto"
                    className={`text-xs sm:text-[13px] font-bold text-amber-200 leading-snug break-words ${
                      /[\u0600-\u06FF]/.test(sealTag) ? 'brand-urdu' : 'brand-latin'
                    }`}
                  >
                    {sealTag}
                  </div>
                  {sealMetaLine && (
                    <div
                      dir="auto"
                      className={`text-[11px] font-mono font-semibold text-emerald-100/95 leading-snug break-words ${
                        /[\u0600-\u06FF]/.test(sealMetaLine) ? 'brand-urdu' : 'brand-latin'
                      }`}
                    >
                      {sealMetaLine}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {bottomBar && (
        <div className="relative z-10 border-t border-amber-300/30 bg-[#021F18]/80 backdrop-blur-xs">
          {bottomBar}
        </div>
      )}
    </section>
  );
};
