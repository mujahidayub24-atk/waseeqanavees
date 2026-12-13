import { jsPDF } from 'jspdf';

export interface NormalizedPoint {
  x: number; // 0..1 relative to source image width
  y: number; // 0..1 relative to source image height
}

export type QuadCorners = [NormalizedPoint, NormalizedPoint, NormalizedPoint, NormalizedPoint]; // TL, TR, BR, BL

export type ScanFilterMode =
  | 'magic_clean'
  | 'bw_legal'
  | 'stamp_seal'
  | 'grayscale'
  | 'original';

export type ScanAspectMode = 'auto' | 'a4_portrait' | 'a4_landscape' | 'legal_portrait' | 'cnic_card';

export interface ScanEnhanceOptions {
  filter: ScanFilterMode;
  brightness: number; // -40 .. +40
  contrast: number; // -40 .. +60
  sharpness: number; // 0 .. 100
  fineAngleDeg: number; // -30 .. +30 fine straighten / deskew
  rotate90Steps: 0 | 1 | 2 | 3; // 0, 90, 180, 270
  aspectMode: ScanAspectMode;
  maxOutputDimension?: number; // default 1654 for crisp A4 print
  denoiseStrength?: number; // 0 .. 100 background noise & ISO grain suppression
  shadowRemoval?: number; // 0 .. 100 illumination / shadow flattening strength
  despeckle?: boolean; // remove isolated dust/pepper noise dots on white background
  autoDeskew?: boolean; // automatic text-line residual skew correction after warp
}

export interface EdgeDetectionResult {
  corners: QuadCorners;
  confidence: number; // 0 .. 1
  method: 'region_hull' | 'hough_lines' | 'fallback';
  estimatedSkewDeg: number;
  coverage: number;
}

export interface SkewDetectionResult {
  angleDeg: number;
  confidence: number; // 0 .. 1
}

export interface WarpAndCleanResult {
  canvas: HTMLCanvasElement;
  appliedAutoDeskewDeg: number;
  width: number;
  height: number;
}

export const DEFAULT_QUAD_CORNERS: QuadCorners = [
  { x: 0.06, y: 0.06 },
  { x: 0.94, y: 0.06 },
  { x: 0.94, y: 0.94 },
  { x: 0.06, y: 0.94 },
];

export const DEFAULT_SCAN_OPTIONS: ScanEnhanceOptions = {
  filter: 'magic_clean',
  brightness: 4,
  contrast: 14,
  sharpness: 38,
  fineAngleDeg: 0,
  rotate90Steps: 0,
  aspectMode: 'auto',
  maxOutputDimension: 1654,
  denoiseStrength: 55,
  shadowRemoval: 80,
  despeckle: true,
  autoDeskew: true,
};

/**
 * Loads an image File or dataUrl into an HTMLImageElement.
 */
export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image for scanning.'));
    img.src = src;
  });
}

/**
 * Renders the source image rotated by 90*steps + fineAngleDeg onto a clean offscreen canvas
 * so corner picking and homography work in the user's current visual orientation.
 */
export function buildOrientedSourceCanvas(
  img: HTMLImageElement,
  rotate90Steps: 0 | 1 | 2 | 3,
  fineAngleDeg: number,
  maxDim = 1800
): HTMLCanvasElement {
  const natW = img.naturalWidth || img.width || 800;
  const natH = img.naturalHeight || img.height || 1000;
  const scale = Math.min(1, maxDim / Math.max(natW, natH));
  const scaledW = Math.max(1, Math.round(natW * scale));
  const scaledH = Math.max(1, Math.round(natH * scale));

  const quarterSwap = rotate90Steps % 2 === 1;
  const baseW = quarterSwap ? scaledH : scaledW;
  const baseH = quarterSwap ? scaledW : scaledH;

  const totalRad = ((rotate90Steps * 90 + fineAngleDeg) * Math.PI) / 180;
  const fineRad = (fineAngleDeg * Math.PI) / 180;

  const cosF = Math.abs(Math.cos(fineRad));
  const sinF = Math.abs(Math.sin(fineRad));
  const outW = Math.max(1, Math.round(baseW * cosF + baseH * sinF));
  const outH = Math.max(1, Math.round(baseW * sinF + baseH * cosF));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outW, outH);
  ctx.translate(outW / 2, outH / 2);
  ctx.rotate(totalRad);
  ctx.drawImage(img, -scaledW / 2, -scaledH / 2, scaledW, scaledH);
  return canvas;
}

// ============================================================================
// COMPUTER VISION HELPERS: GAUSSIAN, SOBEL, OTSU, CONVEX HULL & QUAD FITTING
// ============================================================================

function gaussianBlur5x5(src: Float32Array, w: number, h: number): Float32Array {
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  // 1D kernel [1, 4, 6, 4, 1] / 16
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const xm2 = x - 2 < 0 ? 0 : x - 2;
      const xm1 = x - 1 < 0 ? 0 : x - 1;
      const xp1 = x + 1 >= w ? w - 1 : x + 1;
      const xp2 = x + 2 >= w ? w - 1 : x + 2;
      tmp[row + x] =
        (src[row + xm2] +
          4 * src[row + xm1] +
          6 * src[row + x] +
          4 * src[row + xp1] +
          src[row + xp2]) *
        0.0625;
    }
  }
  for (let y = 0; y < h; y++) {
    const ym2 = (y - 2 < 0 ? 0 : y - 2) * w;
    const ym1 = (y - 1 < 0 ? 0 : y - 1) * w;
    const y0 = y * w;
    const yp1 = (y + 1 >= h ? h - 1 : y + 1) * w;
    const yp2 = (y + 2 >= h ? h - 1 : y + 2) * w;
    for (let x = 0; x < w; x++) {
      dst[y0 + x] =
        (tmp[ym2 + x] + 4 * tmp[ym1 + x] + 6 * tmp[y0 + x] + 4 * tmp[yp1 + x] + tmp[yp2 + x]) *
        0.0625;
    }
  }
  return dst;
}

function computeOtsuThreshold(values: Float32Array, maxVal = 255): number {
  const bins = 256;
  const hist = new Uint32Array(bins);
  const scale = maxVal > 0 ? 255 / maxVal : 1;
  const total = values.length;
  for (let i = 0; i < total; i++) {
    const b = Math.max(0, Math.min(255, Math.round(values[i] * scale)));
    hist[b]++;
  }

  let sumAll = 0;
  for (let t = 0; t < bins; t++) sumAll += t * hist[t];

  let sumB = 0;
  let wB = 0;
  let maxBetween = -1;
  let thresholdBin = 128;

  for (let t = 0; t < bins; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sumAll - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > maxBetween) {
      maxBetween = between;
      thresholdBin = t;
    }
  }
  return thresholdBin / scale;
}

interface Pt2D {
  x: number;
  y: number;
}

function cross2D(o: Pt2D, a: Pt2D, b: Pt2D): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

/**
 * Andrew's Monotone Chain convex hull in O(n log n).
 */
