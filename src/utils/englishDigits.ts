/**
 * Global English Digits Utility (0-9 Only)
 * Enforces Western Arabic / English digits (0123456789) across the entire portal:
 * UI text, tables, reports, dates, CNICs, phone numbers, invoices, inputs, iframes, print & PDF.
 */

const URDU_ARABIC_DIGIT_PATTERN = /[\u06F0-\u06F9\u0660-\u0669\u066B\u066C]/;
const URDU_ARABIC_DIGIT_GLOBAL_PATTERN = /[\u06F0-\u06F9\u0660-\u0669\u066B\u066C]/g;

const DIGIT_MAP: Record<string, string> = {
  // Urdu / Extended Arabic-Indic digits (۰-۹)
  '\u06F0': '0',
  '\u06F1': '1',
  '\u06F2': '2',
  '\u06F3': '3',
  '\u06F4': '4',
  '\u06F5': '5',
  '\u06F6': '6',
  '\u06F7': '7',
  '\u06F8': '8',
  '\u06F9': '9',
  // Eastern Arabic-Indic digits (٠-٩)
  '\u0660': '0',
  '\u0661': '1',
  '\u0662': '2',
  '\u0663': '3',
  '\u0664': '4',
  '\u0665': '5',
  '\u0666': '6',
  '\u0667': '7',
  '\u0668': '8',
  '\u0669': '9',
  // Arabic decimal / thousands separators
  '\u066B': '.',
  '\u066C': ',',
};

export function hasNonEnglishDigits(value: string | null | undefined): boolean {
  if (!value) return false;
  return URDU_ARABIC_DIGIT_PATTERN.test(value);
}

/**
 * Converts all Urdu/Persian (۰-۹) and Eastern Arabic (٠-٩) numerals into English digits (0-9).
 */
export function toEnglishDigits(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const text = String(value);
  if (!URDU_ARABIC_DIGIT_PATTERN.test(text)) return text;
  return text.replace(URDU_ARABIC_DIGIT_GLOBAL_PATTERN, (char) => DIGIT_MAP[char] ?? char);
}

/**
 * Formats any number using strictly Latin / English digits (0-9).
 */
export function formatEnglishNumber(
  value: number | string,
  options?: Intl.NumberFormatOptions
): string {
  const num = typeof value === 'number' ? value : Number(toEnglishDigits(value).replace(/,/g, ''));
  if (!Number.isFinite(num)) return toEnglishDigits(String(value ?? '0'));
  try {
    return toEnglishDigits(
      new Intl.NumberFormat('en-US', {
        numberingSystem: 'latn',
        ...options,
      } as Intl.NumberFormatOptions).format(num)
    );
  } catch {
    return toEnglishDigits(num.toLocaleString('en-US'));
  }
}

/**
 * Formats PKR amounts in standard English digits, e.g. "Rs. 15,000".
 */
export function formatEnglishCurrency(amount: number | string, prefix = 'Rs. '): string {
  const formatted = formatEnglishNumber(amount, { maximumFractionDigits: 2 });
  return `${prefix}${formatted}`;
}

/**
 * Formats a date into English digits, e.g. "07-12-2026" or "2026-12-07".
 */
export function formatEnglishDate(
  input: Date | string | number = new Date(),
  format: 'DD-MM-YYYY' | 'YYYY-MM-DD' | 'DD/MM/YYYY' = 'DD-MM-YYYY'
): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return toEnglishDigits(String(input));
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = String(date.getFullYear());
  if (format === 'YYYY-MM-DD') return `${yyyy}-${mm}-${dd}`;
  if (format === 'DD/MM/YYYY') return `${dd}/${mm}/${yyyy}`;
  return `${dd}-${mm}-${yyyy}`;
}

const SKIPPED_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE']);

function normalizeTextNode(node: Node): void {
  if (node.nodeType !== Node.TEXT_NODE) return;
  const parentTag = node.parentElement?.tagName;
  if (parentTag && SKIPPED_TAGS.has(parentTag)) return;
  const current = node.nodeValue;
  if (current && hasNonEnglishDigits(current)) {
    node.nodeValue = toEnglishDigits(current);
  }
}

