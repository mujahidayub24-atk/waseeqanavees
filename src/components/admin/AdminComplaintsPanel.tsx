import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Eye,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { StorageService } from '../../services/storage';
import { authorizedFetch } from '../../services/apiAuth';
import type { VendorComplaintRecord, VendorComplaintStatus } from '../../types';

interface AdminComplaintsPanelProps {
  adminName: string;
  lang: 'ur' | 'en';
  onOpenVendorProfile: (vendorId: string) => void;
}

const STATUS_OPTIONS: Array<{ value: VendorComplaintStatus; en: string; ur: string; cls: string }> = [
  { value: 'new', en: 'New', ur: 'نئی شکایت', cls: 'bg-rose-950 text-rose-300 border-rose-700' },
  {
    value: 'investigating',
    en: 'Investigating',
    ur: 'تحقیقات جاری',
    cls: 'bg-amber-950 text-amber-300 border-amber-700',
  },
  {
    value: 'action_taken',
    en: 'Action Taken',
    ur: 'کارروائی مکمل',
    cls: 'bg-sky-950 text-sky-300 border-sky-700',
  },
  {
    value: 'resolved',
    en: 'Resolved',
    ur: 'حل شدہ',
    cls: 'bg-emerald-950 text-emerald-300 border-emerald-700',
  },
  {
    value: 'dismissed',
    en: 'Dismissed',
    ur: 'خارج شدہ',
    cls: 'bg-slate-800 text-slate-300 border-slate-600',
  },
];

