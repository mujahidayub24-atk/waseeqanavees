import express from 'express';
import crypto from 'node:crypto';

interface StoredPrintSheet {
  title: string;
  paperSize: 'a4' | 'letter' | 'legal';
  orientation: 'portrait' | 'landscape';
  pageDataUrls: string[];
  createdAt: number;
}

const SHEET_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_STORED_SHEETS = 20;
const MAX_PAGES_PER_SHEET = 25;
const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

const sheets = new Map<string, StoredPrintSheet>();

function pruneExpiredSheets() {
  const now = Date.now();
  for (const [token, entry] of sheets.entries()) {
    if (now - entry.createdAt > SHEET_TTL_MS) {
      sheets.delete(token);
    }
  }
  while (sheets.size >= MAX_STORED_SHEETS) {
    const oldestKey = sheets.keys().next().value;
    if (!oldestKey) break;
    sheets.delete(oldestKey);
  }
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getPaperCssSize(
  paperSize: 'a4' | 'letter' | 'legal',
  orientation: 'portrait' | 'landscape' = 'portrait'
): {
  cssSize: string;
  widthMm: string;
} {
  const isLandscape = orientation === 'landscape';
  if (paperSize === 'legal') {
    return {
      cssSize: isLandscape ? 'legal landscape' : 'legal portrait',
      widthMm: isLandscape ? '355.6mm' : '215.9mm',
    };
  }
  if (paperSize === 'letter') {
    return {
      cssSize: isLandscape ? 'letter landscape' : 'letter portrait',
      widthMm: isLandscape ? '279.4mm' : '215.9mm',
    };
  }
  return {
    cssSize: isLandscape ? 'A4 landscape' : 'A4 portrait',
    widthMm: isLandscape ? '297mm' : '210mm',
  };
}

export function createPrintRelayRouter(): express.Router {
  const router = express.Router();

  router.post('/api/print-sheet', express.json({ limit: '24mb' }), (req, res) => {
    const body = req.body as {
      title?: unknown;
      paperSize?: unknown;
      orientation?: unknown;
      pageDataUrls?: unknown;
    } | null;

    if (!body || !Array.isArray(body.pageDataUrls) || body.pageDataUrls.length === 0) {
      return res.status(400).json({ error: 'pageDataUrls array is required.' });
    }

    if (body.pageDataUrls.length > MAX_PAGES_PER_SHEET) {
      return res.status(400).json({ error: `Too many pages (max ${MAX_PAGES_PER_SHEET}).` });
    }

    const validPages: string[] = [];
    for (const item of body.pageDataUrls) {
      if (typeof item !== 'string' || !SAFE_DATA_IMAGE_RE.test(item)) {
        return res.status(400).json({ error: 'Invalid page image format.' });
      }
      validPages.push(item);
    }

    const paperSize: 'a4' | 'letter' | 'legal' =
      body.paperSize === 'legal' || body.paperSize === 'letter' ? body.paperSize : 'a4';
    const orientation: 'portrait' | 'landscape' =
      body.orientation === 'landscape' ? 'landscape' : 'portrait';
    const title =
      typeof body.title === 'string' && body.title.trim()
        ? body.title.trim().slice(0, 120)
        : 'DEED WRITER Print Document';

    pruneExpiredSheets();
    const token = crypto.randomBytes(16).toString('hex');
    sheets.set(token, {
      title,
      paperSize,
      orientation,
      pageDataUrls: validPages,
      createdAt: Date.now(),
    });

    return res.status(201).json({
      token,
      printUrl: `/print-sheet/${token}`,
      pageCount: validPages.length,
    });
  });

  router.get('/print-sheet/:token', (req, res) => {
    pruneExpiredSheets();
    const token = String(req.params.token || '').trim();
    if (!/^[a-f0-9]{32}$/.test(token)) {
      return res.status(404).type('text/plain').send('Print sheet link is invalid or expired.');
    }

    const entry = sheets.get(token);
    if (!entry) {
      return res
        .status(404)
        .type('text/plain')
        .send('Print sheet expired. Please click Print again inside the portal.');
    }

    const safeTitle = escapeHtml(entry.title);
    const paper = getPaperCssSize(entry.paperSize, entry.orientation);
    const pagesHtml = entry.pageDataUrls
      .map(
        (src, idx) =>
          `<div class="sheet-page"><img src="${src}" alt="Page ${idx + 1}" decoding="sync" /></div>`
      )
      .join('\n');

    const html = `<!doctype html>
<html lang="ur">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — Print</title>
  <style>
    @font-face {
      font-family: 'Jameel Noori Nastaleeq';
      src: local('Jameel Noori Nastaleeq'), url('/fonts/Jameel-Noori-Nastaleeq.ttf') format('truetype');
      font-weight: 400 700;
      font-style: normal;
      font-display: swap;
    }
    @page {
      size: ${paper.cssSize};
      margin: 0;
    }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: #e2e8f0;
      font-family: 'Jameel Noori Nastaleeq', 'Plus Jakarta Sans', system-ui, sans-serif;
      font-variant-numeric: lining-nums tabular-nums;
      color: #0f172a;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: #064e3b;
      color: #ffffff;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    }
    .toolbar-title {
      font-size: 14px;
      font-weight: 700;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .toolbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .btn {
      border: none;
      border-radius: 8px;
      padding: 9px 16px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .btn-print {
      background: #fbbf24;
      color: #0f172a;
    }
    .btn-print:hover { background: #fcd34d; }
    .btn-close {
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
    }
    .btn-close:hover { background: rgba(255, 255, 255, 0.24); }
    .pages-wrap {
      padding: 20px 12px 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 18px;
    }
    .sheet-page {
      width: ${paper.widthMm};
      max-width: 100%;
      background: #ffffff;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.18);
      line-height: 0;
    }
    .sheet-page img {
      width: 100%;
      height: auto;
      display: block;
    }
    @media print {
      html, body {
        background: #ffffff !important;
        margin: 0 !important;
        padding: 0 !important;
      }
      .toolbar { display: none !important; }
      .pages-wrap {
        padding: 0 !important;
        margin: 0 !important;
        gap: 0 !important;
        display: block !important;
      }
      .sheet-page {
        width: 100% !important;
        max-width: none !important;
        box-shadow: none !important;
        margin: 0 !important;
        padding: 0 !important;
        break-after: page;
        page-break-after: always;
      }
      .sheet-page:last-child {
        break-after: auto;
        page-break-after: auto;
      }
      .sheet-page img {
        width: 100% !important;
        height: auto !important;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="toolbar-title">${safeTitle} (${entry.pageDataUrls.length})</div>
    <div class="toolbar-actions">
      <button type="button" class="btn btn-print" id="triggerPrintBtn">پرنٹ کریں / Print Now</button>
      <button type="button" class="btn btn-close" id="closeTabBtn">بند کریں / Close</button>
    </div>
  </div>
  <div class="pages-wrap">
    ${pagesHtml}
  </div>
  <script>
    (function () {
      var printBtn = document.getElementById('triggerPrintBtn');
      var closeBtn = document.getElementById('closeTabBtn');
      function runPrint() {
        try {
          window.focus();
          window.print();
        } catch (e) {}
      }
      if (printBtn) printBtn.addEventListener('click', runPrint);
      if (closeBtn) closeBtn.addEventListener('click', function () { window.close(); });
      function waitForImagesAndPrint() {
        var imgs = Array.prototype.slice.call(document.querySelectorAll('.sheet-page img'));
        var pending = imgs.map(function (img) {
          if (img.complete && img.naturalWidth > 0) return Promise.resolve();
          return new Promise(function (resolve) {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', resolve, { once: true });
          });
        });
        Promise.all(pending).then(function () {
          setTimeout(runPrint, 180);
        });
      }
      if (document.readyState === 'complete') {
        waitForImagesAndPrint();
      } else {
        window.addEventListener('load', waitForImagesAndPrint, { once: true });
      }
    })();
  </script>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; font-src 'self'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline';"
    );
    return res.status(200).send(html);
  });

  return router;
}
