import fs from 'node:fs';
import path from 'node:path';
import { StorageService } from '../src/services/storage';
import { buildLiveDraftTextForAudit } from '../src/services/legalAudit';

// ==============================================================================
// LEGAL BRIEF TEMPLATE – VERIFICATION SUITE
// ==============================================================================

async function runLegalBriefTests() {
  console.log('====================================================================');
  console.log('LEGAL BRIEF TEMPLATE – VERIFICATION SUITE');
  console.log('====================================================================');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, message: string) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  // Mock localStorage & sessionStorage for Node execution
  const localMap = new Map<string, string>();
  const sessionMap = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => (localMap.has(k) ? localMap.get(k)! : null),
    setItem: (k: string, v: string) => {
      localMap.set(k, v);
    },
    removeItem: (k: string) => {
      localMap.delete(k);
    },
    clear: () => {
      localMap.clear();
    },
  };
  (globalThis as any).sessionStorage = {
    getItem: (k: string) => (sessionMap.has(k) ? sessionMap.get(k)! : null),
    setItem: (k: string, v: string) => {
      sessionMap.set(k, v);
    },
    removeItem: (k: string) => {
      sessionMap.delete(k);
    },
    clear: () => {
      sessionMap.clear();
    },
  };

  StorageService.init();

  // 1. Subcategory & Template Seed Presence
  const subcats = StorageService.getSubcategories();
  const briefSub = subcats.find((s) => s.id === 'sub-aff-legal-brief');
  assert(
    Boolean(briefSub && briefSub.category_id === 'cat-affidavits'),
    'Legal Briefs subcategory registered under Court Pleadings & Affidavits'
  );

  const briefTpl = StorageService.getLegalTemplates().find((t) => t.id === 'tpl-legal-brief');
  assert(Boolean(briefTpl), 'Legal Brief template (tpl-legal-brief) seeded cleanly');

  // 2. Specialized Sections: Facts, Issues, Arguments, Conclusion
  const fields = briefTpl?.fields || [];
  const factsField = fields.find((f) => f.placeholder_key === 'brief_facts');
  const issuesField = fields.find((f) => f.placeholder_key === 'brief_issues');
  const argumentsField = fields.find((f) => f.placeholder_key === 'brief_arguments');
  const conclusionField = fields.find((f) => f.placeholder_key === 'brief_conclusion');

  assert(
    Boolean(
      factsField?.section_id === 'facts' &&
        issuesField?.section_id === 'issues' &&
        argumentsField?.section_id === 'arguments' &&
        conclusionField?.section_id === 'conclusion'
    ),
    'Legal Brief template defines specialized Facts, Issues, Arguments, and Conclusion sections'
  );

  // 3. Pre-populated Legal Terminology & Terminology Chips
  const factsDefault = String(factsField?.default_value || '').toLowerCase();
  const issuesDefault = String(issuesField?.default_value || '').toLowerCase();
  const argsDefault = String(argumentsField?.default_value || '').toLowerCase();
  const concDefault = String(conclusionField?.default_value || '').toLowerCase();
  assert(
    factsDefault.includes('inter alia') &&
      factsDefault.includes('void ab initio') &&
      factsDefault.includes('cause of action') &&
      issuesDefault.includes('ultra vires') &&
      issuesDefault.includes('audi alteram partem') &&
      issuesDefault.includes('locus standi') &&
      argsDefault.includes('stare decisis') &&
      argsDefault.includes('per incuriam') &&
      argsDefault.includes('ratio decidendi') &&
      concDefault.includes('ex debito justitiae'),
    'Facts, Issues, Arguments, and Conclusion sections include pre-populated legal terminology'
  );

  assert(
    Boolean(
      factsField?.terminology_chips?.length &&
        issuesField?.terminology_chips?.length &&
        argumentsField?.terminology_chips?.length &&
        conclusionField?.terminology_chips?.length
    ),
    'All 4 specialized Legal Brief sections provide quick-insert legal terminology chips'
  );

  // 4. Permitted for seeded vendor packages (usr-vendor-1 & mujahidayub24+vendor@gmail.com)
  const vendor1 = StorageService.getUsers().find((u) => u.id === 'usr-vendor-1')!;
  const mujahidVendor = StorageService.getUsers().find((u) => u.id === 'usr-mujahid-vendor')!;
  assert(
    StorageService.getVendorPermittedTemplates(vendor1, 'cat-affidavits', 'sub-aff-legal-brief').some(
      (t) => t.id === 'tpl-legal-brief'
    ) &&
      StorageService.getVendorPermittedTemplates(
        mujahidVendor,
        'cat-affidavits',
        'sub-aff-legal-brief'
      ).some((t) => t.id === 'tpl-legal-brief'),
    'Legal Brief template is permitted and accessible to standard & premium vendor packages'
  );

  // 5. Validation & Draft Rendering using pre-populated defaults + required party/counsel fields
  const formVals: Record<string, any> = {};
  fields.forEach((f) => {
    if (f.default_value !== undefined) formVals[f.placeholder_key] = f.default_value;
    else if (f.field_type === 'date') formVals[f.placeholder_key] = '2026-11-14';
  });
  formVals.petitioner_name = 'Al-Noor Textiles (Pvt.) Ltd.';
  formVals.respondent_name = 'Province of Punjab & Others';
  formVals.counsel_name = 'Advocate Tariq Mahmood';

  const rendered = StorageService.validateAndRenderDraft(briefTpl!, formVals);
  assert(
    rendered.success &&
      Boolean(rendered.renderedText) &&
      rendered.renderedText!.includes('I. STATEMENT OF FACTS') &&
      rendered.renderedText!.includes('II. ISSUES PRESENTED FOR DETERMINATION') &&
      rendered.renderedText!.includes('III. LEGAL ARGUMENTS & AUTHORITIES') &&
      rendered.renderedText!.includes('IV. CONCLUSION & PRAYER') &&
      rendered.renderedText!.includes('ex debito justitiae'),
    'Legal Brief validates and renders complete four-section pleading cleanly'
  );

  const liveAuditPreview = buildLiveDraftTextForAudit(briefTpl!, formVals, []).toLowerCase();
  assert(
    liveAuditPreview.includes('audi alteram partem') &&
      liveAuditPreview.includes('stare decisis'),
    'Live audit/version-history draft builder preserves pre-populated Legal Brief sections'
  );

  // 6. UI Sectioned Rendering & Quick-Launch Check
  const fillerSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/vendor/DynamicFormFiller.tsx'),
    'utf8'
  );
  const vendorDashSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/VendorDashboard.tsx'),
    'utf8'
  );

  assert(
    fillerSrc.includes('draft-section-') &&
      fillerSrc.includes('terminology_chips') &&
      fillerSrc.includes('Restore Default Phrasing'),
    'DynamicFormFiller renders section jump links, terminology chips, and default phrasing restore'
  );
  assert(
    vendorDashSrc.includes('tpl-legal-brief') && vendorDashSrc.includes('Draft Legal Brief'),
    'VendorDashboard provides 1-click Draft Legal Brief launch in the drafting view'
  );

  console.log('====================================================================');
  console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('====================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runLegalBriefTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
