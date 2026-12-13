import React, { useMemo, useState } from 'react';
import {
  ClientRecord,
  ClientTaxFilingStatus,
  ClientType,
  User,
  VendorGeneratedDocument,
} from '../types';
import { formatPricePkr, isAdminAccount, StorageService } from '../services/storage';
import {
  formatClientAddressLine,
  maskSensitiveIdentifier,
} from '../services/clientMapping';
import {
  Archive,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  History,
  Landmark,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';

interface ClientManagementPanelProps {
  currentUser: User;
  lang: 'ur' | 'en';
  canWrite?: boolean;
  themeMode?: 'auto' | 'admin-dark';
  onRefreshAll?: () => void;
  onUseClientForDraft?: (client: ClientRecord) => void;
  onViewDocument?: (doc: VendorGeneratedDocument) => void;
  onOpenWaseeqaRegister?: () => void;
}

export const ClientManagementPanel: React.FC<ClientManagementPanelProps> = ({
  currentUser,
  lang,
  canWrite = true,
  themeMode = 'auto',
  onRefreshAll,
  onUseClientForDraft,
  onViewDocument,
  onOpenWaseeqaRegister,
}) => {
  const isUrdu = lang === 'ur';
  const isAdmin = isAdminAccount(currentUser);
  const isDarkSurface = themeMode === 'admin-dark';

  const [refreshNonce, setRefreshNonce] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ClientType | 'archived'>('all');
  const [ownerScopeFilter, setOwnerScopeFilter] = useState<string>('all');
  const [revealAllIds, setRevealAllIds] = useState(false);
  const [revealedRowIds, setRevealedRowIds] = useState<Record<string, boolean>>({});
  const [statusNotice, setStatusNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Add / Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);
  const [formOwnerUserId, setFormOwnerUserId] = useState<string>(currentUser.id);
  const [clientType, setClientType] = useState<ClientType>('individual');
  const [fullName, setFullName] = useState('');
  const [fatherOrRep, setFatherOrRep] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [alternatePhone, setAlternatePhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [cnic, setCnic] = useState('');
  const [ntn, setNtn] = useState('');
  const [strn, setStrn] = useState('');
  const [taxFilingStatus, setTaxFilingStatus] = useState<ClientTaxFilingStatus>('filer');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [historyClient, setHistoryClient] = useState<ClientRecord | null>(null);

  const clientHistory = useMemo(
    () => (historyClient ? StorageService.getClientActivityHistory(currentUser, historyClient) : null),
    [historyClient, currentUser, refreshNonce]
  );

  const vendorsList = useMemo(
    () => (isAdmin ? StorageService.getUsers().filter((u) => u.role === 'vendor') : []),
    [isAdmin, refreshNonce]
  );

  const allScopedClients = useMemo(
    () =>
      StorageService.getClientsForUser(currentUser, {
        includeArchived: true,
        ownerUserIdFilter: isAdmin ? ownerScopeFilter : undefined,
      }),
    [currentUser, isAdmin, ownerScopeFilter, refreshNonce]
  );

  const activeClients = useMemo(
    () => allScopedClients.filter((c) => !c.is_archived),
    [allScopedClients]
  );

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allScopedClients.filter((c) => {
      if (typeFilter === 'archived') {
        if (!c.is_archived) return false;
      } else {
        if (c.is_archived) return false;
        if (typeFilter !== 'all' && c.client_type !== typeFilter) return false;
      }

      if (!q) return true;
      return (
        c.full_name.toLowerCase().includes(q) ||
        c.client_code.toLowerCase().includes(q) ||
        (c.organization_name || '').toLowerCase().includes(q) ||
        (c.mobile || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q) ||
        (c.address || '').toLowerCase().includes(q) ||
        (c.city || '').toLowerCase().includes(q) ||
        (c.cnic || '').toLowerCase().includes(q) ||
        (c.ntn || '').toLowerCase().includes(q) ||
        (c.strn || '').toLowerCase().includes(q)
      );
    });
  }, [allScopedClients, typeFilter, searchQuery]);

  const metrics = useMemo(() => {
    const total = activeClients.length;
    const filers = activeClients.filter((c) => c.tax_filing_status === 'filer' || Boolean(c.ntn)).length;
    const businesses = activeClients.filter((c) => c.client_type !== 'individual').length;
    const draftRetrievals = activeClients.reduce((acc, c) => acc + (c.usage_count || 0), 0);
    return { total, filers, businesses, draftRetrievals };
  }, [activeClients]);

  const triggerNotice = (type: 'ok' | 'err', text: string) => {
    setStatusNotice({ type, text });
    setTimeout(() => {
      setStatusNotice((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const formatCnicInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 13);
    if (digits.length <= 5) return digits;
    if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
  };

  const openCreateModal = () => {
    setEditingClient(null);
    setFormOwnerUserId(currentUser.id);
    setClientType('individual');
    setFullName('');
    setFatherOrRep('');
    setOrganizationName('');
    setEmail('');
    setMobile('');
    setAlternatePhone('');
    setAddress('');
    setCity('');
    setProvince('');
    setPostalCode('');
    setCnic('');
    setNtn('');
    setStrn('');
    setTaxFilingStatus('filer');
    setNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (client: ClientRecord) => {
    setEditingClient(client);
    setFormOwnerUserId(client.owner_user_id);
    setClientType(client.client_type);
    setFullName(client.full_name);
    setFatherOrRep(client.father_or_representative_name || '');
    setOrganizationName(client.organization_name || '');
    setEmail(client.email || '');
    setMobile(client.mobile || '');
    setAlternatePhone(client.alternate_phone || '');
    setAddress(client.address || '');
    setCity(client.city || '');
    setProvince(client.province || '');
    setPostalCode(client.postal_code || '');
    setCnic(client.cnic || '');
    setNtn(client.ntn || '');
    setStrn(client.strn || '');
    setTaxFilingStatus(client.tax_filing_status || 'unknown');
    setNotes(client.notes || '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (editingClient) {
      const res = StorageService.updateClient(currentUser, editingClient.id, {
        client_type: clientType,
        full_name: fullName,
        father_or_representative_name: fatherOrRep,
        organization_name: organizationName,
        email,
        mobile,
        alternate_phone: alternatePhone,
        address,
        city,
        province,
        postal_code: postalCode,
        cnic,
        ntn,
        strn,
        tax_filing_status: taxFilingStatus,
        notes,
      });
      if (!res.success) {
        setFormError(res.error || 'Could not update client record.');
        return;
      }
      setModalOpen(false);
      setRefreshNonce((n) => n + 1);
      onRefreshAll?.();
      triggerNotice(
        'ok',
        isUrdu
          ? `کلائنٹ "${res.client?.full_name}" کی تفصیلات محفوظ کر لی گئیں۔`
          : `Client "${res.client?.full_name}" updated and sealed in directory.`
      );
      return;
    }

    const res = StorageService.createClient(currentUser, {
      owner_user_id: isAdmin ? formOwnerUserId : currentUser.id,
      client_type: clientType,
      full_name: fullName,
      father_or_representative_name: fatherOrRep,
      organization_name: organizationName,
      email,
      mobile,
      alternate_phone: alternatePhone,
      address,
      city,
      province,
      postal_code: postalCode,
      cnic,
      ntn,
      strn,
      tax_filing_status: taxFilingStatus,
      notes,
    });
    if (!res.success) {
      setFormError(res.error || 'Could not save client record.');
      return;
    }
    setModalOpen(false);
    setRefreshNonce((n) => n + 1);
    onRefreshAll?.();
    triggerNotice(
      'ok',
      isUrdu
        ? `نیا کلائنٹ ${res.client?.client_code} محفوظ کر لیا گیا۔`
        : `Client ${res.client?.client_code} (${res.client?.full_name}) encrypted and saved.`
    );
  };

  const handleArchiveToggle = (client: ClientRecord) => {
    const res = StorageService.archiveClient(currentUser, client.id, !client.is_archived);
    if (!res.success) {
      triggerNotice('err', res.error || 'Operation not permitted.');
      return;
    }
    setRefreshNonce((n) => n + 1);
    onRefreshAll?.();
    triggerNotice(
      'ok',
      client.is_archived
        ? isUrdu
          ? 'کلائنٹ ریکارڈ بحال کر دیا گیا۔'
          : `Restored ${client.full_name} to active directory.`
        : isUrdu
        ? 'کلائنٹ ریکارڈ آرکائیو کر دیا گیا۔'
        : `Archived ${client.full_name}.`
    );
  };

  const handleDeleteClient = (client: ClientRecord) => {
    const res = StorageService.deleteClient(currentUser, client.id);
    if (!res.success) {
      triggerNotice('err', res.error || 'Could not delete client.');
      return;
    }
    setDeleteConfirmId(null);
    setRefreshNonce((n) => n + 1);
    onRefreshAll?.();
    triggerNotice(
      'ok',
      isUrdu
        ? `کلائنٹ ${client.full_name} مستقل طور پر حذف کر دیا گیا۔`
        : `Removed client ${client.client_code} from directory.`
    );
  };

  // Surface token helpers to seamlessly harmonize with Admin (dark slate) and Vendor (light-first + dark:*)
  const cardSurface = isDarkSurface
    ? 'bg-slate-900 border border-slate-800 text-slate-100'
    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-2xs';
  const subSurface = isDarkSurface
    ? 'bg-slate-950 border border-slate-800 text-slate-100'
    : 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100';
  const inputCls = isDarkSurface
    ? 'w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none'
    : 'w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-600 dark:focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none';
  const headingText = isDarkSurface ? 'text-white' : 'text-slate-900 dark:text-white';
  const mutedText = isDarkSurface ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400';

  return (
    <div className={`space-y-5 ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* Top Action & Context Header */}
      <div className={`${cardSurface} rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-mono">
            <ShieldCheck className={`w-3.5 h-3.5 ${isDarkSurface ? 'text-emerald-400' : 'text-emerald-700 dark:text-emerald-400'}`} />
            <span className={isDarkSurface ? 'text-emerald-400 font-semibold' : 'text-emerald-700 dark:text-emerald-400 font-semibold'}>
              {isUrdu ? 'انکرپٹڈ کلائنٹ والٹ' : 'Encrypted Client Directory'}
            </span>
            <span className={mutedText} aria-hidden="true">·</span>
            <span className={mutedText}>
              {isAdmin
                ? isUrdu
                  ? 'ایڈمن ماسٹر و وینڈر ریکارڈز'
                  : 'Admin Master & Scoped Directories'
                : isUrdu
                ? `${currentUser.vendor_code || 'CHAMBER'} کا نجی ریکارڈ`
                : `${currentUser.vendor_code || 'CHAMBER'} Isolated Vault`}
            </span>
          </div>
          <h2 className={`text-lg sm:text-xl font-bold font-serif ${headingText}`}>
            {isUrdu ? 'کلائنٹ مینجمنٹ اور ٹیکس شناختی ڈائریکٹری' : 'Client Management & Tax Registry'}
          </h2>
          <p className={`text-xs ${mutedText} max-w-2xl`}>
            {isUrdu
              ? 'کلائنٹس کے رابطہ نمبر، پتے، شناختی کارڈ اور این ٹی این / سیلز ٹیکس نمبر محفوظ رکھیں تاکہ معاہدہ یا بریف تیار کرتے وقت فوری آٹو فل کیے جا سکیں۔'
              : 'Securely store verified client contacts, addresses, CNIC, NTN, and STRN identifiers for instant one-click retrieval during contract drafting.'}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setRevealAllIds((prev) => !prev)}
            className={`px-3.5 h-9 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              isDarkSurface
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            {revealAllIds ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>
              {revealAllIds
                ? isUrdu
                  ? 'ٹیکس آئی ڈیز چھپائیں'
                  : 'Mask Tax IDs'
                : isUrdu
                ? 'ٹیکس آئی ڈیز دکھائیں'
                : 'Reveal Tax IDs'}
            </span>
          </button>

          <button
            type="button"
            disabled={!canWrite}
            onClick={openCreateModal}
            className={`px-4 h-9 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-40 whitespace-nowrap shrink-0 ${
              isDarkSurface
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                : 'bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950'
            }`}
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{isUrdu ? 'نیا کلائنٹ شامل کریں' : 'Add New Client'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {statusNotice && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2.5 ${
            statusNotice.type === 'ok'
              ? isDarkSurface
                ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-200'
                : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : isDarkSurface
              ? 'bg-rose-950/60 border-rose-700/60 text-rose-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusNotice.text}</span>
        </div>
      )}

      {/* 4 Compact Summary Metrics (Single-Elevation, Tabular Numerals) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`${cardSurface} rounded-xl p-4`}>
          <div className={`text-xs font-medium ${mutedText}`}>
            {isUrdu ? 'محفوظ فعال کلائنٹس' : 'Active Saved Clients'}
          </div>
          <div className={`text-2xl font-bold font-mono tabular-nums mt-1.5 ${headingText}`}>
            {metrics.total}
          </div>
          <div className={`text-[11px] mt-1 ${mutedText}`}>
            {isUrdu ? 'انکرپٹڈ اسٹوریج میں محفوظ' : 'Stored with field encryption'}
          </div>
        </div>

        <div className={`${cardSurface} rounded-xl p-4`}>
          <div className={`text-xs font-medium ${mutedText}`}>
            {isUrdu ? 'این ٹی این / فائلر کلائنٹس' : 'Registered Tax Profiles'}
          </div>
          <div className={`text-2xl font-bold font-mono tabular-nums mt-1.5 ${isDarkSurface ? 'text-emerald-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
            {metrics.filers}
          </div>
          <div className={`text-[11px] mt-1 ${mutedText}`}>
            {isUrdu ? 'NTN / STRN تصدیق شدہ' : 'Verified NTN or filer record'}
          </div>
        </div>

        <div className={`${cardSurface} rounded-xl p-4`}>
          <div className={`text-xs font-medium ${mutedText}`}>
            {isUrdu ? 'کاروباری و ادارہ جاتی' : 'Corporate & Institutional'}
          </div>
          <div className={`text-2xl font-bold font-mono tabular-nums mt-1.5 ${isDarkSurface ? 'text-amber-300' : 'text-amber-700 dark:text-amber-300'}`}>
            {metrics.businesses}
          </div>
          <div className={`text-[11px] mt-1 ${mutedText}`}>
            {isUrdu ? 'کمپنیاں اور سرکاری ادارے' : 'Business entities & orgs'}
          </div>
        </div>

        <div className={`${cardSurface} rounded-xl p-4`}>
          <div className={`text-xs font-medium ${mutedText}`}>
            {isUrdu ? 'ڈرافٹنگ میں استعمال' : 'Draft Retrievals'}
          </div>
          <div className={`text-2xl font-bold font-mono tabular-nums mt-1.5 ${isDarkSurface ? 'text-sky-300' : 'text-sky-700 dark:text-sky-300'}`}>
            {metrics.draftRetrievals}
          </div>
          <div className={`text-[11px] mt-1 ${mutedText}`}>
            {isUrdu ? 'معاہدوں میں فوری آٹو فل' : 'Auto-fills across contracts'}
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className={`${cardSurface} rounded-2xl p-4 space-y-3`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Segmented Filter Control */}
          <div className={`flex items-center gap-1 p-1 rounded-xl border text-xs overflow-x-auto ${subSurface}`}>
            {(
              [
                { id: 'all', labelEn: 'All Clients', labelUr: 'تمام کلائنٹس' },
                { id: 'individual', labelEn: 'Individuals', labelUr: 'انفرادی' },
                { id: 'business', labelEn: 'Corporate', labelUr: 'کاروباری' },
                { id: 'institutional', labelEn: 'Institutional', labelUr: 'ادارہ جاتی' },
                { id: 'archived', labelEn: 'Archived', labelUr: 'آرکائیو' },
              ] as const
            ).map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? isDarkSurface
                        ? 'bg-amber-400 text-slate-950 font-bold'
                        : 'bg-white dark:bg-slate-800 text-emerald-800 dark:text-amber-300 shadow-2xs font-bold'
                      : `${mutedText} hover:text-slate-900 dark:hover:text-white`
                  }`}
                >
                  {isUrdu ? tab.labelUr : tab.labelEn}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {isAdmin && (
              <select
                value={ownerScopeFilter}
                onChange={(e) => setOwnerScopeFilter(e.target.value)}
                aria-label={isUrdu ? 'ڈائریکٹری منتخب کریں' : 'Filter directory owner'}
                className={`${inputCls} sm:w-56`}
              >
                <option value="all">{isUrdu ? 'تمام ڈائریکٹریز (ایڈمن و وینڈرز)' : 'All Directories (Admin & Vendors)'}</option>
                <option value="admin_directory">{isUrdu ? 'ایڈمن ماسٹر ڈائریکٹری' : 'Admin Master Directory Only'}</option>
                {vendorsList.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.vendor_code || 'V'} · {v.full_name}
                  </option>
                ))}
              </select>
            )}

            <div className="relative sm:w-72">
              <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isUrdu
                    ? 'نام، موبائل، پتہ، CNIC یا NTN تلاش کریں...'
                    : 'Search name, phone, address, CNIC, NTN...'
                }
                className={`${inputCls} pl-8 pr-8`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className={`absolute right-2.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Client Records Table */}
      <div className={`${cardSurface} rounded-2xl overflow-hidden`}>
        {filteredClients.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Users className={`w-9 h-9 mx-auto ${mutedText}`} />
            <div className={`text-sm font-bold ${headingText}`}>
              {isUrdu ? 'کوئی کلائنٹ ریکارڈ نہیں ملا' : 'No client records match this view'}
            </div>
            <p className={`text-xs ${mutedText} max-w-md mx-auto`}>
              {isUrdu
                ? 'فوری مسودہ سازی کے لیے کلائنٹ کا نام، رابطہ، پتہ اور ٹیکس شناختی نمبر شامل کریں۔'
                : 'Save a client profile with their contact info, registered address, CNIC, and NTN/STRN for rapid contract drafting.'}
            </p>
            {canWrite && (
              <button
                type="button"
                onClick={openCreateModal}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${
                  isDarkSurface
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    : 'bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:text-slate-950 text-white'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>{isUrdu ? 'پہلا کلائنٹ شامل کریں' : 'Add First Client'}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead
                className={`text-[11px] font-mono uppercase border-b ${
                  isDarkSurface
                    ? 'bg-slate-950/70 text-slate-400 border-slate-800'
                    : 'bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                }`}
              >
                <tr>
                  <th className="py-3 px-4 text-start">{isUrdu ? 'کلائنٹ و کوڈ' : 'Client & Profile'}</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? 'رابطہ کی تفصیلات' : 'Contact Details'}</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? 'مکمل پتہ' : 'Registered Address'}</th>
                  <th className="py-3 px-4 text-start">{isUrdu ? 'ٹیکس و شناختی نمبرز' : 'Tax & Legal IDs'}</th>
                  <th className="py-3 px-4 text-end">{isUrdu ? 'اقدامات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody
                className={`divide-y ${
                  isDarkSurface ? 'divide-slate-800/70' : 'divide-slate-100 dark:divide-slate-800'
                }`}
              >
                {filteredClients.map((client) => {
                  const isRevealed = revealAllIds || Boolean(revealedRowIds[client.id]);
                  const fullAddress = formatClientAddressLine(client);

                  return (
                    <tr
                      key={client.id}
                      className={
                        isDarkSurface
                          ? 'hover:bg-slate-800/40 transition-colors'
                          : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors'
                      }
                    >
                      {/* Client Name & Metadata */}
                      <td className="py-3.5 px-4 align-top">
                        <button
                          type="button"
                          onClick={() => setHistoryClient(client)}
                          className={`font-semibold text-sm text-start hover:underline ${headingText}`}
                        >
                          {client.full_name}
                        </button>
                        {client.organization_name && (
                          <div className={`text-xs font-medium mt-0.5 flex items-center gap-1 ${isDarkSurface ? 'text-amber-300' : 'text-emerald-700 dark:text-amber-300'}`}>
                            <Building2 className="w-3 h-3 shrink-0" />
                            <span>{client.organization_name}</span>
                          </div>
                        )}
                        <div className={`text-[11px] font-mono mt-1 flex items-center flex-wrap gap-1.5 ${mutedText}`}>
                          <span className="font-bold tabular-nums">{client.client_code}</span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{client.client_type}</span>
                          {isAdmin && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{client.owner_role === 'admin' ? 'Admin' : client.vendor_code || 'Vendor'}</span>
                            </>
                          )}
                          {(client.usage_count || 0) > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{client.usage_count} drafts</span>
                            </>
                          )}
                        </div>
                      </td>

                      {/* Contact Details */}
                      <td className="py-3.5 px-4 align-top font-mono text-[11px] space-y-1">
                        <div className={`flex items-center gap-1.5 tabular-nums ${headingText}`}>
                          <Phone className={`w-3 h-3 shrink-0 ${mutedText}`} />
                          <span>{client.mobile}</span>
                        </div>
                        {client.alternate_phone && (
                          <div className={`text-[11px] tabular-nums pl-4.5 ${mutedText}`}>
                            Alt: {client.alternate_phone}
                          </div>
                        )}
                        {client.email && (
                          <div className={`flex items-center gap-1.5 ${mutedText}`}>
                            <Mail className="w-3 h-3 shrink-0" />
                            <span className="truncate max-w-[190px]">{client.email}</span>
                          </div>
                        )}
                      </td>

                      {/* Registered Address */}
                      <td className="py-3.5 px-4 align-top max-w-[260px]">
                        <div className="flex items-start gap-1.5">
                          <MapPin className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${mutedText}`} />
                          <div className={`text-xs leading-relaxed ${headingText}`}>{fullAddress}</div>
                        </div>
                        {client.father_or_representative_name && (
                          <div className={`text-[11px] mt-1 pl-5 ${mutedText}`}>
                            {client.client_type === 'individual' ? 'S/O / D/O:' : 'Rep:'}{' '}
                            {client.father_or_representative_name}
                          </div>
                        )}
                      </td>

                      {/* Tax & Legal Identifiers */}
                      <td className="py-3.5 px-4 align-top font-mono text-[11px] space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={mutedText}>CNIC:</span>
                          <span className={`tabular-nums font-semibold ${headingText}`}>
                            {client.cnic
                              ? isRevealed
                                ? client.cnic
                                : maskSensitiveIdentifier(client.cnic, 2)
                              : '—'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={mutedText}>NTN:</span>
                          <span className={`tabular-nums font-semibold ${headingText}`}>
                            {client.ntn
                              ? isRevealed
                                ? client.ntn
                                : maskSensitiveIdentifier(client.ntn, 3)
                              : '—'}
                          </span>
                        </div>
                        {client.strn && (
                          <div className="flex items-center gap-2">
                            <span className={mutedText}>STRN:</span>
                            <span className={`tabular-nums font-semibold ${headingText}`}>
                              {isRevealed ? client.strn : maskSensitiveIdentifier(client.strn, 4)}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center gap-2 pt-0.5">
                          <span
                            className={`text-[10px] font-sans font-semibold ${
                              client.tax_filing_status === 'filer'
                                ? isDarkSurface
                                  ? 'text-emerald-400'
                                  : 'text-emerald-700 dark:text-emerald-400'
                                : client.tax_filing_status === 'non_filer'
                                ? 'text-rose-500'
                                : mutedText
                            }`}
                          >
                            {client.tax_filing_status === 'filer'
                              ? 'Active Filer'
                              : client.tax_filing_status === 'non_filer'
                              ? 'Non-Filer'
                              : client.tax_filing_status === 'exempt'
                              ? 'Tax Exempt'
                              : 'Status Unspecified'}
                          </span>
                          {(client.cnic || client.ntn || client.strn) && (
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedRowIds((prev) => ({
                                  ...prev,
                                  [client.id]: !prev[client.id],
                                }))
                              }
                              className={`text-[10px] underline ${isDarkSurface ? 'text-amber-300' : 'text-emerald-700 dark:text-amber-300'}`}
                            >
                              {isRevealed ? (isUrdu ? 'چھپائیں' : 'Hide') : isUrdu ? 'دیکھیں' : 'Show'}
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 align-top text-end">
                        <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setHistoryClient(client)}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                              isDarkSurface
                                ? 'bg-slate-800 hover:bg-slate-700 text-sky-300 border-slate-700'
                                : 'bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/50 dark:hover:bg-sky-900/50 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800/60'
                            }`}
                            title={isUrdu ? 'کلائنٹ کی پرانی دستاویزات اور کھاتہ دیکھیں' : 'View Linked Deeds & Financial Ledger'}
                          >
                            <History className="w-3 h-3" />
                            <span>{isUrdu ? 'ریکارڈ' : 'History'}</span>
                          </button>

                          {onUseClientForDraft && !client.is_archived && (
                            <button
                              type="button"
                              onClick={() => onUseClientForDraft(client)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-[11px] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                            >
                              <FileText className="w-3 h-3" />
                              <span>{isUrdu ? 'ڈرافٹ میں استعمال' : 'Use in Draft'}</span>
                            </button>
                          )}

                          {canWrite && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(client)}
                                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                                  isDarkSurface
                                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                                    : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>{isUrdu ? 'ترمیم' : 'Edit'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleArchiveToggle(client)}
                                className={`p-1.5 rounded-lg border transition-colors ${
                                  isDarkSurface
                                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                                    : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                                }`}
                                title={client.is_archived ? 'Restore Client' : 'Archive Client'}
                              >
                                {client.is_archived ? (
                                  <RotateCcw className="w-3.5 h-3.5" />
                                ) : (
                                  <Archive className="w-3.5 h-3.5" />
                                )}
                              </button>

                              {deleteConfirmId === client.id ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteClient(client)}
                                  className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold whitespace-nowrap"
                                >
                                  {isUrdu ? 'تصدیق حذف' : 'Confirm'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmId(client.id)}
                                  className={`p-1.5 rounded-lg border transition-colors ${
                                    isDarkSurface
                                      ? 'bg-slate-800 hover:bg-rose-950/60 text-rose-400 border-slate-700'
                                      : 'bg-slate-50 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-slate-200 dark:border-slate-700'
                                  }`}
                                  title={isUrdu ? 'حذف کریں' : 'Delete Client'}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Client Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <div
            className={`w-full max-w-2xl max-h-[90vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden ${
              isDarkSurface
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100'
            }`}
          >
            <div
              className={`p-4 border-b flex items-center justify-between gap-3 shrink-0 ${
                isDarkSurface ? 'border-slate-800' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <UserCheck className={`w-5 h-5 ${isDarkSurface ? 'text-amber-400' : 'text-emerald-700 dark:text-amber-400'}`} />
                <h3 className={`text-base font-bold font-serif ${headingText}`}>
                  {editingClient
                    ? isUrdu
                      ? `کلائنٹ ترمیم: ${editingClient.client_code}`
                      : `Edit Client Profile (${editingClient.client_code})`
                    : isUrdu
                    ? 'نیا کلائنٹ ریکارڈ محفوظ کریں'
                    : 'Save New Client Record'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className={`p-1 rounded-lg ${mutedText} hover:text-rose-500`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="p-5 overflow-y-auto space-y-5 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-500 dark:text-rose-300 font-medium">
                  {formError}
                </div>
              )}

              {/* Section 1: Identity & Contact Details */}
              <div className="space-y-3">
                <div className={`text-xs font-bold font-serif ${headingText}`}>
                  {isUrdu ? '1. شناخت و رابطہ کی تفصیلات' : '1. Identity & Contact Details'}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'کلائنٹ کی قسم' : 'Client Type'}
                    </label>
                    <select
                      value={clientType}
                      onChange={(e) => setClientType(e.target.value as ClientType)}
                      className={inputCls}
                    >
                      <option value="individual">{isUrdu ? 'انفرادی شہری (Individual)' : 'Individual Citizen'}</option>
                      <option value="business">{isUrdu ? 'کاروبار / کمپنی (Corporate)' : 'Business / Corporate'}</option>
                      <option value="institutional">{isUrdu ? 'ادارہ / گورنمنٹ (Institutional)' : 'Institutional / Trust'}</option>
                    </select>
                  </div>

                  {isAdmin && !editingClient && (
                    <div>
                      <label className={`block mb-1 font-medium ${mutedText}`}>
                        {isUrdu ? 'ڈائریکٹری ملکیت' : 'Assign to Directory'}
                      </label>
                      <select
                        value={formOwnerUserId}
                        onChange={(e) => setFormOwnerUserId(e.target.value)}
                        className={inputCls}
                      >
                        <option value={currentUser.id}>
                          {isUrdu ? 'ایڈمن ماسٹر ڈائریکٹری' : 'Admin Master Directory'}
                        </option>
                        {vendorsList.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.vendor_code || 'V'} · {v.full_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'پورا نام *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Muhammad Usman Tariq"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {clientType === 'individual'
                        ? isUrdu
                          ? 'ولدیت / زوجیت'
                          : "Father's / Husband's Name"
                        : isUrdu
                        ? 'مجاز نمائندہ / عہدہ'
                        : 'Representative / Designation'}
                    </label>
                    <input
                      type="text"
                      value={fatherOrRep}
                      onChange={(e) => setFatherOrRep(e.target.value)}
                      placeholder={clientType === 'individual' ? 'e.g. Haji Tariq Mahmood' : 'e.g. Managing Director'}
                      className={inputCls}
                    />
                  </div>

                  {clientType !== 'individual' && (
                    <div className="sm:col-span-2">
                      <label className={`block mb-1 font-medium ${mutedText}`}>
                        {isUrdu ? 'ادارہ / کمپنی کا نام' : 'Organization / Business Name'}
                      </label>
                      <input
                        type="text"
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        placeholder="e.g. Horizon Builders (Pvt.) Ltd."
                        className={inputCls}
                      />
                    </div>
                  )}

                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'بنیادی موبائل / فون *' : 'Primary Mobile / Phone *'}
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="0300-1234567"
                      className={`${inputCls} font-mono`}
                    />
                  </div>

                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'متبادل فون (اختیاری)' : 'Alternate Phone (Optional)'}
                    </label>
                    <input
                      type="tel"
                      dir="ltr"
                      value={alternatePhone}
                      onChange={(e) => setAlternatePhone(e.target.value)}
                      placeholder="042-35761234"
                      className={`${inputCls} font-mono`}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'ای میل ایڈریس' : 'Email Address'}
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="client@example.pk"
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Registered Address */}
              <div
                className={`pt-4 border-t space-y-3 ${
                  isDarkSurface ? 'border-slate-800' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className={`text-xs font-bold font-serif ${headingText}`}>
                  {isUrdu ? '2. رہائشی / کاروباری پتہ' : '2. Registered Address'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-3">
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'مکمل پتہ *' : 'Street / Building Address *'}
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House / Office No., Street, Sector / Block..."
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'شہر' : 'City'}
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Lahore"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'صوبہ / علاقہ' : 'Province / Region'}
                    </label>
                    <input
                      type="text"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      placeholder="Punjab"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'پوسٹل کوڈ' : 'Postal Code'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="54660"
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Tax & Legal Identifiers */}
              <div
                className={`pt-4 border-t space-y-3 ${
                  isDarkSurface ? 'border-slate-800' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`text-xs font-bold font-serif flex items-center gap-1.5 ${headingText}`}>
                    <Landmark className="w-3.5 h-3.5 text-amber-500" />
                    <span>{isUrdu ? '3. ٹیکس و قانونی شناختی نمبرز' : '3. Tax & Legal Identifiers'}</span>
                  </div>
                  <span className={`text-[10px] font-mono flex items-center gap-1 ${mutedText}`}>
                    <Lock className="w-3 h-3" />
                    <span>{isUrdu ? 'انکرپٹڈ محفوظ اسٹوریج' : 'Encrypted at rest'}</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'قومی شناختی کارڈ (CNIC)' : 'National ID (CNIC)'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={cnic}
                      onChange={(e) => setCnic(formatCnicInput(e.target.value))}
                      placeholder="35202-1234567-1"
                      className={`${inputCls} font-mono`}
                    />
                  </div>

                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'نیشنل ٹیکس نمبر (NTN / Tax ID)' : 'National Tax Number (NTN / Tax ID)'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={ntn}
                      onChange={(e) => setNtn(e.target.value)}
                      placeholder="4455667-2"
                      className={`${inputCls} font-mono`}
                    />
                  </div>

                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'سیلز ٹیکس نمبر (STRN)' : 'Sales Tax Reg. No. (STRN)'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={strn}
                      onChange={(e) => setStrn(e.target.value)}
                      placeholder="3277876123456"
                      className={`${inputCls} font-mono`}
                    />
                  </div>

                  <div>
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'ٹیکس فائلر اسٹیٹس' : 'Tax Filing Status'}
                    </label>
                    <select
                      value={taxFilingStatus}
                      onChange={(e) => setTaxFilingStatus(e.target.value as ClientTaxFilingStatus)}
                      className={inputCls}
                    >
                      <option value="filer">{isUrdu ? 'فعال ٹیکس فائلر (Active Filer)' : 'Active Filer (ATL)'}</option>
                      <option value="non_filer">{isUrdu ? 'نان فائلر (Non-Filer)' : 'Non-Filer'}</option>
                      <option value="exempt">{isUrdu ? 'ٹیکس مستثنیٰ (Tax Exempt)' : 'Tax Exempt'}</option>
                      <option value="unknown">{isUrdu ? 'غیر متعین' : 'Not Specified'}</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={`block mb-1 font-medium ${mutedText}`}>
                      {isUrdu ? 'چیمبر نوٹس (اختیاری)' : 'Internal Chamber Notes (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Preferred communication or matter reference..."
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>

              <div
                className={`pt-4 border-t flex items-center justify-end gap-2.5 ${
                  isDarkSurface ? 'border-slate-800' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                    isDarkSurface
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {isUrdu ? 'منسوخ کریں' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                    isDarkSurface
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      : 'bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:text-slate-950 text-white'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {editingClient
                      ? isUrdu
                        ? 'تبدیلیاں محفوظ کریں'
                        : 'Save Changes'
                      : isUrdu
                      ? 'کلائنٹ محفوظ کریں'
                      : 'Encrypt & Save Client'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Client History, Linked Deeds & Waseeqa Khata Modal */}
      {historyClient && clientHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs">
          <div
            className={`w-full max-w-3xl max-h-[90vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden ${
              isDarkSurface
                ? 'bg-slate-900 border-slate-800 text-slate-100'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100'
            }`}
          >
            <div
              className={`p-4 border-b flex items-center justify-between gap-3 shrink-0 ${
                isDarkSurface ? 'border-slate-800' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <History className={`w-3.5 h-3.5 ${isDarkSurface ? 'text-amber-400' : 'text-emerald-700 dark:text-amber-400'}`} />
                  <span className="font-bold tabular-nums">{historyClient.client_code}</span>
                  <span className={mutedText} aria-hidden="true">·</span>
                  <span className="tabular-nums">{historyClient.mobile}</span>
                  {historyClient.cnic && (
                    <>
                      <span className={mutedText} aria-hidden="true">·</span>
                      <span className="tabular-nums">{historyClient.cnic}</span>
                    </>
                  )}
                </div>
                <h3 className={`text-base font-bold font-serif truncate mt-0.5 ${headingText}`}>
                  {historyClient.full_name}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {(() => {
                  const rawDigits = (historyClient.mobile || '').replace(/\D/g, '');
                  const waDigits = rawDigits.startsWith('0')
                    ? `92${rawDigits.slice(1)}`
                    : rawDigits.startsWith('92')
                    ? rawDigits
                    : rawDigits;
                  const msgLines = [
                    `Assalam-o-Alaikum ${historyClient.full_name},`,
                    `Message from ${currentUser.business_name || currentUser.full_name}`,
                  ];
                  if (clientHistory.totalDue > 0) {
                    msgLines.push(
                      isUrdu
                        ? `آپ کے ذمے بقایا فیس/ادھار رقم: ${formatPricePkr(clientHistory.totalDue)}`
                        : `Pending Chamber Balance Due: ${formatPricePkr(clientHistory.totalDue)}`
                    );
                  }
                  const waHref = waDigits
                    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(msgLines.join('\n'))}`
                    : `https://wa.me/?text=${encodeURIComponent(msgLines.join('\n'))}`;
                  return (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{clientHistory.totalDue > 0 ? (isUrdu ? 'بقایا یاددہانی' : 'Send Balance Notice') : 'WhatsApp'}</span>
                    </a>
                  );
                })()}
                <button
                  type="button"
                  onClick={() => setHistoryClient(null)}
                  className={`p-1.5 rounded-lg ${mutedText} hover:text-rose-500`}
                  aria-label={isUrdu ? 'بند کریں' : 'Close history'}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-5 text-xs">
              {/* 4 Tabular Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className={`${subSurface} rounded-xl p-3`}>
                  <div className={`text-[11px] ${mutedText}`}>{isUrdu ? 'کل دستاویزات' : 'Saved Deeds'}</div>
                  <div className={`text-lg font-bold font-mono tabular-nums mt-0.5 ${headingText}`}>
                    {clientHistory.documents.length}
                  </div>
                </div>
                <div className={`${subSurface} rounded-xl p-3`}>
                  <div className={`text-[11px] ${mutedText}`}>{isUrdu ? 'کل بل (رجسٹر)' : 'Total Billed'}</div>
                  <div className={`text-lg font-bold font-mono tabular-nums mt-0.5 ${headingText}`}>
                    {formatPricePkr(clientHistory.totalBilled)}
                  </div>
                </div>
                <div className={`${subSurface} rounded-xl p-3`}>
                  <div className={`text-[11px] ${mutedText}`}>{isUrdu ? 'وصول شدہ رقم' : 'Total Paid'}</div>
                  <div className="text-lg font-bold font-mono tabular-nums mt-0.5 text-emerald-700 dark:text-emerald-400">
                    {formatPricePkr(clientHistory.totalPaid)}
                  </div>
                </div>
                <div className={`${subSurface} rounded-xl p-3`}>
                  <div className={`text-[11px] ${mutedText}`}>{isUrdu ? 'بقایا / ادھار' : 'Balance Due'}</div>
                  <div
                    className={`text-lg font-bold font-mono tabular-nums mt-0.5 ${
                      clientHistory.totalDue > 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {formatPricePkr(clientHistory.totalDue)}
                  </div>
                </div>
              </div>

              {/* Linked Documents */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className={`font-bold text-sm font-serif flex items-center gap-1.5 ${headingText}`}>
                    <FileText className="w-4 h-4 text-emerald-600 dark:text-amber-400" />
                    <span>{isUrdu ? 'کلائنٹ سے منسلک دستاویزات' : 'Linked Legal Documents'}</span>
                  </h4>
                  <span className={`font-mono text-[11px] tabular-nums ${mutedText}`}>
                    {clientHistory.documents.length} {isUrdu ? 'ریکارڈز' : 'deed(s)'}
                  </span>
                </div>

                {clientHistory.documents.length === 0 ? (
                  <div className={`${subSurface} rounded-xl p-4 text-center ${mutedText}`}>
                    {isUrdu
                      ? 'اس کلائنٹ کے نام یا شناختی کارڈ سے ابھی کوئی دستاویز منسلک نہیں ملی۔'
                      : 'No saved documents matched this client’s CNIC, mobile, or full name yet.'}
                  </div>
                ) : (
                  <div className={`${subSurface} rounded-xl divide-y ${isDarkSurface ? 'divide-slate-800' : 'divide-slate-200 dark:divide-slate-800'}`}>
                    {clientHistory.documents.map((doc) => (
                      <div key={doc.id} className="p-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className={`font-bold truncate ${headingText}`}>
                            {isUrdu ? doc.form_title_ur : doc.form_title}
                          </div>
                          <div className={`text-[11px] font-mono tabular-nums mt-0.5 ${mutedText}`}>
                            {doc.serial_number} · {doc.created_at.split('T')[0]} · {doc.status.toUpperCase()}
                          </div>
                        </div>
                        {onViewDocument && (
                          <button
                            type="button"
                            onClick={() => {
                              setHistoryClient(null);
                              onViewDocument(doc);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-[11px] whitespace-nowrap shrink-0"
                          >
                            {isUrdu ? 'دیکھیں / پرنٹ' : 'Open Deed'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Linked Waseeqa Register Entries */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className={`font-bold text-sm font-serif flex items-center gap-1.5 ${headingText}`}>
                    <Wallet className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>{isUrdu ? 'وثیقہ رجسٹر و فیس کھاتہ' : 'Waseeqa Register & Fee Ledger'}</span>
                  </h4>
                  {onOpenWaseeqaRegister && (
                    <button
                      type="button"
                      onClick={() => {
                        setHistoryClient(null);
                        onOpenWaseeqaRegister();
                      }}
                      className={`text-[11px] font-semibold underline ${isDarkSurface ? 'text-amber-300' : 'text-emerald-700 dark:text-amber-300'}`}
                    >
                      {isUrdu ? 'رجسٹر کھولیں' : 'Open Waseeqa Register'}
                    </button>
                  )}
                </div>

                {clientHistory.waseeqaEntries.length === 0 ? (
                  <div className={`${subSurface} rounded-xl p-4 text-center ${mutedText}`}>
                    {isUrdu
                      ? 'اس کلائنٹ کا ابھی وثیقہ رجسٹر میں کوئی مالی اندراج موجود نہیں۔'
                      : 'No Waseeqa Register financial entries found for this client yet.'}
                  </div>
                ) : (
                  <div className={`${subSurface} rounded-xl divide-y ${isDarkSurface ? 'divide-slate-800' : 'divide-slate-200 dark:divide-slate-800'}`}>
                    {clientHistory.waseeqaEntries.map((entry) => (
                      <div key={entry.id} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className={`font-bold truncate ${headingText}`}>
                            {entry.register_no} · {entry.deed_title}
                          </div>
                          <div className={`text-[11px] font-mono tabular-nums mt-0.5 ${mutedText}`}>
                            {entry.entry_date}
                            {entry.e_stamp_serial ? ` · e-Stamp: ${entry.e_stamp_serial}` : ''}
                          </div>
                        </div>
                        <div className="font-mono text-[11px] tabular-nums flex items-center gap-3 shrink-0">
                          <span className={mutedText}>Bill: {formatPricePkr(entry.total_bill_pkr)}</span>
                          <span
                            className={`font-bold ${
                              entry.balance_due_pkr > 0
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {entry.balance_due_pkr > 0
                              ? `${isUrdu ? 'بقایا' : 'Due'}: ${formatPricePkr(entry.balance_due_pkr)}`
                              : isUrdu
                              ? '✓ مکمل ادا'
                              : '✓ Paid'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