function convexHull(points: Pt2D[]): Pt2D[] {
  if (points.length <= 3) return points;
  const sorted = [...points].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
  const lower: Pt2D[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross2D(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: Pt2D[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross2D(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

function polygonArea(pts: Pt2D[]): number {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    area += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
  }
  return Math.abs(area) * 0.5;
}

function orderQuadClockwise(pts: Pt2D[]): [Pt2D, Pt2D, Pt2D, Pt2D] {
  // Sort by centroid angle, then rotate so TL (smallest x+y) is first
  const cx = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) / 4;
  const cy = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) / 4;
  const sorted = [...pts].sort(
    (a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx)
  );
  // Find TL = min(x + y)
  let tlIdx = 0;
  let minSum = Infinity;
  for (let i = 0; i < 4; i++) {
    const s = sorted[i].x + sorted[i].y;
    if (s < minSum) {
      minSum = s;
      tlIdx = i;
    }
  }
  const ordered: [Pt2D, Pt2D, Pt2D, Pt2D] = [
    sorted[tlIdx],
    sorted[(tlIdx + 1) % 4],
    sorted[(tlIdx + 2) % 4],
    sorted[(tlIdx + 3) % 4],
  ];
  // Ensure orientation is clockwise in screen coords (cross > 0 for TL->TR->BR)
  if (cross2D(ordered[0], ordered[1], ordered[2]) < 0) {
    return [ordered[0], ordered[3], ordered[2], ordered[1]];
  }
  return ordered;
}

/**
 * Reduces a convex polygon (hull) down to its best 4-vertex quadrilateral
 * by finding the maximum-area inscribed quad + optional outward edge expansion.
 */
function fitQuadToConvexHull(hull: Pt2D[]): [Pt2D, Pt2D, Pt2D, Pt2D] | null {
  if (hull.length < 4) return null;
  if (hull.length === 4) return orderQuadClockwise(hull);

  // First reduce dense hull (>28 verts) by iteratively removing the vertex with minimal triangle area
  const work = [...hull];
  while (work.length > 24) {
    let minArea = Infinity;
    let removeIdx = 0;
    const n = work.length;
    for (let i = 0; i < n; i++) {
      const prev = work[(i - 1 + n) % n];
      const curr = work[i];
      const next = work[(i + 1) % n];
      const triArea = Math.abs(cross2D(prev, curr, next)) * 0.5;
      if (triArea < minArea) {
        minArea = triArea;
        removeIdx = i;
      }
    }
    work.splice(removeIdx, 1);
  }

  // Exact search for maximum-area inscribed quadrilateral on the simplified hull (<= 24 vertices -> super fast)
  const n = work.length;
  let bestQuad: [Pt2D, Pt2D, Pt2D, Pt2D] | null = null;
  let bestArea = -1;

  for (let a = 0; a < n - 3; a++) {
    for (let b = a + 1; b < n - 2; b++) {
      for (let c = b + 1; c < n - 1; c++) {
        const areaABC = Math.abs(cross2D(work[a], work[b], work[c])) * 0.5;
        for (let d = c + 1; d < n; d++) {
          const areaACD = Math.abs(cross2D(work[a], work[c], work[d])) * 0.5;
          const total = areaABC + areaACD;
          if (total > bestArea) {
            bestArea = total;
            bestQuad = [work[a], work[b], work[c], work[d]];
          }
        }
      }
    }
  }

  return bestQuad ? orderQuadClockwise(bestQuad) : null;
}

function validateAndScoreQuad(
  quad: [Pt2D, Pt2D, Pt2D, Pt2D],
  w: number,
  h: number,
  gradMag: Float32Array
): { valid: boolean; score: number; coverage: number } {
  const area = polygonArea(quad);
  const coverage = area / (w * h);
  if (coverage < 0.12 || coverage > 0.98) {
    return { valid: false, score: 0, coverage };
  }

  // Check convexity and interior corner angles (reject razor-sharp or nearly straight collapsed corners)
  for (let i = 0; i < 4; i++) {
    const p0 = quad[(i + 3) % 4];
    const p1 = quad[i];
    const p2 = quad[(i + 1) % 4];
    if (cross2D(p0, p1, p2) <= 0) {
      return { valid: false, score: 0, coverage };
    }
    const v1x = p0.x - p1.x;
    const v1y = p0.y - p1.y;
    const v2x = p2.x - p1.x;
    const v2y = p2.y - p1.y;
    const mag1 = Math.hypot(v1x, v1y);
    const mag2 = Math.hypot(v2x, v2y);
    if (mag1 < Math.min(w, h) * 0.16 || mag2 < Math.min(w, h) * 0.16) {
      return { valid: false, score: 0, coverage };
    }
    const cosAngle = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (mag1 * mag2)));
    const angleDeg = (Math.acos(cosAngle) * 180) / Math.PI;
    if (angleDeg < 42 || angleDeg > 138) {
      return { valid: false, score: 0, coverage };
    }
  }

  // Measure edge gradient support along all 4 sides (checking +/-2px perpendicular band)
  let edgeHits = 0;
  let edgeSamples = 0;
  for (let s = 0; s < 4; s++) {
    const a = quad[s];
    const b = quad[(s + 1) % 4];
    const steps = 36;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    for (let k = 2; k <= steps - 2; k++) {
      const t = k / steps;
      const px = a.x + dx * t;
      const py = a.y + dy * t;
      let maxLocalGrad = 0;
      for (let off = -2; off <= 2; off++) {
        const sx = Math.round(px + nx * off);
        const sy = Math.round(py + ny * off);
        if (sx >= 1 && sx < w - 1 && sy >= 1 && sy < h - 1) {
          const g = gradMag[sy * w + sx];
          if (g > maxLocalGrad) maxLocalGrad = g;
        }
      }
      edgeSamples++;
      if (maxLocalGrad >= 18) {
        edgeHits += Math.min(1, maxLocalGrad / 55);
      }
    }
  }

  const edgeSupport = edgeSamples > 0 ? edgeHits / edgeSamples : 0;
  // Reward clean rectangularity + healthy coverage + strong gradient support
  const areaScore = coverage > 0.22 && coverage < 0.92 ? 1.0 : 0.72;
  const score = Math.min(0.99, edgeSupport * 0.72 + areaScore * 0.28);
  return { valid: true, score, coverage };
}

function estimateSkewFromQuad(quad: QuadCorners, w: number, h: number): number {
  const tl = { x: quad[0].x * w, y: quad[0].y * h };
  const tr = { x: quad[1].x * w, y: quad[1].y * h };
  const br = { x: quad[2].x * w, y: quad[2].y * h };
  const bl = { x: quad[3].x * w, y: quad[3].y * h };
  const topAng = (Math.atan2(tr.y - tl.y, tr.x - tl.x) * 180) / Math.PI;
  const botAng = (Math.atan2(br.y - bl.y, br.x - bl.x) * 180) / Math.PI;
  return Number(((topAng + botAng) * 0.5).toFixed(1));
}

function intersectHoughLines(
  rho1: number,
  theta1: number,
  rho2: number,
  theta2: number
): Pt2D | null {
  const c1 = Math.cos(theta1);
  const s1 = Math.sin(theta1);
  const c2 = Math.cos(theta2);
  const s2 = Math.sin(theta2);
  const det = c1 * s2 - s1 * c2;
  if (Math.abs(det) < 1e-4) return null;
  return {
    x: (rho1 * s2 - s1 * rho2) / det,
    y: (c1 * rho2 - rho1 * c2) / det,
  };
}

/**
 * Strategy B: Directional Hough line accumulator across the 4 document boundary zones
 * (top, bottom, left, right) on the multi-channel Sobel edge map.
 */
function detectQuadByHoughLines(
  gradMag: Float32Array,
  gxArr: Float32Array,
  gyArr: Float32Array,
  w: number,
  h: number
): [Pt2D, Pt2D, Pt2D, Pt2D] | null {
  // Compute adaptive top-12% edge threshold
  const hist = new Uint32Array(256);
  for (let i = 0; i < gradMag.length; i++) {
    hist[Math.min(255, Math.round(gradMag[i]))]++;
  }
  const targetEdgePixels = Math.round(gradMag.length * 0.11);
  let acc = 0;
  let edgeThresh = 26;
  for (let v = 255; v >= 12; v--) {
    acc += hist[v];
    if (acc >= targetEdgePixels) {
      edgeThresh = Math.max(18, v);
      break;
    }
  }

  const diag = Math.ceil(Math.hypot(w, h));
  const rhoStep = 2;
  const numRhos = Math.ceil((2 * diag) / rhoStep) + 1;

  // Helper to find dominant line in a region & angle range (in degrees, normal angle theta)
  const findPeakLine = (
    xMin: number,
    xMax: number,
    yMin: number,
    yMax: number,
    thetaDegs: number[],
    preferHorizontal: boolean
  ): { rho: number; theta: number; strength: number } | null => {
    const numThetas = thetaDegs.length;
    const cosT = new Float32Array(numThetas);
    const sinT = new Float32Array(numThetas);
    for (let ti = 0; ti < numThetas; ti++) {
      const rad = (thetaDegs[ti] * Math.PI) / 180;
      cosT[ti] = Math.cos(rad);
      sinT[ti] = Math.sin(rad);
    }
    const votes = new Float32Array(numThetas * numRhos);

    for (let y = yMin; y < yMax; y++) {
      const row = y * w;
      for (let x = xMin; x < xMax; x++) {
        const g = gradMag[row + x];
        if (g < edgeThresh) continue;
        // Directional consistency check so interior text doesn't drown out page edges
        const gx = Math.abs(gxArr[row + x]);
        const gy = Math.abs(gyArr[row + x]);
        if (preferHorizontal ? gy < gx * 0.85 : gx < gy * 0.85) continue;

        const weight = Math.min(3.5, g / edgeThresh);
        for (let ti = 0; ti < numThetas; ti++) {
          const rho = x * cosT[ti] + y * sinT[ti];
          const rIdx = Math.round((rho + diag) / rhoStep);
          if (rIdx >= 0 && rIdx < numRhos) {
            votes[ti * numRhos + rIdx] += weight;
          }
        }
      }
    }

    let bestVotes = 0;
    let bestTi = 0;
    let bestRi = 0;
    for (let ti = 0; ti < numThetas; ti++) {
      const base = ti * numRhos;
      for (let ri = 0; ri < numRhos; ri++) {
        const v = votes[base + ri];
        if (v > bestVotes) {
          bestVotes = v;
          bestTi = ti;
          bestRi = ri;
        }
      }
    }

    const minReq = (preferHorizontal ? w : h) * 0.14;
    if (bestVotes < minReq) return null;
    return {
      rho: bestRi * rhoStep - diag,
      theta: (thetaDegs[bestTi] * Math.PI) / 180,
      strength: bestVotes,
    };
  };

  // Horizontal lines have normal angle around 90 deg (62..118 deg)
  const horizThetas: number[] = [];
  for (let d = 62; d <= 118; d += 1.5) horizThetas.push(d);
  // Vertical lines have normal angle around 0 deg (-28..+28 deg)
  const vertThetas: number[] = [];
  for (let d = -28; d <= 28; d += 1.5) vertThetas.push(d);

  const margin = 3;
  const topLine = findPeakLine(margin, w - margin, margin, Math.round(h * 0.44), horizThetas, true);
  const botLine = findPeakLine(margin, w - margin, Math.round(h * 0.56), h - margin, horizThetas, true);
  const leftLine = findPeakLine(margin, Math.round(w * 0.44), margin, h - margin, vertThetas, false);
  const rightLine = findPeakLine(Math.round(w * 0.56), w - margin, margin, h - margin, vertThetas, false);

  if (!topLine || !botLine || !leftLine || !rightLine) return null;

  const tl = intersectHoughLines(topLine.rho, topLine.theta, leftLine.rho, leftLine.theta);
  const tr = intersectHoughLines(topLine.rho, topLine.theta, rightLine.rho, rightLine.theta);
  const br = intersectHoughLines(botLine.rho, botLine.theta, rightLine.rho, rightLine.theta);
  const bl = intersectHoughLines(botLine.rho, botLine.theta, leftLine.rho, leftLine.theta);
  if (!tl || !tr || !br || !bl) return null;

  const clampPt = (p: Pt2D): Pt2D => ({
    x: Math.max(1, Math.min(w - 2, p.x)),
    y: Math.max(1, Math.min(h - 2, p.y)),
  });

  return orderQuadClockwise([clampPt(tl), clampPt(tr), clampPt(br), clampPt(bl)]);
}

/**
 * Strategy A: Multi-channel desk-vs-paper segmentation (color + luminance distance from frame border)
 * with morphological closing + largest central connected component + convex hull + 4-corner quad fit.
 */
