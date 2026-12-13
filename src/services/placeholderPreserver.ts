import type { DynamicVariable, LegalFormTemplate } from '../types';
import {
  numberToEnglishWordsPak,
  numberToUrduWordsPak,
  parseNumericAmount,
} from './numberToWords.ts';

export interface MaskedPlaceholderToken {
  index: number;
  marker: string;
  original: string;
}

export interface MaskPlaceholdersResult {
  maskedText: string;
  tokens: MaskedPlaceholderToken[];
}

export interface RestorePlaceholdersResult {
  restoredText: string;
  totalCount: number;
  preservedCount: number;
  missingPlaceholders: string[];
}

const CURLY_PLACEHOLDER_REGEX = /\{\{([^{}\n]{1,64})\}\}/g;
const BRACKET_PLACEHOLDER_REGEX = /\[([^\[\]\n]{1,64})\]/g;
const COMBINED_PLACEHOLDER_REGEX = /(\{\{[^{}\n]{1,64}\}\}|\[[^\[\]\n]{1,64}\])/g;

function isDynamicBracketToken(inner: string, knownSet: Set<string>): boolean {
  const trimmed = inner.trim();
  if (!trimmed) return false;
  const full = `[${trimmed}]`.toLowerCase();
  if (knownSet.has(full)) return true;
  // Ignore pure numeric / citation tags like [1], [2], [2025] unless explicitly known
  if (/^\d+$/.test(trimmed)) return false;
  // Must contain at least one letter (Latin or Urdu/Arabic) to be treated as a dynamic variable placeholder
  return /[a-zA-Z\u0600-\u06FF]/.test(trimmed);
}

/**
 * Extracts unique dynamic variable placeholders ({{key}} and [Variable Name]) in order of appearance.
 */
export function extractDynamicPlaceholders(
  text: string,
  knownPlaceholders: string[] = []
): string[] {
  if (!text) return [];
  const knownSet = new Set(knownPlaceholders.map((p) => p.trim().toLowerCase()).filter(Boolean));
  const seen = new Set<string>();
  const found: string[] = [];

  let match: RegExpExecArray | null;
  const regex = new RegExp(COMBINED_PLACEHOLDER_REGEX.source, 'g');
  while ((match = regex.exec(text)) !== null) {
    const raw = match[1];
    if (raw.startsWith('[')) {
      const inner = raw.slice(1, -1);
      if (!isDynamicBracketToken(inner, knownSet)) continue;
    }
    const key = raw.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      found.push(raw);
    }
  }
  return found;
}

/**
 * Replaces every {{placeholder}} and [Dynamic Variable] in text with an immutable ASCII/symbol marker
 * (⟦PH_0⟧, ⟦PH_1⟧, ...) so LLM translation cannot translate, alter, or break variable keys.
 */
export function maskDynamicPlaceholders(
  text: string,
  knownPlaceholders: string[] = []
): MaskPlaceholdersResult {
  if (!text) {
    return { maskedText: text, tokens: [] };
  }

  const knownSet = new Set(knownPlaceholders.map((p) => p.trim().toLowerCase()).filter(Boolean));
  const tokens: MaskedPlaceholderToken[] = [];

  const maskedText = text.replace(COMBINED_PLACEHOLDER_REGEX, (raw) => {
    if (raw.startsWith('[')) {
      const inner = raw.slice(1, -1);
      if (!isDynamicBracketToken(inner, knownSet)) {
        return raw;
      }
    }
    const index = tokens.length;
    const marker = `⟦PH_${index}⟧`;
    tokens.push({ index, marker, original: raw });
    return marker;
  });

  return { maskedText, tokens };
}

/**
 * Restores all ⟦PH_N⟧ markers in translated text back to their exact original {{...}} / [...] placeholders.
 */
export function restoreDynamicPlaceholders(
  translatedText: string,
  tokens: MaskedPlaceholderToken[]
): RestorePlaceholdersResult {
  if (!tokens.length) {
    return {
      restoredText: translatedText,
      totalCount: 0,
      preservedCount: 0,
      missingPlaceholders: [],
    };
  }

  let output = translatedText || '';
  const restoredIndices = new Set<number>();

  // First pass: tolerant match for ⟦PH_N⟧ (with optional backticks/spaces or fallback bracket variants)
  const markerRegex = /`?\s*(?:⟦\s*PH[_\s-]?(\d+)\s*⟧|\[\[\s*PH[_\s-]?(\d+)\s*\]\])\s*`?/g;
  output = output.replace(markerRegex, (full, idx1, idx2) => {
    const idx = Number(idx1 ?? idx2);
    const tok = tokens[idx];
    if (!tok) return full;
    restoredIndices.add(idx);
    // Preserve clean spacing around restored token when inside prose
    const leadSpace = /^\s/.test(full) ? ' ' : '';
    const trailSpace = /\s$/.test(full) ? ' ' : '';
    return `${leadSpace}${tok.original}${trailSpace}`;
  });

  // Second pass: catch rare cases where the model dropped the ⟦ ⟧ brackets and emitted bare PH_N
  const bareMarkerRegex = /\bPH_(\d+)\b/g;
  output = output.replace(bareMarkerRegex, (full, idxStr) => {
    const idx = Number(idxStr);
    const tok = tokens[idx];
    if (!tok || restoredIndices.has(idx)) return full;
    restoredIndices.add(idx);
    return tok.original;
  });

  // Normalize accidental double spaces introduced around restored markers without touching newlines
  output = output.replace(/[^\S\n]{2,}/g, ' ').trim();

  const missingPlaceholders: string[] = [];
  for (const tok of tokens) {
    if (!restoredIndices.has(tok.index) && !output.includes(tok.original)) {
      missingPlaceholders.push(tok.original);
    }
  }

  return {
    restoredText: output,
    totalCount: tokens.length,
    preservedCount: tokens.length - missingPlaceholders.length,
    missingPlaceholders,
  };
}