function normalizeElementAttributes(el: Element): void {
  if (el.hasAttribute('placeholder')) {
    const placeholder = el.getAttribute('placeholder');
    if (placeholder && hasNonEnglishDigits(placeholder)) {
      el.setAttribute('placeholder', toEnglishDigits(placeholder));
    }
  }
  if (el.hasAttribute('title')) {
    const title = el.getAttribute('title');
    if (title && hasNonEnglishDigits(title)) {
      el.setAttribute('title', toEnglishDigits(title));
    }
  }
  if (
    (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) &&
    el.type !== 'file' &&
    el.type !== 'password' &&
    hasNonEnglishDigits(el.value)
  ) {
    const start = el.selectionStart;
    const end = el.selectionEnd;
    el.value = toEnglishDigits(el.value);
    if (start !== null && end !== null && el.ownerDocument?.activeElement === el) {
      try {
        el.setSelectionRange(start, end);
      } catch {
        // Input types like number/date do not support setSelectionRange
      }
    }
  }
}

function walkAndNormalizeSubtree(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) {
    normalizeTextNode(root);
    return;
  }
  if (root.nodeType === Node.ELEMENT_NODE) {
    const el = root as Element;
    if (SKIPPED_TAGS.has(el.tagName)) return;
    normalizeElementAttributes(el);
  }
  const doc = root.ownerDocument || (root.nodeType === Node.DOCUMENT_NODE ? (root as Document) : null);
  if (!doc) return;

  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let currentNode: Node | null = walker.nextNode();
  while (currentNode) {
    if (currentNode.nodeType === Node.TEXT_NODE) {
      normalizeTextNode(currentNode);
    } else if (currentNode.nodeType === Node.ELEMENT_NODE) {
      const el = currentNode as Element;
      if (!SKIPPED_TAGS.has(el.tagName)) {
        normalizeElementAttributes(el);
      }
    }
    currentNode = walker.nextNode();
  }
}

/**
 * Installs a portal-wide live enforcer on the given Document (main window or iframe)
 * ensuring NO Urdu/Arabic numerals ever display in text, tables, placeholders, or form inputs.
 */
export function installGlobalEnglishDigitsEnforcer(targetDoc: Document = document): () => void {
  if (!targetDoc || !targetDoc.body) {
    return () => {};
  }

  // Initial pass over existing DOM
  walkAndNormalizeSubtree(targetDoc.body);

  // Watch dynamic DOM updates (tables, calculators, receipts, modals, reports)
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'characterData') {
        normalizeTextNode(mutation.target);
      } else if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((added) => {
          walkAndNormalizeSubtree(added);
        });
      }
    }
  });

  observer.observe(targetDoc.body, {
    characterData: true,
    childList: true,
    subtree: true,
  });

  // Normalize live typing & paste in inputs / textareas / contenteditable
  const handleInputEvent = (event: Event) => {
    const target = event.target;
    if (!target) return;

    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement
    ) {
      if (target.type === 'file' || target.type === 'password') return;
      if (!hasNonEnglishDigits(target.value)) return;

      const start = target.selectionStart;
      const end = target.selectionEnd;
      const normalized = toEnglishDigits(target.value);
      const proto =
        target instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
      const valueSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (valueSetter) {
        valueSetter.call(target, normalized);
      } else {
        target.value = normalized;
      }

      if (start !== null && end !== null) {
        try {
          target.setSelectionRange(start, end);
        } catch {
          // ignore unsupported input types
        }
      }

      // Re-dispatch so React controlled state syncs with normalized English digits
      if (!(event as Event & { __maeNormalized?: boolean }).__maeNormalized) {
        const syncedEvent = new Event('input', { bubbles: true }) as Event & {
          __maeNormalized?: boolean;
        };
        syncedEvent.__maeNormalized = true;
        target.dispatchEvent(syncedEvent);
      }
      return;
    }

    if (target instanceof HTMLElement && target.isContentEditable) {
      walkAndNormalizeSubtree(target);
    }
  };

  targetDoc.addEventListener('input', handleInputEvent, true);
  targetDoc.addEventListener('change', handleInputEvent, true);

  return () => {
    observer.disconnect();
    targetDoc.removeEventListener('input', handleInputEvent, true);
    targetDoc.removeEventListener('change', handleInputEvent, true);
  };
}
