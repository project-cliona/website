import { cn } from "@/lib/utils";
import type { CatalogApp } from "@/lib/integrations/catalog";

const SIZES = {
  md: { box: "h-12 w-12 rounded-xl", icon: "h-6 w-6" },
  lg: { box: "h-16 w-16 rounded-2xl", icon: "h-8 w-8" },
};

/** Brand-coloured tile for an integration. */
export function AppLogo({ app, size = "md" }: { app: CatalogApp; size?: keyof typeof SIZES }) {
  const Icon = app.logo.icon;
  return (
    <span className={cn("grid shrink-0 place-items-center shadow-sm", SIZES[size].box, app.logo.bg, app.logo.fg)}>
      <Icon className={SIZES[size].icon} />
    </span>
  );
}
