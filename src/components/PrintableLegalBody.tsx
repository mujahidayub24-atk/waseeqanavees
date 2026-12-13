import React, { useMemo } from 'react';

interface PrintableLegalBodyProps {
  text: string;
  isUrdu: boolean;
  className?: string;
  compact?: boolean;
}

type BlockKind = 'divider' | 'heading' | 'meta' | 'paragraph';

interface ParsedPrintBlock {
  kind: BlockKind;
  text: string;
}

const DIVIDER_RE = /^[=\-_─━═*•·\s]{4,}$/;

const HEADING_PREFIX_RE =
  /^(?:---.*---|===.*===|موضوع\s*[:：]|عنوان\s*[:：]|بخدمت\s*[:：]?|جناب\s+|محترم\s+|بعدالت\s+|درخواست\s+|بیان\s*حلفی|حلف\s*نامہ|اقرار\s*نامہ|معاہدہ\s+|شرائط\s+و\s+ضوابط|نوٹ\s*[:：]|تنبیہ\s*[:：]|فریق\s*(?:اول|دوم)|گواہان|SUBJECT\s*:|TO\s*:|FROM\s*:|REF(?:ERENCE)?\s*:|RE\s*:|IN THE COURT OF|BEFORE THE|WHEREAS\b|NOW THIS\b|TERMS AND CONDITIONS|SCHEDULE\b|VERIFICATION\b|DECLARATION\b|PRAYER\b|NOTE\s*:|DISCLAIMER\s*:)/i;

const META_KV_RE =
  /^(?:نام|ولدیت|زوجیت|شناختی کارڈ|پتہ|تاریخ|مورخہ|موبائل|فون|واٹس ایپ|ای میل|حیثیت|حوالہ نمبر|سیریل نمبر|موضع|تحصیل|ضلع|خسرہ|کھاتہ|کھیوٹ|رقبہ|انتقال|Name|Father|Husband|CNIC|Address|Date|Dated|Mobile|Phone|Email|Ref|Reference|Serial|Mauza|Tehsil|District|Khasra|Khata|Khewat|Area|Mutation|Applicant|Respondent|Deponent|Signature|Witness|دستخط|مظہر|سائل|درخواست گزار)\b[^:\n]{0,32}[:：]/i;

function classifyLine(trimmed: string): BlockKind {
  if (DIVIDER_RE.test(trimmed)) return 'divider';

  const isShort = trimmed.length <= 92;
  const endsWithColon = /[:：]$/.test(trimmed);
  const isAllCapsEn =
    trimmed.length >= 4 &&
    trimmed.length <= 84 &&
    /[A-Z]{3,}/.test(trimmed) &&
    trimmed === trimmed.toUpperCase() &&
    !/[a-z]/.test(trimmed);

  if (isShort && (HEADING_PREFIX_RE.test(trimmed) || isAllCapsEn || (endsWithColon && !META_KV_RE.test(trimmed)))) {
    return 'heading';
  }

  if (trimmed.length <= 120 && META_KV_RE.test(trimmed)) {
    return 'meta';
  }

  return 'paragraph';
}

function parsePrintableBlocks(rawText: string): ParsedPrintBlock[] {
  const normalized = (rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) return [];

  const blocks: ParsedPrintBlock[] = [];
  const rawParagraphs = normalized.split(/\n{2,}/);

  for (const rawPara of rawParagraphs) {
    const lines = rawPara
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l) => l.trim().length > 0);

    if (lines.length === 0) continue;

    if (lines.length === 1) {
      const trimmed = lines[0].trim();
      blocks.push({ kind: classifyLine(trimmed), text: trimmed });
      continue;
    }

    // Group consecutive regular lines into a cohesive paragraph while keeping headings,
    // dividers, and key-value metadata rows as distinct pagination-safe blocks.
    let buffer: string[] = [];
    const flushBuffer = () => {
      if (buffer.length > 0) {
        blocks.push({ kind: 'paragraph', text: buffer.join('\n') });
        buffer = [];
      }
    };

    for (const line of lines) {
      const trimmed = line.trim();
      const kind = classifyLine(trimmed);
      if (kind === 'divider' || kind === 'heading' || kind === 'meta') {
        flushBuffer();
        blocks.push({ kind, text: trimmed });
      } else {
        buffer.push(trimmed);
      }
    }
    flushBuffer();
  }

  return blocks;
}

export const PrintableLegalBody: React.FC<PrintableLegalBodyProps> = ({
  text,
  isUrdu,
  className = '',
  compact = false,
}) => {
  const blocks = useMemo(() => parsePrintableBlocks(text), [text]);

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`legal-draft-body print-doc-body text-slate-900 relative z-10 ${
        isUrdu
          ? compact
            ? 'font-urdu text-xs sm:text-sm leading-[2.05]'
            : 'font-urdu text-sm sm:text-base leading-[2.15]'
          : compact
          ? 'font-serif text-xs sm:text-sm leading-[1.68]'
          : 'font-serif text-sm sm:text-base leading-[1.78]'
      } ${className}`}
    >
      {blocks.map((block, index) => {
        if (block.kind === 'divider') {
          return (
            <hr
              key={`pb-${index}`}
              className="print-divider my-2.5 border-0 border-t border-slate-300"
            />
          );
        }

        if (block.kind === 'heading') {
          return (
            <p
              key={`pb-${index}`}
              className={`print-clause-heading font-bold text-slate-950 whitespace-pre-wrap ${
                isUrdu ? 'text-right mt-3 mb-1.5' : 'text-left mt-3 mb-1.5'
              }`}
            >
              {block.text}
            </p>
          );
        }

        if (block.kind === 'meta') {
          return (
            <p
              key={`pb-${index}`}
              className={`print-meta-line whitespace-pre-wrap my-1 ${
                isUrdu ? 'text-right' : 'text-left'
              }`}
            >
              {block.text}
            </p>
          );
        }

        // Short standalone lines (e.g. closing salutation / date / signature label) should stay
        // naturally aligned rather than stretched across the full A4 width by text-justify.
        const isShortStandalone = block.text.length < 72 && !block.text.includes('\n');
        return (
          <p
            key={`pb-${index}`}
            className={`print-paragraph whitespace-pre-wrap mb-2.5 ${
              isShortStandalone ? (isUrdu ? 'text-right' : 'text-left') : 'text-justify'
            }`}
          >
            {block.text}
          </p>
        );
      })}
    </div>
  );
};
