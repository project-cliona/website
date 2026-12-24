"use client";

import { notFound, useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Eye, PencilLine, Send } from "lucide-react";
import { AppLogo } from "@/components/integrations/AppLogo";
import { ConnectedApps } from "@/components/integrations/ConnectedApps";
import { ClaudeGuide, McpClientsGuide } from "@/components/integrations/appGuides";
import { fetchIntegrationConnections } from "@/lib/api/integrations";
import { CATEGORY_LABEL, findApp } from "@/lib/integrations/catalog";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "start", label: "Get started" },
  { key: "connections", label: "Connections" },
  { key: "abilities", label: "What it can do" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

/** What an AI client can do, by the permission that unlocks it. */
const ABILITIES = [
  {
    icon: Eye,
    title: "View",
    note: "Always on",
    items: [
      "Account overview: number, quality rating, whether it can send",
      "Templates and their approval status",
      "Campaigns, delivery counts and failed messages",
      "Contacts, lists and tags",
      "Customer chats and message delivery status",
    ],
  },
  {
    icon: PencilLine,
    title: "Edit",
    note: "On by default",
    items: [
      "Create and update contacts, delete contacts",
      "Create lists and add or remove members",
      "Draft templates and submit them to Meta for review",
    ],
  },
  {
    icon: Send,
    title: "Send",
    note: "Off unless you allow it",
    items: [
      "Send a template, or a reply within 24 hours of the customer's last message",
      "Launch a campaign to a list, after confirming the exact recipient count",
      "Cancel a running campaign",
    ],
  },
];

const GUIDES: Record<string, () => React.ReactNode> = {
  claude: ClaudeGuide,
  "mcp-clients": McpClientsGuide,
};

function IntegrationDetail() {
  const { app: slug } = useParams<{ app: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const app = findApp(slug);

  const { data: connections } = useQuery({
    queryKey: ["integration-connections"],
    queryFn: fetchIntegrationConnections,
  });

  if (!app || app.status !== "available") notFound();

  const tab: TabKey = (TABS.find((t) => t.key === searchParams.get("tab"))?.key ?? "start") as TabKey;
  const setTab = (key: TabKey) => router.replace(key === "start" ? pathname : `${pathname}?tab=${key}`, { scroll: false });
  const count = connections?.filter((c) => c.appKey === app.backendKey).length ?? 0;
  const Guide = GUIDES[app.slug];

  return (
    <div className="space-y-6">
      <Link href="/app/integrations" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        All integrations
      </Link>

      {/* Header */}
      <div className="overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary-50/70 via-background to-background">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <AppLogo app={app} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-h2 text-foreground">{app.name}</h1>
              {count > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {count === 1 ? "Connected" : `${count} connections`}
                </span>
              ) : (
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">Not connected</span>
              )}
            </div>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{app.description ?? app.summary}</p>
            <p className="mt-2 text-xs text-muted-foreground">{CATEGORY_LABEL[app.category]} · Built by Squalto</p>
          </div>
        </div>

        <div className="flex gap-1 overflow-x-auto border-t border-border px-4" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "-mb-px whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition-colors",
                tab === t.key
                  ? "border-primary-600 text-primary-700"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
              {t.key === "connections" && count > 0 && (
                <span className="ml-1.5 rounded-full bg-primary-50 px-1.5 py-0.5 text-[11px] text-primary-700">{count}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div role="tabpanel">
        {tab === "start" && Guide && (
          <div className="rounded-2xl border border-border bg-card p-6">
            <Guide />
          </div>
        )}

        {tab === "connections" && (
          <ConnectedApps appKey={app.backendKey} emptyHint={`Follow Get started to connect ${app.name}.`} />
        )}

        {tab === "abilities" && (
          <div className="grid gap-4 lg:grid-cols-3">
            {ABILITIES.map(({ icon: Icon, title, note, items }) => (
              <div key={title} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-50 text-primary-600">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{title}</p>
                    <p className="text-xs text-muted-foreground">{note}</p>
                  </div>
                </div>
                <ul className="mt-4 space-y-2">
                  {items.map((item) => (
                    <li key={item} className="flex gap-2 text-sm text-foreground">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="text-xs text-muted-foreground lg:col-span-3">
              You choose Edit and Send when you connect, and can change them by connecting again. Every action shows up
              under Connections → Activity.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function IntegrationDetailPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}>
      <IntegrationDetail />
    </Suspense>
  );
}
