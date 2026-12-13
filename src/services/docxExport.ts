import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Packer,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
} from 'docx';
import { ResumeData, User, VendorGeneratedDocument } from '../types';
import type { ExecutionMediaMap, ExecutionSlotMedia } from '../utils/legalPdfExport';
import { formatSlotNameAndFather } from '../utils/executionSlots';

/**
 * Generates a clean, professionally styled Microsoft Word (.docx) document
 * from ResumeData for ATS, Europass, or Pakistan Normal CV.
 */
export async function generateDocxBlob(resume: ResumeData): Promise<Blob> {
  const isUrdu = resume.language === 'ur';
  const { personal, education, experience, skills, languages, certificates, references } = resume;

  const children: (Paragraph | Table)[] = [];

  // Helper for Section Heading
  const createSectionHeading = (titleEn: string, titleUr: string) => {
    const title = isUrdu ? titleUr : titleEn;
    return new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 240, after: 120 },
      border: {
        bottom: {
          color: resume.type === 'europass' ? '003399' : '333333',
          space: 4,
          style: BorderStyle.SINGLE,
          size: 12,
        },
      },
      children: [
        new TextRun({
          text: title.toUpperCase(),
          bold: true,
          size: 24, // 12pt
          color: resume.type === 'europass' ? '003399' : '1a1a1a',
          font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
        }),
      ],
    });
  };

  // 1. Header: Name & Job Title
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: personal.full_name || 'Your Full Name',
          bold: true,
          size: 36, // 18pt
          color: resume.type === 'europass' ? '003399' : '111827',
          font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
        }),
      ],
    })
  );

  if (personal.job_title) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 140 },
        children: [
          new TextRun({
            text: personal.job_title,
            size: 24, // 12pt
            italics: true,
            color: '4B5563',
            font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
          }),
        ],
      })
    );
  }

  // 2. Contact Details Line
  const contactParts: string[] = [];
  if (personal.email) contactParts.push(personal.email);
  if (personal.mobile) contactParts.push(personal.mobile);
  if (personal.whatsapp) contactParts.push(`WhatsApp: ${personal.whatsapp}`);
  if (personal.city || personal.country) {
    contactParts.push([personal.city, personal.country].filter(Boolean).join(', '));
  }
  if (personal.address) contactParts.push(personal.address);

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: contactParts.join('  |  '),
          size: 19, // ~9.5pt
          color: '374151',
          font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
        }),
      ],
    })
  );

  // 3. Pakistan Normal CV Personal Particulars
  if (resume.type === 'pakistan_normal') {
    const personalItems: string[] = [];
    if (personal.show_father_name && personal.father_name) {
      personalItems.push(`${isUrdu ? 'ولدیت:' : "Father's Name:"} ${personal.father_name}`);
    }
    if (personal.show_cnic && personal.cnic) {
      personalItems.push(`${isUrdu ? 'شناختی کارڈ:' : 'CNIC:'} ${personal.cnic}`);
    }
    if (personal.show_dob && personal.dob) {
      personalItems.push(`${isUrdu ? 'تاریخِ پیدائش:' : 'Date of Birth:'} ${personal.dob}`);
    }
    if (personal.show_marital_status && personal.marital_status) {
      personalItems.push(`${isUrdu ? 'ازدواجی حیثیت:' : 'Marital Status:'} ${personal.marital_status}`);
    }
    if (personal.show_nationality && personal.nationality) {
      personalItems.push(`${isUrdu ? 'قومیت:' : 'Nationality:'} ${personal.nationality}`);
    }

    if (personalItems.length > 0) {
      children.push(createSectionHeading('Personal Details', 'ذاتی معلومات'));
      personalItems.forEach((item) => {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            bullet: { level: 0 },
            children: [
              new TextRun({
                text: item,
                size: 20,
                font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
              }),
            ],
          })
        );
      });
    }
  }

  // 4. Professional Summary / Career Objective
  if (personal.summary_or_objective) {
    const headingEn = resume.type === 'pakistan_normal' ? 'Career Objective' : 'Professional Summary';
    const headingUr = resume.type === 'pakistan_normal' ? 'پیشہ ورانہ مقصد (Career Objective)' : 'پیشہ ورانہ خلاصہ (Summary)';
    children.push(createSectionHeading(headingEn, headingUr));
    children.push(
      new Paragraph({
        spacing: { after: 160 },
        children: [
          new TextRun({
            text: personal.summary_or_objective,
            size: 21,
            color: '1F2937',
            font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
          }),
        ],
      })
    );
  }

  // 5. Work Experience (Reverse Chronological)
  if (experience && experience.length > 0) {
    children.push(createSectionHeading('Work Experience', 'کام کا تجربہ (Experience)'));
    experience.forEach((exp) => {
      const dates = `${exp.start_date || ''} - ${exp.is_current ? (isUrdu ? 'حال' : 'Present') : exp.end_date || ''}`;
      const location = [exp.city, exp.country].filter(Boolean).join(', ');

      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({
              text: exp.job_title || 'Position Title',
              bold: true,
              size: 22,
              color: '111827',
              font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
            }),
            new TextRun({
              text: `  |  ${exp.company || 'Company'}`,
              italics: true,
              size: 21,
              color: '374151',
              font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
            }),
            new TextRun({
              text: `  (${dates}${location ? ` · ${location}` : ''})`,
              size: 19,
              color: '6B7280',
              font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
            }),
          ],
        })
      );

      if (exp.description) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: exp.description,
                size: 20,
                color: '374151',
                font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
              }),
            ],
          })
        );
      }

      if (exp.responsibilities && exp.responsibilities.length > 0) {
        exp.responsibilities.forEach((resp) => {
          if (resp && resp.trim()) {
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 30 },
                children: [
                  new TextRun({
                    text: resp.trim(),
                    size: 20,
                    color: '374151',
                    font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
                  }),
                ],
              })
            );
          }
        });
      }
    });
  }

  // 6. Education
  if (education && education.length > 0) {
    children.push(createSectionHeading('Education & Qualifications', 'تعلیمی قابلیت (Education)'));
    education.forEach((edu) => {
      const dates = `${edu.start_year || ''} - ${edu.is_current ? (isUrdu ? 'جاری' : 'Present') : edu.end_year || ''}`;

      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({
              text: edu.degree || 'Degree Title',
              bold: true,
              size: 22,
              color: '111827',
              font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
            }),
            new TextRun({
              text: `  |  ${edu.institution || 'University / Board'}`,
              italics: true,
              size: 21,
              color: '374151',
              font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
            }),
            new TextRun({
              text: `  (${dates})`,
              size: 19,
              color: '6B7280',
              font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
            }),
            edu.grade_or_gpa
              ? new TextRun({
                  text: `  [Grade: ${edu.grade_or_gpa}]`,
                  size: 19,
                  bold: true,
                  color: '059669',
                  font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
                })
              : new TextRun({ text: '' }),
          ],
        })
      );

      if (edu.description) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: edu.description,
                size: 20,
                color: '4B5563',
                font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
              }),
            ],
          })
        );
      }
    });
  }

  // 7. Skills
  if (skills && skills.length > 0) {
    children.push(createSectionHeading('Key Skills', 'مہارتیں (Key Skills)'));
    const skillList = skills.map((s) => s.name + (s.level ? ` (${s.level})` : '')).join('  •  ');
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: skillList,
            size: 21,
            color: '1F2937',
            font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
          }),
        ],
      })
    );
  }

  // 8. Languages
  if (personal.show_languages && languages && languages.length > 0) {
    children.push(createSectionHeading('Languages', 'زبانیں (Languages)'));
    const langList = languages.map((l) => `${l.language}: ${l.proficiency}`).join('  |  ');
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: langList,
            size: 21,
            color: '1F2937',
            font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
          }),
        ],
      })
    );
  }

  // 9. Certificates & Training
  if (personal.show_certificates && certificates && certificates.length > 0) {
    children.push(createSectionHeading('Certificates & Training', 'سرٹیفیکیٹس و ٹریننگ'));
    certificates.forEach((cert) => {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: cert.title,
              bold: true,
              size: 21,
              font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
            }),
            new TextRun({
              text: ` - ${cert.issuer} (${cert.year})`,
              size: 20,
              color: '4B5563',
              font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
            }),
          ],
        })
      );
    });
  }

  // 10. References
  if (personal.show_references) {
    children.push(createSectionHeading('References', 'حوالہ جات (References)'));
    if (!references || references.length === 0 || references.every((r) => r.is_upon_request)) {
      children.push(
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: isUrdu
                ? 'بوقتِ ضرورت حوالے پیش کر دیے جائیں گے۔ (Furnished upon request)'
                : 'Available and furnished upon request.',
              italics: true,
              size: 21,
              color: '4B5563',
              font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
            }),
          ],
        })
      );
    } else {
      references.forEach((ref) => {
        if (ref.is_upon_request) {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              children: [
                new TextRun({
                  text: 'References available upon request.',
                  italics: true,
                  size: 20,
                }),
              ],
            })
          );
        } else {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 40 },
              children: [
                new TextRun({ text: ref.name, bold: true, size: 21 }),
                new TextRun({
                  text: ` - ${[ref.designation, ref.organization].filter(Boolean).join(', ')}`,
                  size: 20,
                }),
                ref.phone || ref.email
                  ? new TextRun({
                      text: ` (${[ref.phone, ref.email].filter(Boolean).join(' | ')})`,
                      size: 19,
                      color: '6B7280',
                    })
                  : new TextRun({ text: '' }),
              ],
            })
          );
        }
      });
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720, // 0.5 inch
              bottom: 720,
              left: 720,
              right: 720,
            },
          },
        },
        children,
      },
    ],
  });

  return await Packer.toBlob(doc);
}

