export type Currency = 'USD' | 'EUR' | 'GBP' | 'PHP';
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';
export type InvoiceSourceType = 'text' | 'upload' | 'manual';

export interface User {
  id: string;
  phone: string;
  name: string;
  businessName: string;
  defaultCurrency: Currency;
  createdAt: string;
}

export interface Client {
  id: string;
  userId: string;
  name: string;
  email: string;
  country: string;
  defaultCurrency: Currency;
  createdAt: string;
}

export interface InvoiceLineItem {
  id: string;
  invoiceId: string;
  description: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  userId: string;
  clientId: string;
  status: InvoiceStatus;
  amount: number;
  currency: Currency;
  issueDate: string;
  dueDate: string;
  stripePaymentIntentId: string | null;
  sourceType: InvoiceSourceType;
  sourceFileUrl: string | null;
  createdAt: string;
  lineItems: InvoiceLineItem[];
  client: Client;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amountUsd: number;
  amountPhp: number;
  fxRate: number;
  fxFee: number;
  paidAt: string;
}

export interface DashboardSummary {
  totalEarningsPhp: number;
  thisMonthPhp: number;
  pendingCount: number;
  savingsVsPaypalPhp: number;
}

export interface TaxQuarter {
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  year: number;
  grossReceiptsPhp: number;
  incomeTaxPhp: number;
  dueDate: string;
}

export interface TaxSummary {
  quarters: TaxQuarter[];
  annualGrossPhp: number;
  annualTaxPhp: number;
  aiNarrative: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface ErrorResponse {
  message: string;
  code?: string;
}

export interface CreateInvoiceFromTextInput {
  text: string;
}

export interface CreateInvoiceManualInput {
  clientId: string;
  currency: Currency;
  dueDate: string;
  lineItems: Omit<InvoiceLineItem, 'id' | 'invoiceId'>[];
}
