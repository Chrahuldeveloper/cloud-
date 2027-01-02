/**
 * Domain types for customer VPS requests / waitlist leads & admin views.
 */

export type RequestStatus =
  | "new"
  | "contacted"
  | "quoted"
  | "provisioned"
  | "closed";

export type BillingCycle = "monthly" | "annual";

export interface ServerRequestRecord {
  id: string;
  referenceCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  company: string | null;
  planId: string | null;
  planName: string | null;
  regionId: string | null;
  regionLabel: string;
  regionCode: string;
  osImageId: string | null;
  osName: string;
  osSlug: string;
  customRamGb: number | null;
  customVcpu: number | null;
  customStorageGb: number | null;
  billingCycle: BillingCycle;
  estimatedPriceUsd: number;
  notes: string | null;
  status: RequestStatus;
  internalNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RequestPrefill {
  mode: "preset" | "custom";
  planSlug?: string;
  planName?: string;
  ramGb: number;
  vcpu: number;
  storageGb: number;
  regionCode: string;
  osSlug: string;
  billingCycle: BillingCycle;
}
