import fs from 'node:fs';
import path from 'node:path';
import { StorageService } from '../src/services/storage';
import { buildLiveDraftTextForAudit } from '../src/services/legalAudit';

// ==============================================================================
// CONTRACT DRAFT VERSION HISTORY SIDE-PANEL – VERIFICATION SUITE
// ==============================================================================

async function runDraftVersionHistoryTests() {
  console.log('====================================================================');
  console.log('DRAFT VERSION HISTORY SIDE-PANEL – VERIFICATION SUITE');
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

  const templates = StorageService.getLegalTemplates();
  const sampleTemplate = templates[0];
  assert(Boolean(sampleTemplate && sampleTemplate.fields.length > 0), 'Loaded legal template for version tracking test');

  const vars = StorageService.getDynamicVariables();
  const vendorId = 'usr-vendor-test-1';

  // 1. Capture Initial Baseline
  const v1Values: Record<string, any> = {};
  sampleTemplate.fields.forEach((f, idx) => {
    v1Values[f.placeholder_key] = idx === 0 ? 'Muhammad Ali' : '';
  });
  v1Values.__additional_clauses = '';

  const v1Text = buildLiveDraftTextForAudit(sampleTemplate, v1Values, vars);
  const v1Save = StorageService.saveDraftVersion({
    template: sampleTemplate,
    vendorId,
    formValues: v1Values,
    renderedPreviewText: v1Text,
    label: 'Initial Draft Baseline',
    trigger: 'initial',
    skipIfUnchanged: false,
  });

  assert(
    v1Save.saved && v1Save.version?.versionNumber === 1,
    'Saved initial baseline draft snapshot v1 cleanly'
  );

  // 2. Deduplication prevents saving identical unchanged state
  const dupSave = StorageService.saveDraftVersion({
    template: sampleTemplate,
    vendorId,
    formValues: { ...v1Values },
    renderedPreviewText: v1Text,
    trigger: 'auto',
    skipIfUnchanged: true,
  });

  assert(
    !dupSave.saved && dupSave.versions.length === 1,
    'Deduplication skips identical auto-save snapshots'
  );

  // 3. Edit field & insert clause -> v2 tracks changedFields and summary accurately
  const firstKey = sampleTemplate.fields[0].placeholder_key;
  const v2Values = {
    ...v1Values,
    [firstKey]: 'Muhammad Ali Khan',
    __additional_clauses: 'Force Majeure:\nNeither party shall be liable for delays beyond reasonable control.',
  };
  const v2Text = buildLiveDraftTextForAudit(sampleTemplate, v2Values, vars);
  const v2Save = StorageService.saveDraftVersion({
    template: sampleTemplate,
    vendorId,
    formValues: v2Values,
    renderedPreviewText: v2Text,
    trigger: 'clause_insert',
    label: 'Inserted clause: Force Majeure',
    skipIfUnchanged: true,
  });

  assert(
    v2Save.saved &&
      v2Save.version?.versionNumber === 2 &&
      v2Save.version.changedFields.includes(firstKey) &&
      v2Save.version.changedFields.includes('__additional_clauses') &&
      v2Save.version.summary.includes('Additional Clauses'),
    'v2 tracks changed field keys, additional clauses, and human-readable change summary'
  );

  // 4. Snapshot immutability: mutating working values does NOT mutate v1 snapshot
  v2Values[firstKey] = 'Mutated Value';
  const versionsAfterMutation = StorageService.getDraftVersions(sampleTemplate.id, vendorId);
  const loadedV1 = versionsAfterMutation.find((v) => v.versionNumber === 1);
  assert(
    loadedV1?.formValues[firstKey] === 'Muhammad Ali',
    'Saved snapshots are deep-cloned and isolated from later form mutations'
  );

  // 5. Direct body text edit (in Preview) creates v3 even if formValues keys are identical
  const v3Values = { ...v2Values, [firstKey]: 'Muhammad Ali Khan' };
  const v3Text = `${v2Text}\n\nSigned before two witnesses in Lahore.`;
  const v3Save = StorageService.saveDraftVersion({
    template: sampleTemplate,
    vendorId,
    formValues: v3Values,
    renderedPreviewText: v3Text,
    trigger: 'text_edit',
    label: 'Direct contract text edit',
    skipIfUnchanged: true,
  });

  assert(
    v3Save.saved &&
      v3Save.version?.versionNumber === 3 &&
      v3Save.version.changedFields.includes('__body_text'),
    'Direct contract body text edits in preview create tracked revision v3'
  );

  // 6. Vendor isolation: another vendor has clean separate history
  const otherVendorVersions = StorageService.getDraftVersions(sampleTemplate.id, 'usr-vendor-other');
  assert(
    otherVendorVersions.length === 0,
    'Draft version history is strictly isolated per vendor and template scope'
  );

  // 7. Delete individual version & Clear History
  const afterDelete = StorageService.deleteDraftVersion(v3Save.version!.id, sampleTemplate.id, vendorId);
  assert(
    afterDelete.length === 2 && !afterDelete.some((v) => v.versionNumber === 3),
    'Individual draft version deleted cleanly'
  );

  const afterClear = StorageService.clearDraftVersions(sampleTemplate.id, vendorId);
  assert(
    afterClear.length === 0 && StorageService.getDraftVersions(sampleTemplate.id, vendorId).length === 0,
    'Clear draft version history empties vendor+template revisions'
  );

  // 8. Static wiring checks on UI integration
  const fillerSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/vendor/DynamicFormFiller.tsx'),
    'utf8'
  );
  const previewSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/vendor/DocumentPreviewModal.tsx'),
    'utf8'
  );
  const panelSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/vendor/DraftVersionHistoryPanel.tsx'),
    'utf8'
  );

  assert(
    fillerSrc.includes('DraftVersionHistoryPanel') &&
      fillerSrc.includes('Version History') &&
      fillerSrc.includes('handleRevertDraftVersion'),
    'DynamicFormFiller integrates DraftVersionHistoryPanel side-panel and revert handler'
  );
  assert(
    previewSrc.includes('DraftVersionHistoryPanel') &&
      previewSrc.includes('Version History') &&
      previewSrc.includes('handleRevertPreviewVersion'),
    'DocumentPreviewModal integrates DraftVersionHistoryPanel side-panel and preview revert handler'
  );
  assert(
    panelSrc.includes('Differences vs Current Working Draft') &&
      panelSrc.includes('Revert'),
    'DraftVersionHistoryPanel supports diff comparison and contract revert action'
  );

  console.log('====================================================================');
  console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('====================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runDraftVersionHistoryTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
