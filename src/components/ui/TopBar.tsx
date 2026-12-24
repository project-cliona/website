"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Sparkles, ChevronRight } from "lucide-react";
import { useSearch } from "@/providers/searchProvider";
import { buildBreadcrumb } from "@/lib/breadcrumbMap";
import { AIInsightModal } from "@/components/ui/AIInsightModal";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { WabaSwitcher } from "@/components/ui/WabaSwitcher";

export function TopBar() {
  const pathname = usePathname();
  const breadcrumb = buildBreadcrumb(pathname);
  const { config, query, setQuery } = useSearch();
  const [aiOpen, setAiOpen] = useState(false);

  const placeholder = config?.placeholder ?? "Search here…";
  const searchEnabled = config !== null;

  return (
    <>
      <div className="sticky top-0 z-30 h-14 px-4 md:px-6 flex items-center gap-2 md:gap-4 border-b border-border bg-card/80 backdrop-blur-sm">
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-caption">
          {breadcrumb.map((seg, i) => (
            // On phones only the current page is shown, so the bar never overflows.
            <span
              key={i}
              className={`items-center gap-1.5 ${i === breadcrumb.length - 1 ? "flex min-w-0" : "hidden sm:flex"}`}
            >
              {i > 0 && <ChevronRight className="hidden h-3 w-3 shrink-0 text-muted-foreground sm:block" />}
              {seg.href ? (
                <Link
                  href={seg.href}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {seg.label}
                </Link>
              ) : (
                <span className="truncate text-foreground">{seg.label}</span>
              )}
            </span>
          ))}
        </nav>

        <div className="flex-1" />

        <div className="relative w-full max-w-[400px] hidden md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={!searchEnabled}
            className="h-10 w-full rounded-full border border-input bg-background pl-9 pr-3 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-60 disabled:cursor-not-allowed transition-[box-shadow,border-color] duration-[var(--motion-fast)]"
          />
        </div>

        <WabaSwitcher />

        <NotificationBell />

        <button
          type="button"
          onClick={() => setAiOpen(true)}
          aria-label="Get AI Insight"
          className="h-10 shrink-0 px-3 sm:px-4 rounded-md inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-ai-gradient shadow-e2 hover:shadow-e3 transition-shadow duration-[var(--motion-fast)] focus-ring"
        >
          <Sparkles className="h-4 w-4" />
          <span className="hidden sm:inline">Get AI Insight</span>
        </button>
      </div>

      <AIInsightModal open={aiOpen} onClose={() => setAiOpen(false)} />
    </>
  );
}
