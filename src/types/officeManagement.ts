import { PaymentMethod } from './index';

export type OfficeRecordType =
  | 'letterhead'
  | 'letter'
  | 'invoice'
  | 'receipt'
  | 'stationery_item'
  | 'stationery_tx'
  | 'expense'
  | 'direct_income';

export type OfficeLogoPosition = 'left' | 'center' | 'right';
export type OfficeLetterheadStyle = 'classic' | 'emerald' | 'minimal';

export interface OfficeLetterhead {
  id: string;
  vendor_id: string;
  name: string;
  is_default: boolean;
  office_name: string;
  owner_name: string;
  address: string;
  mobile: string;
  whatsapp: string;
  email: string;
  website: string;
  registration_number: string;
  logo_data_url?: string;
  logo_position: OfficeLogoPosition;
  logo_size_px: number;
  header_style: OfficeLetterheadStyle;
  accent_color: string;
  footer_note: string;
  created_at: string;
  updated_at: string;
}

export type OfficeDocumentKind = 'letter' | 'application' | 'notice' | 'memo';
export type OfficeTextAlign = 'right' | 'left' | 'center' | 'justify';

export interface OfficeLetterDocument {
  id: string;
  vendor_id: string;
  doc_type: OfficeDocumentKind;
  letterhead_id: string;
  language: 'ur' | 'en';
  date: string;
  ref_number: string;
  recipient_name: string;
  recipient_title: string;
  recipient_address: string;
  subject: string;
  body_text: string;
  is_bold: boolean;
  is_italic: boolean;
  text_align: OfficeTextAlign;
  font_size_px: number;
  created_at: string;
  updated_at: string;
}

export interface OfficeInvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export type OfficeInvoiceStatus = 'paid' | 'unpaid' | 'partial';

export interface OfficeInvoice {
  id: string;
  vendor_id: string;
  invoice_number: string;
  letterhead_id: string;
  language: 'ur' | 'en';
  date: string;
  customer_name: string;
  customer_mobile: string;
  items: OfficeInvoiceLineItem[];
  subtotal: number;
  discount: number;
  net_total: number;
  advance_paid: number;
  balance_due: number;
  status: OfficeInvoiceStatus;
  payment_method: PaymentMethod;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface OfficeReceipt {
  id: string;
  vendor_id: string;
  receipt_number: string;
  letterhead_id: string;
  linked_invoice_id?: string;
  linked_invoice_number?: string;
  language: 'ur' | 'en';
  date: string;
  customer_name: string;
  customer_mobile: string;
  amount_received: number;
  purpose: string;
  payment_method: PaymentMethod;
  remaining_balance: number;
  notes: string;
  created_at: string;
  updated_at: string;
}

export type OfficeStationeryCategory =
  | 'paper_register'
  | 'files'
  | 'envelopes'
  | 'printer_paper'
  | 'ink_toner'
  | 'pens_supplies'
  | 'visiting_cards'
  | 'stamp_paper'
  | 'other';

export interface OfficeStationeryItem {
  id: string;
  vendor_id: string;
  name: string;
  category: OfficeStationeryCategory;
  unit: string;
  current_qty: number;
  purchase_price: number;
  purchase_date: string;
  supplier_name: string;
  min_stock_limit: number;
  used_qty: number;
  created_at: string;
  updated_at: string;
}

export interface OfficeStationeryTransaction {
  id: string;
  vendor_id: string;
  item_id: string;
  item_name: string;
  type: 'purchase' | 'usage';
  qty: number;
  unit_price: number;
  total_cost: number;
  date: string;
  supplier_or_note: string;
  created_at: string;
}

export type OfficeExpenseCategory =
  | 'electricity'
  | 'internet'
  | 'rent'
  | 'stationery'
  | 'salary'
  | 'travel'
  | 'other';

export interface OfficeExpense {
  id: string;
  vendor_id: string;
  date: string;
  category: OfficeExpenseCategory;
  description: string;
  amount: number;
  payment_method: PaymentMethod;
  note: string;
  created_at: string;
  updated_at: string;
}

export interface OfficeDirectIncome {
  id: string;
  vendor_id: string;
  date: string;
  customer_name: string;
  service_description: string;
  amount_received: number;
  payment_method: PaymentMethod;
  note: string;
  created_at: string;
  updated_at: string;
}

export interface UnifiedIncomeLedgerRow {
  id: string;
  source: 'invoice_advance' | 'receipt' | 'direct';
  reference_no: string;
  date: string;
  customer_name: string;
  description: string;
  amount: number;
  payment_method: PaymentMethod;
  linked_invoice_number?: string;
}

export interface OfficeWorkspaceDataset {
  vendor_id: string;
  letterheads: OfficeLetterhead[];
  letters: OfficeLetterDocument[];
  invoices: OfficeInvoice[];
  receipts: OfficeReceipt[];
  stationeryItems: OfficeStationeryItem[];
  stationeryTransactions: OfficeStationeryTransaction[];
  expenses: OfficeExpense[];
  directIncomes: OfficeDirectIncome[];
  updated_at: string;
}

export type OfficePrintJob =
  | { kind: 'letterhead'; letterhead: OfficeLetterhead }
  | { kind: 'letter'; letter: OfficeLetterDocument; letterhead: OfficeLetterhead }
  | { kind: 'invoice'; invoice: OfficeInvoice; letterhead: OfficeLetterhead; linkedReceiptsTotal: number }
  | { kind: 'receipt'; receipt: OfficeReceipt; letterhead: OfficeLetterhead }
  | {
      kind: 'report';
      reportTitleUr: string;
      reportTitleEn: string;
      dateRangeLabel: string;
      letterhead: OfficeLetterhead;
      language: 'ur' | 'en';
      summaryCards: Array<{ labelUr: string; labelEn: string; value: string }>;
      columns: Array<{ key: string; labelUr: string; labelEn: string; align?: 'left' | 'right' | 'center' }>;
      rows: Array<Record<string, string>>;
      footerTotalLabelUr?: string;
      footerTotalLabelEn?: string;
      footerTotalValue?: string;
    };
