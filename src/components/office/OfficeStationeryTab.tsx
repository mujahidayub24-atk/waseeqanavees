import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  Edit3,
  Package,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  OfficeStationeryCategory,
  OfficeStationeryItem,
  OfficeStationeryTransaction,
} from '../../types/officeManagement';
import {
  formatPkr,
  generateRecordId,
  getTodayIsoDate,
} from '../../services/officeManagementService';

interface OfficeStationeryTabProps {
  vendorId: string;
  items: OfficeStationeryItem[];
  transactions: OfficeStationeryTransaction[];
  lang: 'ur' | 'en';
  onSaveItem: (item: OfficeStationeryItem, isNew: boolean) => void;
  onDeleteItem: (id: string, name: string) => void;
  onRecordStockMovement: (
    updatedItem: OfficeStationeryItem,
    tx: OfficeStationeryTransaction
  ) => void;
}

export const STATIONERY_CATEGORIES: Array<{
  value: OfficeStationeryCategory;
  ur: string;
  en: string;
}> = [
  { value: 'paper_register', ur: 'کاغذ اور رجسٹر', en: 'Paper & Registers' },
  { value: 'files', ur: 'فائلیں', en: 'Files & Folders' },
  { value: 'envelopes', ur: 'لفافے', en: 'Envelopes' },
  { value: 'printer_paper', ur: 'پرنٹر پیپر (A4 / Legal)', en: 'Printer Paper (A4/Legal)' },
  { value: 'ink_toner', ur: 'پرنٹر انک اور ٹونر', en: 'Printer Ink & Toner' },
  { value: 'pens_supplies', ur: 'پین اور دفتری اشیاء', en: 'Pens & Office Supplies' },
  { value: 'visiting_cards', ur: 'وزٹنگ کارڈ', en: 'Visiting Cards' },
  { value: 'stamp_paper', ur: 'اسٹامپ پیپر و متعلقہ اشیاء', en: 'Stamp Paper & Related' },
  { value: 'other', ur: 'دیگر اسٹیشنری', en: 'Other Stationery' },
];

export function getStationeryCategoryLabel(cat: OfficeStationeryCategory, lang: 'ur' | 'en'): string {
  const found = STATIONERY_CATEGORIES.find((c) => c.value === cat);
  return found ? (lang === 'ur' ? found.ur : found.en) : cat;
}