export interface ExportLegalDeedDocxInput {
  title: string;
  titleUr?: string;
  categoryName?: string;
  categoryNameUr?: string;
  subcategoryName?: string;
  subcategoryNameUr?: string;
  language: 'ur' | 'en';
  bodyText: string;
  isBilingualMode?: boolean;
  bilingualSecondaryText?: string;
  serialNumber?: string;
  issuedDate?: string;
  vendorName?: string;
  vendorCode?: string;
  businessName?: string;
  vendorMobile?: string;
  paperSize?: 'a4' | 'legal';
  showExecutionBoxes?: boolean;
  executionMedia?: ExecutionMediaMap;
  extraWitnesses?: ExecutionSlotMedia[];
  fileNameBase?: string;
}

const sanitizeDocxFilename = (raw: string): string =>
  (raw || 'Legal_Deed')
    .replace(/[^a-zA-Z0-9_\-\u0600-\u06FF\s]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 72) || 'Legal_Deed';

const buildBodyParagraphs = (text: string, isUrduScript: boolean): Paragraph[] => {
  const lines = (text || '').replace(/\r\n/g, '\n').split('\n');
  const paragraphs: Paragraph[] = [];
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      paragraphs.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          bidirectional: isUrduScript,
          children: [new TextRun({ text: '' })],
        })
      );
      continue;
    }
    const isHeadingLike =
      trimmed.length <= 75 &&
      (trimmed.endsWith(':') ||
        trimmed.endsWith('۔') ||
        trimmed === trimmed.toUpperCase() ||
        /^(CLAUSE|SECTION|ARTICLE|SCHEDULE|WITNESS|PARTY|مادہ|دفعہ|شق)\b/i.test(trimmed));

    paragraphs.push(
      new Paragraph({
        bidirectional: isUrduScript,
        alignment: isUrduScript ? AlignmentType.RIGHT : AlignmentType.JUSTIFIED,
        spacing: {
          before: isHeadingLike ? 120 : 40,
          after: 90,
          line: isUrduScript ? 360 : 280,
        },
        children: [
          new TextRun({
            text: trimmed,
            bold: isHeadingLike,
            size: isUrduScript ? 26 : 23, // 13pt Urdu / 11.5pt English
            color: '111827',
            font: isUrduScript ? 'Jameel Noori Nastaleeq' : 'Georgia',
            rightToLeft: isUrduScript,
          }),
        ],
      })
    );
  }
  return paragraphs;
};

