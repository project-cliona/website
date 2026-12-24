"use client";

import { ReactNode } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Globe,
  Lightbulb,
  Phone,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { PageHeading } from "@/components/ui/PageHeading";
import { Button } from "@/components/ui/Button";
import { ConnectWabaCard } from "@/components/whatsapp/ConnectWabaCard";
import { ScheduleMeetingButton } from "@/components/whatsapp/ScheduleMeetingButton";
import { useWaba } from "@/providers/wabaProvider";
import { cn } from "@/lib/utils";

// ─── Content ────────────────────────────────────────────────────────────────
// What a customer sees from the dashboard through Meta's Embedded Signup popup
// (config in lib/facebook-sdk.ts). Screens are drawn as simple mock-ups rather
// than screenshots so they don't go stale when Meta restyles its window.

interface MockField {
  label: string;
  value?: string;
  /** Render as a pick-list row instead of a text field. */
  choice?: boolean;
  selected?: boolean;
}

interface ScreenMock {
  /** Shown in the fake address bar. */
  where: "squalto" | "meta";
  heading: string;
  text?: string;
  fields?: MockField[];
  button: string;
}

interface Step {
  id: string;
  title: string;
  where: "In Squalto" | "In Meta's window";
  body: ReactNode;
  tip?: ReactNode;
  warning?: ReactNode;
  screen: ScreenMock;
}

const PREREQUISITES = [
  {
    icon: UserCog,
    title: "A Facebook account with admin access",
    text: "You'll log in to Meta with it. To use an existing business portfolio (Business Manager), you must be an admin of it.",
  },
  {
    icon: Phone,
    title: "A phone number for WhatsApp",
    text: "Not currently registered on WhatsApp or the WhatsApp Business app, and able to receive an SMS or a voice call for the code.",
  },
  {
    icon: Globe,
    title: "Your business website",
    text: "Meta asks for it when you create a business portfolio, and it helps your display name and business verification get approved.",
  },
  {
    icon: Building2,
    title: "Basic business details",
    text: "Legal business name, business email, country and the category your business belongs to.",
  },
];