function detectQuadByRegionHull(
  rCh: Float32Array,
  gCh: Float32Array,
  bCh: Float32Array,
  lum: Float32Array,
  w: number,
  h: number
): [Pt2D, Pt2D, Pt2D, Pt2D] | null {
  const n = w * h;
  // Compute median-like border background reference color (from outer 5px frame)
  const bR: number[] = [];
  const bG: number[] = [];
  const bB: number[] = [];
  const bL: number[] = [];
  const band = Math.max(3, Math.round(Math.min(w, h) * 0.035));

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x < band || x >= w - band || y < band || y >= h - band) {
        const idx = y * w + x;
        bR.push(rCh[idx]);
        bG.push(gCh[idx]);
        bB.push(bCh[idx]);
        bL.push(lum[idx]);
      }
    }
  }
  bR.sort((a, b) => a - b);
  bG.sort((a, b) => a - b);
  bB.sort((a, b) => a - b);
  bL.sort((a, b) => a - b);
  const mid = Math.floor(bR.length / 2);
  const refR = bR[mid] ?? 110;
  const refG = bG[mid] ?? 110;
  const refB = bB[mid] ?? 110;
  const refL = bL[mid] ?? 110;

  // Color + brightness distance from desk border
  const dist = new Float32Array(n);
  let maxDist = 1;
  let centerDistSum = 0;
  let centerCount = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const dr = rCh[idx] - refR;
      const dg = gCh[idx] - refG;
      const db = bCh[idx] - refB;
      const colorD = Math.sqrt(0.32 * dr * dr + 0.52 * dg * dg + 0.16 * db * db);
      const brightBoost = Math.max(0, lum[idx] - refL) * 0.45;
      const d = colorD + brightBoost;
      dist[idx] = d;
      if (d > maxDist) maxDist = d;
      if (x > w * 0.25 && x < w * 0.75 && y > h * 0.25 && y < h * 0.75) {
        centerDistSum += d;
        centerCount++;
      }
    }
  }

  const centerMeanDist = centerCount ? centerDistSum / centerCount : 0;
  if (centerMeanDist < 16) return null;

  const thresh = Math.max(18, computeOtsuThreshold(dist, maxDist) * 0.88);
  const mask = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (dist[i] >= thresh) mask[i] = 1;
  }

  // Morphological closing (dilate radius 2 then erode radius 2) to solidify internal text/stamps
  const dilated = new Uint8Array(n);
  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      let hit = 0;
      for (let dy = -2; dy <= 2 && !hit; dy++) {
        const row = (y + dy) * w;
        for (let dx = -2; dx <= 2; dx++) {
          if (mask[row + x + dx]) {
            hit = 1;
            break;
          }
        }
      }
      dilated[y * w + x] = hit;
    }
  }
  const closed = new Uint8Array(n);
  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      let all = 1;
      for (let dy = -2; dy <= 2 && all; dy++) {
        const row = (y + dy) * w;
        for (let dx = -2; dx <= 2; dx++) {
          if (!dilated[row + x + dx]) {
            all = 0;
            break;
          }
        }
      }
      closed[y * w + x] = all;
    }
  }

  // Connected-component labeling (4-connected) to isolate the primary document sheet
  const labels = new Int32Array(n);
  const queue = new Int32Array(n);
  let bestLabel = 0;
  let bestScore = -1;
  let nextLabel = 1;

  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      const startIdx = y * w + x;
      if (!closed[startIdx] || labels[startIdx] !== 0) continue;

      const lbl = nextLabel++;
      let head = 0;
      let tail = 0;
      queue[tail++] = startIdx;
      labels[startIdx] = lbl;

      let count = 0;
      let sumX = 0;
      let sumY = 0;
      while (head < tail) {
        const cur = queue[head++];
        const cx = cur % w;
        const cy = (cur - cx) / w;
        count++;
        sumX += cx;
        sumY += cy;

        if (cx > 1 && closed[cur - 1] && !labels[cur - 1]) {
          labels[cur - 1] = lbl;
          queue[tail++] = cur - 1;
        }
        if (cx < w - 2 && closed[cur + 1] && !labels[cur + 1]) {
          labels[cur + 1] = lbl;
          queue[tail++] = cur + 1;
        }
        if (cy > 1 && closed[cur - w] && !labels[cur - w]) {
          labels[cur - w] = lbl;
          queue[tail++] = cur - w;
        }
        if (cy < h - 2 && closed[cur + w] && !labels[cur + w]) {
          labels[cur + w] = lbl;
          queue[tail++] = cur + w;
        }
      }

      const cov = count / n;
      if (cov < 0.12 || cov > 0.96) continue;
      const meanX = sumX / count / w;
      const meanY = sumY / count / h;
      const distFromCenter = Math.hypot(meanX - 0.5, meanY - 0.5);
      if (distFromCenter > 0.36) continue;

      const compScore = cov * (1.2 - distFromCenter);
      if (compScore > bestScore) {
        bestScore = compScore;
        bestLabel = lbl;
      }
    }
  }

  if (bestLabel === 0) return null;

  // Extract boundary points of the winning component
  const boundaryPts: Pt2D[] = [];
  for (let y = 2; y < h - 2; y++) {
    const row = y * w;
    for (let x = 2; x < w - 2; x++) {
      const idx = row + x;
      if (labels[idx] !== bestLabel) continue;
      if (
        labels[idx - 1] !== bestLabel ||
        labels[idx + 1] !== bestLabel ||
        labels[idx - w] !== bestLabel ||
        labels[idx + w] !== bestLabel
      ) {
        boundaryPts.push({ x, y });
      }
    }
  }

  if (boundaryPts.length < 16) return null;
  const hull = convexHull(boundaryPts);
  return fitQuadToConvexHull(hull);
}

/**
 * Multi-strategy automatic document edge & 4-corner detector.
 * Combines:
 *   1. Multi-channel desk-vs-paper segmentation + connected component + convex hull + max-area quad fit
 *   2. Multi-channel Sobel gradient + directional Hough line intersection
 * Returns normalized 4 corners [TL, TR, BR, BL], confidence score (0..1), method, and estimated skew.
 */
export function detectDocumentEdges(sourceCanvas: HTMLCanvasElement): EdgeDetectionResult {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const fallbackResult: EdgeDetectionResult = {
    corners: DEFAULT_QUAD_CORNERS,
    confidence: 0,
    method: 'fallback',
    estimatedSkewDeg: 0,
    coverage: 0.77,
  };
  if (w < 48 || h < 48) return fallbackResult;

  const probeW = 260;
  const probeH = Math.max(80, Math.round((h / w) * probeW));
  const tmp = document.createElement('canvas');
  tmp.width = probeW;
  tmp.height = probeH;
  const ctx = tmp.getContext('2d', { willReadFrequently: true });
  if (!ctx) return fallbackResult;

  ctx.drawImage(sourceCanvas, 0, 0, probeW, probeH);
  const { data } = ctx.getImageData(0, 0, probeW, probeH);
  const n = probeW * probeH;

  const rRaw = new Float32Array(n);
  const gRaw = new Float32Array(n);
  const bRaw = new Float32Array(n);
  const lumRaw = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const p = i * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    rRaw[i] = r;
    gRaw[i] = g;
    bRaw[i] = b;
    lumRaw[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }

  const rBlur = gaussianBlur5x5(rRaw, probeW, probeH);
  const gBlur = gaussianBlur5x5(gRaw, probeW, probeH);
  const bBlur = gaussianBlur5x5(bRaw, probeW, probeH);
  const lumBlur = gaussianBlur5x5(lumRaw, probeW, probeH);

  // Multi-channel Sobel gradient (captures both luminance edges & colored paper/CNIC edges)
  const gradMag = new Float32Array(n);
  const gxArr = new Float32Array(n);
  const gyArr = new Float32Array(n);

  const channels = [rBlur, gBlur, bBlur, lumBlur];
  for (let y = 1; y < probeH - 1; y++) {
    const rowUp = (y - 1) * probeW;
    const row = y * probeW;
    const rowDn = (y + 1) * probeW;
    for (let x = 1; x < probeW - 1; x++) {
      let bestM = 0;
      let bestGx = 0;
      let bestGy = 0;
      for (let c = 0; c < channels.length; c++) {
        const ch = channels[c];
        const gx =
          -ch[rowUp + x - 1] +
          ch[rowUp + x + 1] -
          2 * ch[row + x - 1] +
          2 * ch[row + x + 1] -
          ch[rowDn + x - 1] +
          ch[rowDn + x + 1];
        const gy =
          -ch[rowUp + x - 1] -
          2 * ch[rowUp + x] -
          ch[rowUp + x + 1] +
          ch[rowDn + x - 1] +
          2 * ch[rowDn + x] +
          ch[rowDn + x + 1];
        const m = Math.hypot(gx, gy) * 0.25;
        if (m > bestM) {
          bestM = m;
          bestGx = gx;
          bestGy = gy;
        }
      }
      const idx = row + x;
      gradMag[idx] = bestM;
      gxArr[idx] = bestGx;
      gyArr[idx] = bestGy;
    }
  }

  const regionQuad = detectQuadByRegionHull(rBlur, gBlur, bBlur, lumBlur, probeW, probeH);
  const houghQuad = detectQuadByHoughLines(gradMag, gxArr, gyArr, probeW, probeH);

  const regionEval = regionQuad
    ? validateAndScoreQuad(regionQuad, probeW, probeH, gradMag)
    : { valid: false, score: 0, coverage: 0 };
  const houghEval = houghQuad
    ? validateAndScoreQuad(houghQuad, probeW, probeH, gradMag)
    : { valid: false, score: 0, coverage: 0 };

  let chosen: [Pt2D, Pt2D, Pt2D, Pt2D] | null = null;
  let chosenMethod: EdgeDetectionResult['method'] = 'fallback';
  let chosenScore = 0;
  let chosenCoverage = 0.77;

  if (regionEval.valid && houghEval.valid) {
    // Prefer whichever has stronger edge alignment (give region hull slight edge on clean silhouettes)
    if (regionEval.score + 0.04 >= houghEval.score) {
      chosen = regionQuad;
      chosenMethod = 'region_hull';
      chosenScore = regionEval.score;
      chosenCoverage = regionEval.coverage;
    } else {
      chosen = houghQuad;
      chosenMethod = 'hough_lines';
      chosenScore = houghEval.score;
      chosenCoverage = houghEval.coverage;
    }
  } else if (regionEval.valid) {
    chosen = regionQuad;
    chosenMethod = 'region_hull';
    chosenScore = regionEval.score;
    chosenCoverage = regionEval.coverage;
  } else if (houghEval.valid) {
    chosen = houghQuad;
    chosenMethod = 'hough_lines';
    chosenScore = houghEval.score;
    chosenCoverage = houghEval.coverage;
  }

  if (!chosen || chosenScore < 0.32) {
    return fallbackResult;
  }

  // Stage 3: Sub-pixel Sobel edge-line refinement (snaps convex hull/Hough corners to crisp paper edges)
  const refined = refineQuadToSobelEdges(chosen, gradMag, probeW, probeH);
  if (refined) {
    const refinedEval = validateAndScoreQuad(refined, probeW, probeH, gradMag);
    if (refinedEval.valid && refinedEval.score >= chosenScore - 0.01) {
      chosen = refined;
      chosenScore = Math.max(chosenScore, refinedEval.score);
      chosenCoverage = refinedEval.coverage;
    }
  }

  const clamp01 = (v: number) => Math.max(0.008, Math.min(0.992, v));
  const corners: QuadCorners = [
    { x: clamp01(chosen[0].x / probeW), y: clamp01(chosen[0].y / probeH) },
    { x: clamp01(chosen[1].x / probeW), y: clamp01(chosen[1].y / probeH) },
    { x: clamp01(chosen[2].x / probeW), y: clamp01(chosen[2].y / probeH) },
    { x: clamp01(chosen[3].x / probeW), y: clamp01(chosen[3].y / probeH) },
  ];

  return {
    corners,
    confidence: Number(chosenScore.toFixed(2)),
    method: chosenMethod,
    estimatedSkewDeg: estimateSkewFromQuad(corners, w, h),
    coverage: Number(chosenCoverage.toFixed(2)),
  };
}

