import { authenticatedApiClient } from "@/lib/axios";
import type { WhatsappConnectionStatus } from "@/lib/type";

export async function exchangeWhatsappCode(params: {
  code: string;
  wabaId: string;
  phoneNumberId: string;
  businessId?: string;
}): Promise<void> {
  await authenticatedApiClient().post(
    "/whatsApp/onboarding/exchange-token",
    params
  );
}

export async function getWhatsappConnectionStatus(): Promise<WhatsappConnectionStatus> {
  const res = await authenticatedApiClient().get(
    "/whatsApp/onboarding/status"
  );
  return res.data.result as WhatsappConnectionStatus;
}

/**
 * Disconnect one account. The wabaId is required by the API: it previously
 * disconnected every account the user owned.
 */
export async function disconnectWhatsapp(wabaId: string): Promise<void> {
  await authenticatedApiClient().delete(
    `/whatsApp/onboarding/disconnect?wabaId=${encodeURIComponent(wabaId)}`
  );
}
