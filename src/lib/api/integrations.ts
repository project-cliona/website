import { authenticatedApiClient } from "@/lib/axios";

export type McpScope = "whatsapp:read" | "whatsapp:write" | "whatsapp:send";
export type ConnectionStatus = "active" | "pending" | "error";

export interface ConsentAccount {
  wabaId: string;
  phoneNumber: string | null;
  businessName: string | null;
  sendable: boolean;
}

export interface ConsentRequest {
  appKey: string;
  appName: string;
  clientName: string | null;
  redirectHost: string;
  scopes: McpScope[];
  accounts: ConsentAccount[];
  defaultWabaId: string | null;
}

export interface IntegrationApp {
  key: string;
  name: string;
  category: string;
  direction: "inbound" | "outbound";
  description: string | null;
  logoUrl: string | null;
  docsUrl: string | null;
  status: "active" | "beta" | "coming_soon";
}

export interface IntegrationConnection {
  id: number;
  appKey: string;
  appName: string;
  displayName: string;
  clientName: string | null;
  wabaId: string | null;
  phoneNumber: string | null;
  businessName: string | null;
  scopes: McpScope[];
  status: ConnectionStatus;
  lastError: string | null;
  connectedAt: string;
  lastUsedAt: string | null;
}

export interface IntegrationEvent {
  id: number;
  type: string;
  name: string;
  status: "ok" | "error";
  durationMs: number | null;
  meta: Record<string, unknown>;
  createdAt: string;
}

/** GET /api/v1/integrations/consent/:request */
export const fetchConsentRequest = async (request: string): Promise<ConsentRequest> => {
  const res = await authenticatedApiClient().get(`/integrations/consent/${encodeURIComponent(request)}`);
  return res.data.result;
};

/** POST /api/v1/integrations/consent — returns where to send the browser next. */
export const decideConsent = async (payload: {
  request: string;
  approve: boolean;
  scopes?: McpScope[];
  wabaId?: string;
}): Promise<{ redirectUrl: string }> => {
  const res = await authenticatedApiClient().post("/integrations/consent", payload);
  return res.data.result;
};

export const fetchIntegrationApps = async (): Promise<IntegrationApp[]> => {
  const res = await authenticatedApiClient().get("/integrations/apps");
  return res.data.result;
};

export const fetchIntegrationConnections = async (): Promise<IntegrationConnection[]> => {
  const res = await authenticatedApiClient().get("/integrations/connections");
  return res.data.result;
};

export const fetchConnectionEvents = async (id: number): Promise<IntegrationEvent[]> => {
  const res = await authenticatedApiClient().get(`/integrations/connections/${id}/events`, {
    params: { limit: 10 },
  });
  return res.data.result;
};

export const pickConnectionNumber = async (id: number, wabaId: string): Promise<void> => {
  await authenticatedApiClient().patch(`/integrations/connections/${id}`, { wabaId });
};

export const disconnectIntegration = async (id: number): Promise<void> => {
  await authenticatedApiClient().delete(`/integrations/connections/${id}`);
};