/**
 * Generates an editable Microsoft Word (.docx) document for a drafted or archived legal deed.
 * Supports Urdu RTL, English LTR, side-by-side 2-column bilingual layout, and execution blocks.
 */
export async function generateLegalDeedDocxBlob(input: ExportLegalDeedDocxInput): Promise<Blob> {
  const isUrdu = input.language === 'ur';
  const children: (Paragraph | Table)[] = [];
  const issuedDate = input.issuedDate || new Date().toISOString().split('T')[0];

  // 1. Chamber / Practice Header
  const chamberTitle =
    input.businessName ||
    input.vendorName ||
    (isUrdu ? 'وثیقہ نویس چیمبر' : 'DEED WRITER LEGAL CHAMBER');

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      bidirectional: isUrdu,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: chamberTitle,
          bold: true,
          size: 30,
          color: '065F46',
          font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Georgia',
          rightToLeft: isUrdu,
        }),
      ],
    })
  );

  const subChamberParts = [
    input.vendorName && input.vendorName !== chamberTitle ? input.vendorName : '',
    input.vendorCode ? `Code: ${input.vendorCode}` : '',
    input.vendorMobile ? `Tel: ${input.vendorMobile}` : '',
  ].filter(Boolean);

  if (subChamberParts.length > 0) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: subChamberParts.join('  |  '),
            size: 18,
            color: '4B5563',
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  // 2. Metadata Bar (Serial, Category, Date)
  const metaTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F8FAFC' },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
              bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
              left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
            },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                children: [
                  new TextRun({
                    text: `SERIAL: ${input.serialNumber || 'PROVISIONAL DRAFT'}`,
                    bold: true,
                    size: 18,
                    color: '111827',
                    font: 'Consolas',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F8FAFC' },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
              bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
              left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
            },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    text: [
                      isUrdu ? input.categoryNameUr || input.categoryName : input.categoryName,
                      isUrdu ? input.subcategoryNameUr || input.subcategoryName : input.subcategoryName,
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'Legal Document',
                    size: 18,
                    color: '374151',
                    font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F8FAFC' },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
              bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' },
              left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
              right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
            },
            margins: { top: 80, bottom: 80, left: 120, right: 120 },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `Date: ${issuedDate}`,
                    size: 18,
                    color: '111827',
                    font: 'Consolas',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
  children.push(metaTable);

  // 3. Deed Title Banner
  const displayTitle = isUrdu ? input.titleUr || input.title : input.title;
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      bidirectional: isUrdu,
      spacing: { before: 220, after: 180 },
      border: {
        bottom: { style: BorderStyle.DOUBLE, size: 12, color: '0F172A', space: 6 },
      },
      children: [
        new TextRun({
          text: displayTitle,
          bold: true,
          size: isUrdu ? 34 : 30,
          color: '0F172A',
          font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Georgia',
          rightToLeft: isUrdu,
        }),
      ],
    })
  );

  // 4. Deed Body (Single Language or 2-Column Bilingual Table)
  if (input.isBilingualMode) {
    const englishText = !isUrdu
      ? input.bodyText
      : input.bilingualSecondaryText?.trim() || '[English counterpart not generated]';
    const urduText = isUrdu
      ? input.bodyText
      : input.bilingualSecondaryText?.trim() || '[اردو متن دستیاب نہیں]';

    const bilingualTable = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F1F5F9' },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.LEFT,
                  children: [
                    new TextRun({
                      text: 'ENGLISH VERSION',
                      bold: true,
                      size: 18,
                      color: '334155',
                      font: 'Calibri',
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F1F5F9' },
              margins: { top: 80, bottom: 80, left: 120, right: 120 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  bidirectional: true,
                  children: [
                    new TextRun({
                      text: 'اردو متن',
                      bold: true,
                      size: 20,
                      color: '334155',
                      font: 'Jameel Noori Nastaleeq',
                      rightToLeft: true,
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
        new TableRow({
          children: [
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              margins: { top: 120, bottom: 120, left: 120, right: 120 },
              children: buildBodyParagraphs(englishText, false),
            }),
            new TableCell({
              width: { size: 50, type: WidthType.PERCENTAGE },
              margins: { top: 120, bottom: 120, left: 120, right: 120 },
              children: buildBodyParagraphs(urduText, true),
            }),
          ],
        }),
      ],
    });
    children.push(bilingualTable);
  } else {
    children.push(...buildBodyParagraphs(input.bodyText, isUrdu));
  }

  // 5. Optional Execution Signature & Witness Table
  if (input.showExecutionBoxes) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        bidirectional: isUrdu,
        spacing: { before: 280, after: 120 },
        border: {
          top: { style: BorderStyle.SINGLE, size: 10, color: '0F172A', space: 6 },
        },
        children: [
          new TextRun({
            text: isUrdu
              ? 'فریقین و گواہان کے دستخط و نشانِ انگوٹھا'
              : 'EXECUTION BLOCK — PARTY SIGNATURES, THUMB IMPRESSIONS & WITNESSES',
            bold: true,
            size: 20,
            color: '0F172A',
            font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
            rightToLeft: isUrdu,
          }),
        ],
      })
    );

    const buildExecCell = (heading: string, slotData?: ExecutionSlotMedia) => {
      const formattedName = formatSlotNameAndFather(slotData, isUrdu);
      const cleanCnic = (slotData?.cnic || '').trim();
      return new TableCell({
        width: { size: 50, type: WidthType.PERCENTAGE },
        margins: { top: 120, bottom: 140, left: 140, right: 140 },
        borders: {
          top: { style: BorderStyle.SINGLE, size: 6, color: '475569' },
          bottom: { style: BorderStyle.SINGLE, size: 6, color: '475569' },
          left: { style: BorderStyle.SINGLE, size: 6, color: '475569' },
          right: { style: BorderStyle.SINGLE, size: 6, color: '475569' },
        },
        children: [
          new Paragraph({
            bidirectional: isUrdu,
            alignment: isUrdu ? AlignmentType.RIGHT : AlignmentType.LEFT,
            spacing: { after: 120 },
            children: [
              new TextRun({
                text: heading,
                bold: true,
                size: 20,
                font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
                rightToLeft: isUrdu,
              }),
            ],
          }),
          new Paragraph({
            bidirectional: isUrdu,
            alignment: isUrdu ? AlignmentType.RIGHT : AlignmentType.LEFT,
            spacing: { after: 70 },
            children: [
              new TextRun({
                text: isUrdu ? 'دستخط: ______________________' : 'Signature: ______________________',
                size: 18,
                color: '475569',
                font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
                rightToLeft: isUrdu,
              }),
            ],
          }),
          new Paragraph({
            bidirectional: isUrdu,
            alignment: isUrdu ? AlignmentType.RIGHT : AlignmentType.LEFT,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: formattedName
                  ? formattedName
                  : isUrdu
                  ? 'نام و ولدیت: ___________________'
                  : 'Name & S/O: ___________________',
                size: 18,
                color: formattedName ? '0F172A' : '475569',
                font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
                rightToLeft: isUrdu,
              }),
            ],
          }),
          new Paragraph({
            bidirectional: isUrdu,
            alignment: isUrdu ? AlignmentType.RIGHT : AlignmentType.LEFT,
            children: [
              new TextRun({
                text: isUrdu
                  ? `شناختی کارڈ: ${cleanCnic || '_____-_______-_'}`
                  : `CNIC: ${cleanCnic || '_____-_______-_'}`,
                size: 17,
                color: cleanCnic ? '0F172A' : '475569',
                font: isUrdu ? 'Jameel Noori Nastaleeq' : 'Calibri',
                rightToLeft: isUrdu,
              }),
            ],
          }),
        ],
      });
    };

    const execRows: TableRow[] = [
      new TableRow({
        children: [
          buildExecCell(
            input.executionMedia?.party1?.roleLabel || (isUrdu ? 'فریقِ اول / مقر' : 'First Party / Executant'),
            input.executionMedia?.party1
          ),
          buildExecCell(
            input.executionMedia?.party2?.roleLabel || (isUrdu ? 'فریقِ دوم / مقر لہ' : 'Second Party / Beneficiary'),
            input.executionMedia?.party2
          ),
        ],
      }),
      new TableRow({
        children: [
          buildExecCell(isUrdu ? 'گواہ نمبر 1' : 'Witness No. 1', input.executionMedia?.witness1),
          buildExecCell(isUrdu ? 'گواہ نمبر 2' : 'Witness No. 2', input.executionMedia?.witness2),
        ],
      }),
    ];

    const extras = input.extraWitnesses || [];
    for (let i = 0; i < extras.length; i += 2) {
      const wA = extras[i];
      const wB = extras[i + 1];
      const nA = i + 3;
      const nB = i + 4;
      execRows.push(
        new TableRow({
          children: [
            buildExecCell(isUrdu ? `گواہ نمبر ${nA}` : `Witness No. ${nA}`, wA),
            wB
              ? buildExecCell(isUrdu ? `گواہ نمبر ${nB}` : `Witness No. ${nB}`, wB)
              : new TableCell({
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  borders: {
                    top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                    bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                    left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                    right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
                  },
                  children: [new Paragraph({ children: [] })],
                }),
          ],
        })
      );
    }

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: execRows,
      })
    );
  }

  // 6. Footer Signature Line
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 260 },
      border: {
        top: { style: BorderStyle.DOTTED, size: 6, color: 'CBD5E1', space: 4 },
      },
      children: [
        new TextRun({
          text: `${chamberTitle}${input.serialNumber ? `  ·  Ref: ${input.serialNumber}` : ''}  ·  Editable Word Export`,
          size: 17,
          color: '64748B',
          font: 'Calibri',
        }),
      ],
    })
  );

  // Page size in twips: A4 = 11906 x 16838, Legal = 12240 x 20160
  const isLegal = input.paperSize === 'legal';
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: isLegal ? 12240 : 11906,
              height: isLegal ? 20160 : 16838,
            },
            margin: {
              top: 1080, // 0.75 in
              bottom: 960,
              left: 1080,
              right: 1080,
            },
          },
        },
        children,
      },
    ],
  });

  return await Packer.toBlob(doc);
}