/**
 * Fits a robust weighted line (nx*x + ny*y = d) to 2D edge peak points using
 * 2x2 covariance total-least-squares with outlier trimming.
 */
function fitWeightedLine2D(
  pts: Array<{ x: number; y: number; w: number }>
): { nx: number; ny: number; d: number } | null {
  if (pts.length < 6) return null;

  const solveLine = (subset: Array<{ x: number; y: number; w: number }>) => {
    let wSum = 0;
    let mx = 0;
    let my = 0;
    for (const p of subset) {
      wSum += p.w;
      mx += p.x * p.w;
      my += p.y * p.w;
    }
    if (wSum <= 1e-6) return null;
    mx /= wSum;
    my /= wSum;

    let sxx = 0;
    let sxy = 0;
    let syy = 0;
    for (const p of subset) {
      const dx = p.x - mx;
      const dy = p.y - my;
      sxx += p.w * dx * dx;
      sxy += p.w * dx * dy;
      syy += p.w * dy * dy;
    }
    // Direction angle of principal axis (line tangent)
    const theta = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    // Normal is perpendicular to tangent
    const nx = -Math.sin(theta);
    const ny = Math.cos(theta);
    const d = nx * mx + ny * my;
    return { nx, ny, d };
  };

  const initial = solveLine(pts);
  if (!initial) return null;

  // Trim worst 25% outliers by perpendicular residual
  const withRes = pts.map((p) => ({
    p,
    res: Math.abs(initial.nx * p.x + initial.ny * p.y - initial.d),
  }));
  withRes.sort((a, b) => a.res - b.res);
  const keepCount = Math.max(6, Math.floor(withRes.length * 0.75));
  const inliers = withRes.slice(0, keepCount).filter((item) => item.res <= 3.5).map((i) => i.p);
  return inliers.length >= 6 ? solveLine(inliers) : initial;
}

function intersectNormalLines(
  l1: { nx: number; ny: number; d: number },
  l2: { nx: number; ny: number; d: number }
): Pt2D | null {
  const det = l1.nx * l2.ny - l1.ny * l2.nx;
  if (Math.abs(det) < 1e-4) return null;
  return {
    x: (l1.d * l2.ny - l1.ny * l2.d) / det,
    y: (l1.nx * l2.d - l1.d * l2.nx) / det,
  };
}

/**
 * Refines an initial 4-corner quad by snapping each edge to local Sobel gradient peaks
 * along perpendicular scanlines and intersecting the 4 fitted lines.
 */
function refineQuadToSobelEdges(
  quad: [Pt2D, Pt2D, Pt2D, Pt2D],
  gradMag: Float32Array,
  w: number,
  h: number
): [Pt2D, Pt2D, Pt2D, Pt2D] | null {
  const fittedLines: Array<{ nx: number; ny: number; d: number }> = [];

  for (let s = 0; s < 4; s++) {
    const a = quad[s];
    const b = quad[(s + 1) % 4];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 16) return null;
    const nx = -dy / len;
    const ny = dx / len;

    const peaks: Array<{ x: number; y: number; w: number }> = [];
    const stations = 34;
    for (let k = 3; k <= stations - 3; k++) {
      const t = k / stations;
      const bx = a.x + dx * t;
      const by = a.y + dy * t;
      let bestG = 0;
      let bestOff = 0;
      for (let off = -6; off <= 6; off++) {
        const sx = Math.round(bx + nx * off);
        const sy = Math.round(by + ny * off);
        if (sx >= 1 && sx < w - 1 && sy >= 1 && sy < h - 1) {
          const g = gradMag[sy * w + sx];
          if (g > bestG) {
            bestG = g;
            bestOff = off;
          }
        }
      }
      if (bestG >= 16) {
        peaks.push({
          x: bx + nx * bestOff,
          y: by + ny * bestOff,
          w: Math.min(4, bestG / 20),
        });
      }
    }

    const line = fitWeightedLine2D(peaks);
    if (!line) return null;
    fittedLines.push(line);
  }

  // Intersect adjacent lines: [3&0 = TL, 0&1 = TR, 1&2 = BR, 2&3 = BL]
  const tl = intersectNormalLines(fittedLines[3], fittedLines[0]);
  const tr = intersectNormalLines(fittedLines[0], fittedLines[1]);
  const br = intersectNormalLines(fittedLines[1], fittedLines[2]);
  const bl = intersectNormalLines(fittedLines[2], fittedLines[3]);
  if (!tl || !tr || !br || !bl) return null;

  const pts = [tl, tr, br, bl];
  // Reject if any refined corner wandered too far from the original corner
  const maxShift = Math.hypot(w, h) * 0.085;
  for (let i = 0; i < 4; i++) {
    if (
      !Number.isFinite(pts[i].x) ||
      !Number.isFinite(pts[i].y) ||
      pts[i].x < 0 ||
      pts[i].x > w - 1 ||
      pts[i].y < 0 ||
      pts[i].y > h - 1 ||
      Math.hypot(pts[i].x - quad[i].x, pts[i].y - quad[i].y) > maxShift
    ) {
      return null;
    }
  }
  return orderQuadClockwise(pts);
}

/**
 * Measures maximum corner displacement (0..1) between two consecutive quads.
 * Used by the live camera viewfinder to detect when a document is held steady for auto-capture.
 */
export function computeQuadStabilityDelta(a: QuadCorners, b: QuadCorners): number {
  let maxDist = 0;
  for (let i = 0; i < 4; i++) {
    const d = Math.hypot(a[i].x - b[i].x, a[i].y - b[i].y);
    if (d > maxDist) maxDist = d;
  }
  return maxDist;
}

/**
 * Backward-compatible wrapper returning normalized QuadCorners directly.
 */
export function detectSuggestedQuad(sourceCanvas: HTMLCanvasElement): QuadCorners {
  return detectDocumentEdges(sourceCanvas).corners;
}

// ============================================================================
// AUTOMATIC TEXT-LINE DESKEW ANGLE DETECTOR (PROJECTION PROFILE VARIANCE)
// ============================================================================

/**
 * Detects residual document / text-line tilt angle (-15 deg to +15 deg) using
 * Radon-style horizontal projection profile variance on ink & horizontal stroke transitions.
 * Works accurately on both Urdu Nastaleeq and English printed/typed documents.
 */
