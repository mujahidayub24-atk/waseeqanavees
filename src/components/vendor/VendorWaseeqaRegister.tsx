import React, { useMemo, useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import {
  User,
  WaseeqaRegisterEntry,
  VendorGeneratedDocument,
  ChamberStaffMember,
} from '../../types';
import { StorageService, todayIsoDate } from '../../services/storage';
import {
  numberToEnglishWordsPak,
  numberToUrduWordsPak,
} from '../../services/numberToWords';
import {
  BookOpenCheck,
  Plus,
  Search,
  Download,
  Printer,
  AlertTriangle,
  Receipt,
  Trash2,
  X,
  CheckCircle2,
  MessageCircle,
  Edit3,
  FileCheck2,
  Wallet,
  CalendarClock,
  BellRing,
  ClipboardList,
} from 'lucide-react';

interface VendorWaseeqaRegisterProps {
  currentUser: User;
  lang: 'ur' | 'en';
  prefillRequest?: { doc: VendorGeneratedDocument; nonce: number } | null;
}

export const VendorWaseeqaRegister: React.FC<VendorWaseeqaRegisterProps> = ({
  currentUser,
  lang,
  prefillRequest,
}) => {
  const isUrdu = lang === 'ur';
  const [entries, setEntries] = useState<WaseeqaRegisterEntry[]>(() =>
    StorageService.getWaseeqaRegister(currentUser.id)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [balanceFilter, setBalanceFilter] = useState<'all' | 'due' | 'paid' | 'due_soon'>('all');

  // Form Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | undefined>(undefined);
  const [entryDate, setEntryDate] = useState(todayIsoDate());
  const [deedTitle, setDeedTitle] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [partyOneName, setPartyOneName] = useState('');
  const [partyOneCnic, setPartyOneCnic] = useState('');
  const [partyOnePhone, setPartyOnePhone] = useState('');
  const [partyTwoName, setPartyTwoName] = useState('');
  const [eStampSerial, setEStampSerial] = useState('');
  const [stampAmount, setStampAmount] = useState<number>(1200);
  const [writerFee, setWriterFee] = useState<number>(2000);
  const [miscCharges, setMiscCharges] = useState<number>(0);
  const [amountPaid, setAmountPaid] = useState<number>(3200);
  const [linkedDocId, setLinkedDocId] = useState('');
  const [linkedDocSerial, setLinkedDocSerial] = useState('');
  const [preparedBy, setPreparedBy] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueLabel, setDueLabel] = useState('');
  const [notes, setNotes] = useState('');
  const [formNotice, setFormNotice] = useState<string | null>(null);

  // Receipt Modal & Quick Pay
  const [receiptEntry, setReceiptEntry] = useState<WaseeqaRegisterEntry | null>(null);
  const [receiptFormat, setReceiptFormat] = useState<'a5' | 'thermal_80mm'>('a5');
  const [payModalEntry, setPayModalEntry] = useState<WaseeqaRegisterEntry | null>(null);
  const [payDelta, setPayDelta] = useState<number>(0);

  // Daily Roznamcha Cash & Balance Close Report Modal
  const [isDailyReportOpen, setIsDailyReportOpen] = useState(false);
  const [reportMode, setReportMode] = useState<'single_date' | 'range'>('single_date');
  const [reportDate, setReportDate] = useState(todayIsoDate());
  const [reportDateFrom, setReportDateFrom] = useState('');
  const [reportDateTo, setReportDateTo] = useState(todayIsoDate());

  const savedDocs: VendorGeneratedDocument[] = useMemo(
    () => StorageService.getVendorDocuments(currentUser.id),
    [currentUser.id, isFormOpen]
  );
  const chamberStaff: ChamberStaffMember[] = useMemo(
    () => StorageService.getChamberStaff(currentUser.id).filter((s) => s.is_active),
    [currentUser.id, isFormOpen]
  );

  const refreshEntries = () => {
    setEntries(StorageService.getWaseeqaRegister(currentUser.id));
  };

  const duplicateStampMatch = useMemo(() => {
    if (!eStampSerial.trim()) return null;
    return StorageService.findDuplicateEStampSerial(currentUser.id, eStampSerial, editingEntryId);
  }, [eStampSerial, editingEntryId, currentUser.id, entries]);

  const upcomingDeadlines = useMemo(
    () => StorageService.getUpcomingWaseeqaDeadlines(currentUser.id, 15),
    [currentUser.id, entries]
  );

  const upcomingDeadlineIds = useMemo(
    () => new Set(upcomingDeadlines.map((d) => d.id)),
    [upcomingDeadlines]
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((e) => {
      if (balanceFilter === 'due' && e.balance_due_pkr <= 0) return false;
      if (balanceFilter === 'paid' && e.balance_due_pkr > 0) return false;
      if (balanceFilter === 'due_soon' && !upcomingDeadlineIds.has(e.id) && !e.due_date) return false;
      if (!q) return true;
      return [
        e.register_no,
        e.deed_title,
        e.party_one_name,
        e.party_two_name || '',
        e.party_one_cnic || '',
        e.e_stamp_serial || '',
        e.linked_document_serial || '',
        e.due_label || '',
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [entries, searchQuery, balanceFilter, upcomingDeadlineIds]);

  const totals = useMemo(() => {
    return entries.reduce(
      (acc, e) => {
        acc.totalStamp += e.stamp_amount_pkr || 0;
        acc.totalFee += (e.writer_fee_pkr || 0) + (e.misc_charges_pkr || 0);
        acc.totalDue += e.balance_due_pkr || 0;
        return acc;
      },
      { totalStamp: 0, totalFee: 0, totalDue: 0 }
    );
  }, [entries]);

  const openNewModal = (prefillDoc?: VendorGeneratedDocument) => {
    setEditingEntryId(undefined);
    setEntryDate(todayIsoDate());
    if (prefillDoc) {
      setDeedTitle(isUrdu ? prefillDoc.form_title_ur || prefillDoc.form_title : prefillDoc.form_title);
      setCategoryName(prefillDoc.category_name || '');
      const extracted = StorageService.extractPartiesFromDeedValues(prefillDoc.form_values);
      const fv = prefillDoc.form_values || {};
      const firstName =
        extracted.party1?.full_name ||
        fv.first_party_name ||
        fv.seller_name ||
        fv.landlord_name ||
        fv.deponent_name ||
        fv.lender_name ||
        fv.client_name ||
        '';
      const secondName =
        extracted.party2?.full_name ||
        fv.second_party_name ||
        fv.buyer_name ||
        fv.tenant_name ||
        fv.borrower_name ||
        '';
      const firstCnic =
        extracted.party1?.cnic || fv.first_party_cnic || fv.seller_cnic || fv.landlord_cnic || fv.cnic || '';
      const firstPhone =
        extracted.party1?.mobile || fv.first_party_phone || fv.seller_phone || fv.mobile || fv.phone || '';
      setPartyOneName(String(firstName || ''));
      setPartyTwoName(String(secondName || ''));
      setPartyOneCnic(String(firstCnic || ''));
      setPartyOnePhone(String(firstPhone || ''));
      setLinkedDocId(prefillDoc.id);
      setLinkedDocSerial(prefillDoc.serial_number);
    } else {
      setDeedTitle('');
      setCategoryName('');
      setPartyOneName('');
      setPartyTwoName('');
      setPartyOneCnic('');
      setPartyOnePhone('');
      setLinkedDocId('');
      setLinkedDocSerial('');
    }
    setEStampSerial('');
    setStampAmount(1200);
    setWriterFee(2000);
    setMiscCharges(0);
    setAmountPaid(3200);
    setPreparedBy(currentUser.full_name);
    setDueDate('');
    setDueLabel('');
    setNotes('');
    setFormNotice(null);
    setIsFormOpen(true);
  };

  useEffect(() => {
    if (!prefillRequest?.doc) return;
    const latestEntries = StorageService.getWaseeqaRegister(currentUser.id);
    setEntries(latestEntries);
    const existing = StorageService.findWaseeqaEntryForDocument(currentUser.id, prefillRequest.doc);
    if (existing) {
      openEditModal(existing);
      setFormNotice(
        isUrdu
          ? `یہ دستاویز پہلے سے رجسٹر اندراج (${existing.register_no}) میں موجود ہے۔ آپ اس میں ترمیم کر سکتے ہیں۔`
          : `This deed is already logged under ${existing.register_no}. You can review or update it below.`
      );
    } else {
      openNewModal(prefillRequest.doc);
    }
  }, [prefillRequest?.nonce]);

  const openEditModal = (e: WaseeqaRegisterEntry) => {
    setEditingEntryId(e.id);
    setEntryDate(e.entry_date);
    setDeedTitle(e.deed_title);
    setCategoryName(e.category_name || '');
    setPartyOneName(e.party_one_name);
    setPartyTwoName(e.party_two_name || '');
    setPartyOneCnic(e.party_one_cnic || '');
    setPartyOnePhone(e.party_one_phone || '');
    setEStampSerial(e.e_stamp_serial || '');
    setStampAmount(e.stamp_amount_pkr);
    setWriterFee(e.writer_fee_pkr);
    setMiscCharges(e.misc_charges_pkr);
    setAmountPaid(e.amount_paid_pkr);
    setLinkedDocId(e.linked_document_id || '');
    setLinkedDocSerial(e.linked_document_serial || '');
    setPreparedBy(e.prepared_by || currentUser.full_name);
    setDueDate(e.due_date || '');
    setDueLabel(e.due_label || '');
    setNotes(e.notes || '');
    setFormNotice(null);
    setIsFormOpen(true);
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deedTitle.trim() || !partyOneName.trim()) {
      setFormNotice(isUrdu ? 'دستاویز کا نام اور فریقِ اول کا نام لازمی ہے۔' : 'Deed title and Party 1 name are required.');
      return;
    }
    const saved = StorageService.saveWaseeqaEntry(currentUser, {
      id: editingEntryId,
      entry_date: entryDate,
      deed_title: deedTitle,
      category_name: categoryName,
      party_one_name: partyOneName,
      party_one_cnic: partyOneCnic,
      party_one_phone: partyOnePhone,
      party_two_name: partyTwoName,
      e_stamp_serial: eStampSerial,
      stamp_amount_pkr: stampAmount,
      writer_fee_pkr: writerFee,
      misc_charges_pkr: miscCharges,
      amount_paid_pkr: amountPaid,
      linked_document_id: linkedDocId || undefined,
      linked_document_serial: linkedDocSerial || undefined,
      prepared_by: preparedBy || undefined,
      due_date: dueDate || undefined,
      due_label: dueLabel || undefined,
      notes: notes || undefined,
    });
    refreshEntries();
    setIsFormOpen(false);
    setReceiptEntry(saved);
  };

  const handleDownloadCsv = () => {
    const csv = StorageService.exportWaseeqaRegisterCSV(currentUser.id);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Waseeqa_Register_${currentUser.vendor_code || 'V001'}_${todayIsoDate()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const buildWhatsAppDeadlineReminderUrl = (entry: WaseeqaRegisterEntry, daysRemaining?: number) => {
    const rawDigits = (entry.party_one_phone || '').replace(/\D/g, '');
    const waDigits = rawDigits.startsWith('0')
      ? `92${rawDigits.slice(1)}`
      : rawDigits.startsWith('92')
      ? rawDigits
      : '';
    const statusText =
      typeof daysRemaining === 'number'
        ? daysRemaining < 0
          ? `Overdue (${Math.abs(daysRemaining)} day(s) ago)`
          : daysRemaining === 0
          ? 'Due Today'
          : `Due in ${daysRemaining} day(s)`
        : `Due Date: ${entry.due_date || ''}`;
    const msg = [
      `Assalam-o-Alaikum ${entry.party_one_name},`,
      `Reminder from *${currentUser.business_name || currentUser.full_name}*`,
      `Document: ${entry.deed_title} (${entry.register_no})`,
      entry.due_label ? `Purpose: ${entry.due_label}` : '',
      `Due Date: ${entry.due_date || 'N/A'} (${statusText})`,
      entry.balance_due_pkr > 0 ? `Chamber Balance Due: PKR ${entry.balance_due_pkr.toLocaleString()}` : '',
      `Please contact our chamber at ${currentUser.mobile} for renewal / completion.`,
    ]
      .filter(Boolean)
      .join('\n');
    return waDigits
      ? `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const buildWhatsAppReceiptUrl = (entry: WaseeqaRegisterEntry) => {
    const rawDigits = (entry.party_one_phone || '').replace(/\D/g, '');
    const waDigits = rawDigits.startsWith('0')
      ? `92${rawDigits.slice(1)}`
      : rawDigits.startsWith('92')
      ? rawDigits
      : '';
    const msg = [
      `*${currentUser.business_name || currentUser.full_name}*`,
      `Receipt: ${entry.register_no} (${entry.entry_date})`,
      `Deed: ${entry.deed_title}`,
      `Client: ${entry.party_one_name}`,
      entry.e_stamp_serial ? `e-Stamp Serial: ${entry.e_stamp_serial}` : '',
      `Stamp Paper: PKR ${entry.stamp_amount_pkr.toLocaleString()}`,
      `Chamber Fee: PKR ${(entry.writer_fee_pkr + entry.misc_charges_pkr).toLocaleString()}`,
      `Total Bill: PKR ${entry.total_bill_pkr.toLocaleString()}`,
      `Paid: PKR ${entry.amount_paid_pkr.toLocaleString()}`,
      entry.balance_due_pkr > 0 ? `Balance Due: PKR ${entry.balance_due_pkr.toLocaleString()}` : 'Status: Paid in Full',
      entry.due_date ? `Follow-up / Due Date: ${entry.due_date}${entry.due_label ? ` (${entry.due_label})` : ''}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return waDigits
      ? `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const unloggedDocs = savedDocs.filter(
    (doc) => !entries.some((e) => e.linked_document_id === doc.id || e.linked_document_serial === doc.serial_number)
  );

  // Daily Roznamcha Cash & Balance Close Report Computations
  const reportEntries = useMemo(() => {
    return entries.filter((e) => {
      if (reportMode === 'single_date') {
        return !reportDate || e.entry_date === reportDate;
      }
      if (reportDateFrom && e.entry_date < reportDateFrom) return false;
      if (reportDateTo && e.entry_date > reportDateTo) return false;
      return true;
    });
  }, [entries, reportMode, reportDate, reportDateFrom, reportDateTo]);

  const reportStats = useMemo(() => {
    return reportEntries.reduce(
      (acc, e) => {
        acc.totalStamp += e.stamp_amount_pkr || 0;
        acc.totalFees += (e.writer_fee_pkr || 0) + (e.misc_charges_pkr || 0);
        acc.totalBill += e.total_bill_pkr || 0;
        acc.totalCollected += e.amount_paid_pkr || 0;
        acc.totalDue += e.balance_due_pkr || 0;
        return acc;
      },
      { totalStamp: 0, totalFees: 0, totalBill: 0, totalCollected: 0, totalDue: 0 }
    );
  }, [reportEntries]);

  const reportPeriodLabel =
    reportMode === 'single_date'
      ? reportDate || todayIsoDate()
      : `${reportDateFrom || 'Start'} → ${reportDateTo || 'Today'}`;

  const buildWhatsAppDailyCloseUrl = () => {
    const lines = [
      `*DAILY ROZNAMCHA CLOSE REPORT*`,
      `${currentUser.business_name || currentUser.full_name} (${currentUser.vendor_code || 'Chamber'})`,
      `Period: ${reportPeriodLabel}`,
      `Deeds Logged: ${reportEntries.length}`,
      `Total e-Stamp Value: PKR ${reportStats.totalStamp.toLocaleString()}`,
      `Chamber & Misc Fees: PKR ${reportStats.totalFees.toLocaleString()}`,
      `Gross Billing: PKR ${reportStats.totalBill.toLocaleString()}`,
      `Cash Collected: PKR ${reportStats.totalCollected.toLocaleString()}`,
      `Pending Balance (Udhaar): PKR ${reportStats.totalDue.toLocaleString()}`,
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleDownloadDailyReportPdf = () => {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    let y = 16;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text(currentUser.business_name || currentUser.full_name, 105, y, { align: 'center' });
    y += 6;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text(
      `DAILY WASEEQA ROZNAMCHA & CASH CLOSE REPORT · ${currentUser.vendor_code || 'Chamber'}`,
      105,
      y,
      { align: 'center' }
    );
    y += 5;
    pdf.text(`Period: ${reportPeriodLabel}   |   Generated: ${todayIsoDate()}`, 105, y, {
      align: 'center',
    });
    y += 5;
    pdf.line(14, y, 196, y);
    y += 7;

    // 5-Metric Summary Line
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.text(
      `Entries: ${reportEntries.length}   |   e-Stamp: PKR ${reportStats.totalStamp.toLocaleString()}   |   Fees: PKR ${reportStats.totalFees.toLocaleString()}`,
      14,
      y
    );
    y += 5;
    pdf.text(
      `Gross Bill: PKR ${reportStats.totalBill.toLocaleString()}   |   Collected: PKR ${reportStats.totalCollected.toLocaleString()}   |   Pending Udhaar: PKR ${reportStats.totalDue.toLocaleString()}`,
      14,
      y
    );
    y += 7;
    pdf.line(14, y, 196, y);
    y += 6;

    // Table Header
    pdf.setFontSize(8);
    pdf.text('Reg No / Date', 14, y);
    pdf.text('Deed & Party', 52, y);
    pdf.text('Stamp', 124, y, { align: 'right' });
    pdf.text('Fees', 146, y, { align: 'right' });
    pdf.text('Paid', 170, y, { align: 'right' });
    pdf.text('Due', 196, y, { align: 'right' });
    y += 3;
    pdf.line(14, y, 196, y);
    y += 5;

    pdf.setFont('helvetica', 'normal');
    if (reportEntries.length === 0) {
      pdf.text('No register entries recorded for the selected date/period.', 14, y);
    } else {
      for (const item of reportEntries) {
        if (y > 272) {
          pdf.addPage();
          y = 18;
        }
        const deedSummary = `${item.deed_title} - ${item.party_one_name}`.slice(0, 42);
        pdf.text(`${item.register_no} (${item.entry_date})`, 14, y);
        pdf.text(deedSummary, 52, y);
        pdf.text(item.stamp_amount_pkr.toLocaleString(), 124, y, { align: 'right' });
        pdf.text((item.writer_fee_pkr + item.misc_charges_pkr).toLocaleString(), 146, y, {
          align: 'right',
        });
        pdf.text(item.amount_paid_pkr.toLocaleString(), 170, y, { align: 'right' });
        pdf.text(item.balance_due_pkr.toLocaleString(), 196, y, { align: 'right' });
        y += 5.5;
      }
    }

    y += 4;
    if (y > 275) {
      pdf.addPage();
      y = 18;
    }
    pdf.line(14, y, 196, y);
    y += 6;
    pdf.setFont('helvetica', 'bold');
    pdf.text('TOTALS', 52, y);
    pdf.text(reportStats.totalStamp.toLocaleString(), 124, y, { align: 'right' });
    pdf.text(reportStats.totalFees.toLocaleString(), 146, y, { align: 'right' });
    pdf.text(reportStats.totalCollected.toLocaleString(), 170, y, { align: 'right' });
    pdf.text(reportStats.totalDue.toLocaleString(), 196, y, { align: 'right' });

    pdf.save(`Roznamcha_Report_${reportPeriodLabel.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`);
  };

  return (
    <div className={`space-y-6 ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* Top Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-white via-emerald-50/40 to-amber-50/35 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-[11px] font-mono uppercase text-emerald-700 dark:text-emerald-400 font-bold">
            {isUrdu ? 'روزنامچہ وثیقہ نویس و کھاتہ' : 'DAILY WASEEQA REGISTER & CLIENT BILLING'}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-serif flex items-center gap-2">
            <BookOpenCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{isUrdu ? 'وثیقہ رجسٹر، ای اسٹامپ ٹریکنگ اور فیس رسید' : 'Waseeqa Register, e-Stamp Log & Client Receipts'}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {isUrdu
              ? 'روزانہ کی تحریر کردہ دستاویزات، ای اسٹامپ نمبر کی ڈپلیکیٹ جانچ، کلائنٹ کی رسید اور بقایا کھاتہ (Udhaar) کا مکمل ریکارڈ۔'
              : 'Maintain daily register serials, catch duplicate e-Stamp numbers, issue printable client fee receipts, and track unpaid balances.'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => setIsDailyReportOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 border border-amber-300 dark:border-amber-500/40 text-xs font-bold text-amber-900 dark:text-amber-200 inline-flex items-center gap-1.5"
          >
            <ClipboardList className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            <span>{isUrdu ? 'یومیہ روزنامچہ رپورٹ' : 'Daily Cash Report'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>{isUrdu ? 'رجسٹر CSV' : 'Export Register CSV'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'پرنٹ رجسٹر' : 'Print Register'}</span>
          </button>
          <button
            type="button"
            onClick={() => openNewModal()}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>{isUrdu ? '+ نیا اندراج و رسید' : '+ New Register Entry'}</span>
          </button>
        </div>
      </div>

      {/* 4-Column Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {isUrdu ? 'کل رجسٹر اندراجات' : 'Register Entries'}
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {entries.length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {isUrdu ? 'اسٹامپ پیپرز مالیت' : 'Total e-Stamp Value'}
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            PKR {totals.totalStamp.toLocaleString()}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {isUrdu ? 'کل چیمبر فیس / آمدنی' : 'Total Chamber Fees'}
          </div>
          <div className="text-xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-1">
            PKR {totals.totalFee.toLocaleString()}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {isUrdu ? 'بقایا ادھار / وصولی' : 'Pending Balance (Udhaar)'}
          </div>
          <div className={`text-xl font-bold font-mono tabular-nums mt-1 ${totals.totalDue > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-slate-900 dark:text-white'}`}>
            PKR {totals.totalDue.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Quick Sync Prompt for Unlogged Saved Documents */}
      {unloggedDocs.length > 0 && (
        <div className="p-3.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-sky-900 dark:text-sky-200">
            <FileCheck2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>
              {isUrdu
                ? `آپ کی ${unloggedDocs.length} محفوظ دستاویزات ابھی وثیقہ رجسٹر میں درج نہیں ہوئیں — آخری دستاویز ("${unloggedDocs[0].form_title_ur || unloggedDocs[0].form_title}") کا 1-کلک اندراج کریں۔`
                : `${unloggedDocs.length} saved deed(s) not yet logged in register. Log "${unloggedDocs[0].form_title}" (${unloggedDocs[0].serial_number}) in 1 click.`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => openNewModal(unloggedDocs[0])}
            className="px-3 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white font-bold text-[11px] whitespace-nowrap shrink-0"
          >
            {isUrdu ? 'رجسٹر میں شامل کریں' : 'Log Latest Deed'}
          </button>
        </div>
      )}

      {/* Upcoming Deal Deadlines, Bayana & 11-Month Rent Renewal Alerts */}
      {upcomingDeadlines.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50/75 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/70 space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200">
              <BellRing className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                {isUrdu
                  ? `قریب آنے والی تاریخیں / بیعانہ و 11 ماہ کرایہ تجدید الرٹس (${upcomingDeadlines.length})`
                  : `Deal Deadlines, Bayana & 11-Month Rent Renewal Alerts (${upcomingDeadlines.length})`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setBalanceFilter('due_soon')}
              className="text-[11px] font-bold text-amber-800 dark:text-amber-300 underline"
            >
              {isUrdu ? 'صرف یہ دیکھیں' : 'Filter Deadlines'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {upcomingDeadlines.slice(0, 4).map((d) => (
              <div
                key={d.id}
                className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-800/50 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white truncate">
                    {d.party_one_name} · <span className="font-normal text-slate-600 dark:text-slate-300">{d.deed_title}</span>
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <span>{d.due_date}</span>
                    {d.due_label && <span>· {d.due_label}</span>}
                    <span
                      className={`font-bold ${
                        d.days_remaining < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : d.days_remaining <= 3
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      ·{' '}
                      {d.days_remaining < 0
                        ? isUrdu
                          ? `${Math.abs(d.days_remaining)} دن گزر گئے`
                          : `Overdue ${Math.abs(d.days_remaining)}d`
                        : d.days_remaining === 0
                        ? isUrdu
                          ? 'آج آخری تاریخ'
                          : 'Due Today'
                        : isUrdu
                        ? `${d.days_remaining} دن باقی`
                        : `In ${d.days_remaining}d`}
                    </span>
                  </div>
                </div>
                <a
                  href={buildWhatsAppDeadlineReminderUrl(d, d.days_remaining)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-3 h-3" />
                  <span>{isUrdu ? 'یاددہانی' : 'Remind'}</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className={`w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${isUrdu ? 'right-3' : 'left-3'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isUrdu
                ? 'رجسٹر نمبر، کلائنٹ نام، CNIC یا e-Stamp نمبر سے تلاش کریں...'
                : 'Search by register no, party name, CNIC, deed title, or e-Stamp serial...'
            }
            className={`w-full h-9 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600 ${
              isUrdu ? 'pr-9 pl-3' : 'pl-9 pr-3'
            }`}
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0 flex-wrap">
          {(['all', 'due_soon', 'due', 'paid'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setBalanceFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                balanceFilter === tab
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab === 'all'
                ? isUrdu
                  ? 'تمام'
                  : 'All'
                : tab === 'due_soon'
                ? isUrdu
                  ? `آخری تاریخ / الرٹس (${upcomingDeadlines.length})`
                  : `Due Alerts (${upcomingDeadlines.length})`
                : tab === 'due'
                ? isUrdu
                  ? 'بقایا ادھار'
                  : 'Balance Due'
                : isUrdu
                ? 'مکمل ادا'
                : 'Paid Full'}
            </button>
          ))}
        </div>
      </div>

      {/* Register Table */}
      {filteredEntries.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2.5">
          <BookOpenCheck className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="text-sm font-bold text-slate-800 dark:text-white">
            {isUrdu ? 'وثیقہ رجسٹر میں ابھی کوئی اندراج نہیں' : 'No Entries in Waseeqa Register Yet'}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {isUrdu
              ? 'روزانہ کی تحریر کردہ دستاویزات، ای اسٹامپ نمبر اور کلائنٹ فیس کا ریکارڈ رکھنے کے لیے پہلا اندراج شامل کریں۔'
              : 'Add your first register entry to track e-Stamp serials, drafting fees, client receipts, and pending balances.'}
          </p>
          <button
            type="button"
            onClick={() => openNewModal()}
            className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'پہلا اندراج شامل کریں' : 'Log First Entry'}</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <tr>
                <th className="py-3 px-4 text-start">{isUrdu ? 'رجسٹر نمبر / تاریخ' : 'Reg No & Date'}</th>
                <th className="py-3 px-4 text-start">{isUrdu ? 'دستاویز و فریقین' : 'Deed & Parties'}</th>
                <th className="py-3 px-4 text-start">{isUrdu ? 'ای اسٹامپ / سیریل' : 'e-Stamp / Serial'}</th>
                <th className="py-3 px-4 text-end">{isUrdu ? 'اسٹامپ + فیس' : 'Stamp + Fee'}</th>
                <th className="py-3 px-4 text-end">{isUrdu ? 'وصول / بقایا' : 'Paid / Balance'}</th>
                <th className="py-3 px-4 text-end">{isUrdu ? 'عمل' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredEntries.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-950/40">
                  <td className="py-3 px-4 align-top">
                    <div className="font-mono font-bold text-slate-900 dark:text-white">{e.register_no}</div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-500">{e.entry_date}</div>
                  </td>
                  <td className="py-3 px-4 align-top max-w-[260px]">
                    <div className="font-bold text-slate-900 dark:text-white truncate">{e.deed_title}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                      {e.party_one_name}
                      {e.party_two_name ? ` ↔ ${e.party_two_name}` : ''}
                    </div>
                    {e.prepared_by && (
                      <div className="text-[10px] text-slate-400 truncate">
                        {isUrdu ? 'محرر:' : 'By:'} {e.prepared_by}
                      </div>
                    )}
                    {e.due_date && (
                      <div className="text-[10px] font-mono text-amber-700 dark:text-amber-300 flex items-center gap-1 mt-0.5">
                        <CalendarClock className="w-3 h-3 shrink-0" />
                        <span>
                          {e.due_date}
                          {e.due_label ? ` · ${e.due_label}` : ''}
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 align-top font-mono text-[11px]">
                    {e.e_stamp_serial ? (
                      <div className="text-emerald-700 dark:text-emerald-400 font-semibold">{e.e_stamp_serial}</div>
                    ) : (
                      <div className="text-slate-400">{isUrdu ? 'سادہ کاغذ / کوئی نہیں' : 'Plain / N/A'}</div>
                    )}
                    {e.linked_document_serial && (
                      <div className="text-slate-500">{e.linked_document_serial}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 align-top text-end font-mono tabular-nums">
                    <div className="font-bold text-slate-900 dark:text-white">
                      PKR {e.total_bill_pkr.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      S:{e.stamp_amount_pkr.toLocaleString()} · F:{(e.writer_fee_pkr + e.misc_charges_pkr).toLocaleString()}
                    </div>
                  </td>
                  <td className="py-3 px-4 align-top text-end font-mono tabular-nums">
                    <div className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      {e.amount_paid_pkr.toLocaleString()}
                    </div>
                    {e.balance_due_pkr > 0 ? (
                      <div className="text-[11px] text-rose-600 dark:text-rose-400 font-bold">
                        {isUrdu ? 'باقی:' : 'Due:'} {e.balance_due_pkr.toLocaleString()}
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400">{isUrdu ? 'مکمل' : 'Cleared'}</div>
                    )}
                  </td>
                  <td className="py-3 px-4 align-top text-end">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      {e.due_date && (
                        <a
                          href={buildWhatsAppDeadlineReminderUrl(e)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                          title={isUrdu ? 'واٹس ایپ تاریخِ یاددہانی بھیجیں' : 'Send WhatsApp Deadline Reminder'}
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {e.balance_due_pkr > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPayModalEntry(e);
                            setPayDelta(e.balance_due_pkr);
                          }}
                          className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-700/40"
                          title={isUrdu ? 'بقایا ادائیگی درج کریں' : 'Record Balance Payment'}
                        >
                          <Wallet className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setReceiptEntry(e)}
                        className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                        title={isUrdu ? 'کلائنٹ رسید دیکھیں' : 'View / Print Receipt'}
                      >
                        <Receipt className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(e)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        title={isUrdu ? 'ترمیم' : 'Edit'}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          StorageService.deleteWaseeqaEntry(currentUser.id, e.id);
                          refreshEntries();
                        }}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400"
                        title={isUrdu ? 'حذف' : 'Delete'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Register Entry Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs overflow-y-auto">
          <form
            onSubmit={handleSaveEntry}
            dir={isUrdu ? 'rtl' : 'ltr'}
            className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-xs"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                {editingEntryId
                  ? isUrdu
                    ? 'رجسٹر اندراج میں ترمیم'
                    : 'Edit Waseeqa Register Entry'
                  : isUrdu
                  ? 'نیا وثیقہ رجسٹر اندراج و کلائنٹ بل'
                  : 'New Waseeqa Register Entry & Client Bill'}
              </h3>
              <button type="button" onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
              {formNotice && (
                <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700 text-rose-800 dark:text-rose-200">
                  {formNotice}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1">{isUrdu ? 'تاریخ *' : 'Entry Date *'}</label>
                  <input
                    type="date"
                    required
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1">{isUrdu ? 'دستاویز کا عنوان *' : 'Deed / Document Title *'}</label>
                  <input
                    type="text"
                    required
                    value={deedTitle}
                    onChange={(e) => setDeedTitle(e.target.value)}
                    placeholder={isUrdu ? 'مثلاً: بیع نامہ / کرایہ نامہ' : 'e.g. Sale Deed / 11-Month Rent Agreement'}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">{isUrdu ? 'فریقِ اول / کلائنٹ نام *' : 'Party 1 / Client Name *'}</label>
                  <input
                    type="text"
                    required
                    value={partyOneName}
                    onChange={(e) => setPartyOneName(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">{isUrdu ? 'فریقِ دوم نام' : 'Party 2 Name'}</label>
                  <input
                    type="text"
                    value={partyTwoName}
                    onChange={(e) => setPartyTwoName(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">{isUrdu ? 'شناختی کارڈ نمبر (CNIC)' : 'Client CNIC'}</label>
                  <input
                    type="text"
                    value={partyOneCnic}
                    onChange={(e) => setPartyOneCnic(e.target.value)}
                    placeholder="35202-1234567-1"
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">{isUrdu ? 'موبائل / واٹس ایپ نمبر' : 'Client Mobile / WhatsApp'}</label>
                  <input
                    type="tel"
                    value={partyOnePhone}
                    onChange={(e) => setPartyOnePhone(e.target.value)}
                    placeholder="03001234567"
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">
                    {isUrdu ? 'ای اسٹامپ سیریل نمبر (e-Stamp Verification)' : 'e-Stamp Serial Number (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={eStampSerial}
                    onChange={(e) => setEStampSerial(e.target.value)}
                    placeholder="e.g. PB-LHR-89012345"
                    className={`w-full rounded-xl bg-slate-50 dark:bg-slate-950 border px-3 py-2 font-mono ${
                      duplicateStampMatch ? 'border-rose-500' : 'border-slate-200 dark:border-slate-800'
                    }`}
                  />
                  {duplicateStampMatch && (
                    <div className="mt-1 text-[11px] text-rose-600 dark:text-rose-400 flex items-center gap-1 font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isUrdu
                          ? `خبردار: یہ ای اسٹامپ نمبر پہلے ہی (${duplicateStampMatch.register_no}) میں استعمال ہو چکا ہے!`
                          : `Duplicate Alert: Already logged under ${duplicateStampMatch.register_no} (${duplicateStampMatch.entry_date})!`}
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-semibold mb-1">{isUrdu ? 'تیار کنندہ / منشی نام' : 'Prepared By (Staff / Writer)'}</label>
                  <input
                    type="text"
                    list="chamber-staff-list"
                    value={preparedBy}
                    onChange={(e) => setPreparedBy(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2"
                  />
                  <datalist id="chamber-staff-list">
                    <option value={currentUser.full_name} />
                    {chamberStaff.map((s) => (
                      <option key={s.id} value={`${s.full_name} (${s.staff_code})`} />
                    ))}
                  </datalist>
                </div>
              </div>

              {/* Financial Billing Inputs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label className="block font-semibold mb-1">{isUrdu ? 'اسٹامپ رقم' : 'Stamp Cost'}</label>
                  <input
                    type="number"
                    min={0}
                    value={stampAmount}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value));
                      setStampAmount(val);
                      if (!editingEntryId) setAmountPaid(val + writerFee + miscCharges);
                    }}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-2 font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">{isUrdu ? 'وثیقہ فیس' : 'Writer Fee'}</label>
                  <input
                    type="number"
                    min={0}
                    value={writerFee}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value));
                      setWriterFee(val);
                      if (!editingEntryId) setAmountPaid(stampAmount + val + miscCharges);
                    }}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-2 font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">{isUrdu ? 'پرنٹ / متفرق' : 'Print / Misc'}</label>
                  <input
                    type="number"
                    min={0}
                    value={miscCharges}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value));
                      setMiscCharges(val);
                      if (!editingEntryId) setAmountPaid(stampAmount + writerFee + val);
                    }}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-2 font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">{isUrdu ? 'وصول رقم' : 'Amount Paid'}</label>
                  <input
                    type="number"
                    min={0}
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(Math.max(0, Number(e.target.value)))}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-2.5 py-2 font-mono tabular-nums"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums">
                <span>
                  {isUrdu ? 'کل بل:' : 'Total Bill:'}{' '}
                  <strong>PKR {(stampAmount + writerFee + miscCharges).toLocaleString()}</strong>
                </span>
                <span className={stampAmount + writerFee + miscCharges - amountPaid > 0 ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-emerald-700 dark:text-emerald-400 font-bold'}>
                  {isUrdu ? 'بقایا ادھار:' : 'Balance Due:'}{' '}
                  PKR {Math.max(0, stampAmount + writerFee + miscCharges - amountPaid).toLocaleString()}
                </span>
              </div>

              {/* Deal Deadline / 11-Month Rent Renewal Alert */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold">
                      {isUrdu ? 'آخری تاریخ / یاددہانی (اختیاری)' : 'Follow-up / Renewal Due Date (Optional)'}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const base = new Date(entryDate || todayIsoDate());
                        base.setMonth(base.getMonth() + 11);
                        setDueDate(base.toISOString().split('T')[0]);
                        if (!dueLabel.trim()) {
                          setDueLabel(isUrdu ? '11 ماہ کرایہ نامہ تجدید' : '11-Month Rent Renewal');
                        }
                      }}
                      className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      {isUrdu ? '+11 ماہ سیٹ کریں' : '+11 Months Quick'}
                    </button>
                  </div>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    {isUrdu ? 'یاددہانی کا مقصد' : 'Deadline / Renewal Purpose'}
                  </label>
                  <input
                    type="text"
                    list="waseeqa-due-presets"
                    value={dueLabel}
                    onChange={(e) => setDueLabel(e.target.value)}
                    placeholder={isUrdu ? 'مثلاً: بیعانہ بقایا ادائیگی / کرایہ تجدید' : 'e.g. Bayana Final Registry / Rent Renewal'}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2"
                  />
                  <datalist id="waseeqa-due-presets">
                    <option value="11-Month Rent Renewal" />
                    <option value="Bayana Balance Registry Date" />
                    <option value="Cheque / Loan Return Due" />
                    <option value="Mutation / Intiqal Follow-up" />
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">{isUrdu ? 'نوٹس (اختیاری)' : 'Register Notes (Optional)'}</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex justify-end gap-2">
              <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 font-semibold">
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold">
                {isUrdu ? 'محفوظ کریں اور رسید بنائیں' : 'Save & Generate Receipt'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Client Receipt Modal */}
      {receiptEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs overflow-y-auto print-modal-root">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-xs print-modal-shell">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 no-print">
              <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>{isUrdu ? 'کلائنٹ فیس رسید' : 'Client Fee & Stamp Receipt'}</span>
              </span>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setReceiptFormat('a5')}
                  className={`px-2.5 py-1 rounded-md font-semibold ${
                    receiptFormat === 'a5' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  A5 Chamber Slip
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptFormat('thermal_80mm')}
                  className={`px-2.5 py-1 rounded-md font-semibold ${
                    receiptFormat === 'thermal_80mm' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  80mm Thermal
                </button>
              </div>
              <button type="button" onClick={() => setReceiptEntry(null)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-100/50 dark:bg-slate-950/40 p-3 flex justify-center">
              <div
                className={`bg-white text-slate-900 border border-slate-200 printable-document ${
                  receiptFormat === 'thermal_80mm'
                    ? 'w-[300px] p-4 font-mono text-[11px] space-y-2.5'
                    : 'w-full p-6 space-y-4 rounded-xl'
                }`}
              >
                <div className={`text-center pb-3 space-y-0.5 ${receiptFormat === 'thermal_80mm' ? 'border-b border-dashed border-slate-400' : 'border-b border-slate-200'}`}>
                  <div className={`${receiptFormat === 'thermal_80mm' ? 'text-sm' : 'text-base'} font-bold font-serif`}>
                    {currentUser.business_name || currentUser.full_name}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {currentUser.city || ''} · {currentUser.mobile}
                  </div>
                  <div className="text-[11px] font-mono font-bold text-emerald-800 pt-1">
                    RECEIPT NO: {receiptEntry.register_no} · {receiptEntry.entry_date}
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{isUrdu ? 'کلائنٹ نام:' : 'Client Name:'}</span>
                    <span className="font-bold text-end">{receiptEntry.party_one_name}</span>
                  </div>
                  {receiptEntry.party_one_cnic && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">CNIC:</span>
                      <span className="font-mono">{receiptEntry.party_one_cnic}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">{isUrdu ? 'دستاویز:' : 'Document:'}</span>
                    <span className="font-semibold text-end">{receiptEntry.deed_title}</span>
                  </div>
                  {receiptEntry.e_stamp_serial && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">e-Stamp No:</span>
                      <span className="font-mono font-bold text-emerald-800">{receiptEntry.e_stamp_serial}</span>
                    </div>
                  )}
                  {receiptEntry.due_date && (
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{isUrdu ? 'تجدید / آخری تاریخ:' : 'Due / Renewal:'}</span>
                      <span className="font-mono text-amber-800">
                        {receiptEntry.due_date}{receiptEntry.due_label ? ` (${receiptEntry.due_label})` : ''}
                      </span>
                    </div>
                  )}
                </div>

                <div className={`${receiptFormat === 'thermal_80mm' ? 'border-y border-dashed border-slate-400' : 'border-y border-slate-200'} py-2.5 space-y-1.5 font-mono tabular-nums`}>
                  <div className="flex justify-between">
                    <span>{isUrdu ? 'اسٹامپ پیپر رقم:' : 'Stamp Paper Cost:'}</span>
                    <span>PKR {receiptEntry.stamp_amount_pkr.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{isUrdu ? 'وثیقہ نویسی فیس:' : 'Drafting Fee:'}</span>
                    <span>PKR {receiptEntry.writer_fee_pkr.toLocaleString()}</span>
                  </div>
                  {receiptEntry.misc_charges_pkr > 0 && (
                    <div className="flex justify-between">
                      <span>{isUrdu ? 'متفرق / پرنٹنگ:' : 'Print / Misc:'}</span>
                      <span>PKR {receiptEntry.misc_charges_pkr.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-sm pt-1.5 border-t border-slate-200">
                    <span>{isUrdu ? 'کل بل:' : 'Total Bill:'}</span>
                    <span>PKR {receiptEntry.total_bill_pkr.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>{isUrdu ? 'وصول شدہ:' : 'Amount Paid:'}</span>
                    <span>PKR {receiptEntry.amount_paid_pkr.toLocaleString()}</span>
                  </div>
                  {receiptEntry.balance_due_pkr > 0 && (
                    <div className="flex justify-between text-rose-700 font-bold">
                      <span>{isUrdu ? 'بقایا رقم:' : 'Balance Due:'}</span>
                      <span>PKR {receiptEntry.balance_due_pkr.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                <div className="text-[11px] text-slate-600 text-center">
                  {isUrdu
                    ? numberToUrduWordsPak(receiptEntry.total_bill_pkr)
                    : numberToEnglishWordsPak(receiptEntry.total_bill_pkr)}
                </div>

                <div className="pt-4 border-t border-dashed border-slate-300 flex items-end justify-between text-[10px] text-slate-500">
                  <div>
                    <div>{receiptEntry.prepared_by || currentUser.full_name}</div>
                    <div>{currentUser.vendor_code || 'Chamber Copy'}</div>
                  </div>
                  <div className="text-end">
                    <div className="w-28 border-b border-slate-400 h-5 mb-0.5" />
                    <div>{isUrdu ? 'دستخط و مہر چیمبر' : 'Chamber Stamp & Sign'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-2 no-print">
              <a
                href={buildWhatsAppReceiptUrl(receiptEntry)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'واٹس ایپ رسید' : 'WhatsApp Receipt'}</span>
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'پرنٹ رسید' : 'Print Receipt'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Balance Payment Modal */}
      {payModalEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <span className="font-bold text-sm">{isUrdu ? 'بقایا وصولی درج کریں' : 'Record Balance Payment'}</span>
              <button type="button" onClick={() => setPayModalEntry(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-1">
              <div className="font-semibold">{payModalEntry.party_one_name} ({payModalEntry.register_no})</div>
              <div className="font-mono text-rose-600 dark:text-rose-400">
                {isUrdu ? 'کل بقایا:' : 'Remaining Balance:'} PKR {payModalEntry.balance_due_pkr.toLocaleString()}
              </div>
            </div>
            <div>
              <label className="block font-semibold mb-1">{isUrdu ? 'وصول کی گئی رقم (PKR)' : 'Received Amount (PKR)'}</label>
              <input
                type="number"
                min={1}
                max={payModalEntry.balance_due_pkr}
                value={payDelta}
                onChange={(e) => setPayDelta(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono tabular-nums"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPayModalEntry(null)} className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold">
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const updated = StorageService.recordWaseeqaPayment(currentUser.id, payModalEntry.id, payDelta);
                  refreshEntries();
                  setPayModalEntry(null);
                  if (updated) setReceiptEntry(updated);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'محفوظ کریں' : 'Confirm Payment'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Daily Roznamcha Cash & Balance Close Report Modal */}
      {isDailyReportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs overflow-y-auto print-modal-root">
          <div className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-xs print-modal-shell">
            {/* Screen Controls Header */}
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <ClipboardList className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>
                  {isUrdu
                    ? 'یومیہ روزنامچہ کیش و بیلنس کلوز رپورٹ'
                    : 'Daily Roznamcha Cash & Balance Close Report'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setReportMode('single_date')}
                    className={`px-2.5 py-1 rounded-md font-semibold ${
                      reportMode === 'single_date'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {isUrdu ? 'مخصوص تاریخ' : 'Single Date'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportMode('range')}
                    className={`px-2.5 py-1 rounded-md font-semibold ${
                      reportMode === 'range'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {isUrdu ? 'تاریخ کی حد / تمام' : 'Date Range / All'}
                  </button>
                </div>

                {reportMode === 'single_date' ? (
                  <input
                    type="date"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-mono text-xs"
                  />
                ) : (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="date"
                      value={reportDateFrom}
                      onChange={(e) => setReportDateFrom(e.target.value)}
                      className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-2 py-1 font-mono text-xs"
                    />
                    <span className="text-slate-400">→</span>
                    <input
                      type="date"
                      value={reportDateTo}
                      onChange={(e) => setReportDateTo(e.target.value)}
                      className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-2 py-1 font-mono text-xs"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setIsDailyReportOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Report Body */}
            <div className="bg-slate-100/60 dark:bg-slate-950/50 p-4 max-h-[72vh] overflow-y-auto">
              <div
                dir={isUrdu ? 'rtl' : 'ltr'}
                className="bg-white text-slate-900 border border-slate-200 rounded-xl p-6 space-y-5 printable-document"
              >
                <div className="border-b-2 border-slate-900 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-lg font-bold font-serif">
                      {currentUser.business_name || currentUser.full_name}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      {currentUser.city || ''} · {currentUser.mobile} · Code: {currentUser.vendor_code || 'Chamber'}
                    </div>
                  </div>
                  <div className="sm:text-end space-y-0.5">
                    <div className="text-xs font-bold uppercase text-emerald-800">
                      {isUrdu ? 'یومیہ روزنامچہ کیش و بیلنس رپورٹ' : 'DAILY ROZNAMCHA CLOSE REPORT'}
                    </div>
                    <div className="text-[11px] font-mono text-slate-600">
                      {isUrdu ? 'مدت / تاریخ:' : 'Period:'} {reportPeriodLabel}
                    </div>
                  </div>
                </div>

                {/* 5 Summary KPI Boxes */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500">{isUrdu ? 'کل وثائق' : 'Deeds Logged'}</div>
                    <div className="text-base font-bold font-mono tabular-nums text-slate-900">
                      {reportEntries.length}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500">{isUrdu ? 'ای اسٹامپ مالیت' : 'e-Stamp Value'}</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                      PKR {reportStats.totalStamp.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-[10px] text-slate-500">{isUrdu ? 'چیمبر و متفرق فیس' : 'Chamber Fees'}</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-sky-800">
                      PKR {reportStats.totalFees.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
                    <div className="text-[10px] text-emerald-700">{isUrdu ? 'وصول شدہ کیش' : 'Cash Collected'}</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-emerald-800">
                      PKR {reportStats.totalCollected.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200">
                    <div className="text-[10px] text-rose-700">{isUrdu ? 'بقایا ادھار' : 'Pending Udhaar'}</div>
                    <div className="text-sm font-bold font-mono tabular-nums text-rose-800">
                      PKR {reportStats.totalDue.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Itemized Ledger Table */}
                {reportEntries.length === 0 ? (
                  <div className="p-6 rounded-xl border border-dashed border-slate-300 text-center text-slate-500">
                    {isUrdu
                      ? 'منتخب تاریخ یا مدت کے لیے کوئی رجسٹر اندراج موجود نہیں ہے۔'
                      : 'No Waseeqa Register entries recorded for the selected date/range.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-[11px] text-start">
                      <thead className="bg-slate-100 text-slate-700 border-b border-slate-300 font-semibold">
                        <tr>
                          <th className="p-2 text-start">{isUrdu ? 'رجسٹر / تاریخ' : 'Reg # / Date'}</th>
                          <th className="p-2 text-start">{isUrdu ? 'دستاویز و فریق' : 'Deed & Parties'}</th>
                          <th className="p-2 text-end">{isUrdu ? 'اسٹامپ' : 'e-Stamp'}</th>
                          <th className="p-2 text-end">{isUrdu ? 'فیس' : 'Fees'}</th>
                          <th className="p-2 text-end">{isUrdu ? 'وصول' : 'Paid'}</th>
                          <th className="p-2 text-end">{isUrdu ? 'بقایا' : 'Due'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {reportEntries.map((item) => (
                          <tr key={item.id}>
                            <td className="p-2 font-mono">
                              <div className="font-bold">{item.register_no}</div>
                              <div className="text-[10px] text-slate-500">{item.entry_date}</div>
                            </td>
                            <td className="p-2">
                              <div className="font-semibold">{item.deed_title}</div>
                              <div className="text-[10px] text-slate-600">
                                {item.party_one_name}
                                {item.party_two_name ? ` ↔ ${item.party_two_name}` : ''}
                              </div>
                            </td>
                            <td className="p-2 text-end font-mono tabular-nums">
                              {item.stamp_amount_pkr.toLocaleString()}
                            </td>
                            <td className="p-2 text-end font-mono tabular-nums">
                              {(item.writer_fee_pkr + item.misc_charges_pkr).toLocaleString()}
                            </td>
                            <td className="p-2 text-end font-mono tabular-nums font-semibold text-emerald-700">
                              {item.amount_paid_pkr.toLocaleString()}
                            </td>
                            <td className="p-2 text-end font-mono tabular-nums font-semibold text-rose-700">
                              {item.balance_due_pkr.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-50 border-t-2 border-slate-300 font-bold font-mono tabular-nums">
                        <tr>
                          <td className="p-2" colSpan={2}>
                            {isUrdu ? `مجموعہ (${reportEntries.length} اندراجات)` : `TOTALS (${reportEntries.length} Entries)`}
                          </td>
                          <td className="p-2 text-end">{reportStats.totalStamp.toLocaleString()}</td>
                          <td className="p-2 text-end">{reportStats.totalFees.toLocaleString()}</td>
                          <td className="p-2 text-end text-emerald-800">
                            {reportStats.totalCollected.toLocaleString()}
                          </td>
                          <td className="p-2 text-end text-rose-800">
                            {reportStats.totalDue.toLocaleString()}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}

                <div className="pt-4 border-t border-dashed border-slate-300 flex items-end justify-between text-[10px] text-slate-500">
                  <div>
                    <div>{isUrdu ? 'تیار کنندہ:' : 'Prepared by:'} {currentUser.full_name}</div>
                    <div>{isUrdu ? 'تاریخِ اجرا:' : 'Printed on:'} {todayIsoDate()}</div>
                  </div>
                  <div className="text-end">
                    <div className="w-32 border-b border-slate-400 h-5 mb-0.5" />
                    <div>{isUrdu ? 'دستخط و مہر چیمبر' : 'Authorized Sign & Stamp'}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Controls */}
            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2 no-print">
              <a
                href={buildWhatsAppDailyCloseUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'واٹس ایپ خلاصہ' : 'WhatsApp Daily Summary'}</span>
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadDailyReportPdf}
                  className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-500/40 font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'پی ڈی ایف ڈاؤن لوڈ' : 'Download PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'پرنٹ روزنامچہ' : 'Print Report'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