export const AdminComplaintsPanel: React.FC<AdminComplaintsPanelProps> = ({
  adminName,
  lang,
  onOpenVendorProfile,
}) => {
  const isUrdu = lang === 'ur';
  const [complaints, setComplaints] = useState<VendorComplaintRecord[]>(() =>
    StorageService.getVendorComplaints()
  );
  const [statusFilter, setStatusFilter] = useState<'all' | VendorComplaintStatus>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<VendorComplaintStatus>('investigating');
  const [draftNotes, setDraftNotes] = useState('');
  const [draftAction, setDraftAction] = useState('');
  const [notice, setNotice] = useState('');

  const loadComplaints = async () => {
    const localList = StorageService.getVendorComplaints();
    try {
      const resp = await authorizedFetch('/api/admin/vendor-complaints');
      if (resp.ok) {
        const data = await resp.json();
        const remoteList = Array.isArray(data?.complaints)
          ? (data.complaints as VendorComplaintRecord[])
          : [];
        const byRef = new Map<string, VendorComplaintRecord>();
        localList.forEach((c) => byRef.set(c.reference_no || c.id, c));
        remoteList.forEach((c) => {
          const key = c.reference_no || c.id;
          if (!byRef.has(key)) byRef.set(key, c);
        });
        const merged = Array.from(byRef.values()).sort((a, b) =>
          (b.created_at || '').localeCompare(a.created_at || '')
        );
        StorageService.saveVendorComplaints(merged);
        setComplaints(merged);
        return;
      }
    } catch {
      // fallback to local list
    }
    setComplaints(localList);
  };

  useEffect(() => {
    void loadComplaints();
  }, []);

  const openEditor = (cmp: VendorComplaintRecord) => {
    setEditingId(cmp.id);
    setDraftStatus(cmp.status);
    setDraftNotes(cmp.admin_investigation_notes || '');
    setDraftAction(cmp.action_taken || '');
  };

  const handleSaveUpdate = async (cmp: VendorComplaintRecord) => {
    StorageService.updateVendorComplaint(
      cmp.id,
      {
        status: draftStatus,
        admin_investigation_notes: draftNotes.trim(),
        action_taken: draftAction.trim(),
      },
      adminName
    );
    try {
      await authorizedFetch(`/api/admin/vendor-complaints/${encodeURIComponent(cmp.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: draftStatus,
          admin_investigation_notes: draftNotes.trim(),
          action_taken: draftAction.trim(),
        }),
      });
    } catch {
      // local update already persisted
    }
    setEditingId(null);
    setComplaints(StorageService.getVendorComplaints());
    setNotice(
      isUrdu
        ? `شکایت ${cmp.reference_no} کا اسٹیٹس اور کارروائی محفوظ ہو گئی۔`
        : `Complaint ${cmp.reference_no} updated.`
    );
    setTimeout(() => setNotice(''), 3500);
  };

  const filtered = complaints.filter((c) => (statusFilter === 'all' ? true : c.status === statusFilter));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className={`text-sm font-bold text-white ${isUrdu ? 'font-urdu text-base' : ''}`}>
              {isUrdu
                ? 'وینڈرز کے خلاف شکایات، فراڈ رپورٹس اور تحقیقات'
                : 'Vendor Complaints, Fraud Reports & Investigations'}
            </h3>
            <p className="text-xs text-slate-400">
              {isUrdu
                ? `کل شکایات: ${complaints.length} · صارفین کی شکایات کا جائزہ لیں اور کارروائی ریکارڈ کریں`
                : `Total Reports: ${complaints.length} · Investigate reports and record enforcement actions`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | VendorComplaintStatus)}
            className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white"
          >
            <option value="all">{isUrdu ? 'تمام شکایات' : 'All Complaints'}</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st.value} value={st.value}>
                {isUrdu ? st.ur : st.en}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void loadComplaints()}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'تازہ کریں' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="p-10 text-center bg-slate-900 border border-slate-800 rounded-xl text-slate-400 text-xs">
          {isUrdu ? 'اس وقت کوئی شکایت یا فراڈ رپورٹ موجود نہیں۔' : 'No complaints matching this filter.'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((cmp) => {
            const stMeta = STATUS_OPTIONS.find((s) => s.value === cmp.status) || STATUS_OPTIONS[0];
            const isEditing = editingId === cmp.id;
            return (
              <div
                key={cmp.id}
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 text-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-amber-400">{cmp.reference_no}</span>
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${stMeta.cls}`}>
                        {isUrdu ? stMeta.ur : stMeta.en}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-mono uppercase">
                        {cmp.category.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-1">
                      {isUrdu ? 'مقصد وینڈر:' : 'Reported Vendor:'} {cmp.vendor_name}{' '}
                      {cmp.vendor_code && <span className="text-amber-300 font-mono">({cmp.vendor_code})</span>}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2">
                    {cmp.vendor_id && (
                      <button
                        type="button"
                        onClick={() => onOpenVendorProfile(cmp.vendor_id!)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isUrdu ? 'وینڈر پروفائل' : 'Open Vendor'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => (isEditing ? setEditingId(null) : openEditor(cmp))}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                    >
                      {isEditing
                        ? isUrdu
                          ? 'بند کریں'
                          : 'Close'
                        : isUrdu
                        ? 'تحقیق / کارروائی'
                        : 'Investigate'}
                    </button>
                  </div>
                </div>

                <p className="text-slate-200 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800">
                  {cmp.description}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400 font-mono">
                  <span>Complainant: {cmp.complainant_name}</span>
                  <span>Mobile: {cmp.complainant_mobile}</span>
                  {cmp.document_serial_no && (
                    <span className="text-amber-300">Doc Serial: {cmp.document_serial_no}</span>
                  )}
                  <span>Filed: {cmp.created_at?.split('T')[0]}</span>
                  {cmp.evidence_data && (
                    <a
                      href={cmp.evidence_data}
                      download={cmp.evidence_name || 'evidence'}
                      className="text-sky-400 hover:underline inline-flex items-center gap-1"
                    >
                      <FileText className="w-3 h-3" /> {cmp.evidence_name || 'Evidence File'}
                    </a>
                  )}
                </div>

                {(cmp.admin_investigation_notes || cmp.action_taken) && !isEditing && (
                  <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-800/50 space-y-1 text-[11px]">
                    {cmp.admin_investigation_notes && (
                      <div className="text-slate-200">
                        <strong className="text-amber-300">Investigation Notes:</strong> {cmp.admin_investigation_notes}
                      </div>
                    )}
                    {cmp.action_taken && (
                      <div className="text-emerald-300">
                        <strong>Action Taken:</strong> {cmp.action_taken}
                      </div>
                    )}
                  </div>
                )}

                {isEditing && (
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-amber-700/50 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          {isUrdu ? 'شکایت اسٹیٹس' : 'Complaint Status'}
                        </label>
                        <select
                          value={draftStatus}
                          onChange={(e) => setDraftStatus(e.target.value as VendorComplaintStatus)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st.value} value={st.value}>
                              {isUrdu ? st.ur : st.en}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          {isUrdu ? 'کی گئی کارروائی (Action Taken)' : 'Enforcement Action Taken'}
                        </label>
                        <input
                          type="text"
                          value={draftAction}
                          onChange={(e) => setDraftAction(e.target.value)}
                          placeholder={
                            isUrdu
                              ? 'مثلاً: وینڈر معطل کیا گیا / وارننگ جاری کی گئی / ثبوت طلب کیا گیا'
                              : 'e.g. Vendor suspended / Warning issued / Referred to authority'
                          }
                          className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isUrdu ? 'تحقیقاتی نوٹس' : 'Admin Investigation Notes'}
                      </label>
                      <textarea
                        rows={2}
                        value={draftNotes}
                        onChange={(e) => setDraftNotes(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300"
                      >
                        {isUrdu ? 'منسوخ' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSaveUpdate(cmp)}
                        className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                      >
                        {isUrdu ? 'محفوظ کریں' : 'Save Investigation Update'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
