/**
 * Domain types for billing, invoices, transactions, and account balance.
 * Placeholder definitions to be aligned with payment provider & DB schema.
 */

export type InvoiceStatus = "draft" | "open" | "paid" | "void" | "uncollectible";

export type PaymentMethodType = "card" | "bank_transfer" | "crypto" | "credit";

export interface AccountBalance {
  userId: string;
  currency: "USD";
  availableBalanceCents: number;
  monthToDateUsageCents: number;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  userId: string;
  number: string;
  status: InvoiceStatus;
  amountDueCents: number;
  amountPaidCents: number;
  currency: "USD";
  periodStart: string;
  periodEnd: string;
  hostedInvoiceUrl: string | null;
  pdfUrl: string | null;
  createdAt: string;
}

export interface BillingTransaction {
  id: string;
  userId: string;
  amountCents: number;
  currency: "USD";
  type: "top_up" | "usage_charge" | "refund" | "adjustment";
  paymentMethod: PaymentMethodType;
  description: string;
  createdAt: string;
}
