import type { FormField } from '../types';

export type PlaceholderSyntax = 'bracket' | 'curly';
export type PlaceholderInputType = 'date' | 'number' | 'tel' | 'textarea' | 'text';

export interface ExtractedPlaceholderItem {
  /** Exact raw token first encountered in the template, e.g. "[DATE]", "[VENDOR_NAME]", "{{first_party_name}}" */
  token: string;
  /** Inner identifier without brackets/braces, e.g. "DATE", "VENDOR_NAME", "first_party_name" */
  key: string;
  /** Normalized snake_case key for cross-matching, e.g. "vendor_name" */
  normalizedKey: string;
  /** Whether the placeholder uses [TOKEN] or {{token}} syntax */
  syntax: PlaceholderSyntax;
  /** Human-readable English label */
  label: string;
  /** Human-readable Urdu label */
  labelUr: string;
  /** Inferred input control type */
  inputType: PlaceholderInputType;
  /** Number of times this placeholder appears in the scanned text */
  occurrences: number;
  /** Matched FormField placeholder_key when backed by a structured template field */
  fieldKey: string | null;
}

export interface HighlightedBodySegment {
  text: string;
  kind: 'plain' | 'filled' | 'unfilled';
  token?: string;
}

const COMBINED_PLACEHOLDER_SCAN_REGEX = /(\{\{\s*([^{}\n]{1,64}?)\s*\}\}|\[([^\[\]\n]{1,64})\])/g;

function normalizeKeyId(rawKey: string): string {
  return rawKey
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function humanizeTokenKey(rawKey: string): string {
  const cleaned = rawKey.trim().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
  if (!cleaned) return rawKey;
  return cleaned.replace(/\b[a-zA-Z]+/g, (word) => {
    const upper = word.toUpperCase();
    if (upper === 'CNIC' || upper === 'NTN' || upper === 'PKR' || upper === 'ID' || upper === 'NIC') {
      return upper;
    }
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });
}

function isValidBracketPlaceholder(inner: string, matchedField?: FormField): boolean {
  const trimmed = inner.trim();
  if (!trimmed) return false;
  if (matchedField) return true;
  // Ignore pure numeric citation tags like [1], [2], [2026]
  if (/^\d+$/.test(trimmed)) return false;
  // Must contain at least one Latin or Urdu/Arabic letter
  return /[a-zA-Z\u0600-\u06FF]/.test(trimmed);
}

function inferInputType(key: string, matchedField?: FormField): PlaceholderInputType {
  if (matchedField) {
    if (matchedField.field_type === 'date') return 'date';
    if (matchedField.field_type === 'amount') return 'number';
    if (matchedField.field_type === 'mobile') return 'tel';
    if (matchedField.field_type === 'long_text' || matchedField.field_type === 'address') {
      return 'textarea';
    }
    return 'text';
  }
  const lower = key.toLowerCase();
  if (
    /(^|_|\b)(date|dob|effective_date|execution_date|final_date|due_date|expiry_date|tariq|tareekh)($|_|\b)/.test(
      lower
    )
  ) {
    return 'date';
  }
  if (/(mobile|phone|cell|contact_no|tel)/.test(lower)) {
    return 'tel';
  }
  if (/(address|boundaries|description|clauses|particulars|schedule|notes|details)/.test(lower)) {
    return 'textarea';
  }
  return 'text';
}

function findMatchingField(
  syntax: PlaceholderSyntax,
  rawKey: string,
  fields: FormField[]
): FormField | undefined {
  if (!fields.length) return undefined;
  const trimmed = rawKey.trim();
  const lower = trimmed.toLowerCase();
  const normalized = normalizeKeyId(trimmed);

  if (syntax === 'curly') {
    const exact = fields.find((f) => f.placeholder_key.toLowerCase() === lower);
    if (exact) return exact;
  }

  return fields.find((f) => {
    const fk = f.placeholder_key.toLowerCase();
    return fk === lower || fk === normalized || f.label.toLowerCase() === lower;
  });
}

/**
 * Resolves the current value for a placeholder from a values dictionary and optional FormFields defaults.
 */
export function resolvePlaceholderValue(
  itemOrToken: { token: string; key: string; normalizedKey: string; fieldKey?: string | null },
  values: Record<string, string | undefined | null>,
  fields: FormField[] = []
): string {
  const candidates = [
    itemOrToken.token,
    itemOrToken.token.toLowerCase(),
    itemOrToken.key,
    itemOrToken.key.toLowerCase(),
    itemOrToken.normalizedKey,
    itemOrToken.fieldKey || '',
  ].filter(Boolean);

  for (const cand of candidates) {
    const val = values[cand];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return String(val);
    }
  }

  if (fields.length > 0 && itemOrToken.fieldKey) {
    const f = fields.find((fld) => fld.placeholder_key === itemOrToken.fieldKey);
    if (f?.default_value !== undefined && f.default_value !== null && String(f.default_value).trim() !== '') {
      return String(f.default_value);
    }
  }

  return '';
}

/**
 * Extracts all unique dynamic placeholders (both [TOKEN] and {{token}}) found in a template text,
 * preserving order of first appearance and tracking occurrence counts.
 */
