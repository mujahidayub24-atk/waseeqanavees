import React from 'react';
import { ResumeData, CVDesignVariant } from '../../../types';

interface PakistanProfessionalTemplateProps {
  resume: ResumeData;
  isUrdu: boolean;
}

export const PakistanProfessionalTemplate: React.FC<PakistanProfessionalTemplateProps> = ({
  resume,
  isUrdu,
}) => {
  const p = resume.personal;
  const variant: CVDesignVariant = resume.design_variant || 'design_1';

  // ===========================================================================
  // DESIGN 2: ROYAL HERITAGE TWO-COLUMN (Emerald & Gold Banner + 2-Col Split)
  // ===========================================================================
  if (variant === 'design_2') {
    return (
      <div
        className={`w-full bg-white text-slate-900 text-xs sm:text-[13px] leading-relaxed ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Emerald & Gold Executive Top Banner */}
        <header className="bg-[#064E3B] text-white p-5 rounded-t-md border-b-4 border-amber-500 mb-5 cv-dark-surface cv-entry-item">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 flex-1">
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-300">
                {isUrdu ? 'پیشہ ورانہ کوائف نامہ' : 'PROFESSIONAL CURRICULUM VITAE'}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-wide">
                {p.full_name || (isUrdu ? 'آپ کا مکمل نام' : 'Your Full Name')}
              </h1>
              {p.job_title && (
                <p className="text-sm sm:text-base font-semibold text-emerald-100">
                  {p.job_title}
                </p>
              )}
            </div>

            {p.show_photo && p.photo_url && (
              <div className="shrink-0 self-start sm:self-center">
                <img
                  src={p.photo_url}
                  alt={p.full_name || 'Passport Photo'}
                  className="w-22 h-28 object-cover rounded border-2 border-amber-300 bg-white p-0.5"
                />
              </div>
            )}
          </div>
        </header>

        {/* Two-Column Executive Split */}
        <div className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-5 items-start">
          {/* Sidebar: Contact + Bio-Data + Skills + Languages */}
          <aside className="md:col-span-4 print:col-span-4 bg-slate-50 border border-slate-200 rounded-md p-4 space-y-4">
            {/* Contact */}
            <div className="space-y-1.5 cv-entry-item">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 border-b border-emerald-900/30 pb-1">
                {isUrdu ? 'رابطہ کی تفصیلات' : 'Contact Details'}
              </h3>
              <div className="space-y-1 text-xs text-slate-700">
                {p.mobile && (
                  <div>
                    <span className="font-bold text-slate-900">{isUrdu ? 'موبائل:' : 'Cell:'}</span>{' '}
                    <span className="font-mono tabular-nums">{p.mobile}</span>
                  </div>
                )}
                {p.whatsapp && p.whatsapp !== p.mobile && (
                  <div>
                    <span className="font-bold text-slate-900">WhatsApp:</span>{' '}
                    <span className="font-mono tabular-nums">{p.whatsapp}</span>
                  </div>
                )}
                {p.email && (
                  <div className="break-all">
                    <span className="font-bold text-slate-900">{isUrdu ? 'ای میل:' : 'Email:'}</span>{' '}
                    <span className="font-mono">{p.email}</span>
                  </div>
                )}
                {p.address && (
                  <div>
                    <span className="font-bold text-slate-900">{isUrdu ? 'پتہ:' : 'Address:'}</span>{' '}
                    {p.address}
                    {(p.city || p.country) && `, ${[p.city, p.country].filter(Boolean).join(', ')}`}
                  </div>
                )}
              </div>
            </div>

            {/* Personal Bio-Data */}
            <div className="space-y-1.5 cv-entry-item">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 border-b border-emerald-900/30 pb-1">
                {isUrdu ? 'ذاتی کوائف' : 'Personal Bio-Data'}
              </h3>
              <div className="space-y-1 text-xs text-slate-700">
                {p.show_father_name && p.father_name && (
                  <div>
                    <span className="font-bold text-slate-900">{isUrdu ? 'ولدیت:' : "Father's Name:"}</span>{' '}
                    {p.father_name}
                  </div>
                )}
                {p.show_cnic && p.cnic && (
                  <div>
                    <span className="font-bold text-slate-900">{isUrdu ? 'شناختی کارڈ:' : 'CNIC:'}</span>{' '}
                    <span className="font-mono font-semibold tabular-nums">{p.cnic}</span>
                  </div>
                )}
                {p.show_dob && p.dob && (
                  <div>
                    <span className="font-bold text-slate-900">{isUrdu ? 'تاریخ پیدائش:' : 'DOB:'}</span>{' '}
                    <span className="font-mono tabular-nums">{p.dob}</span>
                  </div>
                )}
                {p.show_marital_status && p.marital_status && (
                  <div>
                    <span className="font-bold text-slate-900">{isUrdu ? 'ازدواجی حیثیت:' : 'Marital:'}</span>{' '}
                    {p.marital_status}
                  </div>
                )}
                {p.show_nationality && p.nationality && (
                  <div>
                    <span className="font-bold text-slate-900">{isUrdu ? 'قومیت / ڈومیسائل:' : 'Domicile:'}</span>{' '}
                    {p.nationality}
                  </div>
                )}
                {p.gender && (
                  <div>
                    <span className="font-bold text-slate-900">{isUrdu ? 'جنس:' : 'Gender:'}</span>{' '}
                    {p.gender}
                  </div>
                )}
                {p.driving_licence && (
                  <div>
                    <span className="font-bold text-slate-900">{isUrdu ? 'ڈرائیونگ لائسنس:' : 'Licence:'}</span>{' '}
                    {p.driving_licence}
                  </div>
                )}
              </div>
            </div>

            {/* Key Skills */}
            {resume.skills && resume.skills.length > 0 && (
              <div className="space-y-1.5 cv-entry-item">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 border-b border-emerald-900/30 pb-1">
                  {isUrdu ? 'مہارتیں' : 'Key Skills'}
                </h3>
                <ul className="space-y-1 text-xs text-slate-800">
                  {resume.skills.map((s) => (
                    <li key={s.id} className="flex items-center gap-1.5">
                      <span className="text-amber-600 font-bold" aria-hidden="true">▪</span>
                      <span>{s.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Languages */}
            {p.show_languages && resume.languages && resume.languages.length > 0 && (
              <div className="space-y-1.5 cv-entry-item">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 border-b border-emerald-900/30 pb-1">
                  {isUrdu ? 'زبانیں' : 'Languages'}
                </h3>
                <div className="space-y-1 text-xs">
                  {resume.languages.map((l) => (
                    <div key={l.id} className="flex justify-between gap-2 text-slate-800">
                      <span className="font-semibold">{l.language}</span>
                      <span className="text-slate-600 font-mono text-[10.5px]">{l.proficiency}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Main Column */}
          <main className="md:col-span-8 print:col-span-8 space-y-5">
            {p.summary_or_objective && (
              <section className="space-y-1.5 cv-entry-item">
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-900 border-b-2 border-emerald-900 pb-1 cv-section-header">
                  {isUrdu ? 'پیشہ ورانہ مقصد' : 'Career Objective'}
                </h2>
                <p className="text-slate-800 leading-relaxed text-justify">
                  {p.summary_or_objective}
                </p>
              </section>
            )}

            {resume.education && resume.education.length > 0 && (
              <section className="space-y-2">
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-900 border-b-2 border-emerald-900 pb-1 cv-section-header">
                  {isUrdu ? 'تعلیمی قابلیت' : 'Academic Qualifications'}
                </h2>
                <table className="w-full text-xs border border-slate-300 border-collapse">
                  <thead className="bg-emerald-950/8 text-emerald-950 font-bold">
                    <tr>
                      <th className="p-1.5 border border-slate-300 text-start">
                        {isUrdu ? 'ڈگری' : 'Degree'}
                      </th>
                      <th className="p-1.5 border border-slate-300 text-start">
                        {isUrdu ? 'ادارہ / بورڈ' : 'Institution'}
                      </th>
                      <th className="p-1.5 border border-slate-300 text-center">
                        {isUrdu ? 'سال' : 'Year'}
                      </th>
                      <th className="p-1.5 border border-slate-300 text-center">
                        {isUrdu ? 'گریڈ' : 'Grade'}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {resume.education.map((edu) => (
                      <tr key={edu.id}>
                        <td className="p-1.5 border border-slate-300 font-bold text-slate-900">
                          {edu.degree}
                        </td>
                        <td className="p-1.5 border border-slate-300 text-slate-700">
                          {edu.institution}
                        </td>
                        <td className="p-1.5 border border-slate-300 text-center font-mono tabular-nums">
                          {edu.end_year}
                        </td>
                        <td className="p-1.5 border border-slate-300 text-center font-bold text-emerald-900">
                          {edu.grade_or_gpa || '1st Div'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {resume.experience && resume.experience.length > 0 && (
              <section className="space-y-2.5">
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-900 border-b-2 border-emerald-900 pb-1 cv-section-header">
                  {isUrdu ? 'پیشہ ورانہ تجربہ' : 'Work Experience'}
                </h2>
                <div className="space-y-3">
                  {resume.experience.map((exp) => (
                    <div
                      key={exp.id}
                      className="pb-2.5 border-b border-slate-200 last:border-b-0 last:pb-0 space-y-1 cv-entry-item"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                        <div>
                          <span className="font-bold text-slate-950 text-sm">{exp.job_title}</span>
                          <span className="text-emerald-900 font-semibold text-xs">
                            {' '}— {exp.company}
                            {exp.city ? `, ${exp.city}` : ''}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono font-semibold text-slate-600 tabular-nums shrink-0">
                          {exp.start_date} –{' '}
                          {exp.is_current ? (isUrdu ? 'تاحال' : 'Present') : exp.end_date}
                        </span>
                      </div>
                      {exp.description && (
                        <p className="text-slate-700 text-xs">{exp.description}</p>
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

            {p.show_certificates && resume.certificates && resume.certificates.length > 0 && (
              <section className="space-y-1.5 cv-entry-item">
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-900 border-b-2 border-emerald-900 pb-1 cv-section-header">
                  {isUrdu ? 'اسناد و کورسز' : 'Certifications & Trainings'}
                </h2>
                <div className="space-y-1 text-xs text-slate-800">
                  {resume.certificates.map((c) => (
                    <div key={c.id} className="flex justify-between gap-2 cv-entry-item">
                      <span>
                        <strong className="text-slate-950">{c.title}</strong>
                        {c.issuer ? ` — ${c.issuer}` : ''}
                      </span>
                      {c.year && <span className="font-mono text-slate-500 tabular-nums">{c.year}</span>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {p.show_references && resume.references && resume.references.length > 0 && (
              <section className="space-y-1.5 cv-entry-item">
                <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-900 border-b-2 border-emerald-900 pb-1 cv-section-header">
                  {isUrdu ? 'حوالہ جات' : 'References'}
                </h2>
                <div className="space-y-1 text-xs text-slate-700">
                  {resume.references.map((r) => (
                    <div key={r.id} className="cv-entry-item">
                      {r.is_upon_request ? (
                        <span className="italic">
                          {isUrdu ? 'بوقتِ ضرورت حوالے پیش کیے جائیں گے۔' : 'Will be furnished upon request.'}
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
  // DESIGN 3: FORMAL GOVERNMENT / GAZETTE DOSSIER (Official Bio-Data Table + Declaration)
  // ===========================================================================
  if (variant === 'design_3') {
    const bioRows: Array<{ label: string; value: string; mono?: boolean }> = [
      ...(p.show_father_name && p.father_name
        ? [{ label: isUrdu ? 'والد کا نام' : "Father's Name", value: p.father_name }]
        : []),
      ...(p.show_cnic && p.cnic
        ? [{ label: isUrdu ? 'قومی شناختی کارڈ نمبر' : 'CNIC Number', value: p.cnic, mono: true }]
        : []),
      ...(p.show_dob && p.dob
        ? [{ label: isUrdu ? 'تاریخِ پیدائش' : 'Date of Birth', value: p.dob, mono: true }]
        : []),
      ...(p.show_marital_status && p.marital_status
        ? [{ label: isUrdu ? 'ازدواجی حیثیت' : 'Marital Status', value: p.marital_status }]
        : []),
      ...(p.show_nationality && p.nationality
        ? [{ label: isUrdu ? 'قومیت / ڈومیسائل' : 'Nationality / Domicile', value: p.nationality }]
        : []),
      ...(p.gender ? [{ label: isUrdu ? 'جنس' : 'Gender', value: p.gender }] : []),
      ...(p.mobile
        ? [{ label: isUrdu ? 'رابطہ نمبر' : 'Contact / Mobile', value: p.mobile, mono: true }]
        : []),
      ...(p.email ? [{ label: isUrdu ? 'ای میل ایڈریس' : 'Email Address', value: p.email, mono: true }] : []),
      ...(p.driving_licence
        ? [{ label: isUrdu ? 'ڈرائیونگ لائسنس' : 'Driving Licence', value: p.driving_licence }]
        : []),
      ...(p.address
        ? [
            {
              label: isUrdu ? 'مستقل / ڈاک کا پتہ' : 'Postal Address',
              value: [p.address, p.city, p.country].filter(Boolean).join(', '),
            },
          ]
        : []),
    ];

    return (
      <div
        className={`w-full bg-white text-slate-900 text-xs sm:text-[13px] leading-relaxed border-t-4 border-double border-slate-900 pt-4 ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Formal Centered Dossier Header with Corner Passport Photo */}
        <header className="relative pb-4 mb-4 border-b-2 border-slate-900 cv-entry-item">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex-1 text-center sm:text-start space-y-1">
              <div className="text-[11px] font-serif font-bold uppercase tracking-[0.2em] text-slate-600">
                {isUrdu ? 'باضابطہ کوائف نامہ برائے ملازمت' : 'FORMAL CURRICULUM VITAE / BIO-DATA'}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-serif text-slate-950 tracking-wide">
                {p.full_name || (isUrdu ? 'آپ کا مکمل نام' : 'Your Full Name')}
              </h1>
              {p.job_title && (
                <p className="text-sm font-semibold text-slate-700">{p.job_title}</p>
              )}
            </div>

            {p.show_photo && p.photo_url && (
              <div className="shrink-0 border-2 border-slate-800 p-1 bg-white">
                <img
                  src={p.photo_url}
                  alt={p.full_name || 'Passport Photo'}
                  className="w-24 h-28 object-cover block"
                />
              </div>
            )}
          </div>
        </header>

        <div className="space-y-4">
          {/* 1. Objective */}
          {p.summary_or_objective && (
            <section className="space-y-1 cv-entry-item">
              <h2 className="text-xs font-bold uppercase tracking-wider font-serif text-slate-950 border-b border-slate-900 pb-0.5 cv-section-header">
                {isUrdu ? '۱۔ پیشہ ورانہ مقصد' : '1. Career Objective'}
              </h2>
              <p className="text-slate-800 text-justify leading-relaxed pt-1">
                {p.summary_or_objective}
              </p>
            </section>
          )}

          {/* 2. Official Bordered Bio-Data Table */}
          {bioRows.length > 0 && (
            <section className="space-y-1.5 cv-entry-item">
              <h2 className="text-xs font-bold uppercase tracking-wider font-serif text-slate-950 border-b border-slate-900 pb-0.5 cv-section-header">
                {isUrdu ? '۲۔ ذاتی و شناختی کوائف' : '2. Personal Particulars'}
              </h2>
              <table className="w-full text-xs border border-slate-400 border-collapse">
                <tbody>
                  {bioRows.map((row, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-slate-50/70' : 'bg-white'}>
                      <td className="w-1/3 p-1.5 font-bold text-slate-900 border border-slate-300">
                        {row.label}
                      </td>
                      <td
                        className={`p-1.5 text-slate-800 border border-slate-300 ${
                          row.mono ? 'font-mono tabular-nums' : ''
                        }`}
                      >
                        {row.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* 3. Academic Record Grid */}
          {resume.education && resume.education.length > 0 && (
            <section className="space-y-1.5">
              <h2 className="text-xs font-bold uppercase tracking-wider font-serif text-slate-950 border-b border-slate-900 pb-0.5 cv-section-header">
                {isUrdu ? '۳۔ تعلیمی ریکارڈ' : '3. Academic Qualifications'}
              </h2>
              <table className="w-full text-xs border border-slate-400 border-collapse">
                <thead className="bg-slate-100 text-slate-900 font-bold">
                  <tr>
                    <th className="p-1.5 border border-slate-400 text-start">
                      {isUrdu ? 'ڈگری / امتحان' : 'Degree / Exam'}
                    </th>
                    <th className="p-1.5 border border-slate-400 text-start">
                      {isUrdu ? 'بورڈ / یونیورسٹی' : 'Board / University'}
                    </th>
                    <th className="p-1.5 border border-slate-400 text-center">
                      {isUrdu ? 'سال' : 'Year'}
                    </th>
                    <th className="p-1.5 border border-slate-400 text-center">
                      {isUrdu ? 'ڈویژن / گریڈ' : 'Division / Grade'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {resume.education.map((edu) => (
                    <tr key={edu.id}>
                      <td className="p-1.5 border border-slate-300 font-bold text-slate-900">
                        {edu.degree}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-slate-700">
                        {edu.institution}
                        {edu.city ? `, ${edu.city}` : ''}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-center font-mono tabular-nums">
                        {edu.end_year}
                      </td>
                      <td className="p-1.5 border border-slate-300 text-center font-semibold">
                        {edu.grade_or_gpa || '1st Division'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* 4. Work Experience */}
          {resume.experience && resume.experience.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider font-serif text-slate-950 border-b border-slate-900 pb-0.5 cv-section-header">
                {isUrdu ? '۴۔ ملازمت و عملی تجربہ' : '4. Service & Work Experience'}
              </h2>
              <div className="space-y-2.5">
                {resume.experience.map((exp, idx) => (
                  <div key={exp.id} className="space-y-0.5 cv-entry-item">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <div>
                        <span className="font-mono font-bold text-slate-600 me-1.5">
                          ({idx + 1})
                        </span>
                        <span className="font-bold text-slate-950">{exp.job_title}</span>
                        <span className="text-slate-700">
                          {' '}— {exp.company}
                          {exp.city ? `, ${exp.city}` : ''}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-700 tabular-nums shrink-0">
                        {exp.start_date} –{' '}
                        {exp.is_current ? (isUrdu ? 'تاحال' : 'Till Date') : exp.end_date}
                      </span>
                    </div>
                    {exp.description && (
                      <p className="text-slate-700 text-xs">{exp.description}</p>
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

          {/* 5. Skills, Languages & Certificates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {resume.skills && resume.skills.length > 0 && (
              <section className="space-y-1 cv-entry-item">
                <h2 className="text-xs font-bold uppercase tracking-wider font-serif text-slate-950 border-b border-slate-900 pb-0.5 cv-section-header">
                  {isUrdu ? '۵۔ پیشہ ورانہ مہارتیں' : '5. Professional Skills'}
                </h2>
                <p className="text-xs text-slate-800 pt-1 leading-relaxed">
                  {resume.skills.map((s) => s.name).join(', ')}
                </p>
              </section>
            )}

            {p.show_languages && resume.languages && resume.languages.length > 0 && (
              <section className="space-y-1 cv-entry-item">
                <h2 className="text-xs font-bold uppercase tracking-wider font-serif text-slate-950 border-b border-slate-900 pb-0.5 cv-section-header">
                  {isUrdu ? '۶۔ زبانیں' : '6. Languages Known'}
                </h2>
                <p className="text-xs text-slate-800 pt-1 leading-relaxed">
                  {resume.languages.map((l) => `${l.language} (${l.proficiency})`).join(', ')}
                </p>
              </section>
            )}
          </div>

          {p.show_certificates && resume.certificates && resume.certificates.length > 0 && (
            <section className="space-y-1 cv-entry-item">
              <h2 className="text-xs font-bold uppercase tracking-wider font-serif text-slate-950 border-b border-slate-900 pb-0.5 cv-section-header">
                {isUrdu ? '۷۔ اسناد و کورسز' : '7. Courses & Certifications'}
              </h2>
              <ul className="list-disc pl-5 rtl:pr-5 rtl:pl-0 space-y-0.5 text-xs text-slate-800 pt-1">
                {resume.certificates.map((c) => (
                  <li key={c.id} className="cv-entry-item">
                    <strong>{c.title}</strong>
                    {c.issuer ? ` — ${c.issuer}` : ''}
                    {c.year ? ` (${c.year})` : ''}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {p.show_references && resume.references && resume.references.length > 0 && (
            <section className="space-y-1 cv-entry-item">
              <h2 className="text-xs font-bold uppercase tracking-wider font-serif text-slate-950 border-b border-slate-900 pb-0.5 cv-section-header">
                {isUrdu ? '۸۔ حوالہ جات' : '8. References'}
              </h2>
              <div className="space-y-1 text-xs text-slate-700 pt-1">
                {resume.references.map((r) => (
                  <div key={r.id} className="cv-entry-item">
                    {r.is_upon_request ? (
                      <span className="italic">
                        {isUrdu ? 'بوقتِ ضرورت حوالے پیش کیے جائیں گے۔' : 'Will be furnished upon request.'}
                      </span>
                    ) : (
                      <div>
                        <strong className="text-slate-900">{r.name}</strong>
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

          {/* Formal Declaration & Signature Footer */}
          <section className="pt-3 mt-2 border-t border-slate-400 space-y-4 cv-entry-item">
            <p className="text-[11px] text-slate-700 italic">
              {isUrdu
                ? 'اقرار نامہ: میں تصدیق کرتا/کرتی ہوں کہ مندرجہ بالا تمام کوائف میرے علم اور یقین کے مطابق بالکل درست اور سچ پر مبنی ہیں۔'
                : 'Declaration: I hereby solemnly declare that all information furnished above is true, complete, and correct to the best of my knowledge and belief.'}
            </p>
            <div className="flex items-end justify-between text-xs pt-3">
              <div className="text-slate-600">
                <span>{isUrdu ? 'تاریخ:' : 'Date:'}</span> ___________________
              </div>
              <div className="text-center">
                <div className="border-t border-slate-800 px-8 pt-1 font-bold text-slate-900">
                  {p.full_name || (isUrdu ? 'دستخط امیدوار' : 'Applicant Signature')}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // DESIGN 1 (DEFAULT): OFFICIAL EMERALD FRAME
  // ===========================================================================
  return (
    <div
      className={`w-full bg-white text-slate-900 text-xs sm:text-[13px] leading-relaxed ${
        isUrdu ? 'font-urdu' : 'font-sans'
      }`}
    >
      {/* 1. Pakistani Executive Header with Official Frame */}
      <div className="border-b-2 border-emerald-900 pb-4 mb-4 cv-entry-item">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1 flex-1">
            <div className="text-[10px] font-mono font-bold text-emerald-800 uppercase tracking-widest">
              {isUrdu ? 'پیشہ ورانہ کوائف نامہ' : 'CURRICULUM VITAE'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-slate-950 uppercase tracking-wide">
              {p.full_name || (isUrdu ? 'آپ کا مکمل نام' : 'Your Full Name')}
            </h1>
            {p.job_title && (
              <p className="text-sm sm:text-base font-semibold text-emerald-900">
                {p.job_title}
              </p>
            )}

            {/* Direct Contact Block */}
            <div className="text-xs text-slate-700 space-y-0.5 pt-2">
              {p.mobile && (
                <div>
                  <span className="font-bold text-slate-900">
                    {isUrdu ? 'رابطہ نمبر:' : 'Contact / Cell:'}
                  </span>{' '}
                  <span className="font-mono tabular-nums">{p.mobile}</span>
                  {p.whatsapp && p.whatsapp !== p.mobile && (
                    <span className="font-mono text-slate-600 tabular-nums"> (WhatsApp: {p.whatsapp})</span>
                  )}
                </div>
              )}
              {p.email && (
                <div>
                  <span className="font-bold text-slate-900">
                    {isUrdu ? 'ای میل ایڈریس:' : 'Email Address:'}
                  </span>{' '}
                  <span className="font-mono">{p.email}</span>
                </div>
              )}
              {p.address && (
                <div>
                  <span className="font-bold text-slate-900">
                    {isUrdu ? 'مستقل / ڈاک کا پتہ:' : 'Postal Address:'}
                  </span>{' '}
                  <span>{p.address}</span>
                  {(p.city || p.country) && (
                    <span>, {[p.city, p.country].filter(Boolean).join(', ')}</span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Official Passport Photograph Frame */}
          {p.show_photo && p.photo_url && (
            <div className="shrink-0 self-center sm:self-start">
              <div className="p-1 bg-white border-2 border-emerald-900 rounded shadow-sm">
                <img
                  src={p.photo_url}
                  alt={p.full_name || 'Passport Photo'}
                  className="w-24 h-30 sm:w-28 sm:h-34 object-cover rounded"
                />
              </div>
              <div className="text-[9px] text-center text-slate-500 font-mono mt-0.5 uppercase tracking-wider">
                Passport Photo
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {/* 2. PERSONAL PARTICULARS (ذاتی کوائف) - Standard Pakistani Format */}
        <section className="space-y-1.5 cv-entry-item">
          <div className="bg-emerald-950 text-white px-3 py-1 rounded flex items-center justify-between cv-section-header">
            <h2 className="text-xs font-bold uppercase tracking-wider font-serif">
              {isUrdu ? 'ذاتی کوائف (Personal Particulars)' : 'Personal Particulars / Bio-Data'}
            </h2>
            <span className="text-[10px] text-emerald-300 font-mono">CONFIDENTIAL</span>
          </div>

          <div className="p-2.5 rounded bg-slate-50/80 border border-slate-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-1.5 text-xs text-slate-800">
              {p.show_father_name && p.father_name && (
                <div>
                  <span className="font-bold text-slate-950">
                    {isUrdu ? 'ولدیت:' : "Father's Name:"}
                  </span>{' '}
                  <span>{p.father_name}</span>
                </div>
              )}
              {p.show_cnic && p.cnic && (
                <div>
                  <span className="font-bold text-slate-950">
                    {isUrdu ? 'شناختی کارڈ نمبر:' : 'CNIC No:'}
                  </span>{' '}
                  <span className="font-mono font-semibold tabular-nums">{p.cnic}</span>
                </div>
              )}
              {p.show_dob && p.dob && (
                <div>
                  <span className="font-bold text-slate-950">
                    {isUrdu ? 'تاریخِ پیدائش:' : 'Date of Birth:'}
                  </span>{' '}
                  <span className="font-mono tabular-nums">{p.dob}</span>
                </div>
              )}
              {p.show_marital_status && p.marital_status && (
                <div>
                  <span className="font-bold text-slate-950">
                    {isUrdu ? 'ازدواجی حیثیت:' : 'Marital Status:'}
                  </span>{' '}
                  <span>{p.marital_status}</span>
                </div>
              )}
              {p.show_nationality && p.nationality && (
                <div>
                  <span className="font-bold text-slate-950">
                    {isUrdu ? 'قومیت / ڈومیسائل:' : 'Nationality / Domicile:'}
                  </span>{' '}
                  <span>{p.nationality}</span>
                </div>
              )}
              {p.gender && (
                <div>
                  <span className="font-bold text-slate-950">
                    {isUrdu ? 'جنس:' : 'Gender:'}
                  </span>{' '}
                  <span>{p.gender}</span>
                </div>
              )}
              {p.driving_licence && (
                <div className="sm:col-span-2">
                  <span className="font-bold text-slate-950">
                    {isUrdu ? 'ڈرائیونگ لائسنس:' : 'Driving Licence:'}
                  </span>{' '}
                  <span>{p.driving_licence}</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. CAREER OBJECTIVE */}
        {p.summary_or_objective && (
          <section className="space-y-1.5 cv-entry-item">
            <div className="bg-emerald-950 text-white px-3 py-1 rounded cv-section-header">
              <h2 className="text-xs font-bold uppercase tracking-wider font-serif">
                {isUrdu ? 'پیشہ ورانہ مقصد (Career Objective)' : 'Career Objective'}
              </h2>
            </div>
            <p className="p-2 text-slate-800 leading-relaxed text-justify bg-white">
              {p.summary_or_objective}
            </p>
          </section>
        )}

        {/* 4. ACADEMIC QUALIFICATIONS */}
        {resume.education && resume.education.length > 0 && (
          <section className="space-y-1.5">
            <div className="bg-emerald-950 text-white px-3 py-1 rounded flex items-center justify-between cv-section-header">
              <h2 className="text-xs font-bold uppercase tracking-wider font-serif">
                {isUrdu ? 'تعلیمی قابلیت (Academic Record)' : 'Academic Qualifications'}
              </h2>
              <span className="text-[10px] text-emerald-300 font-mono">CHRONOLOGICAL</span>
            </div>

            <div className="overflow-x-auto print:overflow-visible border border-slate-300 rounded shadow-xs">
              <table className="w-full text-left rtl:text-right text-xs">
                <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                  <tr>
                    <th className="p-2 border-r rtl:border-r-0 rtl:border-l border-slate-300">
                      {isUrdu ? 'ڈگری / امتحان' : 'Degree / Examination'}
                    </th>
                    <th className="p-2 border-r rtl:border-r-0 rtl:border-l border-slate-300">
                      {isUrdu ? 'بورڈ / یونیورسٹی' : 'Board / University'}
                    </th>
                    <th className="p-2 border-r rtl:border-r-0 rtl:border-l border-slate-300 text-center">
                      {isUrdu ? 'سال' : 'Passing Year'}
                    </th>
                    <th className="p-2 text-center">
                      {isUrdu ? 'ڈویژن / گریڈ' : 'Division / Grade'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300 bg-white">
                  {resume.education.map((edu) => (
                    <tr key={edu.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-2 font-bold text-slate-900 border-r rtl:border-r-0 rtl:border-l border-slate-300">
                        {edu.degree}
                        {edu.description && (
                          <span className="block text-[11px] font-normal text-slate-500">
                            {edu.description}
                          </span>
                        )}
                      </td>
                      <td className="p-2 text-slate-700 border-r rtl:border-r-0 rtl:border-l border-slate-300">
                        {edu.institution}
                        {edu.city ? `, ${edu.city}` : ''}
                      </td>
                      <td className="p-2 text-center text-slate-700 font-mono tabular-nums border-r rtl:border-r-0 rtl:border-l border-slate-300">
                        {edu.end_year}
                      </td>
                      <td className="p-2 text-center text-emerald-900 font-bold">
                        {edu.grade_or_gpa || '1st Division'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* 5. PROFESSIONAL WORK EXPERIENCE */}
        {resume.experience && resume.experience.length > 0 && (
          <section className="space-y-2">
            <div className="bg-emerald-950 text-white px-3 py-1 rounded cv-section-header">
              <h2 className="text-xs font-bold uppercase tracking-wider font-serif">
                {isUrdu ? 'پیشہ ورانہ تجربہ (Work Experience)' : 'Professional Work Experience'}
              </h2>
            </div>
            <div className="space-y-3 p-1">
              {resume.experience.map((exp) => (
                <div
                  key={exp.id}
                  className="p-2.5 rounded bg-slate-50/70 border border-slate-200 space-y-1 cv-entry-item"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div>
                      <span className="font-bold text-slate-950 text-sm">{exp.job_title}</span>
                      <span className="text-emerald-900 font-semibold text-xs">
                        {' '}— {exp.company}
                        {exp.city ? `, ${exp.city}` : ''}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-700 font-semibold shrink-0 tabular-nums">
                      {exp.start_date} to{' '}
                      {exp.is_current ? (isUrdu ? 'تاحال' : 'Till Date') : exp.end_date}
                    </span>
                  </div>

                  {exp.description && (
                    <p className="text-slate-700 text-xs leading-normal">{exp.description}</p>
                  )}

                  {exp.responsibilities && exp.responsibilities.length > 0 && (
                    <ul className="list-disc pl-5 rtl:pr-5 rtl:pl-0 space-y-0.5 text-slate-700 text-xs mt-1">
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

        {/* 6. SKILLS & LANGUAGES */}
        <div className="grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 gap-4">
          {resume.skills && resume.skills.length > 0 && (
            <section className="space-y-1.5 cv-entry-item">
              <div className="bg-emerald-950 text-white px-3 py-1 rounded cv-section-header">
                <h2 className="text-xs font-bold uppercase tracking-wider font-serif">
                  {isUrdu ? 'مہارتیں و کمپیوٹر قابلیت' : 'Key Skills & Proficiencies'}
                </h2>
              </div>
              <div className="p-2.5 rounded bg-slate-50/70 border border-slate-200">
                <p className="text-slate-800 text-xs leading-relaxed">
                  {resume.skills.map((s) => s.name).join(' • ')}
                </p>
              </div>
            </section>
          )}

          {p.show_languages && resume.languages && resume.languages.length > 0 && (
            <section className="space-y-1.5 cv-entry-item">
              <div className="bg-emerald-950 text-white px-3 py-1 rounded cv-section-header">
                <h2 className="text-xs font-bold uppercase tracking-wider font-serif">
                  {isUrdu ? 'زبانیں (Languages)' : 'Languages Known'}
                </h2>
              </div>
              <div className="p-2.5 rounded bg-slate-50/70 border border-slate-200">
                <div className="space-y-1 text-xs">
                  {resume.languages.map((l) => (
                    <div key={l.id} className="flex justify-between items-center text-slate-800">
                      <span className="font-semibold">{l.language}</span>
                      <span className="text-slate-600 font-mono text-[11px]">{l.proficiency}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* 7. CERTIFICATIONS */}
        {p.show_certificates && resume.certificates && resume.certificates.length > 0 && (
          <section className="space-y-1.5 cv-entry-item">
            <div className="bg-emerald-950 text-white px-3 py-1 rounded cv-section-header">
              <h2 className="text-xs font-bold uppercase tracking-wider font-serif">
                {isUrdu ? 'اسناد و کورسز (Certifications)' : 'Trainings & Certifications'}
              </h2>
            </div>
            <div className="p-2.5 rounded bg-slate-50/70 border border-slate-200 space-y-1 text-xs text-slate-800">
              {resume.certificates.map((c) => (
                <div key={c.id} className="flex justify-between items-baseline cv-entry-item">
                  <div>
                    <span className="font-bold text-slate-950">{c.title}</span>
                    {c.issuer ? <span className="text-slate-600"> — {c.issuer}</span> : ''}
                  </div>
                  {c.year && <span className="font-mono text-slate-500 tabular-nums">{c.year}</span>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 8. REFERENCES */}
        {p.show_references && resume.references && resume.references.length > 0 && (
          <section className="space-y-1.5 cv-entry-item">
            <div className="bg-emerald-950 text-white px-3 py-1 rounded cv-section-header">
              <h2 className="text-xs font-bold uppercase tracking-wider font-serif">
                {isUrdu ? 'حوالہ جات (References)' : 'References'}
              </h2>
            </div>
            <div className="p-2.5 rounded bg-slate-50/70 border border-slate-200 text-xs text-slate-700">
              {resume.references.map((r) => (
                <div key={r.id} className="cv-entry-item">
                  {r.is_upon_request ? (
                    <span className="italic">
                      {isUrdu
                        ? 'بوقتِ ضرورت حوالے پیش کیے جائیں گے۔'
                        : 'Will be furnished upon request.'}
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
