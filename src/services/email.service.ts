import "server-only";

/**
 * Transactional Email Service (Resend-ready Stub).
 *
 * Wire up Resend later by installing `resend` and adding:
 *   RESEND_API_KEY=re_xxx
 *   VELTRO_TEAM_EMAIL=infra@veltro.cloud
 *   VELTRO_FROM_EMAIL="Veltro Cloud <hello@veltro.cloud>"
 *
 * Never log user emails, API keys, or payloads in production.
 */

export interface LeadEmailPayload {
  referenceCode: string;
  fullName: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  specSummary: string;
  regionLabel: string;
  osName: string;
  billingCycle: "monthly" | "annual";
  estimatedMonthlyUsd: number;
  notes?: string | null;
}

export interface EmailSendResult {
  sent: boolean;
  provider: "resend" | "stub";
}

export const emailService = {
  /**
   * Auto-confirmation email sent to the customer after submitting a request.
   */
  async sendCustomerRequestConfirmation(
    _payload: LeadEmailPayload
  ): Promise<EmailSendResult> {
    // TODO: Integrate Resend SDK when RESEND_API_KEY is configured.
    // Subject: `We received your Veltro server request (${_payload.referenceCode})`
    // Body: Confirm specs and promise a personal response within 12 hours.
    return { sent: false, provider: "stub" };
  },

  /**
   * Instant lead alert email sent to the internal Veltro infrastructure team.
   */
  async sendTeamLeadAlert(
    _payload: LeadEmailPayload
  ): Promise<EmailSendResult> {
    // TODO: Integrate Resend SDK when RESEND_API_KEY is configured.
    // Subject: `[New Lead ${_payload.referenceCode}] ${_payload.fullName} — $${_payload.estimatedMonthlyUsd}/mo`
    // Body: Full contact details, requested specs, use case notes, and link to /admin/requests.
    return { sent: false, provider: "stub" };
  },
};
