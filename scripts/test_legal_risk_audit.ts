import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildLiveDraftTextForAudit } from '../src/services/legalAudit';
import { StorageService } from '../src/services/storage';
import type { LegalFormTemplate } from '../src/types';

let passed = 0;
let failed = 0;

function check(label: string, fn: () => void) {
  try {
    fn();
    console.log(`  ✓ PASS: ${label}`);
    passed++;
  } catch (err: unknown) {
    console.error(`  ✗ FAIL: ${label}`);
    console.error(`    ${(err as Error).message}`);
    failed++;
  }
}

console.log('====================================================================');
console.log('LEGAL RISK AUDIT FEATURE – VERIFICATION SUITE');
console.log('====================================================================');

const localMap = new Map<string, string>();
const sessionMap = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (localMap.has(k) ? localMap.get(k)! : null),
  setItem: (k: string, v: string) => localMap.set(k, v),
  removeItem: (k: string) => localMap.delete(k),
  clear: () => localMap.clear(),
};
(globalThis as any).sessionStorage = {
  getItem: (k: string) => (sessionMap.has(k) ? sessionMap.get(k)! : null),
  setItem: (k: string, v: string) => sessionMap.set(k, v),
  removeItem: (k: string) => sessionMap.delete(k),
  clear: () => sessionMap.clear(),
};
StorageService.init();

const sampleTemplate: LegalFormTemplate = {
  id: 'tpl-audit-test',
  category_id: 'cat-agreements',
  subcategory_id: 'sub-tenancy',
  title: 'Residential Tenancy Agreement',
  title_ur: 'رہائشی کرایہ نامہ',
  description: 'Test tenancy template',
  description_ur: 'ٹیسٹ کرایہ نامہ',
  language: 'en',
  version: 1,
  is_active: true,
  fixed_legal_text:
    'TENANCY AGREEMENT made on {{agreement_date}} between {{landlord_name}} and [Client Name] (CNIC: [CNIC]) for monthly rent of PKR {{monthly_rent}}.',
  fields: [
    {
      id: 'f1',
      label: 'Agreement Date',
      label_ur: 'تاریخ',
      placeholder_key: 'agreement_date',
      field_type: 'date',
      required: true,
    },
    {
      id: 'f2',
      label: 'Landlord Name',
      label_ur: 'مالک مکان',
      placeholder_key: 'landlord_name',
      field_type: 'short_text',
      required: true,
    },
    {
      id: 'f3',
      label: 'Monthly Rent',
      label_ur: 'ماہانہ کرایہ',
      placeholder_key: 'monthly_rent',
      field_type: 'amount',
      required: true,
    },
  ],
};

const dynVars = StorageService.getDynamicVariables().map((v) =>
  v.token === '[Client Name]'
    ? { ...v, value: 'Tariq Mahmood' }
    : v.token === '[CNIC]'
    ? { ...v, value: '35202-7654321-3' }
    : v
);

check('buildLiveDraftTextForAudit assembles partially filled drafts without failing', () => {
  const text = buildLiveDraftTextForAudit(
    sampleTemplate,
    {
      agreement_date: '2026-11-14',
      landlord_name: '',
      monthly_rent: '45,000',
    },
    dynVars
  );
  assert.ok(text.includes('2026-11-14'));
  assert.ok(text.includes('[Landlord Name]'));
  assert.ok(text.includes('Tariq Mahmood'));
  assert.ok(text.includes('35202-7654321-3'));
  assert.ok(text.includes('PKR 45,000'));
});

check('buildLiveDraftTextForAudit appends additional clauses and resolves dynamic variables inside them', () => {
  const text = buildLiveDraftTextForAudit(
    sampleTemplate,
    {
      agreement_date: '2026-11-14',
      landlord_name: 'Haji Akram',
      monthly_rent: '60,000',
      __additional_clauses: 'Security deposit refundable to [Client Name] upon peaceful handover.',
    },
    dynVars
  );
  assert.ok(text.includes('ADDITIONAL LEGAL CLAUSES & SPECIAL COVENANTS:'));
  assert.ok(text.includes('Security deposit refundable to Tariq Mahmood upon peaceful handover.'));
});

check('server.ts calls @google/genai server-side with gemini-4-hydrogen and User-Agent telemetry', () => {
  const serverSrc = fs.readFileSync(path.resolve('server.ts'), 'utf8');
  assert.ok(serverSrc.includes("import { GoogleGenAI, Type } from '@google/genai'"));
  assert.ok(serverSrc.includes("'User-Agent': 'aistudio-build'"));
  assert.ok(serverSrc.includes("const MODEL_NAME = 'gemini-4-hydrogen'"));
  assert.ok(serverSrc.includes("app.post('/api/legal-audit'"));
  assert.ok(serverSrc.includes('vite.middlewares'));
});

check('No client source file imports @google/genai directly', () => {
  const walk = (dir: string): string[] => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    return entries.flatMap((e) => {
      const full = path.join(dir, e.name);
      return e.isDirectory() ? walk(full) : full.endsWith('.ts') || full.endsWith('.tsx') ? [full] : [];
    });
  };
  const clientFiles = walk(path.resolve('src'));
  for (const file of clientFiles) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      content.includes('@google/genai'),
      false,
      `Client file ${file} must not import @google/genai`
    );
  }
});

check('metadata.json declares MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API', () => {
  const meta = JSON.parse(fs.readFileSync(path.resolve('metadata.json'), 'utf8'));
  assert.ok(Array.isArray(meta.majorCapabilities));
  assert.ok(meta.majorCapabilities.includes('MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API'));
});

check('package.json sets dev to tsx server.ts and start to node server.ts', () => {
  const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));
  assert.equal(pkg.scripts?.dev, 'tsx server.ts');
  assert.equal(pkg.scripts?.start, 'node server.ts');
});

check('DynamicFormFiller and DocumentPreviewModal wire Review button and LegalRiskAuditPanel', () => {
  const fillerSrc = fs.readFileSync(path.resolve('src/components/vendor/DynamicFormFiller.tsx'), 'utf8');
  const previewSrc = fs.readFileSync(path.resolve('src/components/vendor/DocumentPreviewModal.tsx'), 'utf8');
  assert.ok(fillerSrc.includes('LegalRiskAuditPanel'));
  assert.ok(fillerSrc.includes('handleRunLegalReview'));
  assert.ok(fillerSrc.includes("'Review'"));
  assert.ok(previewSrc.includes('LegalRiskAuditPanel'));
  assert.ok(previewSrc.includes('handleRunLegalReview'));
  assert.ok(previewSrc.includes("'Review'"));
});

console.log('====================================================================');
console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log('====================================================================');

if (failed > 0) {
  process.exit(1);
}