const STEPS: Step[] = [
  {
    id: "open-dashboard",
    title: "Open your dashboard and click Connect WhatsApp",
    where: "In Squalto",
    body: (
      <p>
        After you sign in, the dashboard shows a <b>Connect your WhatsApp Business Account</b> banner
        while no account is connected. Click <b>Connect WhatsApp</b>.
      </p>
    ),
    tip: (
      <>
        Allow pop-ups for this site. Meta's signup opens in a separate window, and some browsers block
        it silently.
      </>
    ),
    screen: {
      where: "squalto",
      heading: "Connect your WhatsApp Business Account",
      text: "Connect an account to start sending campaigns, managing templates and tracking delivery reports.",
      button: "Connect WhatsApp",
    },
  },
  {
    id: "facebook-login",
    title: "Log in with Facebook",
    where: "In Meta's window",
    body: (
      <p>
        A Meta window opens. Log in with the Facebook account that is (or will be) the admin of your
        business. If you're already logged in, Meta asks you to <b>Continue as</b> your name.
      </p>
    ),
    screen: {
      where: "meta",
      heading: "Log in to Facebook",
      fields: [{ label: "Email or phone number" }, { label: "Password" }],
      button: "Log in",
    },
  },
  {
    id: "get-started",
    title: "Review what you're sharing and click Get started",
    where: "In Meta's window",
    body: (
      <p>
        Meta lists what Squalto will be able to do: manage your WhatsApp Business account and send
        messages on your behalf. Read it and click <b>Get started</b>.
      </p>
    ),
    screen: {
      where: "meta",
      heading: "Connect your account to Squalto",
      text: "Squalto will be able to manage your WhatsApp Business account, message templates and phone numbers.",
      button: "Get started",
    },
  },
  {
    id: "business-portfolio",
    title: "Choose or create your business portfolio",
    where: "In Meta's window",
    body: (
      <>
        <p>
          Pick the business portfolio (formerly Business Manager) your WhatsApp account should belong
          to. If you don't have one, choose <b>Create a business portfolio</b> and fill in:
        </p>
        <ul>
          <li>
            <b>Business name</b>: your legal business name, as on your registration documents.
          </li>
          <li>
            <b>Business email</b> and <b>website</b>.
          </li>
          <li>
            <b>Country</b> where the business is registered.
          </li>
        </ul>
      </>
    ),
    warning: (
      <>
        Don't see your portfolio in the list? You need <b>admin</b> access to it. Ask an existing admin
        to add you in Meta Business Settings, then start again.
      </>
    ),
    screen: {
      where: "meta",
      heading: "Select a business portfolio",
      fields: [
        { label: "Acme Retail Pvt. Ltd.", choice: true, selected: true },
        { label: "Create a business portfolio", choice: true },
      ],
      button: "Next",
    },
  },
  {
    id: "whatsapp-account",
    title: "Choose or create a WhatsApp Business account",
    where: "In Meta's window",
    body: (
      <p>
        Select an existing WhatsApp Business account in that portfolio, or choose{" "}
        <b>Create a WhatsApp Business account</b>. Most new customers create a new one. The account name
        here is internal: your customers won't see it.
      </p>
    ),
    screen: {
      where: "meta",
      heading: "Choose a WhatsApp Business account",
      fields: [
        { label: "Create a WhatsApp Business account", choice: true, selected: true },
        { label: "Acme Support (existing)", choice: true },
      ],
      button: "Next",
    },
  },
  {
    id: "business-profile",
    title: "Set up your WhatsApp Business profile",
    where: "In Meta's window",
    body: (
      <>
        <p>This is what customers see when you message them:</p>
        <ul>
          <li>
            <b>Display name</b>: the name shown in WhatsApp chats. It must clearly relate to your
            business (for example your brand name), not be a generic word or a person's name.
          </li>
          <li>
            <b>Category</b>: the industry closest to what you do.
          </li>
          <li>
            <b>Description</b> (optional): a short line about your business.
          </li>
        </ul>
      </>
    ),
    tip: (
      <>
        Meta reviews the display name. Use the same name as on your website and business documents to
        get it approved faster.
      </>
    ),
    screen: {
      where: "meta",
      heading: "Create a WhatsApp Business profile",
      fields: [
        { label: "WhatsApp Business display name", value: "Acme Retail" },
        { label: "Category", value: "Shopping & retail" },
      ],
      button: "Next",
    },
  },
  {
    id: "phone-number",
    title: "Add your phone number",
    where: "In Meta's window",
    body: (
      <p>
        Choose <b>Add a new phone number</b>, enter the number with its country code, and pick how to get
        the verification code: <b>Text message</b> or <b>Phone call</b>. Click <b>Next</b>.
      </p>
    ),
    warning: (
      <>
        If the number is already used on the WhatsApp or WhatsApp Business app, Meta won't accept it.
        Delete that WhatsApp account from the app first (Settings → Account → Delete account), or use
        a different number.
      </>
    ),
    screen: {
      where: "meta",
      heading: "Add a phone number for WhatsApp",
      fields: [
        { label: "Phone number", value: "+91 98765 43210" },
        { label: "Text message", choice: true, selected: true },
        { label: "Phone call", choice: true },
      ],
      button: "Next",
    },
  },
  {
    id: "verify-number",
    title: "Enter the verification code",
    where: "In Meta's window",
    body: (
      <p>
        Type the 6-digit code you received by SMS or call and click <b>Next</b>. Didn't get it? Wait a
        minute, then resend or switch to a phone call.
      </p>
    ),
    screen: {
      where: "meta",
      heading: "Verify your phone number",
      text: "Enter the code sent to +91 98765 43210",
      fields: [{ label: "Verification code", value: "• • • • • •" }],
      button: "Next",
    },
  },
  {
    id: "confirm",
    title: "Review and finish",
    where: "In Meta's window",
    body: (
      <p>
        Meta shows a summary of the business portfolio, WhatsApp account and number you're connecting,
        with the permissions Squalto needs. Click <b>Confirm</b> (or <b>Finish</b>). The window closes by
        itself.
      </p>
    ),
    tip: <>Keep the Squalto tab open until the Meta window closes, so we can finish the connection.</>,
    screen: {
      where: "meta",
      heading: "You're all set to connect",
      text: "Acme Retail Pvt. Ltd. · Acme Retail · +91 98765 43210",
      button: "Confirm",
    },
  },
  {
    id: "connected",
    title: "You're connected",
    where: "In Squalto",
    body: (
      <>
        <p>
          Back in Squalto you'll see <b>WhatsApp account connected</b>, and the dashboard switches to your
          account's stats. From here you can:
        </p>
        <ul>
          <li>
            <Link href="/app/whatsapp/templates" className="font-medium text-primary hover:underline">
              Create a message template
            </Link>{" "}
            (Meta approves most within minutes).
          </li>
          <li>
            <Link href="/app/whatsapp/contacts" className="font-medium text-primary hover:underline">
              Import your contacts
            </Link>
            .
          </li>
          <li>
            <Link href="/app/whatsapp/sendMessage" className="font-medium text-primary hover:underline">
              Send your first campaign
            </Link>
            .
          </li>
        </ul>
      </>
    ),
    tip: (
      <>
        Your display name can take a few hours to be approved. You can still set up templates and
        contacts meanwhile.
      </>
    ),
    screen: {
      where: "squalto",
      heading: "WhatsApp account connected",
      text: "Acme Retail · +91 98765 43210 · Connected",
      button: "New Campaign",
    },
  },
];

