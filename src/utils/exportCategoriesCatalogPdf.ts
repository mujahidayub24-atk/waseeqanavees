import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { DEED_HUKAM_DIRECT_FILES } from '../data/revenueHubCatalog';

export interface CatalogPdfFileRow {
  titleUr: string;
  titleEn: string;
  typeUr: string;
  typeEn: string;
}

export interface CatalogPdfCategoryGroup {
  orderNumber: number;
  titleUr: string;
  titleEn: string;
  portalCount: number;
  draftCount: number;
  files: CatalogPdfFileRow[];
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildSheetFrame(innerHtml: string, pageNum: number, totalPages: number): string {
  return `
    <div style="
      width: 794px;
      min-height: 1123px;
      height: 1123px;
      box-sizing: border-box;
      background-color: #ffffff;
      color: #0f172a;
      padding: 36px 38px 30px 38px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      font-family: 'Noto Naskh Arabic', 'Jameel Noori Nastaleeq', 'Segoe UI', Tahoma, Arial, sans-serif;
      direction: rtl;
      text-align: right;
      line-height: 1.5;
    ">
      <div style="flex: 1;">
        ${innerHtml}
      </div>
      <div style="
        margin-top: 16px;
        padding-top: 10px;
        border-top: 1px solid #cbd5e1;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 11px;
        color: #64748b;
        direction: ltr;
      ">
        <span>DEED WRITER · Mujahid Ayub Enterprises</span>
        <span>Page ${pageNum} of ${totalPages}</span>
      </div>
    </div>
  `;
}

export async function downloadCategoriesCatalogPdf(
  categories: CatalogPdfCategoryGroup[]
): Promise<void> {
  const todayStr = new Date().toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const totalPortal = categories.reduce((sum, c) => sum + c.portalCount, 0);
  const totalDrafts = categories.reduce((sum, c) => sum + c.draftCount, 0);
  const grandTotal = totalPortal + totalDrafts + DEED_HUKAM_DIRECT_FILES.length;

  const pageBodies: string[] = [];

  // =========================================================================
  // PAGE 1: ORDERED MASTER INDEX OF THE 8 CATEGORIES + 6 DEED HUKAM FILES
  // =========================================================================
  const summaryRowsHtml = categories
    .map((cat) => {
      const total = cat.portalCount + cat.draftCount;
      return `
        <tr>
          <td style="border: 1px solid #cbd5e1; padding: 8px 6px; text-align: center; font-weight: 700; width: 42px; color: #065f46;">
            ${cat.orderNumber}
          </td>
          <td style="border: 1px solid #cbd5e1; padding: 8px 10px;">
            <div style="font-weight: 700; font-size: 13px; color: #0f172a;">${escapeHtml(cat.titleUr)}</div>
            <div style="font-size: 10.5px; color: #475569; direction: ltr; text-align: left; margin-top: 2px;">${escapeHtml(cat.titleEn)}</div>
          </td>
          <td style="border: 1px solid #cbd5e1; padding: 8px 6px; text-align: center; font-size: 12px; width: 66px;">
            ${cat.portalCount}
          </td>
          <td style="border: 1px solid #cbd5e1; padding: 8px 6px; text-align: center; font-size: 12px; width: 66px;">
            ${cat.draftCount}
          </td>
          <td style="border: 1px solid #cbd5e1; padding: 8px 6px; text-align: center; font-weight: 700; font-size: 12px; width: 64px; background-color: #f0fdf4; color: #065f46;">
            ${total}
          </td>
          <td style="border: 1px solid #cbd5e1; padding: 8px 8px; width: 130px;"></td>
        </tr>
      `;
    })
    .join('');

  const deedRowsHtml = DEED_HUKAM_DIRECT_FILES.map(
    (f, idx) => `
      <tr>
        <td style="border: 1px solid #cbd5e1; padding: 5px 6px; text-align: center; font-weight: 700; width: 38px; color: #92400e;">${idx + 1}</td>
        <td style="border: 1px solid #cbd5e1; padding: 5px 9px; font-size: 12px; font-weight: 700; color: #0f172a;">${escapeHtml(f.titleUr)}</td>
        <td style="border: 1px solid #cbd5e1; padding: 5px 9px; font-size: 11px; color: #475569; direction: ltr; text-align: left;">${escapeHtml(f.titleEn)}</td>
        <td style="border: 1px solid #cbd5e1; padding: 5px 8px; width: 120px;"></td>
      </tr>
    `
  ).join('');

  pageBodies.push(`
    <div style="
      background-color: #064e3b;
      color: #ffffff;
      border-radius: 10px;
      padding: 18px 20px;
      margin-bottom: 18px;
      border-bottom: 4px solid #f59e0b;
    ">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px;">
        <div>
          <div style="font-size: 20px; font-weight: 800;">وثیقہ نویس پورٹل — ${categories.length} کیٹیگریز اور تمام فائلز کی ترتیب وار فہرست</div>
          <div style="font-size: 11.5px; color: #d1fae5; margin-top: 3px; direction: ltr; text-align: left;">
            DEED WRITER PORTAL · Complete Ordered Categories &amp; Files Working Sheet
          </div>
        </div>
        <div style="text-align: left; direction: ltr; font-size: 11px; color: #fde68a; white-space: nowrap;">
          <div>Date: ${escapeHtml(todayStr)}</div>
          <div style="font-weight: 700; margin-top: 2px;">Total: ${grandTotal} Files</div>
        </div>
      </div>
    </div>

    <div style="margin-bottom: 14px;">
      <div style="font-size: 14px; font-weight: 800; color: #064e3b; margin-bottom: 8px; border-right: 4px solid #059669; padding-right: 8px;">
        حصہ اول: تمام ${categories.length} مرکزی کیٹیگریز کی فہرست (1 تا ${categories.length})
      </div>
      <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
        <thead>
          <tr style="background-color: #f1f5f9; color: #0f172a;">
            <th style="border: 1px solid #cbd5e1; padding: 8px 6px; text-align: center;">نمبر</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px 10px; text-align: right;">کیٹیگری کا نام (اردو / انگریزی)</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px 6px; text-align: center;">پورٹل ٹولز</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px 6px; text-align: center;">ڈرافٹس</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px 6px; text-align: center;">کل فائلیں</th>
            <th style="border: 1px solid #cbd5e1; padding: 8px 8px; text-align: center;">نوٹس / تبدیلی</th>
          </tr>
        </thead>
        <tbody>
          ${summaryRowsHtml}
        </tbody>
      </table>
    </div>

    <div style="margin-top: 16px;">
      <div style="font-size: 13.5px; font-weight: 800; color: #92400e; margin-bottom: 6px; border-right: 4px solid #f59e0b; padding-right: 8px;">
        علیحدہ فیچرڈ کارڈ: ڈیڈ حکم کی 6 براہِ راست فائلیں
      </div>
      <table style="width: 100%; border-collapse: collapse; font-size: 11.5px;">
        <thead>
          <tr style="background-color: #fffbeb; color: #78350f;">
            <th style="border: 1px solid #cbd5e1; padding: 6px; text-align: center;">#</th>
            <th style="border: 1px solid #cbd5e1; padding: 6px 9px; text-align: right;">فائل کا نام (اردو)</th>
            <th style="border: 1px solid #cbd5e1; padding: 6px 9px; text-align: left;">File Name (English)</th>
            <th style="border: 1px solid #cbd5e1; padding: 6px 8px; text-align: center;">ریمارکس</th>
          </tr>
        </thead>
        <tbody>
          ${deedRowsHtml}
        </tbody>
      </table>
    </div>
  `);

  // =========================================================================
  // FOLLOWING PAGES: ORDERED FILE LIST INSIDE EACH CATEGORY (1 THROUGH 8)
  // =========================================================================
  const ROWS_PER_PAGE = 17;

  categories.forEach((cat) => {
    const totalFiles = cat.files.length;
    const totalChunks = Math.max(1, Math.ceil(totalFiles / ROWS_PER_PAGE));

    for (let chunkIdx = 0; chunkIdx < totalChunks; chunkIdx++) {
      const start = chunkIdx * ROWS_PER_PAGE;
      const slice = cat.files.slice(start, start + ROWS_PER_PAGE);

      const rowsHtml =
        slice.length === 0
          ? `<tr><td colspan="4" style="border: 1px solid #cbd5e1; padding: 14px; text-align: center; color: #64748b;">اس کیٹیگری میں کوئی فائل موجود نہیں۔</td></tr>`
          : slice
              .map((file, i) => {
                const rowNo = start + i + 1;
                const isPortal = file.typeEn === 'Portal Tool';
                return `
                  <tr style="background-color: ${i % 2 === 1 ? '#f8fafc' : '#ffffff'};">
                    <td style="border: 1px solid #cbd5e1; padding: 6px 5px; text-align: center; font-weight: 700; width: 38px; color: #334155; font-size: 11.5px;">
                      ${rowNo}
                    </td>
                    <td style="border: 1px solid #cbd5e1; padding: 6px 9px;">
                      <div style="font-weight: 700; font-size: 12px; color: #0f172a; line-height: 1.45;">${escapeHtml(file.titleUr)}</div>
                      <div style="font-size: 10px; color: #64748b; direction: ltr; text-align: left; margin-top: 1px;">${escapeHtml(file.titleEn)}</div>
                    </td>
                    <td style="border: 1px solid #cbd5e1; padding: 6px 6px; text-align: center; width: 86px; font-size: 10.5px; font-weight: 700; color: ${
                      isPortal ? '#065f46' : '#92400e'
                    }; background-color: ${isPortal ? '#ecfdf5' : '#fffbeb'};">
                      ${escapeHtml(file.typeUr)}
                    </td>
                    <td style="border: 1px solid #cbd5e1; padding: 6px 8px; width: 135px;"></td>
                  </tr>
                `;
              })
              .join('');

      const partBadge =
        totalChunks > 1 ? ` (صفحہ ${chunkIdx + 1} از ${totalChunks})` : '';

      pageBodies.push(`
        <div style="
          background-color: #f0fdf4;
          border: 1px solid #a7f3d0;
          border-right: 5px solid #047857;
          border-radius: 8px;
          padding: 12px 14px;
          margin-bottom: 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        ">
          <div>
            <div style="font-size: 15.5px; font-weight: 800; color: #064e3b;">
              کیٹیگری ${cat.orderNumber}: ${escapeHtml(cat.titleUr)}${partBadge}
            </div>
            <div style="font-size: 11px; color: #475569; direction: ltr; text-align: left; margin-top: 2px;">
              ${escapeHtml(cat.titleEn)}
            </div>
          </div>
          <div style="font-size: 11px; font-weight: 700; color: #065f46; white-space: nowrap;">
            کل فائلیں: ${totalFiles}
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
          <thead>
            <tr style="background-color: #0f172a; color: #ffffff;">
              <th style="border: 1px solid #334155; padding: 7px 5px; text-align: center; width: 38px;">نمبر</th>
              <th style="border: 1px solid #334155; padding: 7px 9px; text-align: right;">فائل کا نام (اردو / انگریزی)</th>
              <th style="border: 1px solid #334155; padding: 7px 6px; text-align: center; width: 86px;">قسم</th>
              <th style="border: 1px solid #334155; padding: 7px 8px; text-align: center; width: 135px;">نئی کیٹیگری / ریمارکس</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      `);
    }
  });

  // Render each A4 page cleanly in an isolated offscreen container
  const mount = document.createElement('div');
  mount.style.position = 'fixed';
  mount.style.left = '-10000px';
  mount.style.top = '0';
  mount.style.width = '794px';
  mount.style.backgroundColor = '#ffffff';
  mount.style.zIndex = '-1';
  document.body.appendChild(mount);

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const totalPages = pageBodies.length;

    for (let i = 0; i < totalPages; i++) {
      mount.innerHTML = buildSheetFrame(pageBodies[i], i + 1, totalPages);
      const sheetEl = mount.firstElementChild as HTMLElement;

      const canvas = await html2canvas(sheetEl, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: 794,
        height: 1123,
        onclone: (clonedDoc) => {
          // Remove app stylesheets (Tailwind v4 oklch) while preserving external font links
          clonedDoc.querySelectorAll('style').forEach((el) => el.remove());
          clonedDoc.querySelectorAll('link[rel="stylesheet"]').forEach((linkEl) => {
            const href = (linkEl as HTMLLinkElement).href || '';
            if (!href.includes('fonts.googleapis.com')) {
              linkEl.remove();
            }
          });
          clonedDoc.body.style.background = '#ffffff';
          clonedDoc.body.style.color = '#0f172a';
        },
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.92);
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    }

    pdf.save('Deed-Writer-8-Categories-Complete-List.pdf');
  } finally {
    document.body.removeChild(mount);
  }
}