export function detectTextSkewAngle(canvas: HTMLCanvasElement): SkewDetectionResult {
  const srcW = canvas.width;
  const srcH = canvas.height;
  if (srcW < 80 || srcH < 80) return { angleDeg: 0, confidence: 0 };

  const probeW = Math.min(340, srcW);
  const probeH = Math.max(80, Math.round((srcH / srcW) * probeW));
  const tmp = document.createElement('canvas');
  tmp.width = probeW;
  tmp.height = probeH;
  const ctx = tmp.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { angleDeg: 0, confidence: 0 };

  ctx.drawImage(canvas, 0, 0, probeW, probeH);
  const { data } = ctx.getImageData(0, 0, probeW, probeH);

  // Extract inner 84% dark-ink edge pixels to avoid outer frame borders
  const x0 = Math.round(probeW * 0.08);
  const x1 = Math.round(probeW * 0.92);
  const y0 = Math.round(probeH * 0.08);
  const y1 = Math.round(probeH * 0.92);

  const lum = new Float32Array(probeW * probeH);
  for (let i = 0; i < probeW * probeH; i++) {
    const p = i * 4;
    lum[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }

  // Collect high-contrast vertical gradient points (text top/bottom edges align cleanly along baselines)
  const ptsX: number[] = [];
  const ptsY: number[] = [];
  const ptsW: number[] = [];
  const cx = probeW * 0.5;
  const cy = probeH * 0.5;

  for (let y = y0 + 1; y < y1 - 1; y++) {
    const row = y * probeW;
    for (let x = x0 + 1; x < x1 - 1; x++) {
      const gy = Math.abs(lum[row + probeW + x] - lum[row - probeW + x]);
      if (gy > 26) {
        ptsX.push(x - cx);
        ptsY.push(y - cy);
        ptsW.push(Math.min(4, gy / 30));
      }
    }
  }

  if (ptsX.length < 180) {
    return { angleDeg: 0, confidence: 0 };
  }

  // Cap sample count for guaranteed <15ms execution on mobile
  const stride = Math.max(1, Math.floor(ptsX.length / 6000));
  const numBins = Math.ceil(Math.hypot(probeW, probeH)) + 4;
  const halfBins = Math.floor(numBins / 2);
  const profile = new Float32Array(numBins);

  const scoreAngle = (deg: number): number => {
    profile.fill(0);
    const rad = (deg * Math.PI) / 180;
    const sinA = Math.sin(rad);
    const cosA = Math.cos(rad);
    for (let i = 0; i < ptsX.length; i += stride) {
      const yRot = -ptsX[i] * sinA + ptsY[i] * cosA;
      const bin = Math.round(yRot) + halfBins;
      if (bin >= 0 && bin < numBins) {
        profile[bin] += ptsW[i];
      }
    }
    // Sharpness of horizontal text lines = sum of squared differences between adjacent rows
    let energy = 0;
    for (let b = 1; b < numBins; b++) {
      const diff = profile[b] - profile[b - 1];
      energy += diff * diff;
    }
    return energy;
  };

  // Coarse sweep: -15..+15 deg in 1.0 deg steps
  let bestDeg = 0;
  let bestScore = -1;
  const coarseScores: number[] = [];
  for (let d = -15; d <= 15; d += 1) {
    const s = scoreAngle(d);
    coarseScores.push(s);
    if (s > bestScore) {
      bestScore = s;
      bestDeg = d;
    }
  }

  // Fine sweep around peak: bestDeg - 1.2 .. bestDeg + 1.2 in 0.2 deg steps
  const fineStart = Math.max(-15, bestDeg - 1.2);
  const fineEnd = Math.min(15, bestDeg + 1.2);
  for (let d = fineStart; d <= fineEnd + 0.01; d += 0.2) {
    const s = scoreAngle(d);
    if (s > bestScore) {
      bestScore = s;
      bestDeg = d;
    }
  }

  coarseScores.sort((a, b) => a - b);
  const medianScore = coarseScores[Math.floor(coarseScores.length / 2)] || 1;
  const peakRatio = bestScore / Math.max(1, medianScore);
  // peakRatio ~ 1.0 means flat/no clear text lines; > 1.35 means strong horizontal text alignment
  const confidence = Math.max(0, Math.min(1, (peakRatio - 1.08) / 0.85));

  // If zero degrees is almost tied with bestDeg, keep 0 to avoid micro-jitter
  const zeroScore = scoreAngle(0);
  if (Math.abs(bestDeg) < 0.35 || bestScore < zeroScore * 1.02) {
    return { angleDeg: 0, confidence: Number(confidence.toFixed(2)) };
  }

  // Negative sign rotates tilted lines back to horizontal
  return {
    angleDeg: Number((-bestDeg).toFixed(1)),
    confidence: Number(confidence.toFixed(2)),
  };
}

/**
 * Rotates a canvas cleanly by small correction angle (degrees) onto a white page background.
 */
function rotateCanvasClean(src: HTMLCanvasElement, angleDeg: number): HTMLCanvasElement {
  if (Math.abs(angleDeg) < 0.15) return src;
  const w = src.width;
  const h = src.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d', { willReadFrequently: true });
  if (!ctx) return src;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.translate(w / 2, h / 2);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.drawImage(src, -w / 2, -h / 2);
  return out;
}

// ============================================================================
// PROJECTIVE HOMOGRAPHY SOLVER & TRUE ASPECT RATIO RECOVERY
// ============================================================================

function solveLinearSystem8(A: number[][], b: number[]): number[] | null {
  const n = 8;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > maxVal) {
        maxVal = v;
        pivotRow = r;
      }
    }
    if (maxVal < 1e-10) return null;
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }

    const pivot = M[col][col];
    for (let c = col; c <= n; c++) M[col][c] /= pivot;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      if (factor === 0) continue;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  return M.map((row) => row[n]);
}

function computeHomographyDstToSrc(
  dstW: number,
  dstH: number,
  srcPts: Array<{ x: number; y: number }>
): number[] | null {
  const dstPts = [
    { x: 0, y: 0 },
    { x: dstW, y: 0 },
    { x: dstW, y: dstH },
    { x: 0, y: dstH },
  ];

  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const u = dstPts[i].x;
    const v = dstPts[i].y;
    const x = srcPts[i].x;
    const y = srcPts[i].y;
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]);
    b.push(x);
    A.push([0, 0, 0, u, v, 1, -u * y, -v * y]);
    b.push(y);
  }
  const h = solveLinearSystem8(A, b);
  if (!h) return null;
  return [...h, 1];
}

/**
 * Estimates true aspect ratio (width / height) of a perspective-foreshortened rectangle
 * using Zhang / Zheng projective geometry (with safe clamping when nearly fronto-parallel).
 */
function estimatePerspectiveAspectRatio(
  srcPts: Array<{ x: number; y: number }>,
  imgW: number,
  imgH: number
): number {
  const topW = Math.hypot(srcPts[1].x - srcPts[0].x, srcPts[1].y - srcPts[0].y);
  const botW = Math.hypot(srcPts[2].x - srcPts[3].x, srcPts[2].y - srcPts[3].y);
  const leftH = Math.hypot(srcPts[3].x - srcPts[0].x, srcPts[3].y - srcPts[0].y);
  const rightH = Math.hypot(srcPts[2].x - srcPts[1].x, srcPts[2].y - srcPts[1].y);
  const naiveRatio = Math.max(topW, botW) / Math.max(1, Math.max(leftH, rightH));

  // Center coordinates around optical center
  const u0 = imgW * 0.5;
  const v0 = imgH * 0.5;
  const m1x = srcPts[0].x - u0;
  const m1y = srcPts[0].y - v0;
  const m2x = srcPts[1].x - u0;
  const m2y = srcPts[1].y - v0;
  const m3x = srcPts[3].x - u0;
  const m3y = srcPts[3].y - v0;
  const m4x = srcPts[2].x - u0;
  const m4y = srcPts[2].y - v0;

  const k2Den = (m2x - m4x) * m3y - (m2y - m4y) * m3x;
  const k3Den = (m3x - m4x) * m2y - (m3y - m4y) * m2x;
  if (Math.abs(k2Den) < 1e-3 || Math.abs(k3Den) < 1e-3) return naiveRatio;

  const k2 = ((m1x - m4x) * m3y - (m1y - m4y) * m3x) / k2Den;
  const k3 = ((m1x - m4x) * m2y - (m1y - m4y) * m2x) / k3Den;
  if (!Number.isFinite(k2) || !Number.isFinite(k3)) return naiveRatio;

  // Nearly fronto-parallel -> naive edge ratio is already exact
  if (Math.abs(k2 - 1) < 0.04 && Math.abs(k3 - 1) < 0.04) return naiveRatio;

  const fSqDen = (k2 - 1) * (k3 - 1);
  if (Math.abs(fSqDen) < 1e-5) return naiveRatio;
  const fSq =
    -((k2 * m2x - m1x) * (k3 * m3x - m1x) + (k2 * m2y - m1y) * (k3 * m3y - m1y)) / fSqDen;
  if (!Number.isFinite(fSq) || fSq <= imgW * imgH * 0.08 || fSq > imgW * imgH * 40) {
    return naiveRatio;
  }

  const wSq =
    (k2 * m2x - m1x) * (k2 * m2x - m1x) +
    (k2 * m2y - m1y) * (k2 * m2y - m1y) +
    (k2 - 1) * (k2 - 1) * fSq;
  const hSq =
    (k3 * m3x - m1x) * (k3 * m3x - m1x) +
    (k3 * m3y - m1y) * (k3 * m3y - m1y) +
    (k3 - 1) * (k3 - 1) * fSq;

  if (wSq <= 0 || hSq <= 0) return naiveRatio;
  const recovered = Math.sqrt(wSq / hSq);
  // Clamp to reasonable range relative to naiveRatio so noisy corners never explode aspect
  return Math.max(naiveRatio * 0.65, Math.min(naiveRatio * 1.55, recovered));
}

// ============================================================================
// MULTI-STAGE BACKGROUND NOISE REMOVAL & ILLUMINATION NORMALIZATION
// ============================================================================

function boxBlurSeparable(
  src: Float32Array,
  w: number,
  h: number,
  radius: number
): Float32Array {
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  const r = Math.max(1, Math.min(radius, Math.floor(Math.min(w, h) / 2)));

  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let x = -r; x <= r; x++) {
      sum += src[row + Math.max(0, Math.min(w - 1, x))];
    }
    const span = 2 * r + 1;
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / span;
      const outIdx = Math.max(0, x - r);
      const inIdx = Math.min(w - 1, x + r + 1);
      sum += src[row + inIdx] - src[row + outIdx];
    }
  }

  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) {
      sum += tmp[Math.max(0, Math.min(h - 1, y)) * w + x];
    }
    const span = 2 * r + 1;
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = sum / span;
      const outIdx = Math.max(0, y - r);
      const inIdx = Math.min(h - 1, y + r + 1);
      sum += tmp[inIdx * w + x] - tmp[outIdx * w + x];
    }
  }
  return dst;
}

/**
 * Edge-preserving 3x3 selective median denoise.
 * Removes camera ISO grain & salt-and-pepper speckles while preserving fine Urdu & English text strokes.
 */
