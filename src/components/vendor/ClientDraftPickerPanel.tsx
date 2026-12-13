import React, { useMemo, useState } from 'react';
import { ClientRecord, FormField, User } from '../../types';
import { StorageService } from '../../services/storage';
import {
  detectDraftPartyRoles,
  extractClientSeedFromDraft,
  formatClientAddressLine,
  maskSensitiveIdentifier,
} from '../../services/clientMapping';
import {
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  MapPin,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';

interface ClientDraftPickerPanelProps {
  currentUser: User;
  lang: 'ur' | 'en';
  templateFields: FormField[];
  formValues: Record<string, any>;
  preselectedClient?: ClientRecord | null;
  onApplyClient: (client: ClientRecord, targetRoleId: string) => {
    fieldsUpdated: number;
    updatedLabels: string[];
  };
  onClose?: () => void;
  className?: string;
}

export const ClientDraftPickerPanel: React.FC<ClientDraftPickerPanelProps> = ({
  currentUser,
  lang,
  templateFields,
  formValues,
  preselectedClient,
  onApplyClient,
  onClose,
  className = '',
}) => {
  const isUrdu = lang === 'ur';
  const partyRoles = useMemo(() => detectDraftPartyRoles(templateFields), [templateFields]);

  const [selectedRoleId, setSelectedRoleId] = useState<string>(partyRoles[0]?.id || 'primary');
  const [searchQuery, setSearchQuery] = useState('');
  const [revealIds, setRevealIds] = useState(false);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Inline Quick Save Client from Draft
  const [isQuickAdding, setIsQuickAdding] = useState(false);
  const [qName, setQName] = useState('');
  const [qFather, setQFather] = useState('');
  const [qMobile, setQMobile] = useState('');
  const [qAddress, setQAddress] = useState('');
  const [qCity, setQCity] = useState('');
  const [qCnic, setQCnic] = useState('');
  const [qNtn, setQNtn] = useState('');
  const [qError, setQError] = useState('');

  const clients = useMemo(
    () => StorageService.getClientsForUser(currentUser),
    [currentUser, refreshNonce]
  );

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = !q
      ? clients
      : clients.filter(
          (c) =>
            c.full_name.toLowerCase().includes(q) ||
            c.client_code.toLowerCase().includes(q) ||
            (c.organization_name || '').toLowerCase().includes(q) ||
            (c.mobile || '').toLowerCase().includes(q) ||
            (c.address || '').toLowerCase().includes(q) ||
            (c.cnic || '').toLowerCase().includes(q) ||
            (c.ntn || '').toLowerCase().includes(q)
        );

    if (preselectedClient) {
      return [
        ...list.filter((c) => c.id === preselectedClient.id),
        ...list.filter((c) => c.id !== preselectedClient.id),
      ];
    }
    return list;
  }, [clients, searchQuery, preselectedClient]);

  const activeRole = partyRoles.find((r) => r.id === selectedRoleId) || partyRoles[0];

  const handleOpenQuickAdd = () => {
    const seed = extractClientSeedFromDraft(templateFields, formValues, selectedRoleId);
    setQName(seed.full_name);
    setQFather(seed.father_or_representative_name);
    setQMobile(seed.mobile);
    setQAddress(seed.address);
    setQCity('');
    setQCnic(seed.cnic);
    setQNtn(seed.ntn);
    setQError('');
    setIsQuickAdding(true);
  };

  const handleQuickSave = (e: React.FormEvent) => {
    e.preventDefault();
    setQError('');
    const res = StorageService.createClient(currentUser, {
      client_type: 'individual',
      full_name: qName,
      father_or_representative_name: qFather,
      mobile: qMobile,
      address: qAddress,
      city: qCity,
      cnic: qCnic,
      ntn: qNtn,
      tax_filing_status: qNtn.trim() ? 'filer' : 'unknown',
    });
    if (!res.success || !res.client) {
      setQError(res.error || 'Failed to save client.');
      return;
    }
    setIsQuickAdding(false);
    setRefreshNonce((n) => n + 1);
    setFeedback(
      isUrdu
        ? `کلائنٹ "${res.client.full_name}" محفوظ کر لیا گیا۔`
        : `Saved client "${res.client.full_name}" (${res.client.client_code}).`
    );
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleApply = (client: ClientRecord) => {
    const result = onApplyClient(client, activeRole?.id || 'primary');
    setRefreshNonce((n) => n + 1);
    setFeedback(
      result.fieldsUpdated > 0
        ? isUrdu
          ? `${client.full_name} کی معلومات ${result.fieldsUpdated} خانوں میں پُر کر دی گئیں۔`
          : `Filled ${result.fieldsUpdated} field(s) from ${client.full_name} (${activeRole?.labelEn || 'Client'}).`
        : isUrdu
        ? `کلائنٹ ${client.full_name} کے متغیرات اپ ڈیٹ کر دیے گئے۔`
        : `Synced ${client.full_name}'s details into Dynamic Variables for auto-fill.`
    );
    setTimeout(() => setFeedback(null), 3800);
  };

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>{isUrdu ? 'محفوظ کلائنٹ والٹ' : 'Client Vault Retrieval'}</span>
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white font-serif truncate mt-0.5">
            {isUrdu ? 'کلائنٹ منتخب اور آٹو فل کریں' : 'Retrieve Client into Draft'}
          </h4>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setRevealIds((v) => !v)}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
            title={revealIds ? 'Mask Tax IDs' : 'Reveal Tax IDs'}
          >
            {revealIds ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Target Party Role Selector (for Multi-Party Deeds like Seller/Buyer, Landlord/Tenant) */}
      {partyRoles.length > 0 && (
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-100 dark:border-slate-800 space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {isUrdu ? 'معاہدے میں فریق کا کردار منتخب کریں:' : 'Target Party Role in Contract:'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {partyRoles.map((role) => {
              const active = (activeRole?.id || 'primary') === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-amber-400 dark:text-slate-950 dark:border-amber-300 font-bold'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                  }`}
                >
                  {isUrdu ? role.labelUr : role.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Search + Quick Save Trigger */}
      <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isUrdu ? 'کلائنٹ، CNIC یا NTN تلاش کریں...' : 'Search name, CNIC, NTN...'}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-amber-400"
          />
        </div>
        <button
          type="button"
          onClick={() => (isQuickAdding ? setIsQuickAdding(false) : handleOpenQuickAdd())}
          className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-400/15 dark:hover:bg-amber-400/25 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>{isQuickAdding ? (isUrdu ? 'بند کریں' : 'Close') : isUrdu ? 'نیا محفوظ کریں' : 'Save Client'}</span>
        </button>
      </div>

      {/* Feedback */}
      {feedback && (
        <div className="mx-3.5 mt-3 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-[11px] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Inline Quick Save Form */}
      {isQuickAdding && (
        <form
          onSubmit={handleQuickSave}
          className="m-3.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs"
        >
          <div className="font-bold text-slate-900 dark:text-white text-xs">
            {isUrdu ? 'موجودہ کوائف سے کلائنٹ محفوظ کریں' : 'Save New Client (Pre-filled from Draft)'}
          </div>
          {qError && (
            <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-600 dark:text-rose-300 text-[11px]">
              {qError}
            </div>
          )}
          <input
            type="text"
            required
            value={qName}
            onChange={(e) => setQName(e.target.value)}
            placeholder={isUrdu ? 'پورا نام *' : 'Client Full Name *'}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={qFather}
              onChange={(e) => setQFather(e.target.value)}
              placeholder={isUrdu ? 'ولدیت / نمائندہ' : 'Father / Rep'}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="tel"
              required
              dir="ltr"
              value={qMobile}
              onChange={(e) => setQMobile(e.target.value)}
              placeholder="0300-1234567 *"
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              dir="ltr"
              value={qCnic}
              onChange={(e) => setQCnic(e.target.value)}
              placeholder="CNIC (35202-1234567-1)"
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-900 dark:text-white"
            />
            <input
              type="text"
              dir="ltr"
              value={qNtn}
              onChange={(e) => setQNtn(e.target.value)}
              placeholder="NTN / Tax ID"
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              required
              value={qAddress}
              onChange={(e) => setQAddress(e.target.value)}
              placeholder={isUrdu ? 'مکمل پتہ *' : 'Address *'}
              className="col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={qCity}
              onChange={(e) => setQCity(e.target.value)}
              placeholder={isUrdu ? 'شہر' : 'City'}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'کلائنٹ والٹ میں محفوظ کریں' : 'Save to Client Vault'}</span>
          </button>
        </form>
      )}

      {/* Client Cards List */}
      <div className="p-3.5 space-y-2.5 max-h-[520px] overflow-y-auto">
        {filteredClients.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
            <UserCheck className="w-7 h-7 mx-auto opacity-60" />
            <div>{isUrdu ? 'کوئی کلائنٹ ریکارڈ دستیاب نہیں۔' : 'No saved clients found.'}</div>
          </div>
        ) : (
          filteredClients.map((client) => {
            const isHighlighted = preselectedClient?.id === client.id;
            const addr = formatClientAddressLine(client);

            return (
              <div
                key={client.id}
                className={`p-3 rounded-xl border transition-colors space-y-2 ${
                  isHighlighted
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700'
                    : 'bg-slate-50/70 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {client.full_name}
                    </div>
                    {client.organization_name && (
                      <div className="text-[11px] text-emerald-700 dark:text-amber-300 font-medium flex items-center gap-1 truncate mt-0.5">
                        <Building2 className="w-3 h-3 shrink-0" />
                        <span className="truncate">{client.organization_name}</span>
                      </div>
                    )}
                    <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {client.client_code} · {client.client_type}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleApply(client)}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-[11px] whitespace-nowrap shrink-0 transition-colors"
                  >
                    {isUrdu ? 'آٹو فل کریں' : 'Apply to Draft'}
                  </button>
                </div>

                <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                  <div className="flex items-center gap-1.5 font-mono tabular-nums">
                    <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{client.mobile}</span>
                    {client.ntn && (
                      <>
                        <span className="text-slate-300 dark:text-slate-600">·</span>
                        <span className="text-slate-500 dark:text-slate-400">
                          NTN: {revealIds ? client.ntn : maskSensitiveIdentifier(client.ntn, 3)}
                        </span>
                      </>
                    )}
                  </div>
                  {client.cnic && (
                    <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                      CNIC: {revealIds ? client.cnic : maskSensitiveIdentifier(client.cnic, 2)}
                    </div>
                  )}
                  <div className="flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3 h-3 shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{addr}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
