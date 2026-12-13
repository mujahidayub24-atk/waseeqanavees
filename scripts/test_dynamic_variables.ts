import fs from 'node:fs';
import path from 'node:path';
import { StorageService } from '../src/services/storage';

// ==============================================================================
// DYNAMIC VARIABLE MANAGER SIDEBAR VERIFICATION SUITE
// ==============================================================================

async function runDynamicVariableTests() {
  console.log('====================================================================');
  console.log('DYNAMIC VARIABLE MANAGER SIDEBAR – VERIFICATION SUITE');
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

  // 1. Default Placeholders
  const defaults = StorageService.getDynamicVariables();
  assert(
    defaults.some((v) => v.token === '[Client Name]') &&
      defaults.some((v) => v.token === '[Date]') &&
      defaults.some((v) => v.token === '[CNIC]'),
    'Default placeholders include [Client Name], [Date], and [CNIC]'
  );

  // 2. Normalization
  assert(
    StorageService.normalizeVariableToken('Plot Number') === '[Plot Number]',
    'normalizeVariableToken wraps unbracketed placeholder names cleanly'
  );
  assert(
    StorageService.normalizeVariableToken('  [Client Name]  ') === '[Client Name]',
    'normalizeVariableToken preserves and trims bracketed placeholder names'
  );

  // 3. Upsert & Custom Variable Management
  const upsertClient = StorageService.upsertDynamicVariable({
    token: '[Client Name]',
    value: 'Muhammad Bilal',
  });
  assert(upsertClient.success === true, 'Upserted value for existing [Client Name] placeholder');

  const customAdd = StorageService.upsertDynamicVariable({
    token: 'Plot Number',
    label_ur: 'پلاٹ نمبر',
    value: 'Sector G-11/2, Plot 44',
    field_type: 'text',
  });
  assert(
    customAdd.success === true &&
      customAdd.variable?.token === '[Plot Number]' &&
      customAdd.variables.some((v) => v.token === '[Plot Number]'),
    'Added custom placeholder [Plot Number] with value and Urdu label'
  );

  // 4. Placeholder Detection in Drafts
  const sampleDraft =
    'This Agreement dated [Date] between [Client Name] for [Plot Number] and witness [Custom Witness].';
  const extracted = StorageService.extractBracketPlaceholders(sampleDraft);
  assert(
    extracted.includes('[Date]') &&
      extracted.includes('[Client Name]') &&
      extracted.includes('[Plot Number]') &&
      extracted.includes('[Custom Witness]'),
    'extractBracketPlaceholders detects all bracket placeholders in draft text'
  );

  // 5. Auto-Fill Replacement
  const activeVars = StorageService.getDynamicVariables();
  const applied = StorageService.applyDynamicVariablesToText(sampleDraft, activeVars);
  assert(
    applied.replacedCount === 3 &&
      applied.text.includes('Muhammad Bilal') &&
      applied.text.includes('Sector G-11/2, Plot 44') &&
      !applied.text.includes('[Client Name]') &&
      !applied.text.includes('[Plot Number]') &&
      applied.text.includes('[Custom Witness]'),
    'applyDynamicVariablesToText substitutes filled variables and leaves undefined tokens intact'
  );

  // 6. Delete Custom & Protect System Defaults
  const customId = customAdd.variable!.id;
  const afterDeleteCustom = StorageService.deleteDynamicVariable(customId);
  assert(
    !afterDeleteCustom.some((v) => v.id === customId),
    'Custom placeholder deleted cleanly'
  );

  const clientDefaultId = defaults.find((v) => v.token === '[Client Name]')!.id;
  const afterDeleteSystem = StorageService.deleteDynamicVariable(clientDefaultId);
  assert(
    afterDeleteSystem.some((v) => v.id === clientDefaultId),
    'System default placeholders are protected from accidental deletion'
  );

  const afterReset = StorageService.resetDynamicVariables();
  assert(
    afterReset.find((v) => v.token === '[Client Name]')?.value === '',
    'resetDynamicVariables cleanly resets default values'
  );

  // 7. Drafting Sidebar UI Integration
  const formFillerSrc = fs.readFileSync(
    path.resolve('src/components/vendor/DynamicFormFiller.tsx'),
    'utf8'
  );
  const managerSrc = fs.readFileSync(
    path.resolve('src/components/vendor/DynamicVariableManager.tsx'),
    'utf8'
  );
  assert(
    formFillerSrc.includes('DynamicVariableManager') &&
      formFillerSrc.includes('handleAutoFillFormAndDraft') &&
      managerSrc.includes('Auto-Fill Form & Draft'),
    'DynamicFormFiller integrates DynamicVariableManager sidebar with auto-fill controls'
  );

  console.log('\n====================================================================');
  console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('====================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runDynamicVariableTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
