import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Columns2,
  Compass,
  Crop,
  Download,
  Eraser,
  Eye,
  FileText,
  Images,
  Image as ImageIcon,
  Layers,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  ScanLine,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Video,
  VideoOff,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import {
  buildMultiPageScanPdfFile,
  buildOrientedSourceCanvas,
  computeQuadStabilityDelta,
  dataUrlToImageFile,
  DEFAULT_QUAD_CORNERS,
  DEFAULT_SCAN_OPTIONS,
  detectDocumentEdges,
  detectTextSkewAngle,
  EdgeDetectionResult,
  loadImageElement,
  QuadCorners,
  ScanAspectMode,
  ScanEnhanceOptions,
  ScanFilterMode,
  warpAndCleanDocumentDetailed,
} from '../../utils/documentImageProcessor';

export interface ScannedPageRecord {
  id: string;
  label: string;
  cleanedDataUrl: string;
  originalDataUrl: string;
  width: number;
  height: number;
  edgeConfidence?: number;
  appliedAutoDeskewDeg?: number;
}

interface DocumentScannerModalProps {
  open: boolean;
  onClose: () => void;
  lang: 'ur' | 'en';
  initialFile?: File | null;
  initialImageUrl?: string | null;
  onAttachFiles: (files: File[], pageCountOverride?: number) => void;
  onApplyCleanedDataUrl?: (
    dataUrl: string,
    meta: {
      appliedAutoDeskewDeg: number;
      width: number;
      height: number;
      edgeConfidence: number;
    }
  ) => void;
}

const CORNER_LABELS = ['TL', 'TR', 'BR', 'BL'] as const;
const LIVE_STABLE_FRAMES_TARGET = 6;