export function extractTemplatePlaceholders(
  templateText: string,
  fields: FormField[] = [],
  extraTexts: string[] = []
): ExtractedPlaceholderItem[] {
  const combined = [templateText, ...extraTexts].filter(Boolean).join('\n');
  if (!combined) return [];

  const itemsByIdentity = new Map<string, ExtractedPlaceholderItem>();
  const ordered: ExtractedPlaceholderItem[] = [];

  const regex = new RegExp(COMBINED_PLACEHOLDER_SCAN_REGEX.source, 'g');
  let match: RegExpExecArray | null;

  while ((match = regex.exec(combined)) !== null) {
    const rawToken = match[1];
    const isCurly = rawToken.startsWith('{{');
    const syntax: PlaceholderSyntax = isCurly ? 'curly' : 'bracket';
    const rawInner = (isCurly ? match[2] : match[3]).trim();
    if (!rawInner) continue;

    const matchedField = findMatchingField(syntax, rawInner, fields);
    if (!isCurly && !isValidBracketPlaceholder(rawInner, matchedField)) {
      continue;
    }

    const normalizedKey = normalizeKeyId(rawInner);
    const identity = `${syntax}:${normalizedKey || rawInner.toLowerCase()}`;
    const existing = itemsByIdentity.get(identity);
    if (existing) {
      existing.occurrences += 1;
      continue;
    }

    const label = matchedField?.label || humanizeTokenKey(rawInner);
    const labelUr = matchedField?.label_ur || label;

    const entry: ExtractedPlaceholderItem = {
      token: isCurly ? `{{${rawInner}}}` : `[${rawInner}]`,
      key: rawInner,
      normalizedKey,
      syntax,
      label,
      labelUr,
      inputType: inferInputType(rawInner, matchedField),
      occurrences: 1,
      fieldKey: matchedField?.placeholder_key || (isCurly ? rawInner : null),
    };

    itemsByIdentity.set(identity, entry);
    ordered.push(entry);
  }

  return ordered;
}

/**
 * Applies placeholder values to templateText in real time, replacing both {{token}} and [TOKEN].
 * Unfilled tokens remain visible as [TOKEN] / {{token}} unless fallbackEmptyToBracket is false.
 */
export function applyTemplatePlaceholderValues(
  templateText: string,
  values: Record<string, string | undefined | null>,
  fields: FormField[] = []
): string {
  if (!templateText) return '';

  const regex = new RegExp(COMBINED_PLACEHOLDER_SCAN_REGEX.source, 'g');
  return templateText.replace(regex, (fullMatch, _rawToken, curlyInner, bracketInner) => {
    const isCurly = fullMatch.startsWith('{{');
    const syntax: PlaceholderSyntax = isCurly ? 'curly' : 'bracket';
    const rawInner = String(isCurly ? curlyInner : bracketInner).trim();
    if (!rawInner) return fullMatch;

    const matchedField = findMatchingField(syntax, rawInner, fields);
    if (!isCurly && !isValidBracketPlaceholder(rawInner, matchedField)) {
      return fullMatch;
    }

    const normalizedKey = normalizeKeyId(rawInner);
    const token = isCurly ? `{{${rawInner}}}` : `[${rawInner}]`;
    const resolved = resolvePlaceholderValue(
      {
        token,
        key: rawInner,
        normalizedKey,
        fieldKey: matchedField?.placeholder_key || (isCurly ? rawInner : null),
      },
      values,
      fields
    );

    return resolved.trim() !== '' ? resolved : fullMatch;
  });
}

/**
 * Splits templateText into plain, filled, and unfilled segments for safe React highlighting
 * without HTML string injection.
 */
export function buildHighlightedBodySegments(
  templateText: string,
  values: Record<string, string | undefined | null>,
  fields: FormField[] = []
): HighlightedBodySegment[] {
  if (!templateText) return [];

  const segments: HighlightedBodySegment[] = [];
  const regex = new RegExp(COMBINED_PLACEHOLDER_SCAN_REGEX.source, 'g');
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(templateText)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        text: templateText.slice(lastIndex, match.index),
        kind: 'plain',
      });
    }

    const fullMatch = match[0];
    const isCurly = fullMatch.startsWith('{{');
    const syntax: PlaceholderSyntax = isCurly ? 'curly' : 'bracket';
    const rawInner = String(isCurly ? match[2] : match[3]).trim();
    const matchedField = findMatchingField(syntax, rawInner, fields);

    if (!isCurly && !isValidBracketPlaceholder(rawInner, matchedField)) {
      segments.push({ text: fullMatch, kind: 'plain' });
    } else {
      const normalizedKey = normalizeKeyId(rawInner);
      const token = isCurly ? `{{${rawInner}}}` : `[${rawInner}]`;
      const resolved = resolvePlaceholderValue(
        {
          token,
          key: rawInner,
          normalizedKey,
          fieldKey: matchedField?.placeholder_key || (isCurly ? rawInner : null),
        },
        values,
        fields
      );
      if (resolved.trim() !== '') {
        segments.push({ text: resolved, kind: 'filled', token });
      } else {
        segments.push({ text: fullMatch, kind: 'unfilled', token });
      }
    }

    lastIndex = match.index + fullMatch.length;
  }

  if (lastIndex < templateText.length) {
    segments.push({
      text: templateText.slice(lastIndex),
      kind: 'plain',
    });
  }

  return segments;
}
