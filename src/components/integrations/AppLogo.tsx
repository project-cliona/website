import { cn } from "@/lib/utils";
import type { CatalogApp } from "@/lib/integrations/catalog";

const SIZES = {
  md: { box: "h-12 w-12 rounded-xl", icon: "h-6 w-6", mark: "h-8 w-8" },
  lg: { box: "h-16 w-16 rounded-2xl", icon: "h-8 w-8", mark: "h-11 w-11" },
};

/**
 * An integration's logo: its official mark on a white tile (drawn large, since
 * some marks are wordmarks), or a drawn tile when there is no mark.
 */
export function AppLogo({ app, size = "md" }: { app: CatalogApp; size?: keyof typeof SIZES }) {
  const s = SIZES[size];
  if ("brand" in app.logo && app.logo.brand.wideViewBox) {
    const { title, hex, path, wideViewBox } = app.logo.brand;
    return (
      <span className={cn("grid shrink-0 place-items-center shadow-sm", s.box)} style={{ backgroundColor: `#${hex}` }}>
        <svg role="img" viewBox={wideViewBox} className="h-auto w-[84%]" fill="#fff" aria-label={`${title} logo`}>
          <path d={path} />
        </svg>
      </span>
    );
  }
  if ("brand" in app.logo) {
    const { title, hex, path } = app.logo.brand;
    return (
      <span className={cn("grid shrink-0 place-items-center bg-white shadow-sm ring-1 ring-border", s.box)}>
        <svg role="img" viewBox="0 0 24 24" className={s.mark} fill={`#${hex}`} aria-label={`${title} logo`}>
          <path d={path} />
        </svg>
      </span>
    );
  }
  const Icon = app.logo.icon;
  return (
    <span className={cn("grid shrink-0 place-items-center shadow-sm", s.box, app.logo.bg, app.logo.fg)}>
      <Icon className={s.icon} />
    </span>
  );
}
