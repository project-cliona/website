import type { LucideIcon } from "lucide-react";
import {
  Blocks,
  Bot,
  CreditCard,
  FileSpreadsheet,
  MessagesSquare,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Terminal,
  Workflow,
} from "lucide-react";

export type IntegrationCategory = "ai" | "ecommerce" | "payments" | "productivity" | "crm";

export const CATEGORY_LABEL: Record<IntegrationCategory, string> = {
  ai: "AI assistants",
  ecommerce: "E-commerce",
  payments: "Payments",
  productivity: "Productivity",
  crm: "CRM & automation",
};

export interface CatalogApp {
  /** URL segment: /app/integrations/<slug>. */
  slug: string;
  /** Matches IntegrationApps.key on the backend, for connection status. */
  backendKey?: string;
  name: string;
  category: IntegrationCategory;
  /** One line for the card. */
  summary: string;
  /** Longer pitch for the detail page header. */
  description?: string;
  status: "available" | "coming_soon";
  isNew?: boolean;
  logo: { icon: LucideIcon; bg: string; fg: string };
}

/**
 * Everything shown on the Integrations page. "available" apps open a detail
 * page; "coming_soon" ones are listed so users can see what's planned.
 * Connection state comes from the backend (IntegrationApps / Connections).
 */
export const CATALOG: CatalogApp[] = [
  {
    slug: "claude",
    backendKey: "claude_mcp",
    name: "Claude",
    category: "ai",
    summary: "Run campaigns, contacts and templates from a chat with Claude.",
    description:
      "Ask Claude how a campaign did, tidy up your contacts or draft a template. You choose what it can do and which WhatsApp number it uses.",
    status: "available",
    isNew: true,
    logo: { icon: Sparkles, bg: "bg-[#d97757]", fg: "text-white" },
  },
  {
    slug: "mcp-clients",
    backendKey: "custom_mcp",
    name: "Other AI tools (MCP)",
    category: "ai",
    summary: "Connect Claude Code, Cursor or any app that supports MCP.",
    description:
      "Squalto works with any client that speaks the Model Context Protocol. Use the sign-in flow, or an API key for developer tools.",
    status: "available",
    isNew: true,
    logo: { icon: Terminal, bg: "bg-slate-900", fg: "text-white" },
  },
  {
    slug: "chatgpt",
    name: "ChatGPT",
    category: "ai",
    summary: "Manage your workspace from ChatGPT by chat.",
    status: "coming_soon",
    logo: { icon: Bot, bg: "bg-emerald-600", fg: "text-white" },
  },
  {
    slug: "google-sheets",
    name: "Google Sheets",
    category: "productivity",
    summary: "Keep contacts in sync with a sheet, no CSV uploads.",
    status: "coming_soon",
    logo: { icon: FileSpreadsheet, bg: "bg-green-600", fg: "text-white" },
  },
  {
    slug: "shopify",
    name: "Shopify",
    category: "ecommerce",
    summary: "Order updates and abandoned-cart reminders on WhatsApp.",
    status: "coming_soon",
    logo: { icon: ShoppingBag, bg: "bg-lime-600", fg: "text-white" },
  },
  {
    slug: "woocommerce",
    name: "WooCommerce",
    category: "ecommerce",
    summary: "Recover carts and follow up on orders automatically.",
    status: "coming_soon",
    logo: { icon: ShoppingCart, bg: "bg-purple-600", fg: "text-white" },
  },
  {
    slug: "razorpay",
    name: "Razorpay",
    category: "payments",
    summary: "Send payment links and payment reminders on WhatsApp.",
    status: "coming_soon",
    logo: { icon: CreditCard, bg: "bg-blue-600", fg: "text-white" },
  },
  {
    slug: "hubspot",
    name: "HubSpot",
    category: "crm",
    summary: "Sync contacts and log WhatsApp conversations to your CRM.",
    status: "coming_soon",
    logo: { icon: MessagesSquare, bg: "bg-orange-500", fg: "text-white" },
  },
  {
    slug: "zapier",
    name: "Zapier",
    category: "crm",
    summary: "Trigger WhatsApp messages from thousands of apps.",
    status: "coming_soon",
    logo: { icon: Workflow, bg: "bg-orange-600", fg: "text-white" },
  },
  {
    slug: "webhooks",
    name: "Webhooks",
    category: "productivity",
    summary: "Get message and delivery events posted to your server.",
    status: "coming_soon",
    logo: { icon: Blocks, bg: "bg-indigo-600", fg: "text-white" },
  },
];

export const findApp = (slug: string) => CATALOG.find((a) => a.slug === slug);
