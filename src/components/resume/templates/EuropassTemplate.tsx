import React from 'react';
import { ResumeData, CVDesignVariant } from '../../../types';

interface EuropassTemplateProps {
  resume: ResumeData;
  isUrdu: boolean;
}

export const EuropassTemplate: React.FC<EuropassTemplateProps> = ({
  resume,
  isUrdu,
}) => {
  const p = resume.personal;
  const variant: CVDesignVariant = resume.design_variant || 'design_1';

  // ===========================================================================
  // DESIGN 2: NAVY EXECUTIVE DARK-SIDEBAR EUROPASS
  // ===========================================================================
  if (variant === 'design_2') {
    return (
      <div
        className={`w-full bg-white text-slate-800 text-xs sm:text-[13px] leading-relaxed ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-0 border border-slate-200 rounded-md overflow-hidden">
          {/* Dark Royal Navy Full-Height Sidebar */}
          <aside className="md:col-span-4 print:col-span-4 bg-[#0B2545] text-white p-5 space-y-5 cv-dark-surface">
            <div className="text-center space-y-2.5 pb-4 border-b border-white/20 cv-entry-item">
              {p.show_photo && p.photo_url && (
                <img
                  src={p.photo_url}
                  alt={p.full_name || 'Profile'}
                  className="w-24 h-28 object-cover rounded-md border-2 border-amber-300/80 mx-auto"
                />
              )}
              <div className="text-[10px] font-mono uppercase tracking-widest text-sky-200">
                {isUrdu ? 'یوروپاس ایگزیکٹو' : 'Europass Executive'}
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-white leading-snug">
                {p.full_name || (isUrdu ? 'آپ کا مکمل نام' : 'Your Full Name')}
              </h1>
              {p.job_title && (
                <p className="text-xs font-medium text-amber-200">{p.job_title}</p>
              )}
            </div>

            {/* Contact Info */}
            <div className="space-y-2 cv-entry-item">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-white border-b border-white/25 pb-1">
                {isUrdu ? 'رابطہ کی تفصیلات' : 'Contact'}
              </h3>
              <div className="space-y-1.5 text-[11px] text-slate-100">
                {p.email && <div className="break-all">{p.email}</div>}
                {p.mobile && <div className="font-mono tabular-nums">{p.mobile}</div>}
                {p.address && <div>{p.address}</div>}
                {(p.city || p.country) && (
                  <div>{[p.city, p.country].filter(Boolean).join(', ')}</div>
                )}
                {p.linkedin_or_website && (
                  <div className="break-all text-sky-200">{p.linkedin_or_website}</div>
                )}
              </div>
            </div>

            {/* Personal Details */}
            {(p.nationality || p.dob || p.gender || p.driving_licence) && (
              <div className="space-y-2 cv-entry-item">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-white border-b border-white/25 pb-1">
                  {isUrdu ? 'ذاتی کوائف' : 'Personal Info'}
                </h3>
                <div className="space-y-1 text-[11px] text-slate-100">
                  {p.nationality && (
                    <div>
                      <span className="text-sky-200">{isUrdu ? 'قومیت:' : 'Nationality:'}</span>{' '}
                      {p.nationality}
                    </div>
                  )}
                  {p.dob && (
                    <div>
                      <span className="text-sky-200">{isUrdu ? 'پیدائش:' : 'DOB:'}</span>{' '}
                      <span className="font-mono tabular-nums">{p.dob}</span>
                    </div>
                  )}
                  {p.gender && (
                    <div>
                      <span className="text-sky-200">{isUrdu ? 'جنس:' : 'Gender:'}</span>{' '}
                      {p.gender}
                    </div>
                  )}
                  {p.driving_licence && (
                    <div>
                      <span className="text-sky-200">{isUrdu ? 'لائسنس:' : 'Licence:'}</span>{' '}
                      {p.driving_licence}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* CEFR Languages */}
            {p.show_languages && resume.languages && resume.languages.length > 0 && (
              <div className="space-y-2 cv-entry-item">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-white border-b border-white/25 pb-1">
                  {isUrdu ? 'زبانیں (CEFR)' : 'Languages (CEFR)'}
                </h3>
                <div className="space-y-2 text-[11px]">
                  {resume.languages.map((l) => (
                    <div key={l.id} className="space-y-0.5">
                      <div className="flex justify-between font-semibold text-white">
                        <span>{l.language}</span>
                        <span className="text-amber-200 font-mono text-[10px]">{l.proficiency}</span>
                      </div>
                      <div className="h-1 w-full rounded bg-white/20 overflow-hidden">
                        <div className="h-full w-4/5 bg-amber-300/90" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Digital & Core Skills */}
            {resume.skills && resume.skills.length > 0 && (
              <div className="space-y-2 cv-entry-item">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-white border-b border-white/25 pb-1">
                  {isUrdu ? 'مہارتیں' : 'Key Skills'}
                </h3>
                <ul className="space-y-1 text-[11px] text-slate-100">
                  {resume.skills.map((s) => (
                    <li key={s.id} className="flex items-center gap-1.5">
                      <span className="text-amber-300" aria-hidden="true">•</span>
                      <span>{s.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>

          {/* Clean White Executive Main Column */}
          <main className="md:col-span-8 print:col-span-8 p-5 sm:p-6 space-y-5 bg-white">
            {p.summary_or_objective && (
              <section className="space-y-1.5 cv-entry-item">
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#003399] border-b-2 border-[#003399] pb-1 cv-section-header">
                  {isUrdu ? 'پروفیشنل پروفائل' : 'Executive Profile'}
                </h2>
                <p className="text-slate-700 leading-relaxed text-justify">
                  {p.summary_or_objective}
                </p>
              </section>
            )}

            {resume.experience && resume.experience.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#003399] border-b-2 border-[#003399] pb-1 cv-section-header">
                  {isUrdu ? 'پیشہ ورانہ تجربہ' : 'Work Experience'}
                </h2>
                <div className="space-y-4">
                  {resume.experience.map((exp) => (
                    <div
                      key={exp.id}
                      className="space-y-1 pb-3 border-b border-slate-200/80 last:border-b-0 last:pb-0 cv-entry-item"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                        <h4 className="font-bold text-slate-950 text-sm">{exp.job_title}</h4>
                        <span className="text-[11px] font-mono font-semibold text-[#003399] tabular-nums shrink-0">
                          {exp.start_date} –{' '}
                          {exp.is_current ? (isUrdu ? 'حال' : 'Present') : exp.end_date}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-600">
                        {exp.company}
                        {exp.city ? `, ${exp.city}` : ''}
                      </div>
                      {exp.description && (
                        <p className="text-slate-700 text-xs leading-normal">{exp.description}</p>
                      )}
                      {exp.responsibilities && exp.responsibilities.length > 0 && (
                        <ul className="list-disc pl-5 rtl:pr-5 rtl:pl-0 space-y-0.5 text-slate-700 text-xs">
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
              <section className="space-y-3">
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#003399] border-b-2 border-[#003399] pb-1 cv-section-header">
                  {isUrdu ? 'تعلیم و تربیت' : 'Education & Training'}
                </h2>
                <div className="space-y-2.5">
                  {resume.education.map((edu) => (
                    <div key={edu.id} className="space-y-0.5 cv-entry-item">
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                        <h4 className="font-bold text-slate-950">{edu.degree}</h4>
                        <span className="text-[11px] font-mono font-semibold text-[#003399] tabular-nums shrink-0">
                          {edu.start_year} – {edu.end_year}
                        </span>
                      </div>
                      <div className="text-slate-700 text-xs">
                        {edu.institution}
                        {edu.city ? `, ${edu.city}` : ''}
                        {edu.grade_or_gpa ? ` · ${edu.grade_or_gpa}` : ''}
                      </div>
                      {edu.description && (
                        <p className="text-xs text-slate-600">{edu.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {p.show_certificates && resume.certificates && resume.certificates.length > 0 && (
              <section className="space-y-2 cv-entry-item">
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#003399] border-b-2 border-[#003399] pb-1 cv-section-header">
                  {isUrdu ? 'سرٹیفیکیشنز' : 'Certifications'}
                </h2>
                <div className="space-y-1 text-xs text-slate-700">
                  {resume.certificates.map((c) => (
                    <div key={c.id} className="flex justify-between gap-2 cv-entry-item">
                      <span className="font-semibold text-slate-900">
                        {c.title}
                        {c.issuer ? ` — ${c.issuer}` : ''}
                      </span>
                      {c.year && <span className="font-mono text-slate-500 tabular-nums">{c.year}</span>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {p.show_references && resume.references && resume.references.length > 0 && (
              <section className="space-y-2 cv-entry-item">
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#003399] border-b-2 border-[#003399] pb-1 cv-section-header">
                  {isUrdu ? 'حوالہ جات' : 'References'}
                </h2>
                <div className="space-y-1 text-xs text-slate-700">
                  {resume.references.map((r) => (
                    <div key={r.id} className="cv-entry-item">
                      {r.is_upon_request ? (
                        <span className="italic">
                          {isUrdu ? 'بوقتِ ضرورت حوالے پیش کیے جائیں گے۔' : 'References available upon request.'}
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
          </main>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // DESIGN 3: STRUCTURED EU GRID (Official Europass Timeline Rows + CEFR Table)
  // ===========================================================================
  if (variant === 'design_3') {
    return (
      <div
        className={`w-full bg-white text-slate-800 text-xs sm:text-[13px] leading-relaxed ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* EU Tinted Top Masthead */}
        <header className="bg-[#003399]/6 border-t-4 border-[#003399] border-b border-[#003399]/25 p-4 mb-5 cv-entry-item">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 flex-1">
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#003399]">
                {isUrdu ? 'یورپی یونین معیاری گرڈ سی وی' : 'EUROPASS · STRUCTURED CURRICULUM VITAE'}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                {p.full_name || (isUrdu ? 'آپ کا مکمل نام' : 'Your Full Name')}
              </h1>
              {p.job_title && (
                <p className="text-sm font-bold text-[#003399]">{p.job_title}</p>
              )}
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-700 pt-1">
                {p.email && <span className="font-mono">{p.email}</span>}
                {p.mobile && <span className="font-mono tabular-nums">{p.mobile}</span>}
                {(p.city || p.country) && (
                  <span>{[p.city, p.country].filter(Boolean).join(', ')}</span>
                )}
                {p.nationality && (
                  <span>
                    {isUrdu ? 'قومیت:' : 'Nationality:'} {p.nationality}
                  </span>
                )}
                {p.dob && (
                  <span className="font-mono tabular-nums">
                    {isUrdu ? 'پیدائش:' : 'DOB:'} {p.dob}
                  </span>
                )}
              </div>
            </div>
            {p.show_photo && p.photo_url && (
              <img
                src={p.photo_url}
                alt={p.full_name || 'Profile'}
                className="w-22 h-28 object-cover rounded border-2 border-[#003399] shrink-0"
              />
            )}
          </div>
        </header>

        <div className="space-y-5">
          {p.summary_or_objective && (
            <section className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 pb-3 border-b border-slate-200 cv-entry-item">
              <h2 className="md:col-span-3 print:col-span-3 text-xs font-extrabold uppercase text-[#003399] cv-section-header">
                {isUrdu ? 'پروفیشنل تعارف' : 'Personal Statement'}
              </h2>
              <p className="md:col-span-9 print:col-span-9 text-slate-800 text-justify leading-relaxed">
                {p.summary_or_objective}
              </p>
            </section>
          )}

          {/* Structured Date-in-Margin Work Experience */}
          {resume.experience && resume.experience.length > 0 && (
            <section className="space-y-3 pb-3 border-b border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 items-center">
                <h2 className="md:col-span-3 print:col-span-3 text-xs font-extrabold uppercase text-[#003399] cv-section-header">
                  {isUrdu ? 'پیشہ ورانہ تجربہ' : 'Work Experience'}
                </h2>
                <div className="md:col-span-9 print:col-span-9 h-px bg-[#003399]/30" />
              </div>
              <div className="space-y-3.5">
                {resume.experience.map((exp) => (
                  <div
                    key={exp.id}
                    className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 cv-entry-item"
                  >
                    <div className="md:col-span-3 print:col-span-3 text-[11px] font-mono font-bold text-[#003399] tabular-nums">
                      {exp.start_date} –{' '}
                      {exp.is_current ? (isUrdu ? 'حال' : 'Present') : exp.end_date}
                      {exp.city && (
                        <div className="font-sans font-normal text-slate-500 mt-0.5">
                          {exp.city}
                        </div>
                      )}
                    </div>
                    <div className="md:col-span-9 print:col-span-9 space-y-1">
                      <div className="font-bold text-slate-950 text-sm">{exp.job_title}</div>
                      <div className="text-xs font-semibold text-slate-700">{exp.company}</div>
                      {exp.description && (
                        <p className="text-xs text-slate-700 leading-normal">{exp.description}</p>
                      )}
                      {exp.responsibilities && exp.responsibilities.length > 0 && (
                        <ul className="list-disc pl-5 rtl:pr-5 rtl:pl-0 space-y-0.5 text-xs text-slate-700">
                          {exp.responsibilities.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Structured Date-in-Margin Education */}
          {resume.education && resume.education.length > 0 && (
            <section className="space-y-3 pb-3 border-b border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 items-center">
                <h2 className="md:col-span-3 print:col-span-3 text-xs font-extrabold uppercase text-[#003399] cv-section-header">
                  {isUrdu ? 'تعلیم و تربیت' : 'Education & Training'}
                </h2>
                <div className="md:col-span-9 print:col-span-9 h-px bg-[#003399]/30" />
              </div>
              <div className="space-y-2.5">
                {resume.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 cv-entry-item"
                  >
                    <div className="md:col-span-3 print:col-span-3 text-[11px] font-mono font-bold text-[#003399] tabular-nums">
                      {edu.start_year} – {edu.end_year}
                    </div>
                    <div className="md:col-span-9 print:col-span-9">
                      <div className="font-bold text-slate-950">{edu.degree}</div>
                      <div className="text-xs text-slate-700">
                        {edu.institution}
                        {edu.city ? `, ${edu.city}` : ''}
                        {edu.grade_or_gpa ? ` · ${edu.grade_or_gpa}` : ''}
                      </div>
                      {edu.description && (
                        <p className="text-xs text-slate-600 mt-0.5">{edu.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Official CEFR Language Table */}
          {p.show_languages && resume.languages && resume.languages.length > 0 && (
            <section className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 pb-3 border-b border-slate-200 cv-entry-item">
              <h2 className="md:col-span-3 print:col-span-3 text-xs font-extrabold uppercase text-[#003399] cv-section-header">
                {isUrdu ? 'زبانوں کا معیار (CEFR)' : 'Language Skills (CEFR)'}
              </h2>
              <div className="md:col-span-9 print:col-span-9">
                <table className="w-full text-xs border border-slate-300 border-collapse">
                  <thead className="bg-[#003399]/8 text-[#003399] font-bold">
                    <tr>
                      <th className="p-1.5 border border-slate-300 text-start">
                        {isUrdu ? 'زبان' : 'Language'}
                      </th>
                      <th className="p-1.5 border border-slate-300 text-start">
                        {isUrdu ? 'مہارت کا درجہ' : 'Proficiency / CEFR Level'}
                      </th>
                      <th className="p-1.5 border border-slate-300 text-start">
                        {isUrdu ? 'معیار' : 'Framework'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {resume.languages.map((l) => (
                      <tr key={l.id}>
                        <td className="p-1.5 border border-slate-300 font-semibold text-slate-900">
                          {l.language}
                        </td>
                        <td className="p-1.5 border border-slate-300 font-mono text-[#003399] font-semibold">
                          {l.proficiency}
                        </td>
                        <td className="p-1.5 border border-slate-300 text-slate-600">
                          {isUrdu ? 'یورپی خود تشخیصی معیار' : 'Common European Framework'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Digital & Job Skills */}
          {resume.skills && resume.skills.length > 0 && (
            <section className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 pb-3 border-b border-slate-200 cv-entry-item">
              <h2 className="md:col-span-3 print:col-span-3 text-xs font-extrabold uppercase text-[#003399] cv-section-header">
                {isUrdu ? 'ڈیجیٹل و پیشہ ورانہ مہارتیں' : 'Digital & Job Skills'}
              </h2>
              <div className="md:col-span-9 print:col-span-9 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-800">
                {resume.skills.map((s) => (
                  <div key={s.id} className="flex items-center gap-1.5">
                    <span className="text-[#003399] font-bold" aria-hidden="true">▪</span>
                    <span>{s.name}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Certifications & References */}
          {p.show_certificates && resume.certificates && resume.certificates.length > 0 && (
            <section className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 pb-3 border-b border-slate-200 cv-entry-item">
              <h2 className="md:col-span-3 print:col-span-3 text-xs font-extrabold uppercase text-[#003399] cv-section-header">
                {isUrdu ? 'سرٹیفیکیشنز' : 'Certifications'}
              </h2>
              <div className="md:col-span-9 print:col-span-9 space-y-1 text-xs text-slate-700">
                {resume.certificates.map((c) => (
                  <div key={c.id} className="flex justify-between gap-2 cv-entry-item">
                    <span>
                      <strong className="text-slate-900">{c.title}</strong>
                      {c.issuer ? ` — ${c.issuer}` : ''}
                    </span>
                    {c.year && <span className="font-mono text-slate-500 tabular-nums">{c.year}</span>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {p.show_references && resume.references && resume.references.length > 0 && (
            <section className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-3 cv-entry-item">
              <h2 className="md:col-span-3 print:col-span-3 text-xs font-extrabold uppercase text-[#003399] cv-section-header">
                {isUrdu ? 'حوالہ جات' : 'References'}
              </h2>
              <div className="md:col-span-9 print:col-span-9 space-y-1 text-xs text-slate-700">
                {resume.references.map((r) => (
                  <div key={r.id} className="cv-entry-item">
                    {r.is_upon_request ? (
                      <span className="italic">
                        {isUrdu ? 'بوقتِ ضرورت حوالے پیش کیے جائیں گے۔' : 'References available upon request.'}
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
  // DESIGN 1 (DEFAULT): OFFICIAL EU CLASSIC SIDEBAR
  // ===========================================================================
  return (
    <div
      className={`w-full bg-white text-slate-800 text-xs sm:text-[13px] leading-relaxed ${
        isUrdu ? 'font-urdu' : 'font-sans'
      }`}
    >
      {/* 1. Official Europass Top Header Banner */}
      <div className="border-b-2 border-[#003399] pb-4 mb-5 cv-entry-item">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold text-[#003399] tracking-widest uppercase">
                {isUrdu ? 'یورپی معیار سی وی' : 'Europass Curriculum Vitae'}
              </span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">
                {isUrdu ? 'بین الاقوامی فارمیٹ' : 'European Standard'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 font-serif tracking-tight">
              {p.full_name || (isUrdu ? 'آپ کا مکمل نام' : 'Your Full Name')}
            </h1>
            {p.job_title && (
              <p className="text-sm sm:text-base font-semibold text-[#003399]">
                {p.job_title}
              </p>
            )}
          </div>

          {/* Optional Passport/Europass Photo */}
          {p.show_photo && p.photo_url && (
            <div className="shrink-0 self-start sm:self-center">
              <img
                src={p.photo_url}
                alt={p.full_name || 'Profile'}
                className="w-24 h-32 object-cover rounded border-2 border-[#003399] shadow-sm"
              />
            </div>
          )}
        </div>
      </div>

      {/* 2. Main Body Grid: 2-Column on md/lg and print, Single Column on Mobile */}
      <div className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* LEFT COLUMN: Sidebar (Personal info, Contact, Languages, Skills) */}
        <aside className="md:col-span-4 print:col-span-4 space-y-5 border-b md:border-b-0 md:border-r print:border-b-0 print:border-r border-slate-200 pb-5 md:pb-0 md:pr-6 print:pb-0 print:pr-6 rtl:md:border-r-0 rtl:md:border-l rtl:print:border-r-0 rtl:print:border-l rtl:md:pr-0 rtl:md:pl-6 rtl:print:pr-0 rtl:print:pl-6">
          {/* Contact Details */}
          <div className="space-y-2 cv-entry-item">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#003399] border-b border-[#003399]/30 pb-1">
              {isUrdu ? 'رابطہ کی تفصیلات' : 'Contact Information'}
            </h3>
            <div className="space-y-1.5 text-slate-700 text-xs">
              {p.email && (
                <div className="flex items-start gap-1.5">
                  <span className="font-semibold text-slate-900 shrink-0">Email:</span>
                  <span className="break-all">{p.email}</span>
                </div>
              )}
              {p.mobile && (
                <div className="flex items-start gap-1.5">
                  <span className="font-semibold text-slate-900 shrink-0">Phone:</span>
                  <span className="tabular-nums">{p.mobile}</span>
                </div>
              )}
              {p.address && (
                <div className="flex items-start gap-1.5">
                  <span className="font-semibold text-slate-900 shrink-0">Address:</span>
                  <span>{p.address}</span>
                </div>
              )}
              {(p.city || p.country) && (
                <div className="flex items-start gap-1.5">
                  <span className="font-semibold text-slate-900 shrink-0">Location:</span>
                  <span>{[p.city, p.country].filter(Boolean).join(', ')}</span>
                </div>
              )}
              {p.linkedin_or_website && (
                <div className="flex items-start gap-1.5">
                  <span className="font-semibold text-slate-900 shrink-0">Web:</span>
                  <span className="break-all text-[#003399]">{p.linkedin_or_website}</span>
                </div>
              )}
            </div>
          </div>

          {/* Personal Particulars */}
          <div className="space-y-2 cv-entry-item">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#003399] border-b border-[#003399]/30 pb-1 cv-section-header">
              {isUrdu ? 'ذاتی تفصیلات' : 'Personal Details'}
            </h3>
            <div className="space-y-1 text-xs text-slate-700">
              {p.nationality && (
                <div>
                  <span className="font-semibold text-slate-900">Nationality:</span> {p.nationality}
                </div>
              )}
              {p.dob && (
                <div>
                  <span className="font-semibold text-slate-900">Date of Birth:</span> {p.dob}
                </div>
              )}
              {p.gender && (
                <div>
                  <span className="font-semibold text-slate-900">Gender:</span> {p.gender}
                </div>
              )}
              {p.driving_licence && (
                <div>
                  <span className="font-semibold text-slate-900">Driving Licence:</span>{' '}
                  {p.driving_licence}
                </div>
              )}
            </div>
          </div>

          {/* Language Skills with CEFR Self-Assessment */}
          {p.show_languages && resume.languages && resume.languages.length > 0 && (
            <div className="space-y-2 cv-entry-item">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#003399] border-b border-[#003399]/30 pb-1 cv-section-header">
                {isUrdu ? 'زبانوں کی مہارت (CEFR)' : 'Language Competence'}
              </h3>
              <div className="space-y-2">
                {resume.languages.map((l) => (
                  <div
                    key={l.id}
                    className="p-2 rounded bg-slate-50 border border-slate-200 text-xs space-y-0.5 cv-entry-item"
                  >
                    <div className="flex justify-between items-center font-bold text-slate-900">
                      <span>{l.language}</span>
                      <span className="text-[#003399] text-[11px] font-mono">
                        {l.proficiency}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {isUrdu ? 'سننے، بولنے اور لکھنے کی مہارت' : 'CEFR Framework Self-Assessment'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Digital & Technical Competencies */}
          {resume.skills && resume.skills.length > 0 && (
            <div className="space-y-2 cv-entry-item">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#003399] border-b border-[#003399]/30 pb-1">
                {isUrdu ? 'ڈیجیٹل و پیشہ ورانہ مہارتیں' : 'Digital & Job Skills'}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {resume.skills.map((s) => (
                  <span
                    key={s.id}
                    className="inline-block text-[11px] font-medium px-2 py-0.5 rounded bg-[#003399]/10 text-[#003399] border border-[#003399]/20"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* RIGHT COLUMN: Main Body (Summary, Experience, Education) */}
        <main className="md:col-span-8 print:col-span-8 space-y-6">
          {/* Executive Profile Statement */}
          {p.summary_or_objective && (
            <section className="space-y-2 cv-entry-item">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#003399] border-b-2 border-[#003399] pb-1 cv-section-header">
                {isUrdu ? 'پروفیشنل پروفائل و مقصد' : 'Profile & Objective'}
              </h2>
              <p className="text-slate-800 leading-relaxed text-justify">
                {p.summary_or_objective}
              </p>
            </section>
          )}

          {/* Work Experience */}
          {resume.experience && resume.experience.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#003399] border-b-2 border-[#003399] pb-1 cv-section-header">
                {isUrdu ? 'پیشہ ورانہ تجربہ' : 'Work Experience'}
              </h2>
              <div className="space-y-4">
                {resume.experience.map((exp) => (
                  <div key={exp.id} className="space-y-1.5 cv-entry-item">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <div>
                        <h4 className="font-bold text-slate-950 text-sm">{exp.job_title}</h4>
                        <div className="text-slate-700 font-semibold text-xs">
                          {exp.company}
                          {exp.city ? `, ${exp.city}` : ''}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-[#003399] bg-[#003399]/10 px-2 py-0.5 rounded shrink-0 tabular-nums">
                        {exp.start_date} –{' '}
                        {exp.is_current ? (isUrdu ? 'حال' : 'Present') : exp.end_date}
                      </span>
                    </div>

                    {exp.description && (
                      <p className="text-slate-700 leading-normal text-xs">{exp.description}</p>
                    )}

                    {exp.responsibilities && exp.responsibilities.length > 0 && (
                      <ul className="list-disc pl-5 rtl:pr-5 rtl:pl-0 space-y-0.5 text-slate-700 text-xs">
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

          {/* Education and Training */}
          {resume.education && resume.education.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#003399] border-b-2 border-[#003399] pb-1 cv-section-header">
                {isUrdu ? 'تعلیم و تربیت' : 'Education and Training'}
              </h2>
              <div className="space-y-3">
                {resume.education.map((edu) => (
                  <div key={edu.id} className="space-y-0.5 cv-entry-item">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <div>
                        <h4 className="font-bold text-slate-950">{edu.degree}</h4>
                        <div className="text-slate-700 text-xs">
                          {edu.institution}
                          {edu.city ? `, ${edu.city}` : ''}
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-[#003399] bg-[#003399]/10 px-2 py-0.5 rounded shrink-0 tabular-nums">
                        {edu.start_year} – {edu.end_year}
                      </span>
                    </div>
                    {edu.grade_or_gpa && (
                      <div className="text-[11px] text-slate-600 italic">
                        Grade / Classification: {edu.grade_or_gpa}
                      </div>
                    )}
                    {edu.description && (
                      <p className="text-xs text-slate-600 mt-0.5">{edu.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Certifications and Additional Information */}
          {p.show_certificates && resume.certificates && resume.certificates.length > 0 && (
            <section className="space-y-2 cv-entry-item">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#003399] border-b-2 border-[#003399] pb-1 cv-section-header">
                {isUrdu ? 'سرٹیفیکیشنز اور اہلیت' : 'Certifications & Accreditations'}
              </h2>
              <div className="space-y-1.5 text-xs text-slate-700">
                {resume.certificates.map((c) => (
                  <div key={c.id} className="flex justify-between items-baseline cv-entry-item">
                    <span className="font-semibold text-slate-900">
                      {c.title} {c.issuer ? `— ${c.issuer}` : ''}
                    </span>
                    {c.year && (
                      <span className="font-mono text-slate-500 text-[11px] tabular-nums">{c.year}</span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* References */}
          {p.show_references && resume.references && resume.references.length > 0 && (
            <section className="space-y-2 cv-entry-item">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#003399] border-b-2 border-[#003399] pb-1 cv-section-header">
                {isUrdu ? 'حوالہ جات' : 'References'}
              </h2>
              <div className="space-y-1 text-xs text-slate-700">
                {resume.references.map((r) => (
                  <div key={r.id} className="cv-entry-item">
                    {r.is_upon_request ? (
                      <span className="italic">
                        {isUrdu ? 'بوقتِ ضرورت حوالے پیش کیے جائیں گے۔' : 'References available upon request.'}
                      </span>
                    ) : (
                      <div>
                        <span className="font-bold text-slate-900">{r.name}</span>
                        {r.designation ? ` — ${r.designation}` : ''}
                        {r.organization ? `, ${r.organization}` : ''}
                        {r.phone ? ` (Phone: ${r.phone})` : ''}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};
