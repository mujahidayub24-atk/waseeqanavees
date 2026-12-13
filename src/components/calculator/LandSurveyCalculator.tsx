import React, { useMemo, useState } from 'react';
import { MARLA_STANDARDS, MarlaStandard, formatSqFtValue, sqFtToKmfParts } from '../../utils/revenueCalculator';
import { PortalHeroBanner } from '../PortalHeroBanner';
import {
  Compass,
  Ruler,
  Printer,
  RotateCcw,
  Download,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Home,
  AlertTriangle,
  CheckCircle2,
  MapPin,
} from 'lucide-react';

type SurveyUnit = 'ft' | 'yd' | 'm' | 'karam';
type SurveyMode = 'simple' | 'quad' | 'polygon' | 'traverse' | 'gps';
type SimpleShape = 'rectangle' | 'square' | 'right_triangle' | 'triangle' | 'trapezoid' | 'parallelogram' | 'circle';
type QuadConstraint = 'diag_p1_p3' | 'diag_p2_p4' | 'angle_p1' | 'angle_p2';

interface Point2D {
  label: string;
  x: number;
  y: number;
}

interface GpsPoint {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

interface LandSurveyCalculatorProps {
  lang: 'ur' | 'en';
  onBack?: () => void;
  onGoHome?: () => void;
  embedded?: boolean;
}

const UNIT_TO_FT: Record<SurveyUnit, number> = {
  ft: 1,
  yd: 3,
  m: 3.280839895,
  karam: 5.5,
};

function unitLabel(u: SurveyUnit, isUrdu: boolean): string {
  if (u === 'ft') return isUrdu ? 'فٹ (Ft)' : 'Feet (ft)';
  if (u === 'yd') return isUrdu ? 'گز (Yd)' : 'Yards (yd)';
  if (u === 'm') return isUrdu ? 'میٹر (m)' : 'Meters (m)';
  return isUrdu ? 'کرم (5.5ft)' : 'Karam (5.5 ft)';
}

function heronArea(a: number, b: number, c: number): number | null {
  if (a <= 0 || b <= 0 || c <= 0) return null;
  if (a + b <= c || a + c <= b || b + c <= a) return null;
  const s = (a + b + c) / 2;
  return Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
}

function shoelaceArea(pts: Point2D[]): number {
  if (pts.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    sum += p1.x * p2.y - p2.x * p1.y;
  }
  return Math.abs(sum) / 2;
}

function perimeterOfPoints(pts: Point2D[]): number {
  if (pts.length < 2) return 0;
  let p = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    p += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return p;
}

export const LandSurveyCalculator: React.FC<LandSurveyCalculatorProps> = ({
  lang,
  onBack,
  onGoHome,
  embedded = false,
}) => {
  const isUrdu = lang === 'ur';

  const [plotName, setPlotName] = useState(isUrdu ? 'سروے پلاٹ نمبر 1' : 'Survey Plot #1');
  const [unit, setUnit] = useState<SurveyUnit>('ft');
  const [marlaStd, setMarlaStd] = useState<MarlaStandard>(272.25);
  const [mode, setMode] = useState<SurveyMode>('simple');

  // Mode 1: Simple Shapes
  const [shape, setShape] = useState<SimpleShape>('rectangle');
  const [dimA, setDimA] = useState(50);
  const [dimB, setDimB] = useState(35);
  const [dimC, setDimC] = useState(30);
  const [dimH, setDimH] = useState(28);

  // Mode 2: Irregular 4-Sided (Diagonal / Angle locked)
  const [qFront, setQFront] = useState(54);
  const [qRight, setQRight] = useState(42);
  const [qBack, setQBack] = useState(48);
  const [qLeft, setQLeft] = useState(46);
  const [qLockType, setQLockType] = useState<QuadConstraint>('diag_p1_p3');
  const [qLockVal, setQLockVal] = useState(67);

  // Mode 3: Multi-corner Polygon (5-8 corners)
  const [polySides, setPolySides] = useState<number[]>([50, 42, 38, 36, 44]);
  const [polyDiags, setPolyDiags] = useState<number[]>([68, 62]);

  // Mode 4: Coordinate / CAD Traverse Points
  const [cadPoints, setCadPoints] = useState<Point2D[]>([
    { label: 'P1', x: 0, y: 0 },
    { label: 'P2', x: 60, y: 0 },
    { label: 'P3', x: 56, y: 42 },
    { label: 'P4', x: 4, y: 45 },
  ]);

  // Mode 5: GPS WGS84 Geodesic Points
  const [gpsPoints, setGpsPoints] = useState<GpsPoint[]>([
    { id: 'g1', label: 'P1', lat: 33.90821, lng: 72.49112 },
    { id: 'g2', label: 'P2', lat: 33.90822, lng: 72.49145 },
    { id: 'g3', label: 'P3', lat: 33.90855, lng: 72.49147 },
    { id: 'g4', label: 'P4', lat: 33.90858, lng: 72.49115 },
  ]);

  const analysis = useMemo(() => {
    let areaSqUnits = 0;
    let perimeterUnits = 0;
    let points: Point2D[] = [];
    let diagonalLine: [Point2D, Point2D] | null = null;
    let errorMsg = '';
    let formulaNote = '';

    if (mode === 'simple') {
      const a = Math.max(0, Number(dimA) || 0);
      const b = Math.max(0, Number(dimB) || 0);
      const c = Math.max(0, Number(dimC) || 0);
      const h = Math.max(0, Number(dimH) || 0);

      if (shape === 'rectangle') {
        areaSqUnits = a * b;
        perimeterUnits = 2 * (a + b);
        points = [
          { label: 'P1', x: 0, y: 0 },
          { label: 'P2', x: a, y: 0 },
          { label: 'P3', x: a, y: b },
          { label: 'P4', x: 0, y: b },
        ];
        formulaNote = `${a} × ${b} = ${areaSqUnits.toFixed(2)}`;
      } else if (shape === 'square') {
        areaSqUnits = a * a;
        perimeterUnits = 4 * a;
        points = [
          { label: 'P1', x: 0, y: 0 },
          { label: 'P2', x: a, y: 0 },
          { label: 'P3', x: a, y: a },
          { label: 'P4', x: 0, y: a },
        ];
        formulaNote = `${a}² = ${areaSqUnits.toFixed(2)}`;
      } else if (shape === 'right_triangle') {
        areaSqUnits = 0.5 * a * b;
        perimeterUnits = a + b + Math.hypot(a, b);
        points = [
          { label: 'P1', x: 0, y: 0 },
          { label: 'P2', x: a, y: 0 },
          { label: 'P3', x: 0, y: b },
        ];
        formulaNote = `½ × ${a} × ${b}`;
      } else if (shape === 'triangle') {
        const ha = heronArea(a, b, c);
        if (ha === null) {
          errorMsg = isUrdu
            ? 'مثلث کے تینوں اطراف ریاضیاتی اصول (دو اطراف کا مجموعہ تیسرے سے بڑا ہو) پر پورے نہیں اترتے۔'
            : 'Triangle sides violate the triangle inequality rule.';
        } else {
          areaSqUnits = ha;
          perimeterUnits = a + b + c;
          const cosA = (a * a + c * c - b * b) / (2 * a);
          const py = Math.sqrt(Math.max(0, c * c - cosA * cosA));
          points = [
            { label: 'P1', x: 0, y: 0 },
            { label: 'P2', x: a, y: 0 },
            { label: 'P3', x: cosA, y: py },
          ];
          formulaNote = `Heron √[s(s-a)(s-b)(s-c)]`;
        }
      } else if (shape === 'trapezoid') {
        areaSqUnits = ((a + b) / 2) * h;
        const offset = (a - b) / 2;
        const leg = Math.hypot(offset, h);
        perimeterUnits = a + b + 2 * leg;
        points = [
          { label: 'P1', x: 0, y: 0 },
          { label: 'P2', x: a, y: 0 },
          { label: 'P3', x: a - offset, y: h },
          { label: 'P4', x: offset, y: h },
        ];
        formulaNote = `((${a} + ${b}) / 2) × ${h}`;
      } else if (shape === 'parallelogram') {
        areaSqUnits = a * h;
        const skew = b > h ? Math.sqrt(b * b - h * h) : 0;
        perimeterUnits = 2 * (a + b);
        points = [
          { label: 'P1', x: 0, y: 0 },
          { label: 'P2', x: a, y: 0 },
          { label: 'P3', x: a + skew, y: h },
          { label: 'P4', x: skew, y: h },
        ];
        formulaNote = `${a} × ${h}`;
      } else if (shape === 'circle') {
        areaSqUnits = Math.PI * a * a;
        perimeterUnits = 2 * Math.PI * a;
        const segs = 24;
        points = Array.from({ length: segs }, (_, idx) => {
          const ang = (idx / segs) * Math.PI * 2;
          return { label: idx % 6 === 0 ? `P${idx / 6 + 1}` : '', x: a + a * Math.cos(ang), y: a + a * Math.sin(ang) };
        });
        formulaNote = `π × ${a}²`;
      }
    } else if (mode === 'quad') {
      const a = Math.max(0, qFront);
      const b = Math.max(0, qRight);
      const c = Math.max(0, qBack);
      const d = Math.max(0, qLeft);
      const v = Math.max(0, qLockVal);
      if (a <= 0 || b <= 0 || c <= 0 || d <= 0 || v <= 0) {
        errorMsg = isUrdu ? 'تمام اطراف اور وتر/زاویہ صفر سے زیادہ درج کریں۔' : 'All sides and constraint must be > 0.';
      } else if (qLockType === 'diag_p1_p3') {
        const t1 = heronArea(a, b, v);
        const t2 = heronArea(v, c, d);
        if (t1 === null || t2 === null) {
          errorMsg = isUrdu
            ? `وتر P1–P3 (${v}) اطراف کے ساتھ مثلث نہیں بنا پا رہا۔`
            : `Diagonal P1–P3 (${v}) violates triangle inequality with sides.`;
        } else {
          areaSqUnits = t1 + t2;
          perimeterUnits = a + b + c + d;
          const p1: Point2D = { label: 'P1', x: 0, y: 0 };
          const p2: Point2D = { label: 'P2', x: a, y: 0 };
          const proj = (a * a + v * v - b * b) / (2 * a);
          const h3 = Math.sqrt(Math.max(0, v * v - proj * proj));
          const p3: Point2D = { label: 'P3', x: proj, y: h3 };
          const ux = proj / v;
          const uy = h3 / v;
          const proj4 = (v * v + d * d - c * c) / (2 * v);
          const h4 = Math.sqrt(Math.max(0, d * d - proj4 * proj4));
          const p4: Point2D = { label: 'P4', x: proj4 * ux - h4 * uy, y: proj4 * uy + h4 * ux };
          points = [p1, p2, p3, p4];
          diagonalLine = [p1, p3];
          formulaNote = `Δ₁(${t1.toFixed(2)}) + Δ₂(${t2.toFixed(2)})`;
        }
      } else if (qLockType === 'diag_p2_p4') {
        const t1 = heronArea(a, d, v);
        const t2 = heronArea(v, b, c);
        if (t1 === null || t2 === null) {
          errorMsg = isUrdu
            ? `وتر P2–P4 (${v}) اطراف کے ساتھ مثلث نہیں بنا پا رہا۔`
            : `Diagonal P2–P4 (${v}) violates triangle inequality.`;
        } else {
          areaSqUnits = t1 + t2;
          perimeterUnits = a + b + c + d;
          const p1: Point2D = { label: 'P1', x: 0, y: 0 };
          const p2: Point2D = { label: 'P2', x: a, y: 0 };
          const x4 = (a * a + d * d - v * v) / (2 * a);
          const y4 = Math.sqrt(Math.max(0, d * d - x4 * x4));
          const p4: Point2D = { label: 'P4', x: x4, y: y4 };
          const dx = x4 - a;
          const dy = y4;
          const ux = dx / v;
          const uy = dy / v;
          const x3p = (v * v + b * b - c * c) / (2 * v);
          const y3p = Math.sqrt(Math.max(0, b * b - x3p * x3p));
          const p3: Point2D = { label: 'P3', x: a + x3p * ux + y3p * uy, y: x3p * uy - y3p * ux };
          points = [p1, p2, p3, p4];
          diagonalLine = [p2, p4];
          formulaNote = `Δ₁(${t1.toFixed(2)}) + Δ₂(${t2.toFixed(2)})`;
        }
      } else if (qLockType === 'angle_p1' || qLockType === 'angle_p2') {
        if (v <= 0 || v >= 180) {
          errorMsg = isUrdu ? 'زاویہ 0° اور 180° کے درمیان ہونا چاہیے۔' : 'Interior angle must be between 0° and 180°.';
        } else {
          const rad = (v * Math.PI) / 180;
          const p1: Point2D = { label: 'P1', x: 0, y: 0 };
          const p2: Point2D = { label: 'P2', x: a, y: 0 };
          if (qLockType === 'angle_p1') {
            const p4: Point2D = { label: 'P4', x: d * Math.cos(rad), y: d * Math.sin(rad) };
            const diag24 = Math.hypot(p4.x - a, p4.y);
            const t1 = 0.5 * a * d * Math.sin(rad);
            const t2 = heronArea(diag24, b, c);
            if (t2 === null) {
              errorMsg = isUrdu
                ? `زاویہ P1=${v}° پر دائیں اور پیچھے کی اطراف بند نہیں ہو سکتیں۔`
                : `At P1=${v}°, right and back sides cannot close the plot.`;
            } else {
              areaSqUnits = t1 + t2;
              perimeterUnits = a + b + c + d;
              const ux = (p4.x - a) / diag24;
              const uy = p4.y / diag24;
              const xp = (diag24 * diag24 + b * b - c * c) / (2 * diag24);
              const yp = Math.sqrt(Math.max(0, b * b - xp * xp));
              const p3: Point2D = { label: 'P3', x: a + xp * ux + yp * uy, y: xp * uy - yp * ux };
              points = [p1, p2, p3, p4];
              diagonalLine = [p2, p4];
              formulaNote = `Angle P1=${v}° + Heron`;
            }
          } else {
            const p3: Point2D = { label: 'P3', x: a - b * Math.cos(rad), y: b * Math.sin(rad) };
            const diag13 = Math.hypot(p3.x, p3.y);
            const t1 = 0.5 * a * b * Math.sin(rad);
            const t2 = heronArea(diag13, c, d);
            if (t2 === null) {
              errorMsg = isUrdu
                ? `زاویہ P2=${v}° پر پیچھے اور بائیں اطراف بند نہیں ہو سکتیں۔`
                : `At P2=${v}°, back and left sides cannot close the plot.`;
            } else {
              areaSqUnits = t1 + t2;
              perimeterUnits = a + b + c + d;
              const ux = p3.x / diag13;
              const uy = p3.y / diag13;
              const xp = (diag13 * diag13 + d * d - c * c) / (2 * diag13);
              const yp = Math.sqrt(Math.max(0, d * d - xp * xp));
              const p4: Point2D = { label: 'P4', x: xp * ux - yp * uy, y: xp * uy + yp * ux };
              points = [p1, p2, p3, p4];
              diagonalLine = [p1, p3];
              formulaNote = `Angle P2=${v}° + Heron`;
            }
          }
        }
      }
    } else if (mode === 'polygon') {
      const n = polySides.length;
      const neededDiags = n - 3;
      if (polySides.some((s) => s <= 0) || polyDiags.slice(0, neededDiags).some((d) => d <= 0)) {
        errorMsg = isUrdu ? 'تمام اطراف اور وتر مثبت درج کریں۔' : 'All polygon sides and diagonals must be positive.';
      } else {
        const pts: Point2D[] = [
          { label: 'P1', x: 0, y: 0 },
          { label: 'P2', x: polySides[0], y: 0 },
        ];
        let total = 0;
        let ok = true;
        for (let k = 0; k <= n - 3; k++) {
          const prev = pts[pts.length - 1];
          const side1 = k === 0 ? polySides[0] : polyDiags[k - 1];
          const side2 = polySides[k + 1];
          const side3 = k === n - 3 ? polySides[n - 1] : polyDiags[k];
          const hA = heronArea(side1, side2, side3);
          if (hA === null) {
            errorMsg = isUrdu
              ? `مثلث P1–P${k + 2}–P${k + 3} کی لمبائیاں درست نہیں۔`
              : `Triangle P1–P${k + 2}–P${k + 3} violates triangle inequality.`;
            ok = false;
            break;
          }
          total += hA;
          const ux = prev.x / side1;
          const uy = prev.y / side1;
          const proj = (side1 * side1 + side3 * side3 - side2 * side2) / (2 * side1);
          const hh = Math.sqrt(Math.max(0, side3 * side3 - proj * proj));
          pts.push({
            label: `P${k + 3}`,
            x: proj * ux - hh * uy,
            y: proj * uy + hh * ux,
          });
        }
        if (ok) {
          areaSqUnits = total;
          perimeterUnits = polySides.reduce((acc, v) => acc + v, 0);
          points = pts;
          formulaNote = `${n - 2} Triangles Fan Triangulation`;
        }
      }
    } else if (mode === 'traverse') {
      if (cadPoints.length < 3) {
        errorMsg = isUrdu ? 'کم از کم 3 کونے (Points) درکار ہیں۔' : 'At least 3 points are required.';
      } else {
        points = cadPoints;
        areaSqUnits = shoelaceArea(cadPoints);
        perimeterUnits = perimeterOfPoints(cadPoints);
        formulaNote = `Coordinate Shoelace Formula (${cadPoints.length} vertices)`;
      }
    } else if (mode === 'gps') {
      if (gpsPoints.length < 3) {
        errorMsg = isUrdu ? 'کم از کم 3 GPS پوائنٹس درکار ہیں۔' : 'At least 3 GPS coordinates are required.';
      } else {
        const R = 6371007.181;
        const toRad = (deg: number) => (deg * Math.PI) / 180;
        let acc = 0;
        for (let i = 0; i < gpsPoints.length; i++) {
          const g1 = gpsPoints[i];
          const g2 = gpsPoints[(i + 1) % gpsPoints.length];
          acc += toRad(g2.lng - g1.lng) * (2 + Math.sin(toRad(g1.lat)) + Math.sin(toRad(g2.lat)));
        }
        const sqM = Math.abs((acc * R * R) / 2);
        const avgLat = gpsPoints.reduce((s, p) => s + p.lat, 0) / gpsPoints.length;
        const avgLng = gpsPoints.reduce((s, p) => s + p.lng, 0) / gpsPoints.length;
        const cosLat = Math.cos(toRad(avgLat));
        const R_eq = 6378137;
        const scale = UNIT_TO_FT[unit];
        points = gpsPoints.map((p, idx) => ({
          label: p.label || `P${idx + 1}`,
          x: (toRad(p.lng - avgLng) * R_eq * cosLat * 3.280839895) / scale,
          y: (toRad(p.lat - avgLat) * R_eq * 3.280839895) / scale,
        }));
        const sqFt = sqM * 10.7639104167;
        areaSqUnits = sqFt / (scale * scale);
        perimeterUnits = perimeterOfPoints(points);
        formulaNote = `WGS84 Spherical Geodesic Excess`;
      }
    }

    const factor = UNIT_TO_FT[unit];
    const areaSqFt = areaSqUnits * factor * factor;
    const perimeterFt = perimeterUnits * factor;
    const totalMarlas = areaSqFt / marlaStd;
    const totalKanals = totalMarlas / 20;
    const totalAcres = totalKanals / 8;
    const sqYards = areaSqFt / 9;
    const sqMeters = areaSqFt / 10.7639104167;
    const kmf = sqFtToKmfParts(areaSqFt, marlaStd);

    return {
      errorMsg,
      formulaNote,
      points,
      diagonalLine,
      areaSqUnits,
      perimeterUnits,
      areaSqFt,
      perimeterFt,
      totalMarlas,
      totalKanals,
      totalAcres,
      sqYards,
      sqMeters,
      kmf,
    };
  }, [mode, shape, dimA, dimB, dimC, dimH, qFront, qRight, qBack, qLeft, qLockType, qLockVal, polySides, polyDiags, cadPoints, gpsPoints, unit, marlaStd, isUrdu]);

  const svgView = useMemo(() => {
    if (analysis.points.length < 3) return null;
    const xs = analysis.points.map((p) => p.x);
    const ys = analysis.points.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const w = Math.max(1e-3, maxX - minX);
    const h = Math.max(1e-3, maxY - minY);
    const padX = w * 0.22;
    const padY = h * 0.22;
    const vbX = minX - padX;
    const vbY = minY - padY;
    const vbW = w + padX * 2;
    const vbH = h + padY * 2;
    const fontScale = Math.max(vbW, vbH) * 0.035;
    const strokeW = Math.max(vbW, vbH) * 0.006;

    return {
      viewBox: `${vbX} ${vbY} ${vbW} ${vbH}`,
      fontScale,
      strokeW,
      flipY: (y: number) => minY + maxY - y,
    };
  }, [analysis.points]);

  const handleDownloadDxf = () => {
    if (analysis.points.length < 3) return;
    const lines: string[] = ['0', 'SECTION', '2', 'ENTITIES'];
    analysis.points.forEach((p, idx) => {
      const next = analysis.points[(idx + 1) % analysis.points.length];
      lines.push(
        '0', 'LINE', '8', 'PLOT_BOUNDARY',
        '10', String(p.x.toFixed(4)), '20', String(p.y.toFixed(4)), '30', '0',
        '11', String(next.x.toFixed(4)), '21', String(next.y.toFixed(4)), '31', '0'
      );
    });
    lines.push('0', 'ENDSEC', '0', 'EOF');
    const blob = new Blob([lines.join('\n')], { type: 'application/dxf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plotName.replace(/\s+/g, '_') || 'survey_plot'}.dxf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setPlotName(isUrdu ? 'سروے پلاٹ نمبر 1' : 'Survey Plot #1');
    setUnit('ft');
    setMarlaStd(272.25);
    setDimA(50);
    setDimB(35);
    setDimC(30);
    setDimH(28);
    setQFront(54);
    setQRight(42);
    setQBack(48);
    setQLeft(46);
    setQLockType('diag_p1_p3');
    setQLockVal(67);
  };

  return (
    <div className="min-h-full bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {!embedded && (
        <PortalHeroBanner
          roleType="USER"
          variant="compact"
          isUrdu={isUrdu}
          headline={
            isUrdu
              ? 'پروفیشنل لینڈ ایریا اور سروے پلاٹ کیلکولیٹر'
              : 'Professional Land Area & Plot Survey Calculator'
          }
          badgeText={isUrdu ? 'ہیرون، شولیس، GPS و DXF' : 'Heron · Shoelace · GPS · DXF'}
          description={
            isUrdu
              ? 'مستطیل، مثلث، ذوزنقہ، غیر ہموار 4 تا 8 کونی پلاٹ، کوآرڈینیٹ اور GPS رقبہ پیمائش۔'
              : 'Measure regular, diagonal-locked irregular plots, polygons, Shoelace coordinates & GPS parcels.'
          }
          sealSubtitle={isUrdu ? 'سروے و پلاٹ پیمائش' : 'Land Survey Desk'}
          sealTag="Survey & CAD"
          leadingControl={
            (onBack || onGoHome) && (
              <div className="flex items-center gap-2 flex-wrap no-print">
                {onBack && (
                  <button
                    type="button"
                    onClick={onBack}
                    className="px-3 h-8 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {isUrdu ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
                    <span>{isUrdu ? 'واپس' : 'Back'}</span>
                  </button>
                )}
                {onGoHome && (
                  <button
                    type="button"
                    onClick={onGoHome}
                    className="px-3 h-8 rounded-lg bg-emerald-950/60 hover:bg-emerald-950/85 border border-emerald-200/35 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Home className="w-3.5 h-3.5 text-amber-300" />
                    <span>{isUrdu ? 'مرکزی صفحہ' : 'Main Page'}</span>
                  </button>
                )}
              </div>
            )
          }
        />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Top Configuration Strip */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4 no-print">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-900 text-amber-300 flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  {isUrdu ? 'پلاٹ پیمائش و آٹوکیڈ سروے اسٹوڈیو' : 'Land Survey & CAD Geometry Studio'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isUrdu ? 'مرلہ اسٹینڈرڈ 272.25 / 272 / 250 / 225 کے ساتھ درست پیمائش' : 'Exact triangulation & coordinate measurement across all Marla standards'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-3 h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'ری سیٹ' : 'Reset'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadDxf}
                disabled={analysis.points.length < 3}
                className="px-3 h-9 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-800 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" />
                <span>DXF Export</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 h-9 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'سروے رپورٹ پرنٹ' : 'Print Report'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isUrdu ? 'پلاٹ / موضع کا نام' : 'Plot / Mauza Title'}
              </label>
              <input
                type="text"
                value={plotName}
                onChange={(e) => setPlotName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isUrdu ? 'پیمائش کی اکائی (Unit)' : 'Input Unit'}
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as SurveyUnit)}
                className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                {(['ft', 'yd', 'm', 'karam'] as SurveyUnit[]).map((u) => (
                  <option key={u} value={u}>
                    {unitLabel(u, isUrdu)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                {isUrdu ? 'مرلہ اسٹینڈرڈ' : 'Marla Standard'}
              </label>
              <select
                value={marlaStd}
                onChange={(e) => setMarlaStd(Number(e.target.value) as MarlaStandard)}
                className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                {MARLA_STANDARDS.map((std) => (
                  <option key={std} value={std}>
                    {std} {isUrdu ? 'مربع فٹ / مرلہ' : 'sq.ft / Marla'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 5 Survey Mode Selector Buttons */}
          <div className="flex flex-wrap gap-2 pt-1">
            {(
              [
                { id: 'simple', ur: '۱۔ سادہ اشکال (مستطیل/مثلث/دائرہ)', en: '1. Regular Shapes' },
                { id: 'quad', ur: '۲۔ غیر ہموار 4 کونی پلاٹ (وتر/زاویہ)', en: '2. Irregular 4-Sided (Diagonal)' },
                { id: 'polygon', ur: '۳۔ کثیرالاضلاع (5 تا 8 کونے)', en: '3. Polygon (5–8 Corners)' },
                { id: 'traverse', ur: '۴۔ کوآرڈینیٹ (X, Y) شولیس', en: '4. Coordinate Shoelace' },
                { id: 'gps', ur: '۵۔ GPS (Lat / Lng) رقبہ', en: '5. GPS Geodesic' },
              ] as { id: SurveyMode; ur: string; en: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                  mode === tab.id
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {isUrdu ? tab.ur : tab.en}
              </button>
            ))}
          </div>
        </div>

        {/* Main Split Grid: Inputs + Live CAD SVG Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Inputs */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xs space-y-4 no-print">
            {mode === 'simple' && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {isUrdu ? 'پلاٹ کی شکل منتخب کریں' : 'Select Plot Shape'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'rectangle', ur: 'مستطیل', en: 'Rectangle' },
                        { id: 'square', ur: 'مربع', en: 'Square' },
                        { id: 'right_triangle', ur: 'قائمہ مثلث', en: 'Right Triangle' },
                        { id: 'triangle', ur: 'مثلث (3 اطراف)', en: 'Triangle (3 Sides)' },
                        { id: 'trapezoid', ur: 'ذوزنقہ', en: 'Trapezoid' },
                        { id: 'parallelogram', ur: 'متوازی الاضلاع', en: 'Parallelogram' },
                        { id: 'circle', ur: 'دائرہ', en: 'Circle' },
                      ] as { id: SimpleShape; ur: string; en: string }[]
                    ).map((sh) => (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() => setShape(sh.id)}
                        className={`px-2.5 py-2 rounded-lg border font-semibold transition-colors ${
                          shape === sh.id
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 text-emerald-800 dark:text-emerald-300'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {isUrdu ? sh.ur : sh.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      {shape === 'circle'
                        ? isUrdu ? 'رداس (Radius)' : 'Radius'
                        : shape === 'trapezoid'
                        ? isUrdu ? 'بڑا فرنٹ (Base 1)' : 'Side A (Base 1)'
                        : isUrdu ? 'لمبائی / فرنٹ (A)' : 'Length / Side A'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={dimA}
                      onChange={(e) => setDimA(parseFloat(e.target.value) || 0)}
                      className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono tabular-nums"
                    />
                  </div>

                  {shape !== 'square' && shape !== 'circle' && shape !== 'trapezoid' && (
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {isUrdu ? 'چوڑائی / سائیڈ B' : 'Width / Side B'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={dimB}
                        onChange={(e) => setDimB(parseFloat(e.target.value) || 0)}
                        className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono tabular-nums"
                      />
                    </div>
                  )}

                  {shape === 'trapezoid' && (
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {isUrdu ? 'مخالف سائیڈ (Base 2)' : 'Parallel Side B'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={dimB}
                        onChange={(e) => setDimB(parseFloat(e.target.value) || 0)}
                        className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono tabular-nums"
                      />
                    </div>
                  )}

                  {shape === 'triangle' && (
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {isUrdu ? 'تیسری سائیڈ (Side C)' : 'Side C'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={dimC}
                        onChange={(e) => setDimC(parseFloat(e.target.value) || 0)}
                        className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono tabular-nums"
                      />
                    </div>
                  )}

                  {(shape === 'trapezoid' || shape === 'parallelogram') && (
                    <div>
                      <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                        {isUrdu ? 'عمودی گہرائی (Height)' : 'Perpendicular Height'}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={dimH}
                        onChange={(e) => setDimH(parseFloat(e.target.value) || 0)}
                        className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono tabular-nums"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {mode === 'quad' && (
              <div className="space-y-3 text-xs">
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isUrdu
                    ? 'غیر ہموار پلاٹ کے لیے 4 اطراف کے ساتھ کم از کم ایک وتر (Diagonal) یا کونے کا زاویہ درج کریں تاکہ ہیرون فارمولے سے 100% درست رقبہ نکلے۔'
                    : 'Enter 4 boundary sides plus 1 diagonal or corner angle for exact Heron triangulation.'}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">{isUrdu ? 'فرنٹ (P1–P2)' : 'Front (P1–P2)'}</label>
                    <input type="number" min={0} step="any" value={qFront} onChange={(e) => setQFront(parseFloat(e.target.value) || 0)} className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono" />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">{isUrdu ? 'دائیں (P2–P3)' : 'Right (P2–P3)'}</label>
                    <input type="number" min={0} step="any" value={qRight} onChange={(e) => setQRight(parseFloat(e.target.value) || 0)} className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono" />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">{isUrdu ? 'پیچھے (P3–P4)' : 'Back (P3–P4)'}</label>
                    <input type="number" min={0} step="any" value={qBack} onChange={(e) => setQBack(parseFloat(e.target.value) || 0)} className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono" />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">{isUrdu ? 'بائیں (P4–P1)' : 'Left (P4–P1)'}</label>
                    <input type="number" min={0} step="any" value={qLeft} onChange={(e) => setQLeft(parseFloat(e.target.value) || 0)} className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block font-bold mb-1">{isUrdu ? 'قیدِ مثلث (Lock)' : 'Geometry Lock'}</label>
                    <select value={qLockType} onChange={(e) => setQLockType(e.target.value as QuadConstraint)} className="w-full h-9 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700">
                      <option value="diag_p1_p3">{isUrdu ? 'وتر P1–P3' : 'Diagonal P1–P3'}</option>
                      <option value="diag_p2_p4">{isUrdu ? 'وتر P2–P4' : 'Diagonal P2–P4'}</option>
                      <option value="angle_p1">{isUrdu ? 'کونا P1 زاویہ (°)' : 'Angle at P1 (°)'}</option>
                      <option value="angle_p2">{isUrdu ? 'کونا P2 زاویہ (°)' : 'Angle at P2 (°)'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">
                      {qLockType.startsWith('angle') ? (isUrdu ? 'زاویہ (ڈگری)' : 'Degrees') : isUrdu ? 'وتر کی لمبائی' : 'Diagonal Length'}
                    </label>
                    <input type="number" min={0} step="any" value={qLockVal} onChange={(e) => setQLockVal(parseFloat(e.target.value) || 0)} className="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono" />
                  </div>
                </div>
              </div>
            )}

            {mode === 'polygon' && (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{isUrdu ? 'کونوں کی تعداد:' : 'Corners:'} {polySides.length}</span>
                  <div className="flex items-center gap-1.5">
                    {[5, 6, 7, 8].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          setPolySides(Array.from({ length: n }, (_, idx) => polySides[idx] || 40));
                          setPolyDiags(Array.from({ length: n - 3 }, (_, idx) => polyDiags[idx] || 65));
                        }}
                        className={`px-2.5 py-1 rounded-md font-mono font-bold ${
                          polySides.length === n ? 'bg-emerald-700 text-white' : 'bg-slate-100 dark:bg-slate-800'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {polySides.map((val, idx) => (
                    <div key={idx}>
                      <label className="block text-[11px] font-semibold mb-0.5">
                        P{idx + 1}–P{idx === polySides.length - 1 ? 1 : idx + 2}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={val}
                        onChange={(e) => {
                          const next = [...polySides];
                          next[idx] = parseFloat(e.target.value) || 0;
                          setPolySides(next);
                        }}
                        className="w-full h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono"
                      />
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="font-bold mb-1.5">{isUrdu ? 'P1 سے وتر (Diagonals from P1)' : 'Diagonals from P1'}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {polyDiags.slice(0, polySides.length - 3).map((val, idx) => (
                      <div key={idx}>
                        <label className="block text-[11px] font-semibold mb-0.5">P1–P{idx + 3}</label>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={val}
                          onChange={(e) => {
                            const next = [...polyDiags];
                            next[idx] = parseFloat(e.target.value) || 0;
                            setPolyDiags(next);
                          }}
                          className="w-full h-8 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {mode === 'traverse' && (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{isUrdu ? 'کوآرڈینیٹ پوائنٹس (X, Y)' : 'Coordinate Points (X, Y)'}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setCadPoints((prev) => [
                        ...prev,
                        { label: `P${prev.length + 1}`, x: 0, y: 20 },
                      ])
                    }
                    className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'نیا پوائنٹ' : 'Add Point'}</span>
                  </button>
                </div>
                <div className="space-y-1.5 max-h-64 overflow-y-auto pe-1">
                  {cadPoints.map((pt, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                      <span className="col-span-2 font-mono font-bold text-emerald-700 dark:text-emerald-400">{pt.label}</span>
                      <input
                        type="number"
                        step="any"
                        value={pt.x}
                        onChange={(e) => {
                          const next = [...cadPoints];
                          next[idx] = { ...pt, x: parseFloat(e.target.value) || 0 };
                          setCadPoints(next);
                        }}
                        className="col-span-4 h-8 px-2 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                        aria-label={`${pt.label} X`}
                      />
                      <input
                        type="number"
                        step="any"
                        value={pt.y}
                        onChange={(e) => {
                          const next = [...cadPoints];
                          next[idx] = { ...pt, y: parseFloat(e.target.value) || 0 };
                          setCadPoints(next);
                        }}
                        className="col-span-4 h-8 px-2 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                        aria-label={`${pt.label} Y`}
                      />
                      <button
                        type="button"
                        disabled={cadPoints.length <= 3}
                        onClick={() => setCadPoints((prev) => prev.filter((_, i) => i !== idx).map((p, i) => ({ ...p, label: `P${i + 1}` })))}
                        className="col-span-2 h-8 flex items-center justify-center text-rose-600 disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {mode === 'gps' && (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isUrdu ? 'GPS نقاط (Lat / Lng)' : 'GPS Points (Lat / Lng)'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setGpsPoints((prev) => [
                        ...prev,
                        { id: `g-${Date.now()}`, label: `P${prev.length + 1}`, lat: prev[prev.length - 1]?.lat || 33.908, lng: prev[prev.length - 1]?.lng || 72.491 },
                      ])
                    }
                    className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'نیا GPS' : 'Add GPS'}</span>
                  </button>
                </div>
                <div className="space-y-1.5 max-h-64 overflow-y-auto pe-1">
                  {gpsPoints.map((pt, idx) => (
                    <div key={pt.id} className="grid grid-cols-12 gap-1.5 items-center">
                      <span className="col-span-2 font-mono font-bold text-emerald-700 dark:text-emerald-400">{pt.label}</span>
                      <input
                        type="number"
                        step="0.00001"
                        value={pt.lat}
                        onChange={(e) => {
                          const next = [...gpsPoints];
                          next[idx] = { ...pt, lat: parseFloat(e.target.value) || 0 };
                          setGpsPoints(next);
                        }}
                        className="col-span-4 h-8 px-2 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                      />
                      <input
                        type="number"
                        step="0.00001"
                        value={pt.lng}
                        onChange={(e) => {
                          const next = [...gpsPoints];
                          next[idx] = { ...pt, lng: parseFloat(e.target.value) || 0 };
                          setGpsPoints(next);
                        }}
                        className="col-span-4 h-8 px-2 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                      />
                      <button
                        type="button"
                        disabled={gpsPoints.length <= 3}
                        onClick={() => setGpsPoints((prev) => prev.filter((_, i) => i !== idx).map((p, i) => ({ ...p, label: `P${i + 1}` })))}
                        className="col-span-2 h-8 flex items-center justify-center text-rose-600 disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {analysis.errorMsg ? (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{analysis.errorMsg}</span>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="font-mono">{analysis.formulaNote}</span>
              </div>
            )}
          </div>

          {/* Right: Printable CAD Diagram & Output Results */}
          <div className="lg:col-span-7 space-y-5 printable-document">
            {/* Printable Header */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{plotName}</h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {isUrdu ? 'کل رقبہ:' : 'Total Area:'}{' '}
                    <strong className="text-emerald-700 dark:text-emerald-400 font-mono">
                      {analysis.kmf.k}K - {analysis.kmf.m}M - {formatSqFtValue(analysis.kmf.f)}F
                    </strong>{' '}
                    ({marlaStd} sq.ft/Marla)
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {isUrdu ? 'احاطہ:' : 'Perimeter:'} {analysis.perimeterFt.toFixed(2)} ft
                </span>
              </div>

              {/* 6 Output Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">{isUrdu ? 'مربع فٹ (Sq.Ft)' : 'Square Feet'}</div>
                  <div className="text-lg font-extrabold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    {analysis.areaSqFt.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">{isUrdu ? 'کل مرلے (Marla)' : 'Total Marlas'}</div>
                  <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                    {analysis.totalMarlas.toFixed(3)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">{isUrdu ? 'کل کنال (Kanal)' : 'Total Kanals'}</div>
                  <div className="text-lg font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                    {analysis.totalKanals.toFixed(4)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">{isUrdu ? 'کل ایکڑ (Acre)' : 'Total Acres'}</div>
                  <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {analysis.totalAcres.toFixed(4)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">{isUrdu ? 'مربع گز (Sq.Yd)' : 'Square Yards'}</div>
                  <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {analysis.sqYards.toFixed(2)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">{isUrdu ? 'مربع میٹر (Sq.M)' : 'Square Meters'}</div>
                  <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {analysis.sqMeters.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Interactive SVG Plot Sketch */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <div className="flex items-center justify-between text-[11px] text-slate-500 mb-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Ruler className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isUrdu ? 'پلاٹ کا اسکیلڈ نقشہ (CAD Plot Blueprint)' : 'Scaled Plot CAD Blueprint'}</span>
                  </span>
                  <span className="font-mono">{unitLabel(unit, isUrdu)}</span>
                </div>

                {svgView && analysis.points.length >= 3 ? (
                  <svg
                    viewBox={svgView.viewBox}
                    className="w-full h-64 sm:h-72 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800"
                  >
                    <polygon
                      points={analysis.points.map((p) => `${p.x},${svgView.flipY(p.y)}`).join(' ')}
                      fill="rgba(5, 150, 105, 0.14)"
                      stroke="#047857"
                      strokeWidth={svgView.strokeW}
                      strokeLinejoin="round"
                    />
                    {analysis.diagonalLine && (
                      <line
                        x1={analysis.diagonalLine[0].x}
                        y1={svgView.flipY(analysis.diagonalLine[0].y)}
                        x2={analysis.diagonalLine[1].x}
                        y2={svgView.flipY(analysis.diagonalLine[1].y)}
                        stroke="#d97706"
                        strokeWidth={svgView.strokeW * 0.75}
                        strokeDasharray={`${svgView.strokeW * 3} ${svgView.strokeW * 2}`}
                      />
                    )}
                    {analysis.points.map((p, idx) => {
                      const next = analysis.points[(idx + 1) % analysis.points.length];
                      const segLen = Math.hypot(next.x - p.x, next.y - p.y);
                      const midX = (p.x + next.x) / 2;
                      const midY = svgView.flipY((p.y + next.y) / 2);
                      return (
                        <g key={idx}>
                          {p.label && (
                            <>
                              <circle
                                cx={p.x}
                                cy={svgView.flipY(p.y)}
                                r={svgView.strokeW * 1.9}
                                fill="#f59e0b"
                                stroke="#064e3b"
                                strokeWidth={svgView.strokeW * 0.5}
                              />
                              <text
                                x={p.x + svgView.fontScale * 0.5}
                                y={svgView.flipY(p.y) - svgView.fontScale * 0.4}
                                fontSize={svgView.fontScale * 0.9}
                                fontWeight="bold"
                                fill="#0f172a"
                              >
                                {p.label}
                              </text>
                            </>
                          )}
                          {shape !== 'circle' && segLen > 0 && (
                            <text
                              x={midX}
                              y={midY}
                              fontSize={svgView.fontScale * 0.8}
                              fill="#065f46"
                              fontWeight="600"
                              textAnchor="middle"
                            >
                              {segLen.toFixed(1)}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                ) : (
                  <div className="h-56 flex items-center justify-center text-xs text-slate-400">
                    {isUrdu ? 'درست پیمائش درج کریں تاکہ نقشہ بن سکے' : 'Enter valid dimensions to preview plot sketch'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