function applySelectiveDenoise(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  strength01: number
): void {
  if (strength01 <= 0.05 || w < 6 || h < 6) return;
  const copy = new Uint8ClampedArray(data);
  const lum = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    lum[i] = Math.round(0.299 * copy[p] + 0.587 * copy[p + 1] + 0.114 * copy[p + 2]);
  }

  // Max luminance difference considered "grain/noise" rather than an ink stroke edge
  const edgeThreshold = 14 + strength01 * 24;
  const blend = Math.min(0.85, strength01 * 0.78);
  const win = new Uint8Array(9);

  for (let y = 1; y < h - 1; y++) {
    const rowUp = (y - 1) * w;
    const row = y * w;
    const rowDn = (y + 1) * w;
    for (let x = 1; x < w - 1; x++) {
      const cLum = lum[row + x];
      // Fast check: compute 3x3 neighborhood range & median on luminance
      win[0] = lum[rowUp + x - 1];
      win[1] = lum[rowUp + x];
      win[2] = lum[rowUp + x + 1];
      win[3] = lum[row + x - 1];
      win[4] = cLum;
      win[5] = lum[row + x + 1];
      win[6] = lum[rowDn + x - 1];
      win[7] = lum[rowDn + x];
      win[8] = lum[rowDn + x + 1];

      // Partial insertion sort for 9 elements -> median at index 4
      for (let i = 1; i < 9; i++) {
        const key = win[i];
        let j = i - 1;
        while (j >= 0 && win[j] > key) {
          win[j + 1] = win[j];
          j--;
        }
        win[j + 1] = key;
      }

      const med = win[4];
      const diff = Math.abs(cLum - med);
      const localSpan = win[8] - win[0];

      // Two cases to denoise:
      // 1) Impulse / salt-and-pepper spike (cLum is an extreme outlier vs neighbors)
      // 2) Low-variance flat paper grain (localSpan < edgeThreshold)
      const isImpulse = (cLum === win[0] || cLum === win[8]) && diff > 16 && win[7] - win[1] < 24;
      const isFlatGrain = localSpan <= edgeThreshold && diff >= 2;

      if (!isImpulse && !isFlatGrain) continue;

      const idx = (row + x) * 4;
      const effBlend = isImpulse ? Math.min(1, blend + 0.25) : blend;
      // Average RGB of neighbors close to median luminance
      const upIdx = (rowUp + x) * 4;
      const dnIdx = (rowDn + x) * 4;
      const ltIdx = (row + x - 1) * 4;
      const rtIdx = (row + x + 1) * 4;

      for (let c = 0; c < 3; c++) {
        const avgNbr =
          (copy[upIdx + c] + copy[dnIdx + c] + copy[ltIdx + c] + copy[rtIdx + c]) * 0.25;
        const val = copy[idx + c] * (1 - effBlend) + avgNbr * effBlend;
        data[idx + c] = val < 0 ? 0 : val > 255 ? 255 : Math.round(val);
      }
    }
  }
}

/**
 * Removes isolated 1px-2px dark dust/pepper speckles sitting on pure white paper
 * without erasing thicker Urdu Nastaleeq nuqtas/diacritics.
 */
function applyIsolatedDespeckle(data: Uint8ClampedArray, w: number, h: number): void {
  if (w < 8 || h < 8) return;
  const copy = new Uint8ClampedArray(data);
  const lum = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    lum[i] = Math.round(0.299 * copy[p] + 0.587 * copy[p + 1] + 0.114 * copy[p + 2]);
  }

  for (let y = 2; y < h - 2; y++) {
    const row = y * w;
    for (let x = 2; x < w - 2; x++) {
      const cLum = lum[row + x];
      if (cLum > 235) continue; // Already white paper

      // Count dark neighbors in 3x3 and in 5x5 outer ring
      let dark3 = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const r = (y + dy) * w;
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          if (lum[r + x + dx] < 228) dark3++;
        }
      }

      // Single isolated 1px noise dot (0 or 1 faint neighbor)
      if (dark3 <= 1) {
        let ringDark = 0;
        for (let dy = -2; dy <= 2; dy++) {
          const r = (y + dy) * w;
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) < 2 && Math.abs(dy) < 2) continue;
            if (lum[r + x + dx] < 225) ringDark++;
          }
        }
        // Only remove if outer 5x5 ring is completely clean white paper (preserves Urdu nuqtas near strokes!)
        if (ringDark === 0) {
          const idx = (row + x) * 4;
          data[idx] = 255;
          data[idx + 1] = 255;
          data[idx + 2] = 255;
        }
      }
    }
  }
}

/**
 * Applies full multi-stage document enhancement:
 *  1. Selective edge-preserving pre-denoise (ISO grain & salt-and-pepper suppression)
 *  2. Robust percentile illumination / shadow flattening
 *  3. Fast Integral-Image Sauvola adaptive background separation & whitening
 *  4. Isolated background speckle removal (despeckle)
 *  5. Brightness/Contrast + Thresholded Unsharp Mask (sharpens text without amplifying paper noise)
 */
