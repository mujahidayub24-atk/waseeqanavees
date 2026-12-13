import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Crosshair,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  Navigation,
} from 'lucide-react';
import type { VendorGpsLocationRecord } from '../types';

interface LocationMapPickerProps {
  value?: VendorGpsLocationRecord;
  onChange?: (loc: VendorGpsLocationRecord) => void;
  businessAddress?: string;
  district?: string;
  city?: string;
  readOnly?: boolean;
  lang: 'ur' | 'en';
  heightClass?: string;
  showReverifyWarning?: boolean;
}

const PAKISTAN_DEFAULT_LAT = 30.3753;
const PAKISTAN_DEFAULT_LNG = 69.3451;

function createCustomPinIcon(): L.DivIcon {
  return L.divIcon({
    className: 'dw-leaflet-custom-pin',
    html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#059669;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.45);transform:rotate(-45deg);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:50%;background:#fde68a;transform:rotate(45deg);"></div></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
}

function evaluateAddressMatch(
  reverseAddress: string,
  district?: string,
  city?: string,
  businessAddress?: string
): 'matched' | 'mismatch_warning' | 'unverified' {
  const hay = reverseAddress.toLowerCase();
  if (!hay.trim()) return 'unverified';
  const tokens = [district, city, businessAddress]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);
  if (tokens.length === 0) return 'unverified';
  const hit = tokens.some((tok) => hay.includes(tok));
  return hit ? 'matched' : 'mismatch_warning';
}

export const LocationMapPicker: React.FC<LocationMapPickerProps> = ({
  value,
  onChange,
  businessAddress,
  district,
  city,
  readOnly = false,
  lang,
  heightClass = 'h-72',
  showReverifyWarning = false,
}) => {
  const isUrdu = lang === 'ur';
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [gpsBusy, setGpsBusy] = useState(false);
  const [reverseBusy, setReverseBusy] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [manualLat, setManualLat] = useState<string>(
    value && typeof value.latitude === 'number' ? value.latitude.toFixed(6) : ''
  );
  const [manualLng, setManualLng] = useState<string>(
    value && typeof value.longitude === 'number' ? value.longitude.toFixed(6) : ''
  );

  // Keep local text inputs in sync with external value
  useEffect(() => {
    if (value && typeof value.latitude === 'number' && typeof value.longitude === 'number') {
      setManualLat(value.latitude.toFixed(6));
      setManualLng(value.longitude.toFixed(6));
    }
  }, [value?.latitude, value?.longitude]);

  const reverseGeocodeAndEmit = async (
    lat: number,
    lng: number,
    source: 'device_gps' | 'manual_map',
    accuracyMeters?: number
  ) => {
    const nowIso = new Date().toISOString();
    const baseRecord: VendorGpsLocationRecord = {
      ...(value || {}),
      latitude: Number(lat.toFixed(6)),
      longitude: Number(lng.toFixed(6)),
      accuracy_meters: accuracyMeters,
      source,
      captured_at: nowIso,
      address_match_status: 'unverified',
    };
    onChange?.(baseRecord);

    setReverseBusy(true);
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
          lat.toFixed(6)
        )}&lon=${encodeURIComponent(lng.toFixed(6))}`,
        { headers: { Accept: 'application/json' } }
      );
      if (resp.ok) {
        const data = await resp.json();
        const revAddr = String(data?.display_name || '').trim();
        if (revAddr) {
          const matchStatus = evaluateAddressMatch(revAddr, district, city, businessAddress);
          onChange?.({
            ...baseRecord,
            reverse_address: revAddr,
            address_match_status: matchStatus,
          });
        }
      }
    } catch {
      // Reverse geocoding is best-effort; coordinates remain safely saved
    } finally {
      setReverseBusy(false);
    }
  };

  // Initialize Leaflet map once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const initialLat =
      value && typeof value.latitude === 'number' ? value.latitude : PAKISTAN_DEFAULT_LAT;
    const initialLng =
      value && typeof value.longitude === 'number' ? value.longitude : PAKISTAN_DEFAULT_LNG;
    const initialZoom = value && typeof value.latitude === 'number' ? 15 : 6;

    const map = L.map(container, {
      center: [initialLat, initialLng],
      zoom: initialZoom,
      scrollWheelZoom: !readOnly,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    if (value && typeof value.latitude === 'number' && typeof value.longitude === 'number') {
      const marker = L.marker([value.latitude, value.longitude], {
        icon: createCustomPinIcon(),
        draggable: !readOnly,
      }).addTo(map);

      if (!readOnly) {
        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          void reverseGeocodeAndEmit(pos.lat, pos.lng, 'manual_map');
        });
      }
      markerRef.current = marker;
    }

    if (!readOnly) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          const marker = L.marker([lat, lng], {
            icon: createCustomPinIcon(),
            draggable: true,
          }).addTo(map);
          marker.on('dragend', () => {
            const pos = marker.getLatLng();
            void reverseGeocodeAndEmit(pos.lat, pos.lng, 'manual_map');
          });
          markerRef.current = marker;
        }
        void reverseGeocodeAndEmit(lat, lng, 'manual_map');
      });
    }

    mapRef.current = map;
    // Fix tile layout inside modals/tabs
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 250);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [readOnly]);

  // Sync map marker when external coordinates update
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !value || typeof value.latitude !== 'number' || typeof value.longitude !== 'number') {
      return;
    }
    const latLng: [number, number] = [value.latitude, value.longitude];
    if (markerRef.current) {
      markerRef.current.setLatLng(latLng);
    } else {
      const marker = L.marker(latLng, {
        icon: createCustomPinIcon(),
        draggable: !readOnly,
      }).addTo(map);
      if (!readOnly) {
        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          void reverseGeocodeAndEmit(pos.lat, pos.lng, 'manual_map');
        });
      }
      markerRef.current = marker;
    }
    map.setView(latLng, Math.max(map.getZoom(), 15), { animate: true });
    setTimeout(() => map.invalidateSize(), 150);
  }, [value?.latitude, value?.longitude]);

  const handleCaptureLiveGps = () => {
    setGpsError('');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError(
        isUrdu
          ? 'آپ کے براؤزر میں GPS کی سہولت دستیاب نہیں۔ براہِ کرم نقشے پر کلک کر کے دستی مقام منتخب کریں۔'
          : 'Device GPS is unavailable in this browser. Please select your office location manually on the map.'
      );
      return;
    }
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsBusy(false);
        const { latitude, longitude, accuracy } = pos.coords;
        void reverseGeocodeAndEmit(latitude, longitude, 'device_gps', Math.round(accuracy));
      },
      (err) => {
        setGpsBusy(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError(
            isUrdu
              ? 'GPS اجازت مسترد کر دی گئی۔ آپ براؤزر سیٹنگ سے اجازت دے سکتے ہیں یا نیچے نقشے پر کلک کر کے دستی مقام منتخب کریں۔'
              : 'Location permission was denied. You may enable GPS permission or click directly on the map below to set your office pin manually.'
          );
        } else {
          setGpsError(
            isUrdu
              ? 'موجودہ GPS مقام حاصل نہیں ہو سکا۔ براہِ کرم نقشے پر کلک کر کے یا Latitude/Longitude درج کر کے مقام منتخب کریں۔'
              : 'Could not retrieve live GPS signal. Please click on the map or enter Latitude/Longitude manually.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleApplyManualCoords = () => {
    setGpsError('');
    const lat = Number(manualLat);
    const lng = Number(manualLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setGpsError(
        isUrdu
          ? 'براہِ کرم درست Latitude (-90 تا 90) اور Longitude (-180 تا 180) درج کریں۔'
          : 'Please enter valid Latitude (-90 to 90) and Longitude (-180 to 180).'
      );
      return;
    }
    void reverseGeocodeAndEmit(lat, lng, 'manual_map');
  };

  const hasCoords = Boolean(value && typeof value.latitude === 'number' && typeof value.longitude === 'number');
  const googleMapsUrl = hasCoords
    ? `https://www.google.com/maps?q=${value!.latitude.toFixed(6)},${value!.longitude.toFixed(6)}`
    : null;

  return (
    <div className="space-y-3">
      {/* Privacy Notice: One-Time GPS Only */}
      {!readOnly && (
        <div className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-700/40 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className={`text-xs text-emerald-100 leading-relaxed ${isUrdu ? 'font-urdu text-sm leading-loose' : ''}`}>
            {isUrdu
              ? 'اہم وضاحت: GPS مقام صرف آپ کے دفتر / دکان کی تصدیق کے لیے آپ کی اجازت سے ایک مرتبہ محفوظ کیا جاتا ہے۔ مسلسل GPS ٹریکنگ نہیں کی جاتی۔ مقام تبدیل کرنے کی صورت میں دوبارہ تصدیق لازمی ہوگی۔'
              : 'Privacy Assurance: GPS coordinates are captured once with your explicit permission solely to verify your office location. Continuous GPS tracking is never performed. Changing your location later triggers re-verification.'}
          </p>
        </div>
      )}

      {showReverifyWarning && (
        <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-600/50 flex items-center gap-2 text-amber-200 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
          <span className={isUrdu ? 'font-urdu text-sm' : ''}>
            {isUrdu
              ? 'تنبیہ: محفوظ شدہ کاروباری GPS مقام تبدیل کرنے پر آپ کا اکاؤنٹ دوبارہ تصدیق (Re-Verification) کے لیے ایڈمن کو بھیجا جائے گا۔'
              : 'Notice: Modifying a previously saved office GPS location automatically flags your profile for Admin re-verification.'}
          </span>
        </div>
      )}

      {/* Action Controls */}
      {!readOnly && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCaptureLiveGps}
            disabled={gpsBusy}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg transition disabled:opacity-60"
          >
            {gpsBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crosshair className="w-4 h-4" />}
            <span className={isUrdu ? 'font-urdu text-sm' : ''}>
              {isUrdu ? 'دفتر کا Live GPS حاصل کریں' : 'Capture Live Office GPS'}
            </span>
          </button>

          <span className={`text-xs text-slate-400 ${isUrdu ? 'font-urdu' : ''}`}>
            {isUrdu
              ? 'یا نیچے نقشے پر کلک کر کے / پن گھما کر دستی مقام منتخب کریں'
              : 'or click/drag on the map below to set your pin manually'}
          </span>
        </div>
      )}

      {gpsError && (
        <div className="p-2.5 rounded-xl bg-rose-950/50 border border-rose-700/60 text-rose-200 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span className={isUrdu ? 'font-urdu text-sm' : ''}>{gpsError}</span>
        </div>
      )}

      {/* Interactive Leaflet Map */}
      <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-950 shadow-inner relative">
        <div ref={mapContainerRef} className={`w-full ${heightClass} z-0`} />
        {!hasCoords && !readOnly && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 pointer-events-none z-[400]">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700 text-xs text-amber-300 shadow">
              <MapPin className="w-3.5 h-3.5" />
              <span className={isUrdu ? 'font-urdu' : ''}>
                {isUrdu
                  ? 'مقام منتخب کرنے کے لیے نقشے پر کلک کریں'
                  : 'Click anywhere on the map to place your office pin'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Manual Coordinate Inputs (non-readonly) */}
      {!readOnly && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Latitude (عرض البلد)</label>
            <input
              type="text"
              dir="ltr"
              value={manualLat}
              onChange={(e) => setManualLat(e.target.value)}
              placeholder="e.g. 31.520370"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">Longitude (طول البلد)</label>
            <input
              type="text"
              dir="ltr"
              value={manualLng}
              onChange={(e) => setManualLng(e.target.value)}
              placeholder="e.g. 74.358747"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs font-mono"
            />
          </div>
          <button
            type="button"
            onClick={handleApplyManualCoords}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span className={isUrdu ? 'font-urdu text-sm' : ''}>
              {isUrdu ? 'دستی نقاط لاگو کریں' : 'Set Coordinates'}
            </span>
          </button>
        </div>
      )}

      {/* Coordinates & Address Comparison Summary */}
      {hasCoords && value && (
        <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-700/80 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 font-mono">
                LAT: {value.latitude.toFixed(6)}
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 font-mono">
                LNG: {value.longitude.toFixed(6)}
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 text-[11px]">
                {value.source === 'device_gps'
                  ? isUrdu
                    ? 'ذریعہ: Live GPS'
                    : 'Source: Live GPS'
                  : isUrdu
                  ? 'ذریعہ: دستی نقشہ پن'
                  : 'Source: Manual Map Pin'}
              </span>
              {typeof value.accuracy_meters === 'number' && (
                <span className="text-[11px] text-slate-400 font-mono">±{value.accuracy_meters}m</span>
              )}
            </div>
            {googleMapsUrl && (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-950/80 hover:bg-sky-900 border border-sky-700/70 text-sky-300 text-xs font-semibold"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className={isUrdu ? 'font-urdu' : ''}>
                  {isUrdu ? 'Google Maps پر دیکھیں' : 'Open in Google Maps'}
                </span>
              </a>
            )}
          </div>

          {reverseBusy ? (
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{isUrdu ? 'کاروباری پتے سے تقابل کیا جا رہا ہے...' : 'Comparing GPS location with business address...'}</span>
            </div>
          ) : value.reverse_address ? (
            <div className="space-y-1.5 pt-1 border-t border-slate-800">
              <p className="text-[11px] text-slate-300 leading-relaxed" dir="ltr">
                <strong className="text-slate-400">Map Address:</strong> {value.reverse_address}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {value.address_match_status === 'matched' ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 text-[11px] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span className={isUrdu ? 'font-urdu' : ''}>
                      {isUrdu
                        ? 'کاروباری پتہ اور GPS مقام مطابقت رکھتے ہیں'
                        : 'Business Address & GPS Location Match'}
                    </span>
                  </span>
                ) : value.address_match_status === 'mismatch_warning' ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950 border border-amber-700 text-amber-300 text-[11px] font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span className={isUrdu ? 'font-urdu' : ''}>
                      {isUrdu
                        ? 'توجہ: درج کردہ ضلع/پتے اور GPS مقام میں فرق معلوم ہوتا ہے — ایڈمن جائزہ لے گا'
                        : 'Notice: Entered district/address differs from GPS reverse lookup — subject to Admin review'}
                    </span>
                  </span>
                ) : null}

                {value.reverification_required && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-950 border border-rose-700 text-rose-300 text-[11px] font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span className={isUrdu ? 'font-urdu' : ''}>
                      {isUrdu ? 'GPS تبدیل ہوا — دوبارہ تصدیق درکار' : 'GPS Changed — Re-verification Required'}
                    </span>
                  </span>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};