export async function downloadLegalDeedDocx(input: ExportLegalDeedDocxInput): Promise<void> {
  const blob = await generateLegalDeedDocxBlob(input);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${sanitizeDocxFilename(input.fileNameBase || input.serialNumber || input.title)}.docx`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export async function exportVendorDocumentToDocx(
  doc: VendorGeneratedDocument,
  currentUser: User
): Promise<void> {
  const hasExecution = Boolean(
    doc.form_values?.__execution_media &&
      Object.keys(doc.form_values.__execution_media).length > 0
  );
  await downloadLegalDeedDocx({
    title: doc.form_title,
    titleUr: doc.form_title_ur,
    categoryName: doc.category_name,
    categoryNameUr: doc.category_name_ur,
    subcategoryName: doc.subcategory_name,
    subcategoryNameUr: doc.subcategory_name_ur,
    language: doc.language,
    bodyText: doc.final_rendered_text,
    serialNumber: doc.serial_number,
    issuedDate: doc.created_at.split('T')[0],
    vendorName: currentUser.full_name,
    vendorCode: currentUser.vendor_code,
    businessName: currentUser.business_name,
    vendorMobile: currentUser.mobile,
    showExecutionBoxes: hasExecution,
    fileNameBase: `${doc.serial_number}_${doc.form_title}`,
  });
}
