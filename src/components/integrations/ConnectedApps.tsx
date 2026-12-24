"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, Plug, Unplug } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatusPill } from "@/components/ui/StatusPill";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useWaba } from "@/providers/wabaProvider";
import {
  disconnectIntegration,
  fetchConnectionEvents,
  fetchIntegrationConnections,
  pickConnectionNumber,
  type IntegrationConnection,
  type McpScope,
} from "@/lib/api/integrations";
import { notify } from "@/lib/toast";

const QUERY_KEY = ["integration-connections"];

const SCOPE_LABEL: Record<McpScope, string> = {
  "whatsapp:read": "View",
  "whatsapp:write": "Edit",
  "whatsapp:send": "Send",
};

const STATUS_LABEL: Record<IntegrationConnection["status"], string> = {
  active: "Connected",
  pending: "Waiting for a number",
  error: "Needs attention",
};

function fmt(iso: string | null) {
  if (!iso) return "Never";
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

/** Turns an audit event into a short line, e.g. "create_contact" -> "Create contact". */
function eventLabel(type: string, name: string) {
  if (type === "connected") return "Connected";
  if (type === "disconnected") return "Disconnected";
  const words = name.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function ConnectionActivity({ id }: { id: number }) {
  const { data, isLoading } = useQuery({
    queryKey: [...QUERY_KEY, id, "events"],
    queryFn: () => fetchConnectionEvents(id),
  });
  if (isLoading) return <div className="h-16 animate-pulse rounded-md bg-muted" />;
  if (!data?.length) return <p className="text-xs text-muted-foreground">No activity yet.</p>;
  return (
    <ul className="divide-y divide-border rounded-md border border-border">
      {data.map((event) => (
        <li key={event.id} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
          <span className="text-foreground">{eventLabel(event.type, event.name)}</span>
          <span className="flex items-center gap-2 text-muted-foreground">
            {event.status === "error" && <StatusPill tone="red">Failed</StatusPill>}
            {fmt(event.createdAt)}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Connections to Squalto, with activity and Disconnect. Pass `appKey` to show
 * one app's connections only (its detail page).
 */
export function ConnectedApps({ appKey, emptyHint }: { appKey?: string; emptyHint?: string } = {}) {
  const qc = useQueryClient();
  const { accounts } = useWaba();
  const [openActivity, setOpenActivity] = useState<number | null>(null);
  const [pendingDisconnect, setPendingDisconnect] = useState<IntegrationConnection | null>(null);

  const { data: allConnections, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: fetchIntegrationConnections,
  });
  const connections = appKey ? allConnections?.filter((c) => c.appKey === appKey) : allConnections;

  const disconnect = useMutation({
    mutationFn: (id: number) => disconnectIntegration(id),
    onSuccess: () => {
      notify.success("Disconnected");
      qc.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (err) => notify.error(err, "Could not disconnect"),
  });

  const pick = useMutation({
    mutationFn: ({ id, wabaId }: { id: number; wabaId: string }) => pickConnectionNumber(id, wabaId),
    onSuccess: () => {
      notify.success("Number set");
      qc.invalidateQueries({ queryKey: QUERY_KEY });
    },
    onError: (err) => notify.error(err, "Could not set the number"),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Connected apps</CardTitle>
        <CardDescription>Apps that can use your Squalto account. Disconnecting stops them immediately.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-24 animate-pulse rounded-lg bg-muted" />
        ) : !connections?.length ? (
          <div className="flex flex-col items-center rounded-lg border border-dashed border-border px-4 py-8 text-center">
            <Plug className="mb-2 h-7 w-7 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">Nothing connected yet</p>
            <p className="text-xs text-muted-foreground">{emptyHint ?? "Connect an app from Integrations to see it here."}</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {connections.map((c) => (
              <li key={c.id} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">{c.displayName}</span>
                      <StatusPill status={c.status === "active" ? "active" : "pending"} tone={c.status === "error" ? "red" : undefined}>
                        {STATUS_LABEL[c.status]}
                      </StatusPill>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {c.phoneNumber ? `Uses ${c.phoneNumber}` : "No WhatsApp number yet"} ·{" "}
                      {c.scopes.map((s) => SCOPE_LABEL[s] ?? s).join(", ")} · Connected {fmt(c.connectedAt)} · Last used{" "}
                      {fmt(c.lastUsedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setOpenActivity(openActivity === c.id ? null : c.id)}
                      aria-expanded={openActivity === c.id}
                    >
                      <Activity className="h-4 w-4" />
                      Activity
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setPendingDisconnect(c)}>
                      <Unplug className="h-4 w-4" />
                      Disconnect
                    </Button>
                  </div>
                </div>

                {c.status === "pending" && (
                  <div className="mt-3 rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                    {accounts.length === 0 ? (
                      <>
                        Contacts and lists already work. <Link href="/app" className="font-medium text-primary hover:underline">Connect a WhatsApp number</Link>{" "}
                        and {c.displayName} will start using it.
                      </>
                    ) : (
                      <span className="flex flex-wrap items-center gap-2">
                        Pick the number {c.displayName} should use:
                        {accounts.map((a) => (
                          <Button
                            key={a.wabaId}
                            size="xs"
                            variant="outline"
                            disabled={pick.isPending}
                            onClick={() => pick.mutate({ id: c.id, wabaId: a.wabaId })}
                          >
                            {a.displayPhoneNumber ?? a.wabaId}
                          </Button>
                        ))}
                      </span>
                    )}
                  </div>
                )}

                {openActivity === c.id && (
                  <div className="mt-3">
                    <ConnectionActivity id={c.id} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <AlertDialog open={!!pendingDisconnect} onOpenChange={(open) => !open && setPendingDisconnect(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect {pendingDisconnect?.displayName}?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDisconnect?.displayName} will lose access to your Squalto account straight away. You
              can connect it again any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => pendingDisconnect && disconnect.mutate(pendingDisconnect.id)}>
              Disconnect
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