const FAQS: { q: string; a: ReactNode }[] = [
  {
    q: "The Meta window didn't open, or closed straight away.",
    a: "Your browser most likely blocked the pop-up. Allow pop-ups for this site (look for the icon at the right of the address bar) and click Connect WhatsApp again.",
  },
  {
    q: "Can I use a number that's on the WhatsApp Business app today?",
    a: "Not as-is. A number can be on the app or on the API, not both. Back up your chats, delete the WhatsApp account from the app, then use the number here. Or use a fresh number.",
  },
  {
    q: "My display name was rejected.",
    a: "Meta rejects names that don't clearly match the business, or that are generic words. Use your brand name exactly as on your website, then edit it from your WhatsApp account settings in Meta Business Manager.",
  },
  {
    q: "Do I need to verify my business?",
    a: "Not to connect. Unverified businesses can still message, with lower daily limits. Verifying your business in Meta Business Settings raises those limits and is needed for the green tick. If Start verification is greyed out, finish filling in your business info there first.",
  },
  {
    q: "Is every business allowed on WhatsApp?",
    a: "No. Meta's WhatsApp Business and Commerce policies don't allow some industries (for example alcohol, tobacco, gambling and certain supplements). Check those policies if you're unsure.",
  },
];

// ─── Presentation ───────────────────────────────────────────────────────────

function Screen({ screen }: { screen: ScreenMock }) {
  const isMeta = screen.where === "meta";
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background shadow-e1" aria-hidden>
      <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-3 py-2">
        <span className="flex gap-1">
          <span className="h-2 w-2 rounded-full bg-red-300" />
          <span className="h-2 w-2 rounded-full bg-amber-300" />
          <span className="h-2 w-2 rounded-full bg-emerald-300" />
        </span>
        <span className="ml-1 truncate rounded bg-background px-2 py-0.5 text-[11px] text-muted-foreground">
          {isMeta ? "facebook.com" : "Squalto dashboard"}
        </span>
      </div>
      <div className="space-y-3 p-4">
        <p className={cn("text-sm font-semibold", isMeta ? "text-[#1c2b33]" : "text-foreground")}>
          {screen.heading}
        </p>
        {screen.text && <p className="text-xs text-muted-foreground">{screen.text}</p>}
        {screen.fields?.map((f) =>
          f.choice ? (
            <div
              key={f.label}
              className={cn(
                "flex items-center gap-2 rounded-md border px-3 py-2 text-xs",
                f.selected ? "border-[#0866ff] bg-[#0866ff]/5 text-foreground" : "border-border text-muted-foreground"
              )}
            >
              <span
                className={cn(
                  "h-3 w-3 shrink-0 rounded-full border",
                  f.selected ? "border-[4px] border-[#0866ff]" : "border-gray-300"
                )}
              />
              {f.label}
            </div>
          ) : (
            <div key={f.label}>
              <p className="mb-1 text-[11px] text-muted-foreground">{f.label}</p>
              <div className="h-8 rounded-md border border-border px-2.5 text-xs leading-8 text-foreground">
                {f.value ?? ""}
              </div>
            </div>
          )
        )}
        <div className="flex justify-end pt-1">
          <span
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium text-white",
              isMeta ? "bg-[#0866ff]" : "bg-primary"
            )}
          >
            {screen.button}
          </span>
        </div>
      </div>
    </div>
  );
}