/**
 * Detects whether a legal draft is predominantly Urdu or English (ignoring placeholders & digits).
 */
export function detectDraftScriptLanguage(text: string): 'ur' | 'en' {
  const withoutPlaceholders = (text || '')
    .replace(CURLY_PLACEHOLDER_REGEX, ' ')
    .replace(BRACKET_PLACEHOLDER_REGEX, ' ');

  const urduMatches = withoutPlaceholders.match(/[\u0600-\u06FF]/g);
  const latinMatches = withoutPlaceholders.match(/[A-Za-z]/g);
  const urduCount = urduMatches ? urduMatches.length : 0;
  const latinCount = latinMatches ? latinMatches.length : 0;

  return urduCount > latinCount * 0.35 ? 'ur' : 'en';
}

/**
 * Builds draft text from a LegalFormTemplate + current form values + dynamic variables
 * while keeping unfilled template placeholders as {{placeholder_key}} and unfilled
 * dynamic variables as [Variable Name], ready for placeholder-preserving translation.
 */
export function buildDraftTextWithPlaceholders(
  template: LegalFormTemplate,
  formValues: Record<string, any>,
  dynamicVariables: DynamicVariable[] = []
): string {
  let rendered = template.fixed_legal_text || '';
  const regex = new RegExp(CURLY_PLACEHOLDER_REGEX.source, 'g');
  const keys = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = regex.exec(rendered)) !== null) {
    keys.add(match[1].trim());
  }

  for (const key of keys) {
    const rawVal = formValues[key];
    let valStr = rawVal !== undefined && rawVal !== null ? String(rawVal).trim() : '';

    // Auto-derive English or Urdu number-in-words tokens if template uses {{field_words}} / {{field_words_ur}}
    if (!valStr && key.endsWith('_words_ur')) {
      const baseKey = key.slice(0, -'_words_ur'.length);
      const num = parseNumericAmount(formValues[baseKey]);
      if (num !== null && num >= 0) {
        valStr = numberToUrduWordsPak(num, true);
      }
    } else if (!valStr && key.endsWith('_words')) {
      const baseKey = key.slice(0, -'_words'.length);
      const num = parseNumericAmount(formValues[baseKey]);
      if (num !== null && num >= 0) {
        valStr = template.language === 'ur' ? numberToUrduWordsPak(num, true) : numberToEnglishWordsPak(num, true);
      }
    }

    if (valStr) {
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      rendered = rendered.replace(new RegExp(`\\{\\{\\s*${escapedKey}\\s*\\}\\}`, 'g'), valStr);
    }
  }

  // Apply populated dynamic variables only when their value is non-empty; keep empty [Variable] tokens intact
  for (const v of dynamicVariables) {
    const val = (v.value ?? '').trim();
    if (!val) continue;
    const cleanInner = v.token.slice(1, -1);
    const escapedInner = cleanInner.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const snakeInner = cleanInner.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    rendered = rendered.replace(new RegExp(`\\[\\s*${escapedInner}\\s*\\]`, 'gi'), val);
    if (snakeInner) {
      rendered = rendered.replace(new RegExp(`\\{\\{\\s*${snakeInner}\\s*\\}\\}`, 'gi'), val);
    }
  }

  let extraClauses =
    typeof formValues.__additional_clauses === 'string'
      ? formValues.__additional_clauses.trim()
      : '';

  if (extraClauses) {
    for (const v of dynamicVariables) {
      const val = (v.value ?? '').trim();
      if (!val) continue;
      const cleanInner = v.token.slice(1, -1);
      const escapedInner = cleanInner.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const snakeInner = cleanInner.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
      extraClauses = extraClauses.replace(new RegExp(`\\[\\s*${escapedInner}\\s*\\]`, 'gi'), val);
      if (snakeInner) {
        extraClauses = extraClauses.replace(new RegExp(`\\{\\{\\s*${snakeInner}\\s*\\}\\}`, 'gi'), val);
      }
    }

    const heading =
      template.language === 'ur'
        ? 'اضافی قانونی شقیں و خصوصی شرائط:'
        : 'ADDITIONAL LEGAL CLAUSES & SPECIAL COVENANTS:';
    return `${rendered}\n\n${heading}\n${extraClauses}`;
  }

  return rendered;
}