export const DocumentScannerModal: React.FC<DocumentScannerModalProps> = ({
  open,
  onClose,
  lang,
  initialFile = null,
  initialImageUrl = null,
  onAttachFiles,
  onApplyCleanedDataUrl,
}) => {
  const isUrdu = lang === 'ur';

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const batchInputRef = useRef<HTMLInputElement | null>(null);
  const cropBoxRef = useRef<HTMLDivElement | null>(null);
  const loupeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const liveStreamRef = useRef<MediaStream | null>(null);
  const liveProbeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastLiveQuadRef = useRef<QuadCorners | null>(null);
  const steadyFramesRef = useRef<number>(0);

  const [step, setStep] = useState<'capture' | 'live_camera' | 'crop' | 'enhance'>('capture');
  const [liveCameraError, setLiveCameraError] = useState<string | null>(null);
  const [liveCameraReady, setLiveCameraReady] = useState(false);
  const [liveAutoCapture, setLiveAutoCapture] = useState(true);
  const [liveEdgeResult, setLiveEdgeResult] = useState<EdgeDetectionResult | null>(null);
  const [liveSteadyCount, setLiveSteadyCount] = useState(0);
  const [batchProgress, setBatchProgress] = useState<{ done: number; total: number; fileName: string } | null>(null);
  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null);
  const [orientedPreviewUrl, setOrientedPreviewUrl] = useState<string | null>(null);
  const [orientedDims, setOrientedDims] = useState<{ w: number; h: number }>({ w: 1, h: 1 });
  const [cleanedPreviewUrl, setCleanedPreviewUrl] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState<'after' | 'split' | 'before'>('after');
  const [splitPos, setSplitPos] = useState<number>(50);

  const [corners, setCorners] = useState<QuadCorners>(DEFAULT_QUAD_CORNERS);
  const [edgeInfo, setEdgeInfo] = useState<EdgeDetectionResult | null>(null);
  const [appliedAutoDeskewDeg, setAppliedAutoDeskewDeg] = useState<number>(0);
  const [deskewFeedback, setDeskewFeedback] = useState<string | null>(null);
  const [draggingCorner, setDraggingCorner] = useState<number | null>(null);
  const [options, setOptions] = useState<ScanEnhanceOptions>(DEFAULT_SCAN_OPTIONS);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [savedPages, setSavedPages] = useState<ScannedPageRecord[]>([]);
  const [pdfPaperSize, setPdfPaperSize] = useState<'a4' | 'legal' | 'letter'>('a4');

  const sourceImgRef = useRef<HTMLImageElement | null>(null);
  const orientedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevRotateStepsRef = useRef<0 | 1 | 2 | 3>(0);

  const loadSourceFromDataUrl = useCallback(
    async (dataUrl: string, instantAutoEnhance = false) => {
      setProcessing(true);
      setErrorMsg(null);
      setDeskewFeedback(null);
      try {
        const img = await loadImageElement(dataUrl);
        sourceImgRef.current = img;
        setRawImageUrl(dataUrl);

        const nextOpts: ScanEnhanceOptions = { ...DEFAULT_SCAN_OPTIONS };
        setOptions(nextOpts);
        prevRotateStepsRef.current = 0;

        const oriented = buildOrientedSourceCanvas(img, 0, 0, 1600);
        orientedCanvasRef.current = oriented;
        setOrientedDims({ w: oriented.width, h: oriented.height });
        setOrientedPreviewUrl(oriented.toDataURL('image/jpeg', 0.88));

        const detected = detectDocumentEdges(oriented);
        setEdgeInfo(detected);
        setCorners(detected.corners);
        setCleanedPreviewUrl(null);
        setCompareMode('after');
        setAppliedAutoDeskewDeg(0);

        if (instantAutoEnhance) {
          const result = warpAndCleanDocumentDetailed(oriented, detected.corners, {
            ...nextOpts,
            maxOutputDimension: 1100,
          });
          setCleanedPreviewUrl(result.canvas.toDataURL('image/jpeg', 0.88));
          setAppliedAutoDeskewDeg(result.appliedAutoDeskewDeg);
          setStep('enhance');
        } else {
          setStep('crop');
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : isUrdu
            ? 'تصویر لوڈ کرنے میں خرابی آئی۔'
            : 'Could not load image.'
        );
      } finally {
        setProcessing(false);
      }
    },
    [isUrdu]
  );

  const handleFilePicked = useCallback(
    (file: File | null, instantAutoEnhance = false) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        setErrorMsg(
          isUrdu
            ? 'اسکینر کے لیے صرف تصویر (JPG / PNG / WebP) منتخب کریں۔'
            : 'Please select an image file (JPG, PNG, WebP) for scanning.'
        );
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          void loadSourceFromDataUrl(reader.result, instantAutoEnhance);
        }
      };
      reader.onerror = () => {
        setErrorMsg(isUrdu ? 'فائل پڑھنے میں مسئلہ آیا۔' : 'Failed to read selected file.');
      };
      reader.readAsDataURL(file);
    },
    [isUrdu, loadSourceFromDataUrl]
  );

  const stopLiveCamera = useCallback(() => {
    if (liveStreamRef.current) {
      liveStreamRef.current.getTracks().forEach((track) => track.stop());
      liveStreamRef.current = null;
    }
    if (liveVideoRef.current) {
      liveVideoRef.current.srcObject = null;
    }
    setLiveCameraReady(false);
    setLiveEdgeResult(null);
    setLiveSteadyCount(0);
    lastLiveQuadRef.current = null;
    steadyFramesRef.current = 0;
  }, []);

  const captureFrameFromLiveVideo = useCallback(
    (instantAutoEnhance: boolean) => {
      const video = liveVideoRef.current;
      if (!video || video.videoWidth < 64 || video.videoHeight < 64) return;
      const snap = document.createElement('canvas');
      snap.width = video.videoWidth;
      snap.height = video.videoHeight;
      const ctx = snap.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, snap.width, snap.height);
      const dataUrl = snap.toDataURL('image/jpeg', 0.94);
      stopLiveCamera();
      void loadSourceFromDataUrl(dataUrl, instantAutoEnhance);
    },
    [loadSourceFromDataUrl, stopLiveCamera]
  );

  // Manage live camera stream + real-time automatic edge detection loop
  useEffect(() => {
    if (!open || step !== 'live_camera') {
      stopLiveCamera();
      return;
    }

    let cancelled = false;
    let intervalId: number | null = null;
    setLiveCameraError(null);
    setLiveCameraReady(false);
    setLiveEdgeResult(null);
    setLiveSteadyCount(0);
    lastLiveQuadRef.current = null;
    steadyFramesRef.current = 0;

    const startCamera = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setLiveCameraError(
          isUrdu
            ? 'اس براؤزر میں لائیو کیمرہ دستیاب نہیں۔ نیچے موبائل کیمرہ یا گیلری استعمال کریں۔'
            : 'Live camera stream is not supported in this browser. Use native camera capture or upload below.'
        );
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        liveStreamRef.current = stream;
        const video = liveVideoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => undefined);
          if (!cancelled) {
            setLiveCameraReady(true);
          }
        }

        if (!liveProbeCanvasRef.current) {
          liveProbeCanvasRef.current = document.createElement('canvas');
        }

        intervalId = window.setInterval(() => {
          if (cancelled) return;
          const v = liveVideoRef.current;
          const probe = liveProbeCanvasRef.current;
          if (!v || !probe || v.readyState < 2 || v.videoWidth < 80 || v.videoHeight < 80) return;

          const scale = Math.min(1, 340 / Math.max(v.videoWidth, v.videoHeight));
          const pw = Math.max(80, Math.round(v.videoWidth * scale));
          const ph = Math.max(80, Math.round(v.videoHeight * scale));
          if (probe.width !== pw || probe.height !== ph) {
            probe.width = pw;
            probe.height = ph;
          }
          const pctx = probe.getContext('2d', { willReadFrequently: true });
          if (!pctx) return;
          pctx.drawImage(v, 0, 0, pw, ph);

          const detected = detectDocumentEdges(probe);
          setLiveEdgeResult(detected);

          const goodLock = detected.method !== 'fallback' && detected.confidence >= 0.46;
          if (goodLock) {
            const prev = lastLiveQuadRef.current;
            const delta = prev ? computeQuadStabilityDelta(prev, detected.corners) : 0;
            lastLiveQuadRef.current = detected.corners;
            if (prev && delta <= 0.028) {
              steadyFramesRef.current += 1;
            } else {
              steadyFramesRef.current = 1;
            }
          } else {
            steadyFramesRef.current = 0;
            lastLiveQuadRef.current = null;
          }
          setLiveSteadyCount(steadyFramesRef.current);

          if (liveAutoCapture && steadyFramesRef.current >= LIVE_STABLE_FRAMES_TARGET) {
            if (intervalId !== null) {
              window.clearInterval(intervalId);
              intervalId = null;
            }
            captureFrameFromLiveVideo(true);
          }
        }, 185);
      } catch (err) {
        if (!cancelled) {
          setLiveCameraError(
            err instanceof Error && err.name === 'NotAllowedError'
              ? isUrdu
                ? 'کیمرہ کی اجازت نہیں ملی۔ براہ کرم کیمرہ کی اجازت دیں یا نیچے تصویر اپ لوڈ کریں۔'
                : 'Camera permission was denied. Allow camera access or use Upload / Native Camera below.'
              : isUrdu
              ? 'کیمرہ شروع نہیں ہو سکا۔ نیچے تصویر اپ لوڈ یا ڈیوائس کیمرہ استعمال کریں۔'
              : 'Could not open live camera. Use Native Camera or Gallery Upload below.'
          );
        }
      }
    };

    void startCamera();
    return () => {
      cancelled = true;
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
      stopLiveCamera();
    };
  }, [captureFrameFromLiveVideo, isUrdu, liveAutoCapture, open, step, stopLiveCamera]);

  // Multi-photo batch automatic edge detection, deskew & background noise removal
  const handleBatchAutoScanFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      const images = Array.from(fileList)
        .filter((f) => f.type.startsWith('image/'))
        .slice(0, 12);
      if (images.length === 0) {
        setErrorMsg(
          isUrdu
            ? 'بیچ اسکین کے لیے کم از کم ایک تصویر منتخب کریں۔'
            : 'Please select at least one image file for batch auto-scanning.'
        );
        return;
      }

      setProcessing(true);
      setErrorMsg(null);
      const newRecords: ScannedPageRecord[] = [];
      try {
        for (let idx = 0; idx < images.length; idx++) {
          const file = images[idx];
          setBatchProgress({ done: idx + 1, total: images.length, fileName: file.name });
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () =>
              typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Read error'));
            reader.onerror = () => reject(new Error('Read error'));
            reader.readAsDataURL(file);
          });
          const img = await loadImageElement(dataUrl);
          const oriented = buildOrientedSourceCanvas(img, 0, 0, 1700);
          const detected = detectDocumentEdges(oriented);
          const cleaned = warpAndCleanDocumentDetailed(oriented, detected.corners, {
            ...DEFAULT_SCAN_OPTIONS,
            autoDeskew: true,
            despeckle: true,
            maxOutputDimension: 1650,
          });
          newRecords.push({
            id: `batch-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            label: isUrdu ? `صفحہ ${savedPages.length + newRecords.length + 1}` : `Page ${savedPages.length + newRecords.length + 1}`,
            cleanedDataUrl: cleaned.canvas.toDataURL('image/jpeg', 0.91),
            originalDataUrl: oriented.toDataURL('image/jpeg', 0.8),
            width: cleaned.width,
            height: cleaned.height,
            edgeConfidence: detected.confidence,
            appliedAutoDeskewDeg: cleaned.appliedAutoDeskewDeg,
          });
        }
        if (newRecords.length > 0) {
          setSavedPages((prev) => [...prev, ...newRecords]);
          setStep('capture');
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : isUrdu
            ? 'بیچ خودکار اسکین کے دوران خرابی آئی۔'
            : 'Batch auto-scan encountered an error.'
        );
      } finally {
        setBatchProgress(null);
        setProcessing(false);
      }
    },
    [isUrdu, savedPages.length]
  );

  // Support opening modal directly with a photo file or existing image URL (e.g. operator queue preview)
  useEffect(() => {
    if (!open) {
      stopLiveCamera();
      return;
    }
    if (initialFile) {
      handleFilePicked(initialFile);
    } else if (initialImageUrl) {
      void loadSourceFromDataUrl(initialImageUrl, false);
    }
  }, [open, initialFile, initialImageUrl, handleFilePicked, loadSourceFromDataUrl, stopLiveCamera]);

  // Rebuild oriented canvas whenever rotate90Steps or fineAngleDeg changes
  useEffect(() => {
    const img = sourceImgRef.current;
    if (!img || !rawImageUrl) return;
    const oriented = buildOrientedSourceCanvas(
      img,
      options.rotate90Steps,
      options.fineAngleDeg,
      1600
    );
    orientedCanvasRef.current = oriented;
    setOrientedDims({ w: oriented.width, h: oriented.height });
    setOrientedPreviewUrl(oriented.toDataURL('image/jpeg', 0.88));

    // Re-detect edges automatically whenever 90-degree rotation changes
    if (prevRotateStepsRef.current !== options.rotate90Steps) {
      prevRotateStepsRef.current = options.rotate90Steps;
      const detected = detectDocumentEdges(oriented);
      setEdgeInfo(detected);
      setCorners(detected.corners);
    }
  }, [rawImageUrl, options.rotate90Steps, options.fineAngleDeg]);

  // Draw live 2.5x magnifier loupe when dragging any corner handle
  useEffect(() => {
    if (draggingCorner === null) return;
    const loupe = loupeCanvasRef.current;
    const src = orientedCanvasRef.current;
    if (!loupe || !src) return;
    const ctx = loupe.getContext('2d');
    if (!ctx) return;

    const pt = corners[draggingCorner];
    const size = 112;
    loupe.width = size;
    loupe.height = size;
    const cx = pt.x * src.width;
    const cy = pt.y * src.height;
    const patchSize = Math.max(48, Math.round(Math.min(src.width, src.height) * 0.14));
    const sx = cx - patchSize / 2;
    const sy = cy - patchSize / 2;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(src, sx, sy, patchSize, patchSize, 0, 0, size, size);

    // Emerald precision crosshair
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 7, 0, Math.PI * 2);
    ctx.stroke();
  }, [draggingCorner, corners]);

  // Re-run warp & clean whenever user is on enhance step and changes filter/sliders
  const runWarpAndClean = useCallback(
    (overrideOpts?: ScanEnhanceOptions, highRes = false, overrideCorners?: QuadCorners) => {
      const oriented = orientedCanvasRef.current;
      if (!oriented) return null;
      const activeOpts = overrideOpts || options;
      const activeCorners = overrideCorners || corners;
      setProcessing(true);
      try {
        const result = warpAndCleanDocumentDetailed(oriented, activeCorners, {
          ...activeOpts,
          maxOutputDimension: highRes ? 1754 : 1100,
        });
        const dataUrl = result.canvas.toDataURL('image/jpeg', highRes ? 0.92 : 0.87);
        setCleanedPreviewUrl(dataUrl);
        setAppliedAutoDeskewDeg(result.appliedAutoDeskewDeg);
        return {
          dataUrl,
          width: result.width,
          height: result.height,
        };
      } finally {
        setProcessing(false);
      }
    },
    [corners, options]
  );

  useEffect(() => {
    if (step !== 'enhance') return;
    const timer = window.setTimeout(() => {
      runWarpAndClean(options, false);
    }, 65);
    return () => window.clearTimeout(timer);
  }, [
    step,
    options.filter,
    options.brightness,
    options.contrast,
    options.sharpness,
    options.aspectMode,
    options.denoiseStrength,
    options.shadowRemoval,
    options.despeckle,
    options.autoDeskew,
    runWarpAndClean,
  ]);

  const handleProceedToEnhance = () => {
    setStep('enhance');
    setCompareMode('after');
    window.setTimeout(() => {
      runWarpAndClean(options, false);
    }, 20);
  };

  const handleAutoDetectCorners = () => {
    const oriented = orientedCanvasRef.current;
    if (!oriented) return;
    setProcessing(true);
    try {
      const detected = detectDocumentEdges(oriented);
      setEdgeInfo(detected);
      setCorners(detected.corners);
    } finally {
      setProcessing(false);
    }
  };

  const handleAutoDeskewText = () => {
    const oriented = orientedCanvasRef.current;
    if (!oriented) return;
    setProcessing(true);
    try {
      const skew = detectTextSkewAngle(oriented);
      if (Math.abs(skew.angleDeg) >= 0.3 && skew.confidence >= 0.2) {
        setOptions((prev) => ({
          ...prev,
          fineAngleDeg: Math.max(-25, Math.min(25, Number((prev.fineAngleDeg + skew.angleDeg).toFixed(1)))),
        }));
        setDeskewFeedback(
          isUrdu
            ? `متن ${skew.angleDeg > 0 ? `+${skew.angleDeg}` : skew.angleDeg}° خودکار سیدھا کیا گیا`
            : `Auto-straightened by ${skew.angleDeg > 0 ? `+${skew.angleDeg}` : skew.angleDeg}°`
        );
      } else {
        setDeskewFeedback(
          isUrdu ? 'صفحہ پہلے سے سیدھا ہے (0°)' : 'Page text lines are already level (0°)'
        );
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleOneClickAutoClean = () => {
    const oriented = orientedCanvasRef.current;
    if (!oriented) return;
    const detected = detectDocumentEdges(oriented);
    setEdgeInfo(detected);
    setCorners(detected.corners);
    const autoOpts: ScanEnhanceOptions = {
      ...options,
      autoDeskew: true,
      denoiseStrength: Math.max(55, options.denoiseStrength ?? 55),
      shadowRemoval: Math.max(80, options.shadowRemoval ?? 80),
      despeckle: true,
    };
    setOptions(autoOpts);
    setStep('enhance');
    setCompareMode('after');
    window.setTimeout(() => {
      runWarpAndClean(autoOpts, false, detected.corners);
    }, 20);
  };

  const handleResetFullFrame = () => {
    setCorners([
      { x: 0.01, y: 0.01 },
      { x: 0.99, y: 0.01 },
      { x: 0.99, y: 0.99 },
      { x: 0.01, y: 0.99 },
    ]);
    setEdgeInfo(null);
  };

  const updateCornerFromPointer = useCallback((clientX: number, clientY: number, idx: number) => {
    const box = cropBoxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(0.005, Math.min(0.995, (clientX - rect.left) / rect.width));
    const ny = Math.max(0.005, Math.min(0.995, (clientY - rect.top) / rect.height));
    setCorners((prev) => {
      const next: QuadCorners = [
        { ...prev[0] },
        { ...prev[1] },
        { ...prev[2] },
        { ...prev[3] },
      ];
      next[idx] = { x: nx, y: ny };
      return next;
    });
  }, []);

  const handleSaveCurrentPageToBatch = () => {
    const finalRes = runWarpAndClean(options, true);
    if (!finalRes) return;
    const pageNum = savedPages.length + 1;
    const rec: ScannedPageRecord = {
      id: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: isUrdu ? `صفحہ ${pageNum}` : `Page ${pageNum}`,
      cleanedDataUrl: finalRes.dataUrl,
      originalDataUrl: orientedPreviewUrl || rawImageUrl || finalRes.dataUrl,
      width: finalRes.width,
      height: finalRes.height,
    };
    setSavedPages((prev) => [...prev, rec]);
    setRawImageUrl(null);
    setOrientedPreviewUrl(null);
    setCleanedPreviewUrl(null);
    setEdgeInfo(null);
    sourceImgRef.current = null;
    orientedCanvasRef.current = null;
    setStep('capture');
  };

  const getEffectiveFinalPages = (): ScannedPageRecord[] => {
    if (step === 'enhance' && orientedCanvasRef.current) {
      const finalRes = runWarpAndClean(options, true);
      if (finalRes) {
        return [
          ...savedPages,
          {
            id: `scan-curr-${Date.now()}`,
            label: `Page ${savedPages.length + 1}`,
            cleanedDataUrl: finalRes.dataUrl,
            originalDataUrl: orientedPreviewUrl || finalRes.dataUrl,
            width: finalRes.width,
            height: finalRes.height,
          },
        ];
      }
    }
    return savedPages;
  };

  const handleAttachAsPdf = () => {
    const pages = getEffectiveFinalPages();
    if (pages.length === 0) return;
    const pdfFile = buildMultiPageScanPdfFile(
      pages.map((p) => p.cleanedDataUrl),
      pdfPaperSize,
      `Clean_Scan_${pages.length}p_${Date.now().toString().slice(-4)}.pdf`
    );
    onAttachFiles([pdfFile], pages.length);
    setSavedPages([]);
    setRawImageUrl(null);
    setStep('capture');
    onClose();
  };

  const handleAttachAsImages = () => {
    const pages = getEffectiveFinalPages();
    if (pages.length === 0) return;
    const files = pages.map((p, idx) =>
      dataUrlToImageFile(p.cleanedDataUrl, `Clean_Page_${idx + 1}.jpg`)
    );
    onAttachFiles(files, 1);
    setSavedPages([]);
    setRawImageUrl(null);
    setStep('capture');
    onClose();
  };

  const handleDownloadDirectPdf = () => {
    const pages = getEffectiveFinalPages();
    if (pages.length === 0) return;
    const pdfFile = buildMultiPageScanPdfFile(
      pages.map((p) => p.cleanedDataUrl),
      pdfPaperSize,
      `Clean_Scan_${pages.length}p.pdf`
    );
    const url = URL.createObjectURL(pdfFile);
    const a = document.createElement('a');
    a.href = url;
    a.download = pdfFile.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleApplyToOperatorPreview = () => {
    if (!onApplyCleanedDataUrl) return;
    const finalRes = runWarpAndClean(options, true);
    if (!finalRes) return;
    onApplyCleanedDataUrl(finalRes.dataUrl, {
      appliedAutoDeskewDeg,
      width: finalRes.width,
      height: finalRes.height,
      edgeConfidence: edgeInfo?.confidence ?? 0,
    });
    setRawImageUrl(null);
    setOrientedPreviewUrl(null);
    setCleanedPreviewUrl(null);
    setStep('capture');
    onClose();
  };

  if (!open) return null;

  const polygonPointsStr = corners
    .map((c) => `${(c.x * 100).toFixed(2)},${(c.y * 100).toFixed(2)}`)
    .join(' ');

  const livePolygonPointsStr = liveEdgeResult
    ? liveEdgeResult.corners.map((c) => `${(c.x * 100).toFixed(2)},${(c.y * 100).toFixed(2)}`).join(' ')
    : '';

  const edgeConfidencePct = edgeInfo ? Math.round(edgeInfo.confidence * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isUrdu ? 'اسمارٹ ڈاکومنٹ اسکینر' : 'Smart Document Scanner'}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Top Modal Bar */}
        <div className="px-4 sm:px-5 py-3.5 bg-emerald-950 text-white flex items-center justify-between gap-3 border-b border-emerald-800/70 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <ScanLine className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold leading-tight truncate">
                {isUrdu
                  ? 'اسمارٹ ڈاکومنٹ اسکینر — خودکار کونے، سیدھا صفحہ اور صفائی'
                  : 'Smart Document Scanner — Auto Edge-Detect, Deskew & Noise Removal'}
              </h3>
              <p className="text-[11px] text-emerald-200 truncate">
                {isUrdu
                  ? 'کاغذ کے کونے خودکار شناخت کریں، ٹیڑھا پن سیدھا کریں، سائے و شور ختم کر کے صاف پرنٹ بنائیں'
                  : 'Automatic page edge detection, perspective deskewing, shadow & background noise removal'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {savedPages.length > 0 && (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-800 text-amber-300 border border-emerald-700 text-xs font-mono font-bold tabular-nums">
                {savedPages.length} {isUrdu ? 'صفحات' : 'Pages'}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                stopLiveCamera();
                onClose();
              }}
              className="w-8 h-8 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-emerald-100 inline-flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close scanner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs shrink-0 overflow-x-auto">
          <div className="flex items-center gap-2 sm:gap-4">
            {[
              { id: 'capture', n: '1', ur: 'کیمرہ / اپ لوڈ', en: '1. Capture / Batch' },
              { id: 'crop', n: '2', ur: 'خودکار کونے اور سیدھا کریں', en: '2. Edge Detect & Deskew' },
              { id: 'enhance', n: '3', ur: 'شور و سائے ختم کریں', en: '3. Denoise & Clean' },
            ].map((s) => {
              const active = step === s.id || (s.id === 'capture' && step === 'live_camera');
              return (
                <div
                  key={s.id}
                  className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${
                    active
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-mono font-bold inline-flex items-center justify-center ${
                      active
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {s.n}
                  </span>
                  <span>{isUrdu ? s.ur : s.en}</span>
                </div>
              );
            })}
          </div>

          {processing && (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>
                {batchProgress
                  ? isUrdu
                    ? `خودکار صفائی ${batchProgress.done}/${batchProgress.total}...`
                    : `Auto-cleaning ${batchProgress.done}/${batchProgress.total}...`
                  : isUrdu
                  ? 'پروسیسنگ...'
                  : 'Processing...'}
              </span>
            </span>
          )}
        </div>

        {errorMsg && (
          <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-between gap-2">
            <span>{errorMsg}</span>
            <button type="button" onClick={() => setErrorMsg(null)} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Hidden Inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            handleFilePicked(e.target.files?.[0] || null);
            e.target.value = '';
          }}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            handleFilePicked(e.target.files?.[0] || null);
            e.target.value = '';
          }}
        />
        <input
          ref={batchInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            void handleBatchAutoScanFiles(e.target.files);
            e.target.value = '';
          }}
        />

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* STEP 1A: LIVE CAMERA VIEWFINDER WITH REAL-TIME EDGE OVERLAY */}
          {step === 'live_camera' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    stopLiveCamera();
                    setStep('capture');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {isUrdu ? '← واپس اختیارات پر جائیں' : '← Back to Capture Options'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLiveAutoCapture((prev) => !prev)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      liveAutoCapture
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>
                      {liveAutoCapture
                        ? isUrdu
                          ? 'آٹو کیپچر آن'
                          : 'Auto-Capture ON'
                        : isUrdu
                        ? 'آٹو کیپچر آف'
                        : 'Auto-Capture OFF'}
                    </span>
                  </button>
                </div>
              </div>

              {liveCameraError ? (
                <div className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 p-6 text-center space-y-4">
                  <VideoOff className="w-10 h-10 text-amber-600 dark:text-amber-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100 max-w-md mx-auto">
                    {liveCameraError}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <span>{isUrdu ? 'ڈیوائس کیمرہ کھولیں' : 'Open Device Camera'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{isUrdu ? 'تصویر منتخب کریں' : 'Upload Photo'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950 rounded-2xl p-3 sm:p-4 border border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                    <div className="inline-flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          liveEdgeResult && liveEdgeResult.method !== 'fallback' && liveEdgeResult.confidence >= 0.46
                            ? 'bg-emerald-400 animate-pulse'
                            : 'bg-amber-400'
                        }`}
                      />
                      <span className="font-bold">
                        {liveSteadyCount > 0 && liveAutoCapture
                          ? isUrdu
                            ? `کاغذ مستحکم رکھیں — خودکار تصویر (${liveSteadyCount}/${LIVE_STABLE_FRAMES_TARGET})`
                            : `Hold steady — Auto-capturing (${liveSteadyCount}/${LIVE_STABLE_FRAMES_TARGET})...`
                          : liveEdgeResult && liveEdgeResult.method !== 'fallback'
                          ? isUrdu
                            ? `کنارے شناخت شدہ (${Math.round(liveEdgeResult.confidence * 100)}%)`
                            : `Document edges locked (${Math.round(liveEdgeResult.confidence * 100)}%)`
                          : isUrdu
                          ? 'دستاویز کو کیمرے کے سامنے سیدھا رکھیں...'
                          : 'Point camera squarely at the document page...'}
                      </span>
                    </div>
                    {liveEdgeResult && Math.abs(liveEdgeResult.estimatedSkewDeg) >= 0.5 && (
                      <span dir="ltr" className="font-mono text-[11px] text-amber-300 tabular-nums">
                        Tilt {liveEdgeResult.estimatedSkewDeg > 0 ? `+${liveEdgeResult.estimatedSkewDeg}` : liveEdgeResult.estimatedSkewDeg}°
                      </span>
                    )}
                  </div>

                  <div className="relative mx-auto w-full max-w-2xl aspect-[4/3] bg-black rounded-xl overflow-hidden flex items-center justify-center">
                    <video
                      ref={liveVideoRef}
                      playsInline
                      muted
                      autoPlay
                      className="w-full h-full object-contain"
                    />
                    {!liveCameraReady && (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 text-slate-200 text-xs gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                        <span>{isUrdu ? 'لائیو کیمرہ کھل رہا ہے...' : 'Starting live camera...'}</span>
                      </div>
                    )}
                    {liveCameraReady && livePolygonPointsStr && (
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="absolute inset-0 w-full h-full pointer-events-none"
                      >
                        <polygon
                          points={livePolygonPointsStr}
                          fill={
                            liveEdgeResult && liveEdgeResult.confidence >= 0.46 && liveEdgeResult.method !== 'fallback'
                              ? 'rgba(16, 185, 129, 0.16)'
                              : 'rgba(251, 191, 36, 0.08)'
                          }
                          stroke={
                            liveEdgeResult && liveEdgeResult.confidence >= 0.46 && liveEdgeResult.method !== 'fallback'
                              ? '#10b981'
                              : '#fbbf24'
                          }
                          strokeWidth="0.9"
                        />
                        {liveEdgeResult?.corners.map((c, idx) => (
                          <circle
                            key={CORNER_LABELS[idx]}
                            cx={c.x * 100}
                            cy={c.y * 100}
                            r="1.7"
                            fill="#fbbf24"
                            stroke="#ffffff"
                            strokeWidth="0.45"
                          />
                        ))}
                      </svg>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      disabled={!liveCameraReady}
                      onClick={() => captureFrameFromLiveVideo(false)}
                      className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-950 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      <Camera className="w-4 h-4 text-emerald-700" />
                      <span>{isUrdu ? 'تصویر لیں اور کونے دیکھیں' : 'Capture & Review Corners'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!liveCameraReady}
                      onClick={() => captureFrameFromLiveVideo(true)}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      <Zap className="w-4 h-4 text-amber-300" />
                      <span>{isUrdu ? 'فوری اسکین و صفائی' : 'Instant Capture & Clean'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 1B: CAPTURE OR UPLOAD */}
          {step === 'capture' && (
            <div className="space-y-5">
              {batchProgress && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-900 dark:text-emerald-200">
                    <span className="inline-flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>
                        {isUrdu
                          ? `بیچ خودکار اسکین جاری ہے: ${batchProgress.fileName}`
                          : `Batch Auto-Scan: ${batchProgress.fileName}`}
                      </span>
                    </span>
                    <span dir="ltr" className="font-mono tabular-nums">
                      {batchProgress.done} / {batchProgress.total}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-emerald-200/80 dark:bg-emerald-900 overflow-hidden">
                    <div
                      className="h-full bg-emerald-700 transition-all"
                      style={{ width: `${Math.round((batchProgress.done / batchProgress.total) * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <button
                  type="button"
                  onClick={() => setStep('live_camera')}
                  className="p-5 rounded-2xl border-2 border-dashed border-emerald-500 dark:border-emerald-600 bg-emerald-50/80 dark:bg-emerald-950/35 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/55 transition-all text-center flex flex-col items-center justify-center gap-2.5 cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shadow-sm">
                    <Video className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {isUrdu ? 'لائیو آٹو ایج کیمرہ' : 'Live Auto-Edge Camera'}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                      {isUrdu
                        ? 'ریئل ٹائم کناروں کی شناخت اور خودکار کیپچر کے ساتھ اسکین کریں'
                        : 'Real-time corner lock overlay with hands-free auto-capture'}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-5 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-emerald-500 hover:bg-emerald-50/40 dark:hover:bg-slate-800 transition-all text-center flex flex-col items-center justify-center gap-2.5 cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 dark:bg-slate-700 text-amber-300 flex items-center justify-center shadow-sm">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {isUrdu ? 'ایک تصویر منتخب کریں' : 'Upload Single Photo'}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                      {isUrdu
                        ? 'کونے باریک بینی سے درست کر کے سیدھا اور صاف کریں'
                        : 'Fine-tune corners with 2.5× loupe, deskew & clean'}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => batchInputRef.current?.click()}
                  className="p-5 rounded-2xl border-2 border-dashed border-amber-400 dark:border-amber-600 bg-amber-50/60 dark:bg-amber-950/25 hover:bg-amber-100/70 dark:hover:bg-amber-950/40 transition-all text-center flex flex-col items-center justify-center gap-2.5 cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-sm">
                    <Images className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {isUrdu ? 'ملٹی پیج بیچ آٹو اسکین' : 'Multi-Photo Batch Auto-Scan'}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                      {isUrdu
                        ? 'ایک ساتھ متعدد تصاویر منتخب کریں — تمام خودکار سیدھی اور صاف PDF بنیں گی'
                        : 'Auto edge-detect, deskew & denoise multiple pages into one PDF'}
                    </p>
                  </div>
                </button>
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-500 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>{isUrdu ? 'یا موبائل کا ڈیفالٹ کیمرہ کھولیں' : 'Or use Native Mobile Camera App'}</span>
                </button>
              </div>

              {/* Feature highlights strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5">
                  <Wand2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {isUrdu ? 'خودکار کنارے کی شناخت' : 'Auto Edge Detection'}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isUrdu
                        ? 'Sobel اور Hough لائنز سے کاغذ کے چاروں کونے خودکار تلاش کرتا ہے'
                        : 'Finds exact 4 page corners via contour & Hough line detection'}
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5">
                  <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {isUrdu ? 'پرسپیکٹیو اور ٹیکسٹ ڈیسکیو' : 'Perspective & Text Deskew'}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isUrdu
                        ? 'ٹیڑھے زاویے اور ترچھی تحریر کو بالکل سیدھے A4 صفحے میں بدلتا ہے'
                        : 'Homography straightening + automatic text-line tilt correction'}
                    </div>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5">
                  <Eraser className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {isUrdu ? 'سائے اور پس منظر کا شور ختم' : 'Background Noise Removal'}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isUrdu
                        ? 'Sauvola صفائی، گرین ڈینوائز اور دھبے ختم کر کے مہر و تحریر برقرار رکھتا ہے'
                        : 'Adaptive Sauvola whitening, ISO denoise & dust despeckling'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Saved Multi-Page Batch */}
              {savedPages.length > 0 && (
                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-emerald-900 dark:text-emerald-200">
                      <Layers className="w-4 h-4" />
                      <span>
                        {isUrdu
                          ? `تیار شدہ صاف صفحات (${savedPages.length})`
                          : `Ready Cleaned Pages (${savedPages.length})`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-600 dark:text-slate-400">
                        {isUrdu ? 'PDF سائز:' : 'PDF Size:'}
                      </span>
                      {(['a4', 'legal', 'letter'] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setPdfPaperSize(sz)}
                          className={`px-2 py-1 rounded-md font-mono font-bold uppercase cursor-pointer ${
                            pdfPaperSize === sz
                              ? 'bg-emerald-700 text-white'
                              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {savedPages.map((pg, idx) => (
                      <div
                        key={pg.id}
                        className="relative group rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs"
                      >
                        <img
                          src={pg.cleanedDataUrl}
                          alt={pg.label}
                          className="w-full aspect-[3/4] object-contain bg-slate-100 dark:bg-slate-950 p-1"
                        />
                        <div className="px-2 py-1.5 flex items-center justify-between text-[11px] font-mono border-t border-slate-100 dark:border-slate-800">
                          <span className="font-bold text-slate-700 dark:text-slate-200">
                            #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSavedPages((prev) => prev.filter((item) => item.id !== pg.id))
                            }
                            className="text-rose-600 hover:text-rose-700 cursor-pointer"
                            title={isUrdu ? 'حذف کریں' : 'Remove page'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: AUTO EDGE-DETECTION & PERSPECTIVE DESKEW */}
          {step === 'crop' && orientedPreviewUrl && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Interactive 4-Corner Canvas with Outer Mask & Precision Magnifier Loupe */}
              <div className="lg:col-span-8 bg-slate-950 rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2.5 overflow-hidden border border-slate-800">
                {/* Auto Edge Detection Status Bar */}
                <div className="w-full flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2 text-slate-200">
                    {edgeInfo && edgeInfo.method !== 'fallback' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-900/70 border border-emerald-600/60 text-emerald-200 font-semibold">
                        <Wand2 className="w-3.5 h-3.5 text-amber-300" />
                        <span>
                          {isUrdu ? 'خودکار کنارے شناخت شدہ' : 'Edges Auto-Detected'}
                        </span>
                        <span dir="ltr" className="font-mono font-bold text-amber-300 tabular-nums">
                          {edgeConfidencePct}%
                        </span>
                        {Math.abs(edgeInfo.estimatedSkewDeg) >= 0.4 && (
                          <span dir="ltr" className="font-mono text-emerald-300/90 tabular-nums">
                            · Tilt {edgeInfo.estimatedSkewDeg > 0 ? `+${edgeInfo.estimatedSkewDeg}` : edgeInfo.estimatedSkewDeg}°
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 font-medium">
                        <Crop className="w-3.5 h-3.5 text-amber-300" />
                        <span>
                          {isUrdu
                            ? 'کونوں کو ہاتھ سے درست کر سکتے ہیں'
                            : 'Drag corners to exact page edges'}
                        </span>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleOneClickAutoClean}
                    className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'فوری خودکار صفائی' : '1-Click Auto Scan'}</span>
                  </button>
                </div>

                <div
                  ref={cropBoxRef}
                  className="relative select-none touch-none inline-block max-w-full"
                  style={{
                    aspectRatio: `${orientedDims.w} / ${orientedDims.h}`,
                    maxHeight: '58vh',
                  }}
                  onPointerMove={(e) => {
                    if (draggingCorner === null) return;
                    e.preventDefault();
                    updateCornerFromPointer(e.clientX, e.clientY, draggingCorner);
                  }}
                  onPointerUp={() => setDraggingCorner(null)}
                  onPointerCancel={() => setDraggingCorner(null)}
                >
                  <img
                    src={orientedPreviewUrl}
                    alt="Document to straighten"
                    draggable={false}
                    className="w-full h-full object-contain block pointer-events-none select-none rounded-lg"
                  />

                  {/* SVG Quadrilateral Guide + Darkened Outside-of-Page Crop Mask */}
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none rounded-lg"
                  >
                    <defs>
                      <mask id="doc-quad-cutout-mask">
                        <rect x="0" y="0" width="100" height="100" fill="white" />
                        <polygon points={polygonPointsStr} fill="black" />
                      </mask>
                    </defs>
                    <rect
                      x="0"
                      y="0"
                      width="100"
                      height="100"
                      fill="rgba(2, 6, 23, 0.52)"
                      mask="url(#doc-quad-cutout-mask)"
                    />
                    <polygon
                      points={polygonPointsStr}
                      fill="rgba(16, 185, 129, 0.08)"
                      stroke="#10b981"
                      strokeWidth="0.75"
                    />
                    {/* Rule-of-thirds perspective alignment grid inside quad */}
                    <line
                      x1={(corners[0].x * 0.67 + corners[1].x * 0.33) * 100}
                      y1={(corners[0].y * 0.67 + corners[1].y * 0.33) * 100}
                      x2={(corners[3].x * 0.67 + corners[2].x * 0.33) * 100}
                      y2={(corners[3].y * 0.67 + corners[2].y * 0.33) * 100}
                      stroke="rgba(251, 191, 36, 0.5)"
                      strokeWidth="0.28"
                      strokeDasharray="1.2,1.2"
                    />
                    <line
                      x1={(corners[0].x * 0.33 + corners[1].x * 0.67) * 100}
                      y1={(corners[0].y * 0.33 + corners[1].y * 0.67) * 100}
                      x2={(corners[3].x * 0.33 + corners[2].x * 0.67) * 100}
                      y2={(corners[3].y * 0.33 + corners[2].y * 0.67) * 100}
                      stroke="rgba(251, 191, 36, 0.5)"
                      strokeWidth="0.28"
                      strokeDasharray="1.2,1.2"
                    />
                    <line
                      x1={(corners[0].x * 0.67 + corners[3].x * 0.33) * 100}
                      y1={(corners[0].y * 0.67 + corners[3].y * 0.33) * 100}
                      x2={(corners[1].x * 0.67 + corners[2].x * 0.33) * 100}
                      y2={(corners[1].y * 0.67 + corners[2].y * 0.33) * 100}
                      stroke="rgba(251, 191, 36, 0.45)"
                      strokeWidth="0.28"
                      strokeDasharray="1.2,1.2"
                    />
                    <line
                      x1={(corners[0].x * 0.33 + corners[3].x * 0.67) * 100}
                      y1={(corners[0].y * 0.33 + corners[3].y * 0.67) * 100}
                      x2={(corners[1].x * 0.33 + corners[2].x * 0.67) * 100}
                      y2={(corners[1].y * 0.33 + corners[2].y * 0.67) * 100}
                      stroke="rgba(251, 191, 36, 0.45)"
                      strokeWidth="0.28"
                      strokeDasharray="1.2,1.2"
                    />
                  </svg>

                  {/* 2.5x Precision Magnifier Loupe while Dragging a Corner */}
                  {draggingCorner !== null && (
                    <div
                      className={`absolute top-2.5 z-30 rounded-xl overflow-hidden border-2 border-amber-400 shadow-2xl pointer-events-none bg-slate-950 ${
                        corners[draggingCorner].x > 0.5 ? 'left-2.5' : 'right-2.5'
                      }`}
                    >
                      <canvas ref={loupeCanvasRef} className="w-24 h-24 sm:w-28 sm:h-28 block" />
                      <div className="bg-slate-900/95 text-[10px] font-mono text-amber-300 text-center py-0.5 font-bold">
                        {CORNER_LABELS[draggingCorner]} · 2.5×
                      </div>
                    </div>
                  )}

                  {/* 4 Draggable Corner Handles */}
                  {corners.map((pt, idx) => (
                    <button
                      key={CORNER_LABELS[idx]}
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        e.currentTarget.setPointerCapture(e.pointerId);
                        setDraggingCorner(idx);
                      }}
                      style={{
                        left: `${pt.x * 100}%`,
                        top: `${pt.y * 100}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center text-[10px] font-mono font-extrabold shadow-lg cursor-grab active:cursor-grabbing transition-transform ${
                        draggingCorner === idx
                          ? 'scale-125 bg-amber-400 border-white text-slate-950 z-20'
                          : 'bg-emerald-600/95 border-white text-white hover:scale-110 z-10'
                      }`}
                      title={`Drag corner ${CORNER_LABELS[idx]}`}
                    >
                      {CORNER_LABELS[idx]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Straightening Controls */}
              <div className="lg:col-span-4 space-y-3.5">
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
                    <Crop className="w-4 h-4 shrink-0" />
                    <span>
                      {isUrdu ? 'خودکار کنارے اور پرسپیکٹیو سیدھا پن' : 'Auto Edge-Detect & Perspective'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                    {isUrdu
                      ? 'نظام نے کاغذ کے چاروں کونے خودکار تلاش کر لیے ہیں۔ باریک درستگی کے لیے کسی بھی سبز نقطے کو کھینچیں — زوم لینز خودکار کھل جائے گا۔'
                      : 'Document corners are auto-detected. Drag any green handle to fine-tune with the live 2.5× magnifier loupe.'}
                  </p>
                </div>

                {/* Quick Corner Presets */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleAutoDetectCorners}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isUrdu ? 'خودکار کونے' : 'Auto Edges'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetFullFrame}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Crop className="w-3.5 h-3.5 text-slate-500" />
                    <span>{isUrdu ? 'مکمل فریم' : 'Full Frame'}</span>
                  </button>
                </div>

                {/* Rotate 90 & Automatic Text-Line Deskew */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {isUrdu ? 'صفحہ گھمائیں (90°)' : 'Rotate 90°'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setOptions((prev) => ({
                            ...prev,
                            rotate90Steps: ((prev.rotate90Steps + 3) % 4) as 0 | 1 | 2 | 3,
                          }))
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>-90°</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setOptions((prev) => ({
                            ...prev,
                            rotate90Steps: ((prev.rotate90Steps + 1) % 4) as 0 | 1 | 2 | 3,
                          }))
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>+90°</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {isUrdu ? 'باریک ٹیڑھا پن (Deskew)' : 'Fine Deskew Angle'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span
                          dir="ltr"
                          className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums"
                        >
                          {options.fineAngleDeg > 0
                            ? `+${options.fineAngleDeg}°`
                            : `${options.fineAngleDeg}°`}
                        </span>
                        <button
                          type="button"
                          onClick={handleAutoDeskewText}
                          className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/60 hover:bg-emerald-200 dark:hover:bg-emerald-800 text-emerald-800 dark:text-emerald-200 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          title={isUrdu ? 'تحریر کے مطابق زاویہ سیدھا کریں' : 'Auto-align tilted text lines'}
                        >
                          <Compass className="w-3 h-3" />
                          <span>{isUrdu ? 'خودکار سیدھا' : 'Auto-Deskew'}</span>
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={-25}
                      max={25}
                      step={0.5}
                      value={options.fineAngleDeg}
                      onChange={(e) => {
                        setDeskewFeedback(null);
                        setOptions((prev) => ({ ...prev, fineAngleDeg: Number(e.target.value) }));
                      }}
                      className="w-full accent-emerald-700"
                    />
                    {deskewFeedback && (
                      <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {deskewFeedback}
                      </div>
                    )}
                  </div>
                </div>

                {/* Output Aspect Target */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block">
                    {isUrdu ? 'صفحے کا تناسب (Page Proportions)' : 'Page Proportions'}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'auto', ur: 'خودکار (Auto)', en: 'Auto Fit' },
                        { id: 'a4_portrait', ur: 'A4 عمودی', en: 'A4 Portrait' },
                        { id: 'legal_portrait', ur: 'Legal اسٹامپ', en: 'Legal Page' },
                        { id: 'cnic_card', ur: 'شناختی کارڈ', en: 'CNIC / ID Card' },
                      ] as Array<{ id: ScanAspectMode; ur: string; en: string }>
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setOptions((prev) => ({ ...prev, aspectMode: m.id }))}
                        className={`px-2.5 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          options.aspectMode === m.id
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {isUrdu ? m.ur : m.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setStep('capture')}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                  >
                    {isUrdu ? 'واپس' : 'Back'}
                  </button>
                  <button
                    type="button"
                    onClick={handleProceedToEnhance}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{isUrdu ? 'سیدھا کریں اور صفحہ صاف کریں' : 'Deskew & Remove Noise'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: BACKGROUND NOISE REMOVAL, DESKEW & CLEAN */}
          {step === 'enhance' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Cleaned Result Preview with Split Before/After Slider */}
              <div className="lg:col-span-8 bg-slate-900 rounded-2xl p-4 flex flex-col items-center justify-center gap-3 border border-slate-800">
                <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold">
                      {compareMode === 'before'
                        ? isUrdu
                          ? 'اصل تصویر (پہلے)'
                          : 'Original Photo (Before)'
                        : compareMode === 'split'
                        ? isUrdu
                          ? 'پہلے / بعد موازنہ (Split)'
                          : 'Before / After Split'
                        : isUrdu
                        ? 'صاف اور سیدھا صفحہ (بعد میں)'
                        : 'Deskewed & Cleaned Page (After)'}
                    </span>
                    {appliedAutoDeskewDeg !== 0 && (
                      <span
                        dir="ltr"
                        className="px-2 py-0.5 rounded-md bg-emerald-900/80 border border-emerald-600/60 text-emerald-200 font-mono text-[10px] font-bold tabular-nums"
                      >
                        Auto-Deskewed {appliedAutoDeskewDeg > 0 ? `+${appliedAutoDeskewDeg}°` : `${appliedAutoDeskewDeg}°`}
                      </span>
                    )}
                  </div>

                  <div className="inline-flex items-center rounded-lg bg-slate-800 p-0.5 border border-slate-700 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setCompareMode('after')}
                      className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                        compareMode === 'after'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {isUrdu ? 'صاف نتیجہ' : 'Cleaned'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompareMode('split')}
                      className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                        compareMode === 'split'
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Columns2 className="w-3 h-3" />
                      <span>{isUrdu ? 'موازنہ' : 'Split'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompareMode('before')}
                      className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                        compareMode === 'before'
                          ? 'bg-slate-600 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      <span>{isUrdu ? 'اصل' : 'Original'}</span>
                    </button>
                  </div>
                </div>

                <div className="w-full flex flex-col items-center justify-center min-h-[300px] max-h-[60vh] overflow-hidden rounded-xl bg-slate-950 p-2 gap-2">
                  {compareMode === 'split' && cleanedPreviewUrl && orientedPreviewUrl ? (
                    <>
                      <div className="relative inline-block max-h-[52vh] overflow-hidden rounded shadow-lg select-none">
                        <img
                          src={cleanedPreviewUrl}
                          alt="Cleaned document"
                          className="max-h-[52vh] w-auto object-contain block"
                        />
                        <div
                          className="absolute inset-0 overflow-hidden pointer-events-none"
                          style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                        >
                          <img
                            src={orientedPreviewUrl}
                            alt="Original photo"
                            className="w-full h-full object-cover block"
                          />
                        </div>
                        <div
                          className="absolute top-0 bottom-0 w-0.5 bg-amber-400 shadow pointer-events-none"
                          style={{ left: `${splitPos}%` }}
                        >
                          <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[9px] font-mono font-extrabold">
                            ↔
                          </span>
                        </div>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={95}
                        value={splitPos}
                        onChange={(e) => setSplitPos(Number(e.target.value))}
                        aria-label="Before and after split slider"
                        className="w-64 max-w-full accent-amber-400"
                      />
                    </>
                  ) : (compareMode === 'before' ? orientedPreviewUrl : cleanedPreviewUrl) ? (
                    <img
                      src={(compareMode === 'before' ? orientedPreviewUrl : cleanedPreviewUrl) || ''}
                      alt="Cleaned document preview"
                      className="max-h-[55vh] w-auto object-contain rounded shadow-lg"
                    />
                  ) : (
                    <div className="text-slate-400 text-xs flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{isUrdu ? 'صفحہ صاف ہو رہا ہے...' : 'Cleaning page...'}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Cleaning Presets & Noise Removal Sliders */}
              <div className="lg:col-span-4 space-y-3.5">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>{isUrdu ? 'صفحہ صاف کرنے کا موڈ' : 'Page Cleaning Mode'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        {
                          id: 'magic_clean',
                          ur: 'سپر صاف و سفید',
                          en: 'Magic Clean',
                          subUr: 'سائے و شور ختم',
                          subEn: 'White paper + color',
                        },
                        {
                          id: 'bw_legal',
                          ur: 'صاف بلیک اینڈ وائٹ',
                          en: 'Sauvola B&W',
                          subUr: 'تحریر و پرنٹ بہترین',
                          subEn: 'Adaptive crisp ink',
                        },
                        {
                          id: 'stamp_seal',
                          ur: 'اسٹامپ و مہر صاف',
                          en: 'Stamp & Seal',
                          subUr: 'سبز اسٹامپ برقرار',
                          subEn: 'Preserves seals',
                        },
                        {
                          id: 'grayscale',
                          ur: 'گرے اسکیل',
                          en: 'Grayscale',
                          subUr: 'ہلکا سادہ پرنٹ',
                          subEn: 'Soft mono scan',
                        },
                        {
                          id: 'original',
                          ur: 'اصل رنگ',
                          en: 'Original Color',
                          subUr: 'صرف سیدھا کیا گیا',
                          subEn: 'Deskewed only',
                        },
                      ] as Array<{
                        id: ScanFilterMode;
                        ur: string;
                        en: string;
                        subUr: string;
                        subEn: string;
                      }>
                    ).map((preset) => {
                      const active = options.filter === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setOptions((prev) => ({ ...prev, filter: preset.id }))}
                          className={`p-2 rounded-xl border text-start transition-all cursor-pointer ${
                            active
                              ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-emerald-500'
                          }`}
                        >
                          <div className="text-xs font-extrabold">{isUrdu ? preset.ur : preset.en}</div>
                          <div
                            className={`text-[10px] mt-0.5 ${
                              active ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {isUrdu ? preset.subUr : preset.subEn}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Smart Auto-Deskew & Despeckle Toggles */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setOptions((prev) => ({ ...prev, autoDeskew: !prev.autoDeskew }))
                    }
                    className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      options.autoDeskew
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'خودکار ڈیسکیو' : 'Auto-Deskew'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setOptions((prev) => ({ ...prev, despeckle: prev.despeckle === false }))
                    }
                    className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      options.despeckle !== false
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'دھبے ختم (Despeckle)' : 'Despeckle'}</span>
                  </button>
                </div>

                {/* Background Noise, Shadow Removal & Fine Sliders */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{isUrdu ? 'شور، سائے اور صفائی کی سیٹنگز' : 'Noise & Quality Controls'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setOptions((prev) => ({
                          ...prev,
                          brightness: DEFAULT_SCAN_OPTIONS.brightness,
                          contrast: DEFAULT_SCAN_OPTIONS.contrast,
                          sharpness: DEFAULT_SCAN_OPTIONS.sharpness,
                          denoiseStrength: DEFAULT_SCAN_OPTIONS.denoiseStrength,
                          shadowRemoval: DEFAULT_SCAN_OPTIONS.shadowRemoval,
                          despeckle: DEFAULT_SCAN_OPTIONS.despeckle,
                          autoDeskew: DEFAULT_SCAN_OPTIONS.autoDeskew,
                        }))
                      }
                      className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {isUrdu ? 'ری سیٹ' : 'Reset'}
                    </button>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1">
                        <Eraser className="w-3 h-3 text-emerald-600" />
                        <span>{isUrdu ? 'پس منظر شور ختم (Denoise)' : 'Noise Removal'}</span>
                      </span>
                      <span dir="ltr" className="font-mono tabular-nums">
                        {options.denoiseStrength ?? 55}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={options.denoiseStrength ?? 55}
                      onChange={(e) =>
                        setOptions((prev) => ({
                          ...prev,
                          denoiseStrength: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-emerald-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1">
                        <Sun className="w-3 h-3 text-amber-500" />
                        <span>{isUrdu ? 'سائے ختم کریں (Shadow)' : 'Shadow Removal'}</span>
                      </span>
                      <span dir="ltr" className="font-mono tabular-nums">
                        {options.shadowRemoval ?? 80}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={options.shadowRemoval ?? 80}
                      onChange={(e) =>
                        setOptions((prev) => ({
                          ...prev,
                          shadowRemoval: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-emerald-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span>{isUrdu ? 'روشنی (Brightness)' : 'Brightness'}</span>
                      <span dir="ltr" className="font-mono tabular-nums">
                        {options.brightness}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-35}
                      max={35}
                      value={options.brightness}
                      onChange={(e) =>
                        setOptions((prev) => ({ ...prev, brightness: Number(e.target.value) }))
                      }
                      className="w-full accent-emerald-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span>{isUrdu ? 'کنٹراسٹ (Contrast)' : 'Contrast'}</span>
                      <span dir="ltr" className="font-mono tabular-nums">
                        {options.contrast}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-30}
                      max={50}
                      value={options.contrast}
                      onChange={(e) =>
                        setOptions((prev) => ({ ...prev, contrast: Number(e.target.value) }))
                      }
                      className="w-full accent-emerald-700"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span>{isUrdu ? 'تحریر کی تیزی (Sharpness)' : 'Text Sharpness'}</span>
                      <span dir="ltr" className="font-mono tabular-nums">
                        {options.sharpness}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={options.sharpness}
                      onChange={(e) =>
                        setOptions((prev) => ({ ...prev, sharpness: Number(e.target.value) }))
                      }
                      className="w-full accent-emerald-700"
                    />
                  </div>
                </div>

                {/* Step Actions */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleSaveCurrentPageToBatch}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {isUrdu
                        ? 'یہ صفحہ محفوظ کریں اور مزید صفحہ اسکین کریں'
                        : 'Keep Page & Scan Another Page'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep('crop')}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Crop className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'کونے دوبارہ درست کریں' : 'Adjust Corners Again'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Footer Actions */}
        {(savedPages.length > 0 || step === 'enhance') && (
          <div className="px-4 sm:px-5 py-3 bg-slate-50 dark:bg-slate-950/80 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadDirectPdf}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-slate-800 dark:text-slate-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>{isUrdu ? 'صاف PDF ڈاؤن لوڈ کریں' : 'Download Clean PDF'}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {onApplyCleanedDataUrl ? (
                <button
                  type="button"
                  onClick={handleApplyToOperatorPreview}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isUrdu
                      ? 'صاف شدہ صفحہ پرنٹ پری ویو پر لگائیں'
                      : 'Apply Cleaned Page to Print Preview'}
                  </span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleAttachAsImages}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>{isUrdu ? 'تصویر پرنٹ کے لیے لگائیں' : 'Attach Cleaned Image(s)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleAttachAsPdf}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <FileText className="w-4 h-4" />
                    <span>
                      {isUrdu ? 'صاف A4 PDF پرنٹ لسٹ میں لگائیں' : 'Attach Clean A4 PDF to Print'}
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