function enhanceDocumentImageData(imageData: ImageData, options: ScanEnhanceOptions): void {
  const { width: w, height: h, data } = imageData;
  const pixelCount = w * h;
  const denoise01 = Math.max(0, Math.min(100, options.denoiseStrength ?? 55)) / 100;
  const shadow01 = Math.max(0, Math.min(100, options.shadowRemoval ?? 80)) / 100;
  const useDespeckle = options.despeckle !== false;

  // Stage 1: Selective pre-denoise BEFORE illumination division so grain isn't amplified
  if (options.filter !== 'original' && denoise01 > 0.05) {
    applySelectiveDenoise(data, w, h, denoise01);
  }

  // Stage 2 & 3: Shadow removal + Integral-Image Sauvola adaptive background cleaning
  if (
    options.filter === 'magic_clean' ||
    options.filter === 'bw_legal' ||
    options.filter === 'stamp_seal'
  ) {
    if (shadow01 > 0.04) {
      const ds = Math.max(2, Math.round(Math.max(w, h) / 240));
      const sw = Math.max(8, Math.ceil(w / ds));
      const sh = Math.max(8, Math.ceil(h / ds));

      const bgR = new Float32Array(sw * sh);
      const bgG = new Float32Array(sw * sh);
      const bgB = new Float32Array(sw * sh);

      // Use 2nd-highest value per block (robust against hot-pixel noise spikes)
      for (let sy = 0; sy < sh; sy++) {
        const y0 = sy * ds;
        const y1 = Math.min(h, y0 + ds);
        for (let sx = 0; sx < sw; sx++) {
          const x0 = sx * ds;
          const x1 = Math.min(w, x0 + ds);
          let max1R = 0, max2R = 0;
          let max1G = 0, max2G = 0;
          let max1B = 0, max2B = 0;
          for (let y = y0; y < y1; y++) {
            let rowIdx = (y * w + x0) * 4;
            for (let x = x0; x < x1; x++) {
              const r = data[rowIdx];
              const g = data[rowIdx + 1];
              const b = data[rowIdx + 2];
              if (r >= max1R) { max2R = max1R; max1R = r; } else if (r > max2R) max2R = r;
              if (g >= max1G) { max2G = max1G; max1G = g; } else if (g > max2G) max2G = g;
              if (b >= max1B) { max2B = max1B; max1B = b; } else if (b > max2B) max2B = b;
              rowIdx += 4;
            }
          }
          const sIdx = sy * sw + sx;
          bgR[sIdx] = max2R || max1R;
          bgG[sIdx] = max2G || max1G;
          bgB[sIdx] = max2B || max1B;
        }
      }

      const blurRadius = Math.max(4, Math.round(Math.min(sw, sh) * 0.065));
      const smoothR = boxBlurSeparable(boxBlurSeparable(bgR, sw, sh, blurRadius), sw, sh, blurRadius);
      const smoothG = boxBlurSeparable(boxBlurSeparable(bgG, sw, sh, blurRadius), sw, sh, blurRadius);
      const smoothB = boxBlurSeparable(boxBlurSeparable(bgB, sw, sh, blurRadius), sw, sh, blurRadius);

      for (let y = 0; y < h; y++) {
        const syF = Math.min(sh - 1.001, y / ds);
        const sy0 = Math.floor(syF);
        const sy1 = Math.min(sh - 1, sy0 + 1);
        const fy = syF - sy0;

        for (let x = 0; x < w; x++) {
          const sxF = Math.min(sw - 1.001, x / ds);
          const sx0 = Math.floor(sxF);
          const sx1 = Math.min(sw - 1, sx0 + 1);
          const fx = sxF - sx0;

          const i00 = sy0 * sw + sx0;
          const i10 = sy0 * sw + sx1;
          const i01 = sy1 * sw + sx0;
          const i11 = sy1 * sw + sx1;

          const w00 = (1 - fx) * (1 - fy);
          const w10 = fx * (1 - fy);
          const w01 = (1 - fx) * fy;
          const w11 = fx * fy;

          const estR = Math.max(46, smoothR[i00] * w00 + smoothR[i10] * w10 + smoothR[i01] * w01 + smoothR[i11] * w11);
          const estG = Math.max(46, smoothG[i00] * w00 + smoothG[i10] * w10 + smoothG[i01] * w01 + smoothG[i11] * w11);
          const estB = Math.max(46, smoothB[i00] * w00 + smoothB[i10] * w10 + smoothB[i01] * w01 + smoothB[i11] * w11);

          const pIdx = (y * w + x) * 4;
          const origR = data[pIdx];
          const origG = data[pIdx + 1];
          const origB = data[pIdx + 2];

          const normR = Math.min(255, (origR / estR) * 255);
          const normG = Math.min(255, (origG / estG) * 255);
          const normB = Math.min(255, (origB / estB) * 255);

          data[pIdx] = Math.round(origR * (1 - shadow01) + normR * shadow01);
          data[pIdx + 1] = Math.round(origG * (1 - shadow01) + normG * shadow01);
          data[pIdx + 2] = Math.round(origB * (1 - shadow01) + normB * shadow01);
        }
      }
    }

    // Build 1-indexed Integral Images (Summed-Area Tables) for O(1) Sauvola local mean & std
    const iw = w + 1;
    const ih = h + 1;
    const sat = new Float64Array(iw * ih);
    const satSq = new Float64Array(iw * ih);
    const lumBuf = new Float32Array(pixelCount);

    for (let y = 0; y < h; y++) {
      let rowSum = 0;
      let rowSumSq = 0;
      const satRow = (y + 1) * iw;
      const satPrev = y * iw;
      for (let x = 0; x < w; x++) {
        const pIdx = (y * w + x) * 4;
        const l = 0.299 * data[pIdx] + 0.587 * data[pIdx + 1] + 0.114 * data[pIdx + 2];
        lumBuf[y * w + x] = l;
        rowSum += l;
        rowSumSq += l * l;
        sat[satRow + x + 1] = sat[satPrev + x + 1] + rowSum;
        satSq[satRow + x + 1] = satSq[satPrev + x + 1] + rowSumSq;
      }
    }

    const winR = Math.max(9, Math.min(28, Math.round(Math.min(w, h) * 0.022)));
    const sauvolaK =
      options.filter === 'bw_legal'
        ? 0.2 + denoise01 * 0.08
        : 0.14 + denoise01 * 0.06;

    for (let y = 0; y < h; y++) {
      const yA = Math.max(0, y - winR);
      const yB = Math.min(h - 1, y + winR);
      const rowA = yA * iw;
      const rowB = (yB + 1) * iw;

      for (let x = 0; x < w; x++) {
        const xA = Math.max(0, x - winR);
        const xB = Math.min(w - 1, x + winR);
        const area = (xB - xA + 1) * (yB - yA + 1);

        const sum = sat[rowB + xB + 1] - sat[rowA + xB + 1] - sat[rowB + xA] + sat[rowA + xA];
        const sumSq =
          satSq[rowB + xB + 1] - satSq[rowA + xB + 1] - satSq[rowB + xA] + satSq[rowA + xA];

        const mean = sum / area;
        const variance = Math.max(0, sumSq / area - mean * mean);
        const std = Math.sqrt(variance);

        // Sauvola adaptive threshold
        const thresh = mean * (1 + sauvolaK * (std / 128 - 1));
        const pIdx = (y * w + x) * 4;
        const r = data[pIdx];
        const g = data[pIdx + 1];
        const b = data[pIdx + 2];
        const lum = lumBuf[y * w + x];

        if (options.filter === 'bw_legal') {
          // Soft-ramped adaptive Sauvola B&W (anti-aliased strokes, pure white paper, zero mottled noise)
          const whiteCut = Math.min(242, Math.max(155, thresh + 14));
          const blackCut = Math.max(35, thresh - 34);
          let v: number;
          if (lum >= whiteCut || (std < 7 && lum > 175)) {
            v = 255;
          } else if (lum <= blackCut) {
            v = 10;
          } else {
            const t = (lum - blackCut) / Math.max(1, whiteCut - blackCut);
            // Slight S-curve keeps Urdu strokes dark and crisp
            const curved = t * t * (3 - 2 * t);
            v = Math.round(10 + curved * 245);
          }
          data[pIdx] = v;
          data[pIdx + 1] = v;
          data[pIdx + 2] = v;
        } else {
          // magic_clean OR stamp_seal: preserve colored stamps/seals while cleanly whitening noisy paper!
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const chroma = maxC - minC;
          const chromaGuard = options.filter === 'stamp_seal' ? 18 : 26;

          const whiteGate = Math.min(242, Math.max(168, thresh + 16));
          const isPaperNoise =
            chroma < chromaGuard && (lum >= whiteGate || (std < 9 && lum > 190));

          if (isPaperNoise) {
            data[pIdx] = 255;
            data[pIdx + 1] = 255;
            data[pIdx + 2] = 255;
          } else {
            // Gentle white-point lift & dark ink boost while preserving color saturation
            const wp = Math.max(210, whiteGate + 8);
            const lift = (c: number) =>
              c >= wp ? 255 : Math.max(0, Math.min(255, Math.round(((c - 10) * 255) / (wp - 10))));
            let nr = lift(r);
            let ng = lift(g);
            let nb = lift(b);

            if (options.filter === 'stamp_seal' && chroma >= chromaGuard) {
              // Slightly enrich green stamp border / blue ink seal clarity
              const avg = (nr + ng + nb) / 3;
              nr = Math.max(0, Math.min(255, Math.round(avg + (nr - avg) * 1.18)));
              ng = Math.max(0, Math.min(255, Math.round(avg + (ng - avg) * 1.18)));
              nb = Math.max(0, Math.min(255, Math.round(avg + (nb - avg) * 1.18)));
            }

            data[pIdx] = nr;
            data[pIdx + 1] = ng;
            data[pIdx + 2] = nb;
          }
        }
      }
    }
  } else if (options.filter === 'grayscale') {
    for (let i = 0; i < data.length; i += 4) {
      const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      data[i] = lum;
      data[i + 1] = lum;
      data[i + 2] = lum;
    }
  }

  // Stage 4: Despeckle isolated dust/pepper noise dots + clean dark perimeter scanner rims
  if (useDespeckle && options.filter !== 'original') {
    applyIsolatedDespeckle(data, w, h);
    if (shadow01 >= 0.35 && options.filter !== 'grayscale') {
      cleanPerimeterBorderShadow(data, w, h);
    }
  }

  // Stage 5: Brightness & Contrast adjustment
  const bOffset = options.brightness * 1.5;
  const cFactor = (259 * (options.contrast * 1.7 + 255)) / (255 * (259 - options.contrast * 1.7));
  if (options.brightness !== 0 || options.contrast !== 0) {
    for (let i = 0; i < data.length; i += 4) {
      const r = cFactor * (data[i] + bOffset - 128) + 128;
      const g = cFactor * (data[i + 1] + bOffset - 128) + 128;
      const b = cFactor * (data[i + 2] + bOffset - 128) + 128;
      data[i] = r < 0 ? 0 : r > 255 ? 255 : Math.round(r);
      data[i + 1] = g < 0 ? 0 : g > 255 ? 255 : Math.round(g);
      data[i + 2] = b < 0 ? 0 : b > 255 ? 255 : Math.round(b);
    }
  }

  // Stage 6: Thresholded Unsharp Mask (sharpens text edges without amplifying smooth paper grain!)
  const sharpAmt = Math.max(0, Math.min(100, options.sharpness)) / 100;
  if (sharpAmt > 0.04 && pixelCount > 100) {
    const copy = new Uint8ClampedArray(data);
    const strength = sharpAmt * 0.85;
    const noiseFloor = 5 + denoise01 * 10;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = (y * w + x) * 4;
        const up = ((y - 1) * w + x) * 4;
        const dn = ((y + 1) * w + x) * 4;
        const lt = (y * w + (x - 1)) * 4;
        const rt = (y * w + (x + 1)) * 4;

        for (let c = 0; c < 3; c++) {
          const center = copy[idx + c];
          const avg = (copy[up + c] + copy[dn + c] + copy[lt + c] + copy[rt + c]) * 0.25;
          const delta = center - avg;
          if (Math.abs(delta) <= noiseFloor) continue;
          const sharpened = center + delta * strength;
          data[idx + c] = sharpened < 0 ? 0 : sharpened > 255 ? 255 : Math.round(sharpened);
        }
      }
    }
  }
}

/**
 * Cleans narrow dark scanner/desk edge strips touching the very outer 1.2% border of a warped page,
 * stopping immediately when clean white margin paper is reached so printed borders & stamps remain intact.
 */
function cleanPerimeterBorderShadow(data: Uint8ClampedArray, w: number, h: number): void {
  const maxBandX = Math.max(3, Math.min(18, Math.round(w * 0.012)));
  const maxBandY = Math.max(3, Math.min(18, Math.round(h * 0.012)));

  const isLowChromaShadow = (idx: number): boolean => {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    return lum < 215 && chroma < 24;
  };

  // Top & bottom rim inward flood up to maxBandY
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < maxBandY; y++) {
      const idx = (y * w + x) * 4;
      if (!isLowChromaShadow(idx)) break;
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
    }
    for (let y = h - 1; y >= h - maxBandY; y--) {
      const idx = (y * w + x) * 4;
      if (!isLowChromaShadow(idx)) break;
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
    }
  }

  // Left & right rim inward flood up to maxBandX
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < maxBandX; x++) {
      const idx = (y * w + x) * 4;
      if (!isLowChromaShadow(idx)) break;
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
    }
    for (let x = w - 1; x >= w - maxBandX; x--) {
      const idx = (y * w + x) * 4;
      if (!isLowChromaShadow(idx)) break;
      data[idx] = 255;
      data[idx + 1] = 255;
      data[idx + 2] = 255;
    }
  }
}

/**
 * Detailed perspective warp + optional automatic text-line deskew + multi-stage noise removal.
 */
