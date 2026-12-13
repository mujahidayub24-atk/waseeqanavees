import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Briefcase,
  FileSignature,
  FileText,
  LayoutDashboard,
  Package,
  Receipt,
  ShieldCheck,
  TrendingDown,
  Wallet,
} from 'lucide-react';
import { PortalSettings, User } from '../../types';
import {
  OfficeDirectIncome,
  OfficeExpense,
  OfficeInvoice,
  OfficeLetterDocument,
  OfficeLetterhead,
  OfficePrintJob,
  OfficeReceipt,
  OfficeStationeryItem,
  OfficeStationeryTransaction,
  OfficeWorkspaceDataset,
} from '../../types/officeManagement';
import {
  buildAutoLetterheadFromUser,
  OfficeManagementService,
  reconcileInvoicesWithReceipts,
} from '../../services/officeManagementService';
import { PortalHeroBanner } from '../PortalHeroBanner';
import { OfficeDashboardTab, OfficeTabKey } from './OfficeDashboardTab';
import { OfficeLetterheadTab } from './OfficeLetterheadTab';
import { OfficeLetterWriterTab } from './OfficeLetterWriterTab';
import { OfficeBillingTab } from './OfficeBillingTab';
import { OfficeReceiptsTab } from './OfficeReceiptsTab';
import { OfficeStationeryTab } from './OfficeStationeryTab';
import { OfficeExpensesTab } from './OfficeExpensesTab';
import { OfficeIncomeTab } from './OfficeIncomeTab';
import { OfficeReportsTab } from './OfficeReportsTab';
import { OfficePrintPreviewModal } from './OfficePrintPreviewModal';
import { OfficeConfirmDialog } from './OfficeConfirmDialog';

interface OfficeManagementPortalProps {
  currentUser: User;
  settings?: PortalSettings;
  lang: 'ur' | 'en';
  onBack: () => void;
}

const TABS: Array<{
  key: OfficeTabKey;
  ur: string;
  en: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  { key: 'dashboard', ur: 'ڈیش بورڈ', en: 'Dashboard', Icon: LayoutDashboard },
  { key: 'letterhead', ur: 'لیٹر ہیڈ', en: 'Letterhead', Icon: Briefcase },
  { key: 'letters', ur: 'خطوط و دستاویزات', en: 'Letters & Docs', Icon: FileText },
  { key: 'billing', ur: 'بل و انوائس', en: 'Billing & Invoice', Icon: FileSignature },
  { key: 'receipts', ur: 'رسید سسٹم', en: 'Receipts', Icon: Receipt },
  { key: 'stationery', ur: 'اسٹیشنری ریکارڈ', en: 'Stationery', Icon: Package },
  { key: 'expenses', ur: 'روزمرہ اخراجات', en: 'Daily Expenses', Icon: TrendingDown },
  { key: 'income', ur: 'آمدنی کا ریکارڈ', en: 'Income', Icon: Wallet },
  { key: 'reports', ur: 'رپورٹس و پرنٹ', en: 'Reports', Icon: BarChart3 },
];