export const OfficeStationeryTab: React.FC<OfficeStationeryTabProps> = ({
  vendorId,
  items,
  transactions,
  lang,
  onSaveItem,
  onDeleteItem,
  onRecordStockMovement,
}) => {
  const isUrdu = lang === 'ur';

  const buildBlankItem = (): OfficeStationeryItem => {
    const now = new Date().toISOString();
    return {
      id: generateRecordId('stn'),
      vendor_id: vendorId,
      name: '',
      category: 'printer_paper',
      unit: isUrdu ? 'ریم / عدد' : 'Ream / Pcs',
      current_qty: 0,
      purchase_price: 0,
      purchase_date: getTodayIsoDate(),
      supplier_name: '',
      min_stock_limit: 5,
      used_qty: 0,
      created_at: now,
      updated_at: now,
    };
  };

  const [draft, setDraft] = useState<OfficeStationeryItem>(buildBlankItem);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | OfficeStationeryCategory>('all');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Stock Movement inline modal state
  const [movementModal, setMovementModal] = useState<{
    item: OfficeStationeryItem;
    type: 'purchase' | 'usage';
  } | null>(null);
  const [mvQty, setMvQty] = useState<number>(1);
  const [mvUnitPrice, setMvUnitPrice] = useState<number>(0);
  const [mvDate, setMvDate] = useState<string>(getTodayIsoDate());
  const [mvNote, setMvNote] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);

  const lowStockCount = useMemo(
    () => items.filter((i) => i.current_qty <= i.min_stock_limit).length,
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((i) => {
      if (categoryFilter !== 'all' && i.category !== categoryFilter) return false;
      if (lowStockOnly && i.current_qty > i.min_stock_limit) return false;
      if (!q) return true;
      return (
        i.name.toLowerCase().includes(q) ||
        i.supplier_name.toLowerCase().includes(q)
      );
    });
  }, [items, searchTerm, categoryFilter, lowStockOnly]);

  const recentTx = useMemo(
    () => [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 25),
    [transactions]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const record: OfficeStationeryItem = {
      ...draft,
      vendor_id: vendorId,
      name: draft.name.trim(),
      supplier_name: draft.supplier_name.trim(),
      current_qty: Math.max(0, Number(draft.current_qty) || 0),
      purchase_price: Math.max(0, Number(draft.purchase_price) || 0),
      min_stock_limit: Math.max(0, Number(draft.min_stock_limit) || 0),
      used_qty: Math.max(0, Number(draft.used_qty) || 0),
      updated_at: new Date().toISOString(),
    };
    const isNew = !editingId;
    onSaveItem(record, isNew);
    setEditingId(null);
    setDraft(buildBlankItem());
    setNotice(
      isUrdu ? `اسٹیشنری آئٹم "${record.name}" محفوظ ہو گیا۔` : `Stationery item "${record.name}" saved.`
    );
    window.setTimeout(() => setNotice(null), 3000);
  };

  const openMovement = (item: OfficeStationeryItem, type: 'purchase' | 'usage') => {
    setMovementModal({ item, type });
    setMvQty(1);
    setMvUnitPrice(type === 'purchase' ? item.purchase_price : 0);
    setMvDate(getTodayIsoDate());
    setMvNote(type === 'purchase' ? item.supplier_name : '');
  };

  const submitMovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movementModal) return;
    const { item, type } = movementModal;
    const qty = Math.max(0.01, Number(mvQty) || 0);
    const unitPrice = type === 'purchase' ? Math.max(0, Number(mvUnitPrice) || 0) : item.purchase_price;
    const nextCurrent =
      type === 'purchase'
        ? Math.round((item.current_qty + qty) * 100) / 100
        : Math.max(0, Math.round((item.current_qty - qty) * 100) / 100);
    const nextUsed =
      type === 'usage' ? Math.round((item.used_qty + qty) * 100) / 100 : item.used_qty;

    const updatedItem: OfficeStationeryItem = {
      ...item,
      current_qty: nextCurrent,
      used_qty: nextUsed,
      purchase_price: type === 'purchase' && unitPrice > 0 ? unitPrice : item.purchase_price,
      purchase_date: type === 'purchase' ? mvDate : item.purchase_date,
      supplier_name: type === 'purchase' && mvNote.trim() ? mvNote.trim() : item.supplier_name,
      updated_at: new Date().toISOString(),
    };

    const tx: OfficeStationeryTransaction = {
      id: generateRecordId('stx'),
      vendor_id: vendorId,
      item_id: item.id,
      item_name: item.name,
      type,
      qty,
      unit_price: unitPrice,
      total_cost: Math.round(qty * unitPrice * 100) / 100,
      date: mvDate,
      supplier_or_note: mvNote.trim(),
      created_at: new Date().toISOString(),
    };

    onRecordStockMovement(updatedItem, tx);
    setMovementModal(null);
    setNotice(
      type === 'purchase'
        ? isUrdu
          ? `${item.name} کے اسٹاک میں ${qty} کا اضافہ کر دیا گیا۔`
          : `Added ${qty} to ${item.name} stock.`
        : isUrdu
        ? `${item.name} سے ${qty} کا استعمال درج کر دیا گیا۔`
        : `Recorded usage of ${qty} from ${item.name}.`
    );
    window.setTimeout(() => setNotice(null), 3200);
  };

  return (
    <div className="space-y-5">
      {lowStockCount > 0 && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-950 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {isUrdu
                ? `انتباہ: ${lowStockCount} اسٹیشنری اشیاء کم از کم اسٹاک کی حد سے نیچے یا برابر ہیں۔`
                : `Warning: ${lowStockCount} stationery item(s) are at or below minimum stock limit.`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setLowStockOnly((v) => !v)}
            className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer"
          >
            {lowStockOnly
              ? isUrdu
                ? 'تمام اشیاء دکھائیں'
                : 'Show All Items'
              : isUrdu
              ? 'صرف کم اسٹاک دکھائیں'
              : 'Filter Low Stock'}
          </button>
        </div>
      )}

      {/* Add / Edit Item Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Package className="w-4 h-4 text-emerald-700" />
            <span>
              {editingId
                ? isUrdu
                  ? 'اسٹیشنری آئٹم میں ترمیم'
                  : 'Edit Stationery Item'
                : isUrdu
                ? 'نیا اسٹیشنری آئٹم شامل کریں'
                : 'Add New Stationery Item'}
            </span>
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setDraft(buildBlankItem());
              }}
              className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              {isUrdu ? 'منسوخ' : 'Cancel Edit'}
            </button>
          )}
        </div>

        {notice && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 px-3.5 py-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'آئٹم کا نام' : 'Item Name'}
            </label>
            <input
              type="text"
              required
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder={isUrdu ? 'مثلاً: A4 پیپر 80 گرام / ٹونر' : 'e.g. A4 Paper 80gsm / Toner'}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'کیٹیگری' : 'Category'}
            </label>
            <select
              value={draft.category}
              onChange={(e) =>
                setDraft({ ...draft, category: e.target.value as OfficeStationeryCategory })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              {STATIONERY_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {isUrdu ? c.ur : c.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'موجودہ مقدار' : 'Current Quantity'}
            </label>
            <input
              type="number"
              min={0}
              step="any"
              required
              value={draft.current_qty}
              onChange={(e) => setDraft({ ...draft, current_qty: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'یونٹ (ریم / پیکٹ / عدد)' : 'Unit (Ream / Box / Pcs)'}
            </label>
            <input
              type="text"
              value={draft.unit}
              onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'خریداری کی قیمت (فی یونٹ Rs.)' : 'Purchase Price (Unit Rs.)'}
            </label>
            <input
              type="number"
              min={0}
              step="any"
              value={draft.purchase_price}
              onChange={(e) => setDraft({ ...draft, purchase_price: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'خریداری کی تاریخ' : 'Purchase Date'}
            </label>
            <input
              type="date"
              value={draft.purchase_date}
              onChange={(e) => setDraft({ ...draft, purchase_date: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'سپلائر کا نام' : 'Supplier Name'}
            </label>
            <input
              type="text"
              value={draft.supplier_name}
              onChange={(e) => setDraft({ ...draft, supplier_name: e.target.value })}
              placeholder={isUrdu ? 'دکان / سپلائر کا نام' : 'Shop / Supplier name'}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'کم از کم اسٹاک کی حد' : 'Min Stock Alert Limit'}
            </label>
            <input
              type="number"
              min={0}
              step="any"
              value={draft.min_stock_limit}
              onChange={(e) => setDraft({ ...draft, min_stock_limit: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? (isUrdu ? 'تبدیلیاں محفوظ کریں' : 'Update Item') : isUrdu ? 'اسٹیشنری شامل کریں' : 'Add Stationery Item'}</span>
        </button>
      </form>

      {/* Inventory Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {isUrdu ? 'موجودہ اسٹیشنری اسٹاک رجسٹر' : 'Current Stationery Stock Register'}
          </h4>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isUrdu ? 'آئٹم یا سپلائر تلاش...' : 'Search item or supplier...'}
                className="ps-8 pe-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'all' | OfficeStationeryCategory)
              }
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value="all">{isUrdu ? 'تمام کیٹیگریز' : 'All Categories'}</option>
              {STATIONERY_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {isUrdu ? c.ur : c.en}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="p-3 text-start">{isUrdu ? 'آئٹم و کیٹیگری' : 'Item & Category'}</th>
                <th className="p-3 text-start">{isUrdu ? 'سپلائر / تاریخ' : 'Supplier / Date'}</th>
                <th className="p-3 text-end">{isUrdu ? 'قیمت' : 'Unit Price'}</th>
                <th className="p-3 text-center">{isUrdu ? 'استعمال شدہ' : 'Used'}</th>
                <th className="p-3 text-center">{isUrdu ? 'باقی مقدار' : 'Remaining'}</th>
                <th className="p-3 text-end">{isUrdu ? 'اسٹاک عمل' : 'Stock Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    {isUrdu ? 'کوئی اسٹیشنری آئٹم درج نہیں۔' : 'No stationery items recorded.'}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isLow = item.current_qty <= item.min_stock_limit;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-3">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{item.name}</span>
                          {isLow && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                              {isUrdu ? 'کم اسٹاک' : 'LOW'}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {getStationeryCategoryLabel(item.category, lang)} ·{' '}
                          {isUrdu ? `حد: ${item.min_stock_limit}` : `Min: ${item.min_stock_limit}`}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="text-slate-800 dark:text-slate-200">
                          {item.supplier_name || '—'}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {item.purchase_date}
                        </div>
                      </td>
                      <td className="p-3 text-end font-mono" dir="ltr">
                        {formatPkr(item.purchase_price)}
                      </td>
                      <td className="p-3 text-center font-mono text-slate-600 dark:text-slate-300">
                        {item.used_qty}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`font-mono font-extrabold text-sm ${
                            isLow
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {item.current_qty}
                        </span>{' '}
                        <span className="text-[10.5px] text-slate-500">{item.unit}</span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openMovement(item, 'purchase')}
                            className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold inline-flex items-center gap-1 hover:bg-emerald-100 cursor-pointer"
                          >
                            <ArrowUpCircle className="w-3 h-3" />
                            <span>{isUrdu ? '+ خریداری' : '+ Buy'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openMovement(item, 'usage')}
                            className="px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-900 dark:text-amber-300 text-[11px] font-bold inline-flex items-center gap-1 hover:bg-amber-100 cursor-pointer"
                          >
                            <ArrowDownCircle className="w-3 h-3" />
                            <span>{isUrdu ? '- استعمال' : '- Use'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setDraft(item);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-emerald-700" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteItem(item.id, item.name)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Purchase & Usage Log */}
      {recentTx.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {isUrdu ? 'حالیہ خریداری و استعمال کا ریکارڈ' : 'Recent Stock Purchase & Usage Log'}
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="p-2.5 text-start">{isUrdu ? 'تاریخ' : 'Date'}</th>
                  <th className="p-2.5 text-start">{isUrdu ? 'آئٹم' : 'Item'}</th>
                  <th className="p-2.5 text-center">{isUrdu ? 'قسم' : 'Type'}</th>
                  <th className="p-2.5 text-center">{isUrdu ? 'مقدار' : 'Qty'}</th>
                  <th className="p-2.5 text-end">{isUrdu ? 'کل لاگت' : 'Total Cost'}</th>
                  <th className="p-2.5 text-start">{isUrdu ? 'سپلائر / نوٹ' : 'Supplier / Note'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentTx.map((tx) => (
                  <tr key={tx.id}>
                    <td className="p-2.5 font-mono text-slate-600 dark:text-slate-300">{tx.date}</td>
                    <td className="p-2.5 font-bold">{tx.item_name}</td>
                    <td className="p-2.5 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
                          tx.type === 'purchase'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {tx.type === 'purchase'
                          ? isUrdu
                            ? 'خریداری'
                            : 'Purchase'
                          : isUrdu
                          ? 'استعمال'
                          : 'Usage'}
                      </span>
                    </td>
                    <td className="p-2.5 text-center font-mono font-bold">{tx.qty}</td>
                    <td className="p-2.5 text-end font-mono" dir="ltr">
                      {tx.type === 'purchase' ? formatPkr(tx.total_cost) : '—'}
                    </td>
                    <td className="p-2.5 text-slate-600 dark:text-slate-300">
                      {tx.supplier_or_note || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stock Movement Modal */}
      {movementModal && (
        <div
          className="fixed inset-0 z-[85] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setMovementModal(null)}
        >
          <form
            onSubmit={submitMovement}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3 bg-emerald-900 text-white flex items-center justify-between">
              <h4 className="text-sm font-bold">
                {movementModal.type === 'purchase'
                  ? isUrdu
                    ? `اسٹاک خریداری: ${movementModal.item.name}`
                    : `Stock Purchase: ${movementModal.item.name}`
                  : isUrdu
                  ? `اسٹاک استعمال: ${movementModal.item.name}`
                  : `Record Usage: ${movementModal.item.name}`}
              </h4>
              <button
                type="button"
                onClick={() => setMovementModal(null)}
                className="p-1 rounded hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 flex justify-between">
                <span>{isUrdu ? 'موجودہ اسٹاک:' : 'Current Stock:'}</span>
                <strong className="font-mono">
                  {movementModal.item.current_qty} {movementModal.item.unit}
                </strong>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    {isUrdu ? 'مقدار' : 'Quantity'}
                  </label>
                  <input
                    type="number"
                    min={0.01}
                    step="any"
                    required
                    value={mvQty}
                    onChange={(e) => setMvQty(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">{isUrdu ? 'تاریخ' : 'Date'}</label>
                  <input
                    type="date"
                    required
                    value={mvDate}
                    onChange={(e) => setMvDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                  />
                </div>
              </div>
              {movementModal.type === 'purchase' && (
                <div>
                  <label className="block font-bold mb-1">
                    {isUrdu ? 'فی یونٹ خریداری قیمت (Rs.)' : 'Unit Purchase Price (Rs.)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={mvUnitPrice}
                    onChange={(e) => setMvUnitPrice(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                  />
                </div>
              )}
              <div>
                <label className="block font-bold mb-1">
                  {movementModal.type === 'purchase'
                    ? isUrdu
                      ? 'سپلائر کا نام / نوٹ'
                      : 'Supplier / Note'
                    : isUrdu
                    ? 'استعمال کی تفصیل / نوٹ'
                    : 'Usage Note'}
                </label>
                <input
                  type="text"
                  value={mvNote}
                  onChange={(e) => setMvNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setMovementModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold cursor-pointer"
                >
                  {isUrdu ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  {isUrdu ? 'اسٹاک اپ ڈیٹ کریں' : 'Update Stock'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
