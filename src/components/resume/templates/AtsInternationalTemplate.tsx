import React from 'react';
import { ResumeData, CVDesignVariant } from '../../../types';

interface AtsInternationalTemplateProps {
  resume: ResumeData;
  isUrdu: boolean;
}

export const AtsInternationalTemplate: React.FC<AtsInternationalTemplateProps> = ({
  resume,
  isUrdu,
}) => {
  const p = resume.personal;
  const variant: CVDesignVariant = resume.design_variant || 'design_1';
  const locationText = [p.city, p.country].filter(Boolean).join(', ') || p.address || '';

  // ===========================================================================
  // DESIGN 2: MODERN CORPORATE (Split Header + Shaded Section Bands + 2-Col Skills)
  // ===========================================================================
  if (variant === 'design_2') {
    return (
      <div
        className={`w-full bg-white text-slate-900 text-xs sm:text-[13px] leading-relaxed ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Split Corporate Header */}
        <header className="border-b-2 border-slate-900 pb-4 mb-5 cv-entry-item">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {p.show_photo && p.photo_url && (
                <img
                  src={p.photo_url}
                  alt={p.full_name || 'Profile'}
                  className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border border-slate-300 shrink-0"
                />
              )}
              <div className="min-w-0">
                <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-slate-950 leading-tight">
                  {p.full_name || (isUrdu ? 'آپ کا مکمل نام' : 'Your Full Name')}
                </h1>
                {p.job_title && (
                  <p className="text-sm sm:text-base font-semibold text-emerald-800 mt-0.5">
                    {p.job_title}
                  </p>
                )}
              </div>
            </div>

            <div className="text-[11px] font-mono text-slate-700 space-y-0.5 sm:text-end shrink-0">
              {p.email && <div>{p.email}</div>}
              {p.mobile && <div className="tabular-nums">{p.mobile}</div>}
              {locationText && <div>{locationText}</div>}
              {p.linkedin_or_website && (
                <div className="text-slate-600">{p.linkedin_or_website}</div>
              )}
            </div>
          </div>
        </header>

        <div className="space-y-4">
          {p.summary_or_objective && (
            <section className="space-y-1.5 cv-entry-item">
              <h2 className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-900 bg-slate-100 border-b border-slate-300 px-2.5 py-1 cv-section-header">
                {isUrdu ? 'پیشہ ورانہ خلاصہ' : 'Executive Summary'}
              </h2>
              <p className="text-slate-800 text-justify leading-relaxed px-1">
                {p.summary_or_objective}
              </p>
            </section>
          )}

          {resume.skills && resume.skills.length > 0 && (
            <section className="space-y-2 cv-entry-item">
              <h2 className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-900 bg-slate-100 border-b border-slate-300 px-2.5 py-1 cv-section-header">
                {isUrdu ? 'بنیادی مہارتیں' : 'Core Competencies'}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 px-1 text-slate-800">
                {resume.skills.map((s) => (
                  <div key={s.id} className="flex items-center gap-1.5">
                    <span className="text-emerald-800 font-bold" aria-hidden="true">▪</span>
                    <span className="font-medium">{s.name}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {resume.experience && resume.experience.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-900 bg-slate-100 border-b border-slate-300 px-2.5 py-1 cv-section-header">
                {isUrdu ? 'پیشہ ورانہ تجربہ' : 'Professional Experience'}
              </h2>
              <div className="space-y-3.5 px-1">
                {resume.experience.map((exp) => (
                  <div
                    key={exp.id}
                    className="space-y-1 pb-2.5 border-b border-slate-200/80 last:border-b-0 last:pb-0 cv-entry-item"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <div>
                        <span className="font-extrabold text-slate-950 text-sm">{exp.job_title}</span>
                        <span className="text-emerald-800 font-semibold">
                          {' '}· {exp.company}
                        </span>
                        {exp.city && <span className="text-slate-600">, {exp.city}</span>}
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-slate-600 shrink-0 tabular-nums">
                        {exp.start_date} – {exp.is_current ? (isUrdu ? 'حال' : 'Present') : exp.end_date}
                      </span>
                    </div>
                    {exp.description && (
                      <p className="text-slate-700 leading-normal">{exp.description}</p>
                    )}
                    {exp.responsibilities && exp.responsibilities.length > 0 && (
                      <ul className="list-disc pl-5 rtl:pr-5 rtl:pl-0 space-y-0.5 text-slate-700 mt-1">
                        {exp.responsibilities.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {resume.education && resume.education.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-900 bg-slate-100 border-b border-slate-300 px-2.5 py-1 cv-section-header">
                {isUrdu ? 'تعلیمی قابلیت' : 'Education'}
              </h2>
              <div className="space-y-2 px-1">
                {resume.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 cv-entry-item"
                  >
                    <div>
                      <div className="font-bold text-slate-950">{edu.degree}</div>
                      <div className="text-slate-700">
                        {edu.institution}
                        {edu.city ? `, ${edu.city}` : ''}
                        {edu.grade_or_gpa ? ` · ${edu.grade_or_gpa}` : ''}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-slate-600 shrink-0 tabular-nums">
                      {edu.start_year} – {edu.end_year}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {p.show_certificates && resume.certificates && resume.certificates.length > 0 && (
              <section className="space-y-1.5 cv-entry-item">
                <h2 className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-900 bg-slate-100 border-b border-slate-300 px-2.5 py-1 cv-section-header">
                  {isUrdu ? 'سرٹیفکیٹس' : 'Certifications'}
                </h2>
                <div className="space-y-1 px-1 text-slate-700">
                  {resume.certificates.map((c) => (
                    <div key={c.id} className="cv-entry-item">
                      <span className="font-semibold text-slate-900">{c.title}</span>
                      {c.issuer ? ` — ${c.issuer}` : ''}
                      {c.year ? ` (${c.year})` : ''}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {p.show_languages && resume.languages && resume.languages.length > 0 && (
              <section className="space-y-1.5 cv-entry-item">
                <h2 className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-900 bg-slate-100 border-b border-slate-300 px-2.5 py-1 cv-section-header">
                  {isUrdu ? 'زبانیں' : 'Languages'}
                </h2>
                <div className="space-y-1 px-1 text-slate-700">
                  {resume.languages.map((l) => (
                    <div key={l.id} className="flex justify-between gap-2">
                      <span className="font-semibold text-slate-900">{l.language}</span>
                      <span className="font-mono text-[11px] text-slate-600">{l.proficiency}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {p.show_references && resume.references && resume.references.length > 0 && (
            <section className="space-y-1.5 cv-entry-item">
              <h2 className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-900 bg-slate-100 border-b border-slate-300 px-2.5 py-1 cv-section-header">
                {isUrdu ? 'حوالہ جات' : 'References'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 px-1 text-slate-700">
                {resume.references.map((r) => (
                  <div key={r.id} className="cv-entry-item">
                    {r.is_upon_request ? (
                      <span className="italic">
                        {isUrdu ? 'بوقتِ ضرورت حوالے پیش کیے جائیں گے۔' : 'Available upon request.'}
                      </span>
                    ) : (
                      <div>
                        <div className="font-bold text-slate-900">{r.name}</div>
                        <div className="text-[11px] text-slate-600">
                          {[r.designation, r.organization].filter(Boolean).join(', ')}
                          {r.phone ? ` · ${r.phone}` : ''}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    );
  }

  // ===========================================================================
  // DESIGN 3: MINIMALIST EDITORIAL SWISS (Side-Label 2-Column Grid)
  // ===========================================================================
  if (variant === 'design_3') {
    return (
      <div
        className={`w-full bg-white text-slate-900 text-xs sm:text-[13px] leading-relaxed ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Minimalist Swiss Masthead */}
        <header className="pb-5 mb-2 border-b border-slate-900 cv-entry-item">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                {p.full_name || (isUrdu ? 'آپ کا مکمل نام' : 'Your Full Name')}
              </h1>
              {p.job_title && (
                <p className="text-sm font-medium text-slate-600 tracking-wide">
                  {p.job_title}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-slate-600 pt-1.5">
                {p.email && <span>{p.email}</span>}
                {p.mobile && <span className="tabular-nums">{p.mobile}</span>}
                {locationText && <span>{locationText}</span>}
                {p.linkedin_or_website && <span>{p.linkedin_or_website}</span>}
              </div>
            </div>
            {p.show_photo && p.photo_url && (
              <img
                src={p.photo_url}
                alt={p.full_name || 'Profile'}
                className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded border border-slate-300 shrink-0"
              />
            )}
          </div>
        </header>

        <div className="divide-y divide-slate-200">
          {p.summary_or_objective && (
            <section className="py-4 grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 cv-entry-item">
              <h2 className="md:col-span-3 print:col-span-3 text-[11px] font-bold uppercase tracking-widest text-slate-500 pt-0.5 cv-section-header">
                {isUrdu ? 'تعارف' : 'Profile'}
              </h2>
              <p className="md:col-span-9 print:col-span-9 text-slate-800 leading-relaxed">
                {p.summary_or_objective}
              </p>
            </section>
          )}

          {resume.experience && resume.experience.length > 0 && (
            <section className="py-4 grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3">
              <h2 className="md:col-span-3 print:col-span-3 text-[11px] font-bold uppercase tracking-widest text-slate-500 pt-0.5 cv-section-header">
                {isUrdu ? 'تجربہ' : 'Experience'}
              </h2>
              <div className="md:col-span-9 print:col-span-9 space-y-4">
                {resume.experience.map((exp) => (
                  <div key={exp.id} className="space-y-1 cv-entry-item">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <span className="font-bold text-slate-950 text-sm">{exp.job_title}</span>
                      <span className="text-[11px] font-mono text-slate-500 shrink-0 tabular-nums">
                        {exp.start_date} – {exp.is_current ? (isUrdu ? 'حال' : 'Present') : exp.end_date}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-600">
                      {exp.company}
                      {exp.city ? ` · ${exp.city}` : ''}
                    </div>
                    {exp.description && (
                      <p className="text-slate-700 leading-normal pt-0.5">{exp.description}</p>
                    )}
                    {exp.responsibilities && exp.responsibilities.length > 0 && (
                      <ul className="list-disc pl-4 rtl:pr-4 rtl:pl-0 space-y-0.5 text-slate-700 pt-0.5">
                        {exp.responsibilities.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {resume.education && resume.education.length > 0 && (
            <section className="py-4 grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3">
              <h2 className="md:col-span-3 print:col-span-3 text-[11px] font-bold uppercase tracking-widest text-slate-500 pt-0.5 cv-section-header">
                {isUrdu ? 'تعلیم' : 'Education'}
              </h2>
              <div className="md:col-span-9 print:col-span-9 space-y-2.5">
                {resume.education.map((edu) => (
                  <div key={edu.id} className="cv-entry-item">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <span className="font-bold text-slate-950">{edu.degree}</span>
                      <span className="text-[11px] font-mono text-slate-500 shrink-0 tabular-nums">
                        {edu.start_year} – {edu.end_year}
                      </span>
                    </div>
                    <div className="text-slate-600">
                      {edu.institution}
                      {edu.city ? `, ${edu.city}` : ''}
                      {edu.grade_or_gpa ? ` · ${edu.grade_or_gpa}` : ''}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {resume.skills && resume.skills.length > 0 && (
            <section className="py-4 grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 cv-entry-item">
              <h2 className="md:col-span-3 print:col-span-3 text-[11px] font-bold uppercase tracking-widest text-slate-500 pt-0.5 cv-section-header">
                {isUrdu ? 'مہارتیں' : 'Skills'}
              </h2>
              <div className="md:col-span-9 print:col-span-9 text-slate-800 leading-relaxed">
                {resume.skills.map((s) => s.name).join(' / ')}
              </div>
            </section>
          )}

          {p.show_languages && resume.languages && resume.languages.length > 0 && (
            <section className="py-4 grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 cv-entry-item">
              <h2 className="md:col-span-3 print:col-span-3 text-[11px] font-bold uppercase tracking-widest text-slate-500 pt-0.5 cv-section-header">
                {isUrdu ? 'زبانیں' : 'Languages'}
              </h2>
              <div className="md:col-span-9 print:col-span-9 text-slate-800">
                {resume.languages.map((l) => `${l.language} (${l.proficiency})`).join(' · ')}
              </div>
            </section>
          )}

          {p.show_certificates && resume.certificates && resume.certificates.length > 0 && (
            <section className="py-4 grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 cv-entry-item">
              <h2 className="md:col-span-3 print:col-span-3 text-[11px] font-bold uppercase tracking-widest text-slate-500 pt-0.5 cv-section-header">
                {isUrdu ? 'سرٹیفکیٹس' : 'Credentials'}
              </h2>
              <div className="md:col-span-9 print:col-span-9 space-y-1 text-slate-700">
                {resume.certificates.map((c) => (
                  <div key={c.id} className="flex justify-between gap-2 cv-entry-item">
                    <span>
                      <strong className="text-slate-900">{c.title}</strong>
                      {c.issuer ? ` — ${c.issuer}` : ''}
                    </span>
                    {c.year && (
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                        {c.year}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {p.show_references && resume.references && resume.references.length > 0 && (
            <section className="py-4 grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 cv-entry-item">
              <h2 className="md:col-span-3 print:col-span-3 text-[11px] font-bold uppercase tracking-widest text-slate-500 pt-0.5 cv-section-header">
                {isUrdu ? 'حوالہ جات' : 'References'}
              </h2>
              <div className="md:col-span-9 print:col-span-9 space-y-1 text-slate-700">
                {resume.references.map((r) => (
                  <div key={r.id} className="cv-entry-item">
                    {r.is_upon_request ? (
                      <span className="italic">
                        {isUrdu ? 'بوقتِ ضرورت حوالے پیش کیے جائیں گے۔' : 'Available upon request.'}
                      </span>
                    ) : (
                      <div>
                        <span className="font-bold text-slate-900">{r.name}</span>
                        {r.designation ? ` — ${r.designation}` : ''}
                        {r.organization ? `, ${r.organization}` : ''}
                        {r.phone ? ` (${r.phone})` : ''}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    );
  }

  // ===========================================================================
  // DESIGN 1 (DEFAULT): CLASSIC EXECUTIVE (Centered Serif + Linear ATS Flow)
  // ===========================================================================
  return (
    <div
      className={`w-full bg-white text-slate-900 text-xs sm:text-[13px] leading-relaxed ${
        isUrdu ? 'font-urdu' : 'font-sans'
      }`}
    >
      {/* 1. Header: Linear, Single-Column, ATS-Parsed */}
      <header className="border-b-2 border-slate-900 pb-4 text-center space-y-1.5 cv-entry-item">
        <div className="flex flex-col items-center">
          {p.show_photo && p.photo_url && (
            <div className="mb-3">
              <img
                src={p.photo_url}
                alt={p.full_name || 'Profile'}
                className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-full border border-slate-400 mx-auto shadow-sm"
              />
            </div>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 font-serif uppercase">
            {p.full_name || (isUrdu ? 'آپ کا مکمل نام' : 'Your Full Name')}
          </h1>
          {p.job_title && (
            <p className="text-sm sm:text-base font-semibold text-slate-700 mt-0.5">
              {p.job_title}
            </p>
          )}
        </div>

        {/* Clean ATS Contact Ribbon (Plain text with bullets) */}
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-slate-600 font-mono pt-1">
          {p.email && <span>{p.email}</span>}
          {p.mobile && (
            <>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span>{p.mobile}</span>
            </>
          )}
          {locationText && (
            <>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span>{locationText}</span>
            </>
          )}
          {p.linkedin_or_website && (
            <>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span>{p.linkedin_or_website}</span>
            </>
          )}
        </div>
      </header>

      <div className="space-y-5 pt-4">
        {/* 2. Professional Summary */}
        {p.summary_or_objective && (
          <section className="space-y-1.5 cv-entry-item">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-0.5 cv-section-header">
              {isUrdu ? 'پیشہ ورانہ خلاصہ (Professional Summary)' : 'Professional Summary'}
            </h2>
            <p className="text-slate-800 text-justify leading-relaxed">
              {p.summary_or_objective}
            </p>
          </section>
        )}

        {/* 3. Work Experience */}
        {resume.experience && resume.experience.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-0.5 cv-section-header">
              {isUrdu ? 'کام کا تجربہ (Work Experience)' : 'Work Experience'}
            </h2>
            <div className="space-y-3.5">
              {resume.experience.map((exp) => (
                <div key={exp.id} className="space-y-1 cv-entry-item">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div>
                      <span className="font-bold text-slate-950 text-sm">
                        {exp.job_title}
                      </span>
                      <span className="text-slate-700 font-medium">
                        {' '}— {exp.company}
                        {exp.city ? `, ${exp.city}` : ''}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-600 shrink-0 tabular-nums">
                      {exp.start_date} – {exp.is_current ? (isUrdu ? 'حال' : 'Present') : exp.end_date}
                    </span>
                  </div>

                  {exp.description && (
                    <p className="text-slate-700 leading-normal">{exp.description}</p>
                  )}

                  {exp.responsibilities && exp.responsibilities.length > 0 && (
                    <ul className="list-disc pl-5 rtl:pr-5 rtl:pl-0 space-y-0.5 text-slate-700 mt-1">
                      {exp.responsibilities.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. Education & Qualifications */}
        {resume.education && resume.education.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-0.5 cv-section-header">
              {isUrdu ? 'تعلیمی قابلیت (Education)' : 'Education & Credentials'}
            </h2>
            <div className="space-y-2">
              {resume.education.map((edu) => (
                <div
                  key={edu.id}
                  className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 cv-entry-item"
                >
                  <div>
                    <span className="font-bold text-slate-950">{edu.degree}</span>
                    <span className="text-slate-700">, {edu.institution}</span>
                    {edu.city && <span className="text-slate-600"> ({edu.city})</span>}
                    {edu.grade_or_gpa && (
                      <span className="text-slate-700 italic"> — {edu.grade_or_gpa}</span>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-slate-600 shrink-0 tabular-nums">
                    {edu.start_year} – {edu.end_year}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. Core Skills */}
        {resume.skills && resume.skills.length > 0 && (
          <section className="space-y-1.5 cv-entry-item">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-0.5 cv-section-header">
              {isUrdu ? 'مہارتیں (Technical & Professional Skills)' : 'Core Competencies & Skills'}
            </h2>
            <p className="text-slate-800 leading-relaxed">
              {resume.skills.map((s) => s.name).join(' · ')}
            </p>
          </section>
        )}

        {/* 6. Languages */}
        {p.show_languages && resume.languages && resume.languages.length > 0 && (
          <section className="space-y-1.5 cv-entry-item">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-0.5 cv-section-header">
              {isUrdu ? 'زبانیں (Languages)' : 'Languages'}
            </h2>
            <p className="text-slate-800 leading-relaxed">
              {resume.languages.map((l) => `${l.language} (${l.proficiency})`).join(' · ')}
            </p>
          </section>
        )}

        {/* 7. Certificates & Training */}
        {p.show_certificates && resume.certificates && resume.certificates.length > 0 && (
          <section className="space-y-1.5 cv-entry-item">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-0.5 cv-section-header">
              {isUrdu ? 'سرٹیفکیٹس و ٹریننگ (Certifications)' : 'Certifications & Accreditations'}
            </h2>
            <ul className="list-disc pl-5 rtl:pr-5 rtl:pl-0 space-y-0.5 text-slate-700">
              {resume.certificates.map((c) => (
                <li key={c.id} className="cv-entry-item">
                  <span className="font-semibold text-slate-900">{c.title}</span>
                  {c.issuer ? ` — ${c.issuer}` : ''}
                  {c.year ? ` (${c.year})` : ''}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 8. References */}
        {p.show_references && resume.references && resume.references.length > 0 && (
          <section className="space-y-1.5 cv-entry-item">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-950 border-b border-slate-400 pb-0.5 cv-section-header">
              {isUrdu ? 'حوالہ جات (References)' : 'References'}
            </h2>
            <div className="space-y-1 text-slate-700">
              {resume.references.map((r) => (
                <div key={r.id} className="cv-entry-item">
                  {r.is_upon_request ? (
                    <span className="italic">
                      {isUrdu ? 'بوقتِ ضرورت حوالے پیش کیے جائیں گے۔' : 'Available upon request.'}
                    </span>
                  ) : (
                    <div>
                      <span className="font-bold text-slate-900">{r.name}</span>
                      {r.designation ? ` — ${r.designation}` : ''}
                      {r.organization ? `, ${r.organization}` : ''}
                      {r.phone ? ` (Tel: ${r.phone})` : ''}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