export const OfficeManagementPortal: React.FC<OfficeManagementPortalProps> = ({
  currentUser,
  settings,
  lang,
  onBack,
}) => {
  const isUrdu = lang === 'ur';
  const [activeTab, setActiveTab] = useState<OfficeTabKey>('dashboard');
  const [dataset, setDataset] = useState<OfficeWorkspaceDataset>(() =>
    OfficeManagementService.loadLocal(currentUser, settings)
  );
  const [printJob, setPrintJob] = useState<OfficePrintJob | null>(null);
  const [prefillInvoiceForReceipt, setPrefillInvoiceForReceipt] = useState<OfficeInvoice | null>(
    null
  );
  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // Re-load strictly isolated dataset whenever vendor changes & hydrate from Firestore
  useEffect(() => {
    let active = true;
    const local = OfficeManagementService.loadLocal(currentUser, settings);
    setDataset(local);

    OfficeManagementService.hydrateFromCloud(currentUser, local, settings).then((merged) => {
      if (active) setDataset(merged);
    });
    return () => {
      active = false;
    };
  }, [currentUser.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const defaultLetterhead = useMemo(
    () =>
      dataset.letterheads.find((lh) => lh.is_default) ||
      dataset.letterheads[0] ||
      buildAutoLetterheadFromUser(currentUser, settings),
    [dataset.letterheads, currentUser, settings]
  );

  const commitDataset = (updater: (prev: OfficeWorkspaceDataset) => OfficeWorkspaceDataset) => {
    setDataset((prev) => {
      const next = updater(prev);
      OfficeManagementService.saveLocal(next);
      return next;
    });
  };

  // --- Letterheads ---
  const handleSaveLetterhead = (lh: OfficeLetterhead, isNew: boolean) => {
    commitDataset((prev) => {
      const exists = prev.letterheads.some((item) => item.id === lh.id);
      const list = exists
        ? prev.letterheads.map((item) => (item.id === lh.id ? lh : item))
        : [...prev.letterheads, lh];
      return { ...prev, letterheads: list };
    });
    void OfficeManagementService.syncRecordToCloud(
      currentUser.id,
      'letterhead',
      lh.id,
      lh.updated_at.slice(0, 10),
      lh.name,
      lh,
      isNew
    );
  };

  const handleSetDefaultLetterhead = (id: string) => {
    commitDataset((prev) => {
      const list = prev.letterheads.map((lh) => {
        const updated = { ...lh, is_default: lh.id === id, updated_at: new Date().toISOString() };
        void OfficeManagementService.syncRecordToCloud(
          currentUser.id,
          'letterhead',
          updated.id,
          updated.updated_at.slice(0, 10),
          updated.name,
          updated,
          false
        );
        return updated;
      });
      return { ...prev, letterheads: list };
    });
  };

  const handleDeleteLetterhead = (id: string, name: string) => {
    if (dataset.letterheads.length <= 1) return;
    setConfirmDelete({
      title: isUrdu ? 'لیٹر ہیڈ حذف کریں' : 'Delete Letterhead',
      message: isUrdu
        ? `کیا آپ واقعی لیٹر ہیڈ "${name}" کو حذف کرنا چاہتے ہیں؟`
        : `Are you sure you want to delete letterhead "${name}"?`,
      onConfirm: () => {
        commitDataset((prev) => {
          const remaining = prev.letterheads.filter((lh) => lh.id !== id);
          if (remaining.length > 0 && !remaining.some((lh) => lh.is_default)) {
            remaining[0] = { ...remaining[0], is_default: true };
          }
          return { ...prev, letterheads: remaining };
        });
        void OfficeManagementService.deleteRecordFromCloud(currentUser.id, id);
        setConfirmDelete(null);
      },
    });
  };

  // --- Letters & Documents ---
  const handleSaveLetter = (doc: OfficeLetterDocument, isNew: boolean) => {
    commitDataset((prev) => {
      const exists = prev.letters.some((l) => l.id === doc.id);
      const list = exists
        ? prev.letters.map((l) => (l.id === doc.id ? doc : l))
        : [doc, ...prev.letters];
      return { ...prev, letters: list };
    });
    void OfficeManagementService.syncRecordToCloud(
      currentUser.id,
      'letter',
      doc.id,
      doc.date,
      doc.subject,
      doc,
      isNew
    );
  };

  const handleDeleteLetter = (id: string, title: string) => {
    setConfirmDelete({
      title: isUrdu ? 'دستاویز حذف کریں' : 'Delete Document',
      message: isUrdu
        ? `کیا آپ واقعی "${title}" کو مستقل طور پر حذف کرنا چاہتے ہیں؟`
        : `Are you sure you want to permanently delete "${title}"?`,
      onConfirm: () => {
        commitDataset((prev) => ({
          ...prev,
          letters: prev.letters.filter((l) => l.id !== id),
        }));
        void OfficeManagementService.deleteRecordFromCloud(currentUser.id, id);
        setConfirmDelete(null);
      },
    });
  };

  // --- Invoices ---
  const handleSaveInvoice = (inv: OfficeInvoice, isNew: boolean) => {
    commitDataset((prev) => {
      const exists = prev.invoices.some((i) => i.id === inv.id);
      const raw = exists
        ? prev.invoices.map((i) => (i.id === inv.id ? inv : i))
        : [inv, ...prev.invoices];
      return {
        ...prev,
        invoices: reconcileInvoicesWithReceipts(raw, prev.receipts),
      };
    });
    void OfficeManagementService.syncRecordToCloud(
      currentUser.id,
      'invoice',
      inv.id,
      inv.date,
      `${inv.invoice_number} - ${inv.customer_name}`,
      inv,
      isNew
    );
  };

  const handleDeleteInvoice = (id: string, invoiceNo: string) => {
    setConfirmDelete({
      title: isUrdu ? 'بل حذف کریں' : 'Delete Invoice',
      message: isUrdu
        ? `کیا آپ واقعی بل نمبر ${invoiceNo} کو حذف کرنا چاہتے ہیں؟`
        : `Are you sure you want to delete invoice ${invoiceNo}?`,
      onConfirm: () => {
        commitDataset((prev) => ({
          ...prev,
          invoices: prev.invoices.filter((i) => i.id !== id),
        }));
        void OfficeManagementService.deleteRecordFromCloud(currentUser.id, id);
        setConfirmDelete(null);
      },
    });
  };

  // --- Receipts ---
  const handleSaveReceipt = (rcp: OfficeReceipt, isNew: boolean) => {
    commitDataset((prev) => {
      const exists = prev.receipts.some((r) => r.id === rcp.id);
      const nextReceipts = exists
        ? prev.receipts.map((r) => (r.id === rcp.id ? rcp : r))
        : [rcp, ...prev.receipts];
      const nextInvoices = reconcileInvoicesWithReceipts(prev.invoices, nextReceipts);

      // If linked to an invoice, sync updated reconciled invoice too
      if (rcp.linked_invoice_id) {
        const updatedInv = nextInvoices.find((i) => i.id === rcp.linked_invoice_id);
        if (updatedInv) {
          void OfficeManagementService.syncRecordToCloud(
            currentUser.id,
            'invoice',
            updatedInv.id,
            updatedInv.date,
            `${updatedInv.invoice_number} - ${updatedInv.customer_name}`,
            updatedInv,
            false
          );
        }
      }

      return { ...prev, receipts: nextReceipts, invoices: nextInvoices };
    });

    void OfficeManagementService.syncRecordToCloud(
      currentUser.id,
      'receipt',
      rcp.id,
      rcp.date,
      `${rcp.receipt_number} - ${rcp.customer_name}`,
      rcp,
      isNew
    );
  };

  const handleDeleteReceipt = (id: string, receiptNo: string) => {
    setConfirmDelete({
      title: isUrdu ? 'رسید حذف کریں' : 'Delete Receipt',
      message: isUrdu
        ? `کیا آپ واقعی رسید نمبر ${receiptNo} کو حذف کرنا چاہتے ہیں؟ منسلک بل کا بقایا خودکار اپ ڈیٹ ہو جائے گا۔`
        : `Delete receipt ${receiptNo}? Any linked invoice balance will be recalculated automatically.`,
      onConfirm: () => {
        commitDataset((prev) => {
          const nextReceipts = prev.receipts.filter((r) => r.id !== id);
          return {
            ...prev,
            receipts: nextReceipts,
            invoices: reconcileInvoicesWithReceipts(prev.invoices, nextReceipts),
          };
        });
        void OfficeManagementService.deleteRecordFromCloud(currentUser.id, id);
        setConfirmDelete(null);
      },
    });
  };

  // --- Stationery ---
  const handleSaveStationeryItem = (item: OfficeStationeryItem, isNew: boolean) => {
    commitDataset((prev) => {
      const exists = prev.stationeryItems.some((s) => s.id === item.id);
      const list = exists
        ? prev.stationeryItems.map((s) => (s.id === item.id ? item : s))
        : [item, ...prev.stationeryItems];
      return { ...prev, stationeryItems: list };
    });
    void OfficeManagementService.syncRecordToCloud(
      currentUser.id,
      'stationery_item',
      item.id,
      item.purchase_date,
      item.name,
      item,
      isNew
    );
  };

  const handleDeleteStationeryItem = (id: string, name: string) => {
    setConfirmDelete({
      title: isUrdu ? 'اسٹیشنری آئٹم حذف کریں' : 'Delete Stationery Item',
      message: isUrdu
        ? `کیا آپ واقعی "${name}" کو اسٹیشنری فہرست سے حذف کرنا چاہتے ہیں؟`
        : `Are you sure you want to delete "${name}" from stationery inventory?`,
      onConfirm: () => {
        commitDataset((prev) => ({
          ...prev,
          stationeryItems: prev.stationeryItems.filter((s) => s.id !== id),
        }));
        void OfficeManagementService.deleteRecordFromCloud(currentUser.id, id);
        setConfirmDelete(null);
      },
    });
  };

  const handleRecordStockMovement = (
    updatedItem: OfficeStationeryItem,
    tx: OfficeStationeryTransaction
  ) => {
    commitDataset((prev) => ({
      ...prev,
      stationeryItems: prev.stationeryItems.map((s) => (s.id === updatedItem.id ? updatedItem : s)),
      stationeryTransactions: [tx, ...prev.stationeryTransactions],
    }));
    void OfficeManagementService.syncRecordToCloud(
      currentUser.id,
      'stationery_item',
      updatedItem.id,
      updatedItem.purchase_date,
      updatedItem.name,
      updatedItem,
      false
    );
    void OfficeManagementService.syncRecordToCloud(
      currentUser.id,
      'stationery_tx',
      tx.id,
      tx.date,
      `${tx.type}: ${tx.item_name}`,
      tx,
      true
    );
  };

  // --- Expenses ---
  const handleSaveExpense = (exp: OfficeExpense, isNew: boolean) => {
    commitDataset((prev) => {
      const exists = prev.expenses.some((e) => e.id === exp.id);
      const list = exists
        ? prev.expenses.map((e) => (e.id === exp.id ? exp : e))
        : [exp, ...prev.expenses];
      return { ...prev, expenses: list };
    });
    void OfficeManagementService.syncRecordToCloud(
      currentUser.id,
      'expense',
      exp.id,
      exp.date,
      exp.description,
      exp,
      isNew
    );
  };

  const handleDeleteExpense = (id: string, title: string) => {
    setConfirmDelete({
      title: isUrdu ? 'خرچہ حذف کریں' : 'Delete Expense',
      message: isUrdu
        ? `کیا آپ واقعی خرچہ "${title}" کو حذف کرنا چاہتے ہیں؟`
        : `Are you sure you want to delete expense "${title}"?`,
      onConfirm: () => {
        commitDataset((prev) => ({
          ...prev,
          expenses: prev.expenses.filter((e) => e.id !== id),
        }));
        void OfficeManagementService.deleteRecordFromCloud(currentUser.id, id);
        setConfirmDelete(null);
      },
    });
  };

  // --- Direct Income ---
  const handleSaveDirectIncome = (inc: OfficeDirectIncome, isNew: boolean) => {
    commitDataset((prev) => {
      const exists = prev.directIncomes.some((d) => d.id === inc.id);
      const list = exists
        ? prev.directIncomes.map((d) => (d.id === inc.id ? inc : d))
        : [inc, ...prev.directIncomes];
      return { ...prev, directIncomes: list };
    });
    void OfficeManagementService.syncRecordToCloud(
      currentUser.id,
      'direct_income',
      inc.id,
      inc.date,
      `${inc.customer_name} - ${inc.service_description}`,
      inc,
      isNew
    );
  };

  const handleDeleteDirectIncome = (id: string, title: string) => {
    setConfirmDelete({
      title: isUrdu ? 'آمدنی اندراج حذف کریں' : 'Delete Income Entry',
      message: isUrdu
        ? `کیا آپ واقعی آمدنی اندراج "${title}" کو حذف کرنا چاہتے ہیں؟`
        : `Are you sure you want to delete income entry "${title}"?`,
      onConfirm: () => {
        commitDataset((prev) => ({
          ...prev,
          directIncomes: prev.directIncomes.filter((d) => d.id !== id),
        }));
        void OfficeManagementService.deleteRecordFromCloud(currentUser.id, id);
        setConfirmDelete(null);
      },
    });
  };

  const BackIcon = isUrdu ? ArrowRight : ArrowLeft;

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`min-h-screen bg-[#f4f6f4] dark:bg-slate-950 pb-14 ${
        isUrdu ? 'font-urdu' : 'font-sans'
      }`}
    >
      <PortalHeroBanner
        roleType={currentUser.role === 'vendor' ? 'VENDOR' : currentUser.role === 'normal' ? 'USER' : 'ADMIN'}
        variant="compact"
        isUrdu={isUrdu}
        headline={
          isUrdu
            ? `دفتر مینجمنٹ سسٹم — ${defaultLetterhead.office_name}`
            : `Office Management System — ${defaultLetterhead.office_name}`
        }
        badgeText={
          isUrdu ? 'فی وینڈر مکمل محفوظ ریکارڈ' : 'Strictly Isolated Vendor Workspace'
        }
        description={
          isUrdu
            ? 'خودکار لیٹر ہیڈ، خطوط و درخواستیں، بل و انوائس، رسیدیں، اسٹیشنری اسٹاک، روزمرہ اخراجات، آمدنی اور تمام A4 رپورٹس ایک جگہ۔'
            : 'Auto Letterhead, Letters & Applications, Billing & Invoices, Receipts, Stationery Stock, Daily Expenses, Income Ledger, and A4 Reports.'
        }
        sealTitle={defaultLetterhead.office_name}
        sealSubtitle={currentUser.full_name}
        sealTag={currentUser.vendor_code || 'OFFICE ERP · A4'}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-700/60 text-[11px] font-bold text-emerald-100">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
              <span>{currentUser.full_name}</span>
            </span>
            <button
              type="button"
              onClick={onBack}
              className="px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <BackIcon className="w-4 h-4" />
              <span>{isUrdu ? 'واپس ہوم پیج' : 'Back to Home'}</span>
            </button>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-5 space-y-5">

        {/* Navigation Tabs */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 shadow-2xs overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {TABS.map(({ key, ur, en, Icon }) => {
              const isActive = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#064E3B] text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-emerald-700 dark:text-emerald-400'}`} />
                  <span>{isUrdu ? ur : en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tab Module */}
        <div>
          {activeTab === 'dashboard' && (
            <OfficeDashboardTab
              dataset={dataset}
              defaultLetterhead={defaultLetterhead}
              lang={lang}
              onSwitchTab={setActiveTab}
              onPrintJob={setPrintJob}
            />
          )}

          {activeTab === 'letterhead' && (
            <OfficeLetterheadTab
              user={currentUser}
              settings={settings}
              letterheads={dataset.letterheads}
              lang={lang}
              onSaveLetterhead={handleSaveLetterhead}
              onSetDefaultLetterhead={handleSetDefaultLetterhead}
              onDeleteLetterhead={handleDeleteLetterhead}
              onPrintJob={setPrintJob}
            />
          )}

          {activeTab === 'letters' && (
            <OfficeLetterWriterTab
              vendorId={currentUser.id}
              letters={dataset.letters}
              letterheads={dataset.letterheads}
              defaultLetterhead={defaultLetterhead}
              lang={lang}
              onSaveLetter={handleSaveLetter}
              onDeleteLetter={handleDeleteLetter}
              onPrintJob={setPrintJob}
            />
          )}

          {activeTab === 'billing' && (
            <OfficeBillingTab
              vendorId={currentUser.id}
              invoices={dataset.invoices}
              receipts={dataset.receipts}
              letterheads={dataset.letterheads}
              defaultLetterhead={defaultLetterhead}
              lang={lang}
              onSaveInvoice={handleSaveInvoice}
              onDeleteInvoice={handleDeleteInvoice}
              onCreateReceiptForInvoice={(inv) => {
                setPrefillInvoiceForReceipt(inv);
                setActiveTab('receipts');
              }}
              onPrintJob={setPrintJob}
            />
          )}

          {activeTab === 'receipts' && (
            <OfficeReceiptsTab
              vendorId={currentUser.id}
              receipts={dataset.receipts}
              invoices={dataset.invoices}
              letterheads={dataset.letterheads}
              defaultLetterhead={defaultLetterhead}
              prefillInvoice={prefillInvoiceForReceipt}
              onClearPrefillInvoice={() => setPrefillInvoiceForReceipt(null)}
              lang={lang}
              onSaveReceipt={handleSaveReceipt}
              onDeleteReceipt={handleDeleteReceipt}
              onPrintJob={setPrintJob}
            />
          )}

          {activeTab === 'stationery' && (
            <OfficeStationeryTab
              vendorId={currentUser.id}
              items={dataset.stationeryItems}
              transactions={dataset.stationeryTransactions}
              lang={lang}
              onSaveItem={handleSaveStationeryItem}
              onDeleteItem={handleDeleteStationeryItem}
              onRecordStockMovement={handleRecordStockMovement}
            />
          )}

          {activeTab === 'expenses' && (
            <OfficeExpensesTab
              vendorId={currentUser.id}
              expenses={dataset.expenses}
              lang={lang}
              onSaveExpense={handleSaveExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {activeTab === 'income' && (
            <OfficeIncomeTab
              vendorId={currentUser.id}
              dataset={dataset}
              lang={lang}
              onSaveDirectIncome={handleSaveDirectIncome}
              onDeleteDirectIncome={handleDeleteDirectIncome}
            />
          )}

          {activeTab === 'reports' && (
            <OfficeReportsTab
              dataset={dataset}
              letterheads={dataset.letterheads}
              defaultLetterhead={defaultLetterhead}
              lang={lang}
              onPrintJob={setPrintJob}
            />
          )}
        </div>
      </div>

      {/* Unified A4 Print & PDF Preview Modal */}
      <OfficePrintPreviewModal
        job={printJob}
        uiLang={lang}
        onClose={() => setPrintJob(null)}
      />

      {/* In-app Delete Confirmation Dialog */}
      <OfficeConfirmDialog
        open={Boolean(confirmDelete)}
        title={confirmDelete?.title || ''}
        message={confirmDelete?.message || ''}
        lang={lang}
        onConfirm={() => confirmDelete?.onConfirm()}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
};