function Callout({ tone, children }: { tone: "tip" | "warning"; children: ReactNode }) {
  const Icon = tone === "tip" ? Lightbulb : AlertTriangle;
  return (
    <div
      className={cn(
        "flex gap-2.5 rounded-md border px-3 py-2.5 text-small",
        tone === "tip"
          ? "border-primary-200 bg-primary-50 text-primary-900"
          : "border-amber-200 bg-amber-50 text-amber-900"
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export default function WhatsappSetupGuidePage() {
  const { hasWaba } = useWaba();

  return (
    <div className="space-y-8">
      <div>
        <Button variant="ghost" size="sm" asChild className="-ml-2 mb-2">
          <Link href="/app">
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
        </Button>
        <PageHeading
          eyebrow="Setup guide"
          title="Connect your WhatsApp Business Account"
          subtitle="Every screen from your Squalto dashboard to a connected WhatsApp number, through Meta's signup window. It takes about 10 minutes."
          actions={<ScheduleMeetingButton label="Get help on a call" />}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* Contents */}
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-6 space-y-1 text-sm">
            <p className="mb-2 text-caption text-muted-foreground">On this page</p>
            <a href="#before-you-start" className="block rounded px-2 py-1 text-muted-foreground hover:bg-muted hover:text-foreground">
              Before you start
            </a>
            {STEPS.map((s, i) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block rounded px-2 py-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {i + 1}. {s.title}
              </a>
            ))}
            <a href="#faq" className="block rounded px-2 py-1 text-muted-foreground hover:bg-muted hover:text-foreground">
              FAQ & troubleshooting
            </a>
          </div>
        </nav>

        <article className="min-w-0 space-y-10">
          {/* Prerequisites */}
          <section id="before-you-start" className="scroll-mt-6">
            <h2 className="text-h2 text-foreground">Before you start</h2>
            <p className="mt-1 text-small text-muted-foreground">Have these ready so you can finish in one go.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {PREREQUISITES.map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-3 rounded-lg border border-border bg-card p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary-50 text-primary-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{title}</p>
                    <p className="mt-0.5 text-small text-muted-foreground">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Steps */}
          <ol className="space-y-6">
            {STEPS.map((step, i) => (
              <li
                key={step.id}
                id={step.id}
                className="scroll-mt-6 rounded-lg border border-border bg-card p-5 md:p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-caption text-muted-foreground">{step.where}</p>
                    <h3 className="text-h3 text-foreground">{step.title}</h3>
                  </div>
                </div>
                <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_280px]">
                  <div className="space-y-3 text-body text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
                    {step.body}
                    {step.tip && <Callout tone="tip">{step.tip}</Callout>}
                    {step.warning && <Callout tone="warning">{step.warning}</Callout>}
                  </div>
                  <Screen screen={step.screen} />
                </div>
              </li>
            ))}
          </ol>

          {/* FAQ */}
          <section id="faq" className="scroll-mt-6">
            <h2 className="text-h2 text-foreground">FAQ & troubleshooting</h2>
            <div className="mt-4 divide-y divide-border rounded-lg border border-border bg-card">
              {FAQS.map(({ q, a }) => (
                <details key={q} className="group px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-foreground">
                    {q}
                    <span className="text-muted-foreground transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 text-small text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* Next action */}
          <section className="rounded-lg border border-primary-200 bg-primary-50 p-6">
            {hasWaba ? (
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold text-foreground">Your WhatsApp account is connected.</p>
                  <p className="mt-0.5 text-small text-muted-foreground">
                    Head to the{" "}
                    <Link href="/app" className="font-medium text-primary hover:underline">
                      dashboard
                    </Link>{" "}
                    to send your first campaign.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary-600" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Ready to connect?</p>
                    <p className="mt-0.5 text-small text-muted-foreground">
                      Stuck on a step? Book a quick call and we'll set it up with you.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ScheduleMeetingButton />
                  <ConnectWabaCard variant="compact" />
                </div>
              </div>
            )}
          </section>
        </article>
      </div>
    </div>
  );
}
