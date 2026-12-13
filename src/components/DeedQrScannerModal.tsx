import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ImageUp,
  Keyboard,
  Loader2,
  QrCode,
  ShieldCheck,
  X,
  AlertCircle,
} from 'lucide-react';
import { decodeQrFromCanvas, decodeQrFromFile, parseQrVerificationInput } from '../utils/deedQr';

interface DeedQrScannerModalProps {
  isOpen: boolean;
  lang: 'ur' | 'en';
  initialCode?: string;
  onClose: () => void;
  onVerifyCode: (rawCodeOrUrl: string) => void;
}

type ScanTab = 'manual' | 'camera' | 'upload';

export const DeedQrScannerModal: React.FC<DeedQrScannerModalProps> = ({
  isOpen,
  lang,
  initialCode = '',
  onClose,
  onVerifyCode,
}) => {
  const isUrdu = lang === 'ur';
  const [activeTab, setActiveTab] = useState<ScanTab>('manual');
  const [codeInput, setCodeInput] = useState(initialCode);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isCameraStarting, setIsCameraStarting] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isDecodingFile, setIsDecodingFile] = useState(false);
  const [detectedRaw, setDetectedRaw] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setIsCameraStarting(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setScanError(null);
      setDetectedRaw(null);
      return;
    }
    setCodeInput(initialCode || '');
    setScanError(null);
    setDetectedRaw(null);
  }, [isOpen, initialCode]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'camera') {
      stopCamera();
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let lastAttemptMs = 0;

    const startCameraAndScan = async () => {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setScanError(
          isUrdu
            ? 'آپ کا براؤزر براہِ راست کیمرہ اسکیننگ کو سپورٹ نہیں کرتا۔ تصویر اپ لوڈ یا سیریل نمبر استعمال کریں۔'
            : 'Live camera access is unavailable in this browser. Upload a QR image or enter the serial code instead.'
        );
        return;
      }

      setIsCameraStarting(true);
      setScanError(null);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setIsCameraStarting(false);
        setIsCameraActive(true);

        const scanFrame = async (now: number) => {
          if (cancelled) return;
          const video = videoRef.current;
          const canvas = canvasRef.current;
          if (video && canvas && video.readyState >= 2 && now - lastAttemptMs >= 160) {
            lastAttemptMs = now;
            const width = video.videoWidth || 640;
            const height = video.videoHeight || 480;
            if (width > 0 && height > 0) {
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d', { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(video, 0, 0, width, height);
                const raw = await decodeQrFromCanvas(canvas);
                if (raw && !cancelled) {
                  setDetectedRaw(raw);
                  stopCamera();
                  onVerifyCode(raw);
                  onClose();
                  return;
                }
              }
            }
          }
          rafId = window.requestAnimationFrame(scanFrame);
        };

        rafId = window.requestAnimationFrame(scanFrame);
      } catch {
        if (!cancelled) {
          setIsCameraStarting(false);
          setIsCameraActive(false);
          setScanError(
            isUrdu
              ? 'کیمرہ کی اجازت نہیں ملی یا کیمرہ دستیاب نہیں ہے۔ آپ دستاویز کا QR اسکرین شاٹ اپ لوڈ کر سکتے ہیں۔'
              : 'Camera permission was denied or no camera device was found. Switch to "Upload QR Image" or enter the code manually.'
          );
        }
      }
    };

    void startCameraAndScan();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      stopCamera();
    };
  }, [isOpen, activeTab, isUrdu]);

  if (!isOpen) return null;

  const parsedPreview = parseQrVerificationInput(codeInput);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = codeInput.trim();
    if (!trimmed) {
      setScanError(
        isUrdu
          ? 'تصدیق کے لیے براہ کرم سیریل نمبر، ٹرانزیکشن کوڈ یا QR لنک درج کریں۔'
          : 'Please enter a deed serial number, transaction code, or QR verification link.'
      );
      return;
    }
    setScanError(null);
    onVerifyCode(trimmed);
    onClose();
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setScanError(null);
    setDetectedRaw(null);
    setIsDecodingFile(true);
    try {
      const decoded = await decodeQrFromFile(file);
      if (!decoded) {
        setScanError(
          isUrdu
            ? 'اس تصویر میں کوئی واضح QR کوڈ نہیں ملا۔ براہ کرم صاف QR اسٹیکر یا تصویر منتخب کریں یا سیریل نمبر درج کریں۔'
            : 'No readable QR code was detected in that image. Try a clearer image of the printed QR code or enter the serial number manually.'
        );
        return;
      }
      setDetectedRaw(decoded);
      onVerifyCode(decoded);
      onClose();
    } catch {
      setScanError(
        isUrdu
          ? 'تصویر پڑھنے میں خرابی آئی۔ براہ کرم PNG یا JPG تصویر منتخب کریں۔'
          : 'Unable to read the selected image file. Please try a PNG or JPG image.'
      );
    } finally {
      setIsDecodingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150"
      dir={isUrdu ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div
        className={`w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700/80 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-50 via-white to-amber-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {isUrdu ? 'فوری قانونی دستاویز تصدیق' : 'INSTANT DEED VERIFICATION'}
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
                {isUrdu ? 'QR کوڈ اسکین کریں یا سیریل درج کریں' : 'Verify Printed Deed or QR Code'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isUrdu ? 'بند کریں' : 'Close'}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setScanError(null);
                setActiveTab('manual');
              }}
              className={`py-2 px-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'manual'
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-2xs border border-slate-200 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'کوڈ درج کریں' : 'Enter Code'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setScanError(null);
                setActiveTab('camera');
              }}
              className={`py-2 px-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'camera'
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-2xs border border-slate-200 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Camera className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'کیمرہ اسکین' : 'Camera Scan'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setScanError(null);
                setActiveTab('upload');
              }}
              className={`py-2 px-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'upload'
                  ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 shadow-2xs border border-slate-200 dark:border-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ImageUp className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'QR تصویر' : 'Upload QR'}</span>
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-5 space-y-4">
          {scanError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{scanError}</span>
            </div>
          )}

          {detectedRaw && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2 font-mono">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">{detectedRaw}</span>
            </div>
          )}

          {activeTab === 'manual' && (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  {isUrdu
                    ? 'سیریل نمبر، ٹرانزیکشن کوڈ یا مکمل QR لنک درج کریں'
                    : 'Serial Number, Transaction Code, or QR Verification URL'}
                </label>
                <input
                  type="text"
                  autoFocus
                  dir="ltr"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="e.g. V001-000001 or NTX-2026-0001 or https://.../?verify=..."
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                />
                {codeInput.trim() && parsedPreview.serial && (
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 pt-0.5">
                    <span>Parsed ID:</span>
                    <strong className="text-emerald-700 dark:text-emerald-400">{parsedPreview.serial}</strong>
                    {parsedPreview.checksum && (
                      <>
                        <span>·</span>
                        <span>Seal: {parsedPreview.checksum}</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                {isUrdu
                  ? 'آپ کسی بھی وینڈر دستاویز (V001-000001)، عام صارف کی ادائیگی شدہ دستاویز (NTX-...) یا QR اسکین سے حاصل کردہ لنک کو یہاں پیسٹ کر کے تصدیق کر سکتے ہیں۔'
                  : 'Accepts Vendor deed serials (e.g. V001-000001), Normal User transaction codes (e.g. NTX-...), or full QR verification URLs with integrity checksums.'}
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                >
                  {isUrdu ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={!codeInput.trim()}
                  className="px-5 h-10 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isUrdu ? 'فوری تصدیق کریں' : 'Verify Deed'}</span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'camera' && (
            <div className="space-y-3">
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-300 dark:border-slate-700 flex items-center justify-center">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${isCameraActive ? 'opacity-100' : 'opacity-0'}`}
                />
                <canvas ref={canvasRef} className="hidden" />

                {isCameraStarting && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white text-xs">
                    <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
                    <span>{isUrdu ? 'کیمرہ شروع ہو رہا ہے...' : 'Starting camera scanner...'}</span>
                  </div>
                )}

                {isCameraActive && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-48 h-48 rounded-2xl border-2 border-amber-400 shadow-[0_0_0_9999px_rgba(2,6,23,0.45)]" />
                  </div>
                )}

                {!isCameraActive && !isCameraStarting && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-300 text-xs p-6 text-center">
                    <Camera className="w-8 h-8 text-slate-400" />
                    <span>
                      {isUrdu
                        ? 'کیمرہ فعال نہیں ہے۔ نیچے دیے گئے بٹن سے QR تصویر اپ لوڈ کریں یا کوڈ درج کریں۔'
                        : 'Camera feed inactive. Use "Upload QR" or "Enter Code" if your device blocks webcam access.'}
                    </span>
                  </div>
                )}
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
                {isUrdu
                  ? 'دستاویز پر موجود QR کوڈ کو کیمرے کے سامنے رکھیں — شناخت ہوتے ہی خودکار تصدیق کھل جائے گی۔'
                  : 'Align the printed QR code inside the frame — verification runs automatically upon detection.'}
              </div>
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-4">
              <label className="block cursor-pointer p-8 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-600 dark:hover:border-emerald-500 bg-slate-50 dark:bg-slate-950/60 text-center space-y-2.5 transition-colors">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e.target.files?.[0])}
                />
                {isDecodingFile ? (
                  <Loader2 className="w-8 h-8 text-emerald-700 dark:text-emerald-400 animate-spin mx-auto" />
                ) : (
                  <ImageUp className="w-8 h-8 text-emerald-700 dark:text-emerald-400 mx-auto" />
                )}
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {isDecodingFile
                    ? isUrdu
                      ? 'QR کوڈ پڑھا جا رہا ہے...'
                      : 'Decoding QR image...'
                    : isUrdu
                    ? 'QR تصویر یا اسکین شدہ دستاویز اپ لوڈ کریں'
                    : 'Click to upload a QR card or scanned deed image'}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isUrdu
                    ? 'PNG, JPG یا WebP فارمیٹ سپورٹڈ ہیں'
                    : 'Supports PNG stickers, JPG phone photos, and PDF/print screenshots'}
                </p>
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
