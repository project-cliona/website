import { ChevronRight, MousePointer2, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A tiny drawn window, so the steps don't depend on screenshots that go stale. */
function MiniWindow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background shadow-sm">
      <div className="flex items-center gap-1.5 border-b border-border bg-muted/50 px-2.5 py-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-red-300" />
        <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
        <span className="ml-1.5 truncate text-[10px] font-medium text-muted-foreground">{title}</span>
      </div>
      <div className="space-y-1.5 p-3 text-[10px]">{children}</div>
    </div>
  );
}

const Bar = ({ w = "w-full", tone = "bg-muted" }: { w?: string; tone?: string }) => (
  <div className={cn("h-2 rounded", w, tone)} />
);

const Highlight = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn("relative rounded-md ring-2 ring-primary-400 ring-offset-1", className)}>
    {children}
    <MousePointer2 className="absolute -bottom-2 -right-1.5 h-3.5 w-3.5 fill-white text-foreground" />
  </div>
);

export interface SetupStep {
  title: string;
  hint: string;
  mock: ReactNode;
}

/** Shared mock screens for connector-style setups (Claude and other MCP apps). */
export const connectorMocks = (appName: string) => ({
  addConnector: (
    <MiniWindow title={`${appName} · Plugins`}>
      <div className="flex items-center justify-between">
        <span className="font-semibold text-foreground">Plugins</span>
        <span className="inline-flex items-center gap-0.5 rounded bg-foreground px-1.5 py-0.5 text-[9px] text-background">
          <Plus className="h-2.5 w-2.5" />
          Add
        </span>
      </div>
      <div className="ml-auto w-32 space-y-1 rounded-md border border-border p-1.5 shadow-sm">
        <div className="px-1 text-muted-foreground">Upload plugin</div>
        <Highlight className="bg-primary-50 px-1 py-0.5 font-medium text-primary-700">Add custom connector</Highlight>
        <div className="px-1 text-muted-foreground">Browse directory</div>
      </div>
    </MiniWindow>
  ),
  pasteUrl: (
    <MiniWindow title="Add custom connector">
      <div className="text-muted-foreground">Server URL</div>
      <Highlight className="truncate border border-border bg-background px-1.5 py-1 font-mono text-foreground">
        https://…/mcp
      </Highlight>
      <Bar w="w-3/4" />
      <Bar w="w-1/2" />
    </MiniWindow>
  ),
  nameIt: (
    <MiniWindow title="Add custom connector">
      <div className="text-muted-foreground">Name</div>
      <div className="rounded-md border border-border px-1.5 py-1 text-foreground">Squalto</div>
      <div className="flex justify-end gap-1.5 pt-1">
        <span className="rounded px-1.5 py-0.5 text-muted-foreground">Back</span>
        <Highlight className="bg-foreground px-2 py-0.5 text-background">Add</Highlight>
      </div>
    </MiniWindow>
  ),
  allow: (
    <MiniWindow title="Squalto · Connect">
      <div className="font-semibold text-foreground">{appName} wants to connect</div>
      <div className="flex items-center justify-between rounded border border-border px-1.5 py-1">
        <span className="text-foreground">Edit contacts</span>
        <span className="h-2.5 w-5 rounded-full bg-primary-600" />
      </div>
      <div className="rounded border border-border px-1.5 py-1 text-foreground">+91 98765 43210</div>
      <Highlight className="bg-primary-600 py-1 text-center font-medium text-white">Allow access</Highlight>
    </MiniWindow>
  ),
});

/** Numbered steps with drawn screens; a row on wide screens, scrolls on narrow ones. */
export function SetupSteps({ steps }: { steps: SetupStep[] }) {
  return (
    <ol className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2 lg:grid lg:grid-cols-4 lg:overflow-visible">
      {steps.map((step, i) => (
        <li key={step.title} className="relative w-64 shrink-0 snap-start lg:w-auto">
          <div className="flex h-full flex-col rounded-xl border border-border bg-card p-4">
            <div className="flex items-start gap-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-600 text-xs font-semibold text-white">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{step.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{step.hint}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-1 items-end">
              <div className="w-full">{step.mock}</div>
            </div>
          </div>
          {i < steps.length - 1 && (
            <ChevronRight className="absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rounded-full bg-background text-muted-foreground lg:block" />
          )}
        </li>
      ))}
    </ol>
  );
}
