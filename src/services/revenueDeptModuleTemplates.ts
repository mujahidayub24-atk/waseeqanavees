import type { LegalFormTemplate } from '../types';
import { REVENUE_DEPT_CATALOG_PART1 } from './revenueDeptCatalogPart1';
import { REVENUE_DEPT_CATALOG_PART2 } from './revenueDeptCatalogPart2';
import { REVENUE_DEPT_CATALOG_PART3 } from './revenueDeptCatalogPart3';

/**
 * Complete Category 3 (cat-patwar — Revenue Department & Land Administration) Built-in Bilingual Catalog:
 * - Group A: Patwari & Land Record Documents (20)
 * - Group B: Girdawar / Kanungo Documents (10)
 * - Group C: Tehsildar & Naib Tehsildar Documents (16)
 * - Group D: Assistant Commissioner (AC) Documents (25)
 * - Group E: Land Partition & Demarcation (14)
 * - Group F: Revenue Maps & Survey Documents (12)
 * - Group G: Revenue Courts, Appeals & Proceedings (14)
 * - Group H: Other & Province-Specific Revenue Department Documents (15 = 10 Other + 5 Provincial: Punjab PLRA/ARC, Sindh Mukhtiarkar/Tapedar, KP SDC, Balochistan, ICT)
 * Total: 126 built-in bilingual (Urdu + English) templates (loaded via zero-bloat code overlay).
 */
export const REVENUE_DEPT_MODULE_TEMPLATES: LegalFormTemplate[] = [
  ...REVENUE_DEPT_CATALOG_PART1,
  ...REVENUE_DEPT_CATALOG_PART2,
  ...REVENUE_DEPT_CATALOG_PART3,
];

export const REVENUE_DEPT_MODULE_TEMPLATE_ID_SET: Set<string> = new Set(
  REVENUE_DEPT_MODULE_TEMPLATES.map((t) => t.id)
);
