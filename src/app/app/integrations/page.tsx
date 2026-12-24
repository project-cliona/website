"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Search } from "lucide-react";
import { PageHeading } from "@/components/ui/PageHeading";
import { Input } from "@/components/ui/Input";
import { AppLogo } from "@/components/integrations/AppLogo";
import { fetchIntegrationConnections } from "@/lib/api/integrations";
import {
  CATALOG,
  CATEGORY_LABEL,
  type CatalogApp,
  type IntegrationCategory,
} from "@/lib/integrations/catalog";
import { cn } from "@/lib/utils";

type Filter = "all" | "connected" | IntegrationCategory;

function StatusTag({ app, connected }: { app: CatalogApp; connected: number }) {
  if (connected > 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Connected
      </span>
    );
  }
  if (app.status === "coming_soon") {
    return <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">Coming soon</span>;
  }
  if (app.isNew) {
    return <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">New</span>;
  }
  return null;
}

function AppCard({ app, connected }: { app: CatalogApp; connected: number }) {
  const available = app.status === "available";
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <AppLogo app={app} />
        {available && (
          <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-semibold text-foreground">{app.name}</h3>
        <StatusTag app={app} connected={connected} />
      </div>
      <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{app.summary}</p>
      <p className="mt-4 text-xs text-muted-foreground">{CATEGORY_LABEL[app.category]}</p>
    </>
  );

  return available ? (
    <Link
      href={`/app/integrations/${app.slug}`}
      className="group flex flex-col rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-e2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
    >
      {body}
    </Link>
  ) : (
    <div className="flex flex-col rounded-2xl border border-dashed border-border bg-muted/20 p-5 opacity-80" aria-disabled="true">
      {body}
    </div>
  );
}

export default function IntegrationsPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const { data: connections } = useQuery({
    queryKey: ["integration-connections"],
    queryFn: fetchIntegrationConnections,
  });

  const connectedCount = (app: CatalogApp) =>
    connections?.filter((c) => c.appKey === app.backendKey).length ?? 0;

  const categories = useMemo(
    () => (Object.keys(CATEGORY_LABEL) as IntegrationCategory[]).filter((c) => CATALOG.some((a) => a.category === c)),
    [],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG.filter((app) => {
      if (filter === "connected" && connectedCount(app) === 0) return false;
      if (filter !== "all" && filter !== "connected" && app.category !== filter) return false;
      if (!q) return true;
      return app.name.toLowerCase().includes(q) || app.summary.toLowerCase().includes(q);
    }).sort((a, b) => Number(b.status === "available") - Number(a.status === "available"));
    // connectedCount reads `connections`, listed below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, filter, connections]);

  const totalConnected = connections?.length ?? 0;
  const chips: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    ...(totalConnected > 0 ? [{ key: "connected" as const, label: `Connected (${totalConnected})` }] : []),
    ...categories.map((c) => ({ key: c, label: CATEGORY_LABEL[c] })),
  ];

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Integrations"
        title="Integrations"
        subtitle="Connect Squalto to the AI assistants and tools you already use."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter integrations">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              role="tab"
              aria-selected={filter === chip.key}
              onClick={() => setFilter(chip.key)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm transition-colors",
                filter === chip.key
                  ? "border-primary-600 bg-primary-600 text-white"
                  : "border-border bg-background text-foreground hover:bg-muted",
              )}
            >
              {chip.label}
            </button>
          ))}
        </div>
        <div className="lg:w-72">
          <Input
            leadingIcon={Search}
            placeholder="Search integrations"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search integrations"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-6 py-14 text-center">
          <p className="text-sm font-medium text-foreground">No integrations match</p>
          <p className="mt-1 text-sm text-muted-foreground">Try another name or category.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((app) => (
            <AppCard key={app.slug} app={app} connected={connectedCount(app)} />
          ))}
        </div>
      )}
    </div>
  );
}