export function warpAndCleanDocumentDetailed(
  sourceCanvas: HTMLCanvasElement,
  corners: QuadCorners,
  options: ScanEnhanceOptions
): WarpAndCleanResult {
  const srcW = sourceCanvas.width;
  const srcH = sourceCanvas.height;
  const srcCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) {
    return {
      canvas: sourceCanvas,
      appliedAutoDeskewDeg: 0,
      width: srcW,
      height: srcH,
    };
  }

  const srcPts = corners.map((pt) => ({
    x: pt.x * srcW,
    y: pt.y * srcH,
  }));

  const topW = Math.hypot(srcPts[1].x - srcPts[0].x, srcPts[1].y - srcPts[0].y);
  const botW = Math.hypot(srcPts[2].x - srcPts[3].x, srcPts[2].y - srcPts[3].y);
  const leftH = Math.hypot(srcPts[3].x - srcPts[0].x, srcPts[3].y - srcPts[0].y);
  const rightH = Math.hypot(srcPts[2].x - srcPts[1].x, srcPts[2].y - srcPts[1].y);

  let targetW = Math.max(80, Math.round(Math.max(topW, botW)));
  let targetH = Math.max(80, Math.round(Math.max(leftH, rightH)));

  if (options.aspectMode === 'auto') {
    const recoveredRatio = estimatePerspectiveAspectRatio(srcPts, srcW, srcH);
    const maxEdge = Math.max(targetW, targetH);
    if (recoveredRatio >= 1) {
      targetW = maxEdge;
      targetH = Math.max(80, Math.round(maxEdge / recoveredRatio));
    } else {
      targetH = maxEdge;
      targetW = Math.max(80, Math.round(maxEdge * recoveredRatio));
    }
  } else if (options.aspectMode === 'a4_portrait') {
    targetH = Math.round(targetW * 1.4142);
  } else if (options.aspectMode === 'a4_landscape') {
    targetW = Math.round(targetH * 1.4142);
  } else if (options.aspectMode === 'legal_portrait') {
    targetH = Math.round(targetW * (14 / 8.5));
  } else if (options.aspectMode === 'cnic_card') {
    targetW = Math.round(targetH * 1.586);
  }

  const maxDim = options.maxOutputDimension || 1654;
  const clampScale = Math.min(1, maxDim / Math.max(targetW, targetH));
  const dstW = Math.max(80, Math.round(targetW * clampScale));
  const dstH = Math.max(80, Math.round(targetH * clampScale));

  let workCanvas = document.createElement('canvas');
  workCanvas.width = dstW;
  workCanvas.height = dstH;
  const outCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  if (!outCtx) {
    return { canvas: workCanvas, appliedAutoDeskewDeg: 0, width: dstW, height: dstH };
  }

  const H = computeHomographyDstToSrc(dstW, dstH, srcPts);
  if (!H) {
    outCtx.drawImage(sourceCanvas, 0, 0, dstW, dstH);
  } else {
    const srcImgData = srcCtx.getImageData(0, 0, srcW, srcH);
    const sData = srcImgData.data;
    const dstImgData = outCtx.createImageData(dstW, dstH);
    const dData = dstImgData.data;

    const [h0, h1, h2, h3, h4, h5, h6, h7, h8] = H;

    // Inverse perspective warp with smooth bilinear interpolation
    for (let y = 0; y < dstH; y++) {
      const h1y_h2 = h1 * y + h2;
      const h4y_h5 = h4 * y + h5;
      const h7y_h8 = h7 * y + h8;

      for (let x = 0; x < dstW; x++) {
        const denom = h6 * x + h7y_h8;
        const sx = (h0 * x + h1y_h2) / denom;
        const sy = (h3 * x + h4y_h5) / denom;
        const dIdx = (y * dstW + x) * 4;

        if (sx >= 0 && sx < srcW - 1 && sy >= 0 && sy < srcH - 1) {
          const x0 = Math.floor(sx);
          const y0 = Math.floor(sy);
          const fx = sx - x0;
          const fy = sy - y0;
          const w00 = (1 - fx) * (1 - fy);
          const w10 = fx * (1 - fy);
          const w01 = (1 - fx) * fy;
          const w11 = fx * fy;

          const i00 = (y0 * srcW + x0) * 4;
          const i10 = i00 + 4;
          const i01 = i00 + srcW * 4;
          const i11 = i01 + 4;

          dData[dIdx] = Math.round(
            sData[i00] * w00 + sData[i10] * w10 + sData[i01] * w01 + sData[i11] * w11
          );
          dData[dIdx + 1] = Math.round(
            sData[i00 + 1] * w00 +
              sData[i10 + 1] * w10 +
              sData[i01 + 1] * w01 +
              sData[i11 + 1] * w11
          );
          dData[dIdx + 2] = Math.round(
            sData[i00 + 2] * w00 +
              sData[i10 + 2] * w10 +
              sData[i01 + 2] * w01 +
              sData[i11 + 2] * w11
          );
          dData[dIdx + 3] = 255;
        } else {
          dData[dIdx] = 255;
          dData[dIdx + 1] = 255;
          dData[dIdx + 2] = 255;
          dData[dIdx + 3] = 255;
        }
      }
    }
    outCtx.putImageData(dstImgData, 0, 0);
  }

  // Automatic residual text-line deskew (straightens subtle tilt left after corner warp)
  let appliedAutoDeskewDeg = 0;
  if (options.autoDeskew) {
    const skew = detectTextSkewAngle(workCanvas);
    if (skew.confidence >= 0.25 && Math.abs(skew.angleDeg) >= 0.4 && Math.abs(skew.angleDeg) <= 12) {
      workCanvas = rotateCanvasClean(workCanvas, skew.angleDeg);
      appliedAutoDeskewDeg = skew.angleDeg;
    }
  }

  const finalCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  if (finalCtx) {
    const finalImgData = finalCtx.getImageData(0, 0, workCanvas.width, workCanvas.height);
    enhanceDocumentImageData(finalImgData, options);
    finalCtx.putImageData(finalImgData, 0, 0);
  }

  return {
    canvas: workCanvas,
    appliedAutoDeskewDeg,
    width: workCanvas.width,
    height: workCanvas.height,
  };
}

/**
 * Backward-compatible warp + clean function returning HTMLCanvasElement directly.
 */
export function warpAndCleanDocument(
  sourceCanvas: HTMLCanvasElement,
  corners: QuadCorners,
  options: ScanEnhanceOptions
): HTMLCanvasElement {
  return warpAndCleanDocumentDetailed(sourceCanvas, corners, options).canvas;
}

/**
 * 1-Click end-to-end automatic document pipeline for raw uploaded image files:
 * Detects page edges -> warps perspective -> auto-deskews text lines -> removes shadows & noise -> returns clean File.
 */
export async function autoCleanDocumentFile(
  file: File,
  overrides?: Partial<ScanEnhanceOptions>
): Promise<{
  file: File;
  edgeResult: EdgeDetectionResult;
  appliedAutoDeskewDeg: number;
}> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Invalid image.'));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  const img = await loadImageElement(dataUrl);
  const oriented = buildOrientedSourceCanvas(img, 0, 0, 1800);
  const edgeResult = detectDocumentEdges(oriented);
  const corners: QuadCorners =
    edgeResult.confidence >= 0.34
      ? edgeResult.corners
      : [
          { x: 0.01, y: 0.01 },
          { x: 0.99, y: 0.01 },
          { x: 0.99, y: 0.99 },
          { x: 0.01, y: 0.99 },
        ];

  const opts: ScanEnhanceOptions = {
    ...DEFAULT_SCAN_OPTIONS,
    ...overrides,
    autoDeskew: overrides?.autoDeskew ?? true,
    maxOutputDimension: overrides?.maxOutputDimension ?? 1654,
  };

  const res = warpAndCleanDocumentDetailed(oriented, corners, opts);
  const cleanUrl = res.canvas.toDataURL('image/jpeg', 0.92);
  const baseName = file.name.replace(/\.[^.]+$/, '');
  const cleanedFile = dataUrlToImageFile(cleanUrl, `${baseName}_clean.jpg`);
  return {
    file: cleanedFile,
    edgeResult,
    appliedAutoDeskewDeg: res.appliedAutoDeskewDeg,
  };
}

/**
 * 1-Click end-to-end automatic document pipeline for any image URL (blob:, data:, or counter API URL):
 * Detects page edges -> refines lines -> warps perspective -> auto-deskews text -> removes background noise.
 */
export async function autoCleanImageUrl(
  imageUrl: string,
  overrides?: Partial<ScanEnhanceOptions>
): Promise<{
  cleanedDataUrl: string;
  edgeResult: EdgeDetectionResult;
  appliedAutoDeskewDeg: number;
  width: number;
  height: number;
}> {
  const img = await loadImageElement(imageUrl);
  const oriented = buildOrientedSourceCanvas(
    img,
    overrides?.rotate90Steps ?? 0,
    overrides?.fineAngleDeg ?? 0,
    1800
  );
  const edgeResult = detectDocumentEdges(oriented);
  const corners: QuadCorners =
    edgeResult.confidence >= 0.34
      ? edgeResult.corners
      : [
          { x: 0.01, y: 0.01 },
          { x: 0.99, y: 0.01 },
          { x: 0.99, y: 0.99 },
          { x: 0.01, y: 0.99 },
        ];

  const opts: ScanEnhanceOptions = {
    ...DEFAULT_SCAN_OPTIONS,
    ...overrides,
    autoDeskew: overrides?.autoDeskew ?? true,
    maxOutputDimension: overrides?.maxOutputDimension ?? 1654,
  };

  const res = warpAndCleanDocumentDetailed(oriented, corners, opts);
  return {
    cleanedDataUrl: res.canvas.toDataURL('image/jpeg', 0.92),
    edgeResult,
    appliedAutoDeskewDeg: res.appliedAutoDeskewDeg,
    width: res.width,
    height: res.height,
  };
}

/**
 * Packages one or more cleaned scan page dataUrls into a single crisp print-ready A4/Legal PDF File.
 */
export function buildMultiPageScanPdfFile(
  pageDataUrls: string[],
  paperSize: 'a4' | 'legal' | 'letter' = 'a4',
  fileName = `Scanned_Document_${Date.now().toString().slice(-5)}.pdf`
): File {
  const format = paperSize === 'legal' ? 'legal' : paperSize === 'letter' ? 'letter' : 'a4';
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format,
    compress: true,
  });

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const marginMm = 5;
  const maxW = pageW - marginMm * 2;
  const maxH = pageH - marginMm * 2;

  pageDataUrls.forEach((dataUrl, idx) => {
    if (idx > 0) pdf.addPage(format, 'portrait');
    const props = pdf.getImageProperties(dataUrl);
    const imgRatio = (props.width || 1) / (props.height || 1);
    let drawW = maxW;
    let drawH = drawW / imgRatio;
    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * imgRatio;
    }
    const offsetX = (pageW - drawW) / 2;
    const offsetY = (pageH - drawH) / 2;
    const fmt = dataUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
    pdf.addImage(dataUrl, fmt, offsetX, offsetY, drawW, drawH, undefined, 'FAST');
  });

  const blob = pdf.output('blob');
  return new File([blob], fileName, { type: 'application/pdf' });
}

export function dataUrlToImageFile(dataUrl: string, fileName: string): File {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0]?.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binStr = atob(parts[1] || '');
  const bytes = new Uint8Array(binStr.length);
  for (let i = 0; i < binStr.length; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return new File([bytes], fileName, { type: mime });
}
