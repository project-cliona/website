'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowLeftRight,
  Check,
  Clock,
  Eye,
  Lock,
  Search,
  MessageCircle,
  PencilLine,
  Send,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal, ModalBody, ModalHeader } from '@/components/ui/Modal'
import { useUser } from '@/providers/userProvider'
import { useConnectWaba } from '@/hooks/useConnectWaba'
import { decideConsent, fetchConsentRequest, type ConsentAccount, type McpScope } from '@/lib/api/integrations'
import { rememberReturnTo } from '@/lib/returnTo'
import { notify } from '@/lib/toast'
import { cn } from '@/lib/utils'

const SCOPES: {
  scope: McpScope
  icon: typeof Eye
  title: string
  detail: string
  defaultOn: boolean
  required?: boolean
}[] = [
  {
    scope: 'whatsapp:read',
    icon: Eye,
    title: 'View your workspace',
    detail: 'Templates, campaigns, contacts, chats and delivery reports',
    defaultOn: true,
    required: true,
  },
  {
    scope: 'whatsapp:write',
    icon: PencilLine,
    title: 'Edit contacts, lists and templates',
    detail: 'New templates still go to Meta for review',
    defaultOn: true,
  },
  {
    scope: 'whatsapp:send',
    icon: Send,
    title: 'Send messages and campaigns',
    detail: 'Send templates and launch campaigns from chat',
    defaultOn: false,
  },
]

/** Plain-language list for the summary line, e.g. "view, edit and send". */
const VERBS: Record<McpScope, string> = {
  'whatsapp:read': 'view',
  'whatsapp:write': 'edit',
  'whatsapp:send': 'send',
}

const joinWords = (words: string[]) =>
  words.length <= 1 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`

const initials = (email: string) => email.slice(0, 2).toUpperCase()

/** An accessible on/off switch (role="switch"). */
function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        checked ? 'bg-primary-600' : 'bg-slate-300',
      )}
    >
      <span
        className={cn(
          'inline-block h-5 w-5 rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-[22px]' : 'translate-x-0.5',
        )}
      />
    </button>
  )
}

/** Number, tags and business name for one WhatsApp account. */
function NumberDetails({ account, isDefault }: { account: ConsentAccount; isDefault: boolean }) {
  return (
    <>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
        <MessageCircle className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-medium text-foreground">{account.phoneNumber ?? account.wabaId}</span>
          {isDefault && (
            <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-medium text-primary-700">
              Default
            </span>
          )}
          {!account.sendable && (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
              Can&apos;t send right now
            </span>
          )}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {account.businessName ?? 'WhatsApp Business number'}
        </span>
      </span>
    </>
  )
}

function ConsentForm() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const requestId = searchParams.get('request') ?? ''
  const { user, userAuthLoading, logout } = useUser()

  const [granted, setGranted] = useState<Set<McpScope> | null>(null)
  const [wabaId, setWabaId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState<'allow' | 'deny' | null>(null)
  const [numberDialogOpen, setNumberDialogOpen] = useState(false)
  const [numberQuery, setNumberQuery] = useState('')

  const here = `${pathname}?${searchParams.toString()}`

  // Signed out: log in (or sign up) first, then come straight back here.
  useEffect(() => {
    if (userAuthLoading || user) return
    rememberReturnTo(here)
    router.replace('/auth/login')
  }, [user, userAuthLoading, here, router])

  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ['oauth-consent', requestId],
    queryFn: () => fetchConsentRequest(requestId),
    enabled: !!user && !!requestId,
    retry: false,
  })

  const { connect, isConnecting, error: connectError } = useConnectWaba({
    onConnected: (id) => {
      setWabaId(id)
      void refetch()
    },
  })

  const offered = useMemo(() => SCOPES.filter((s) => data?.scopes.includes(s.scope)), [data])
  const selected = granted ?? new Set(offered.filter((s) => s.defaultOn).map((s) => s.scope))
  const chosenWaba = wabaId ?? data?.defaultWabaId ?? null
  const chosenAccount = data?.accounts.find((a) => a.wabaId === chosenWaba)
  const appName = data?.appName ?? 'This app'
  const sendOn = selected.has('whatsapp:send')
  const showDefault = (id: string) => id === data?.defaultWabaId && (data?.accounts.length ?? 0) > 1
  const filteredAccounts = useMemo(() => {
    const q = numberQuery.trim().toLowerCase()
    const all = data?.accounts ?? []
    if (!q) return all
    return all.filter(
      (a) => a.phoneNumber?.toLowerCase().includes(q) || a.businessName?.toLowerCase().includes(q),
    )
  }, [data, numberQuery])

  const toggle = (scope: McpScope, on: boolean) => {
    const next = new Set(selected)
    if (on) next.add(scope)
    else next.delete(scope)
    setGranted(next)
  }

  const decide = async (approve: boolean) => {
    try {
      setSubmitting(approve ? 'allow' : 'deny')
      const { redirectUrl } = await decideConsent({
        request: requestId,
        approve,
        scopes: approve ? [...selected] : undefined,
        wabaId: approve && data && data.accounts.length > 0 ? chosenWaba ?? undefined : undefined,
      })
      window.location.assign(redirectUrl)
    } catch (err) {
      notify.error(err, approve ? 'Could not connect' : 'Could not cancel')
      setSubmitting(null)
    }
  }

  const layout = (children: React.ReactNode, title: string) => (
    <AuthLayout
      title={title}
      panelTitle="Run WhatsApp from a chat."
      panelSubtitle="Ask how a campaign did, tidy up contacts or draft a template, without opening the dashboard. You stay in control of what it can do."
      panelTagline="AI-First WhatsApp Engagement Platform"
      heroImage="/auth/onboarding-3-hd.jpg"
      heroAlt="Smiling woman on a phone call"
    >
      {children}
    </AuthLayout>
  )

  if (!requestId) {
    return layout(
      <p className="mt-4 text-small text-muted-foreground">
        This page opens when you connect an app such as Claude to Squalto. Start again from that app.
      </p>,
      'Nothing to connect',
    )
  }

  if (userAuthLoading || !user || isLoading) {
    return layout(
      <div className="mt-8 space-y-3" aria-busy="true">
        <div className="h-16 animate-pulse rounded-xl bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
        <div className="h-24 animate-pulse rounded-xl bg-muted" />
      </div>,
      'Getting things ready',
    )
  }

  if (error || !data) {
    return layout(
      <div className="mt-6 rounded-xl border border-border bg-muted/40 p-5">
        <div className="flex items-start gap-3">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium text-foreground">This link has expired</p>
            <p className="mt-1 text-small text-muted-foreground">
              Connection links last 10 minutes and work once. Go back to the app and click{' '}
              <span className="font-medium text-foreground">Connect</span> again.
            </p>
          </div>
        </div>
      </div>,
      'Link expired',
    )
  }

  const summary = joinWords(SCOPES.filter((s) => selected.has(s.scope)).map((s) => VERBS[s.scope]))

  return layout(
    <>
      {/* Who is connecting to what */}
      <div className="mt-5 flex items-center gap-3" aria-hidden="true">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#d97757]/10 text-[#c2410c] ring-1 ring-[#d97757]/20">
          <Sparkles className="h-5 w-5" />
        </span>
        <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG */}
        <img src="/logo-mark.svg" alt="" className="h-11 w-11 rounded-xl ring-1 ring-primary-700/20" />
      </div>
      <p className="mt-3 text-small text-muted-foreground">
        Choose what <span className="font-medium text-foreground">{appName}</span> can do and which
        number it uses. You&apos;ll head back to{' '}
        <span className="font-medium text-foreground">{data.redirectHost}</span> when you&apos;re done.
      </p>

      {/* Account */}
      <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-50 text-xs font-semibold text-primary-700">
            {initials(user.email)}
          </span>
          <span className="min-w-0">
            <span className="block text-xs text-muted-foreground">Signed in as</span>
            <span className="block truncate text-sm font-medium text-foreground">{user.email}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            rememberReturnTo(here)
            void logout()
          }}
          className="shrink-0 text-sm font-medium text-primary hover:underline"
        >
          Switch account
        </button>
      </div>

      {/* Permissions */}
      <section className="mt-7" aria-labelledby="perm-heading">
        <h2 id="perm-heading" className="text-sm font-semibold text-foreground">
          What can {appName} do?
        </h2>
        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border">
          {offered.map(({ scope, icon: Icon, title, detail, required }) => {
            const on = selected.has(scope)
            return (
              <li key={scope} className="flex items-center gap-3 px-4 py-3.5">
                <span
                  className={cn(
                    'grid h-9 w-9 shrink-0 place-items-center rounded-lg transition-colors',
                    on ? 'bg-primary-50 text-primary-600' : 'bg-muted text-muted-foreground',
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">{title}</span>
                  <span className="block text-xs text-muted-foreground">{detail}</span>
                </span>
                {required ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    <Lock className="h-3 w-3" />
                    Always on
                  </span>
                ) : (
                  <Toggle checked={on} onChange={(v) => toggle(scope, v)} label={title} />
                )}
              </li>
            )
          })}
        </ul>
        {sendOn && (
          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="text-xs leading-relaxed text-amber-900">
              Sending uses your credits and reaches real customers. Before any campaign, {appName} has to
              confirm the exact number of recipients, and you can stop a campaign from your dashboard.
            </p>
          </div>
        )}
      </section>

      {/* WhatsApp number */}
      <section className="mt-7" aria-labelledby="number-heading">
        <h2 id="number-heading" className="text-sm font-semibold text-foreground">
          Which WhatsApp number should {appName} use?
        </h2>
        {data.accounts.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-border p-4">
            <p className="text-sm font-medium text-foreground">No WhatsApp number connected yet</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Connect one now, or skip this. Contacts and lists work in the meantime, and {appName} will
              use your first number automatically.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              loading={isConnecting}
              onClick={() => void connect()}
            >
              Connect WhatsApp
            </Button>
            {connectError && <p className="mt-2 text-xs text-destructive">{connectError}</p>}
          </div>
        ) : (
          <>
            {chosenAccount && (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-border px-4 py-3">
                <NumberDetails account={chosenAccount} isDefault={showDefault(chosenAccount.wabaId)} />
                {data.accounts.length > 1 && (
                  <Button type="button" variant="outline" size="sm" onClick={() => setNumberDialogOpen(true)}>
                    Change
                  </Button>
                )}
              </div>
            )}
            {data.accounts.length > 1 && (
              <p className="mt-2 text-xs text-muted-foreground">
                {appName} works with one number. You have {data.accounts.length}; pick another with{' '}
                <span className="font-medium text-foreground">Change</span>.
              </p>
            )}
          </>
        )}
      </section>

      {/* Summary + actions */}
      <div className="mt-7 rounded-xl bg-muted/50 px-4 py-3 text-sm text-foreground">
        <span className="font-medium">{appName}</span> can {summary}
        {chosenAccount ? (
          <>
            {' '}
            using{' '}
            <span className="whitespace-nowrap font-medium">{chosenAccount.phoneNumber ?? chosenAccount.wabaId}</span>.
          </>
        ) : (
          '.'
        )}
        {sendOn && chosenAccount && !chosenAccount.sendable && (
          <span className="mt-1 block text-xs text-amber-700">
            This number can&apos;t send right now. Fix it in your dashboard first.
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={!!submitting}
          loading={submitting === 'deny'}
          onClick={() => void decide(false)}
        >
          Cancel
        </Button>
        <Button
          type="button"
          size="lg"
          disabled={!!submitting || (data.accounts.length > 0 && !chosenWaba)}
          loading={submitting === 'allow'}
          onClick={() => void decide(true)}
        >
          Allow access
        </Button>
      </div>

      <p className="mt-5 flex items-start justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <ShieldCheck className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-600" />
        <span>
          {appName} never sees your Squalto password. Disconnect any time from{' '}
          <span className="font-medium text-foreground">Integrations</span>.
        </span>
      </p>

      <Modal isOpen={numberDialogOpen} onClose={() => setNumberDialogOpen(false)} size="md">
        <ModalHeader
          title="Choose a WhatsApp number"
          description={`${appName} will only read from and send with the number you pick.`}
        />
        <ModalBody className="space-y-3">
          {data.accounts.length > 5 && (
            <Input
              leadingIcon={Search}
              placeholder="Search by number or business name"
              value={numberQuery}
              onChange={(e) => setNumberQuery(e.target.value)}
              autoFocus
            />
          )}
          <div className="max-h-[50vh] space-y-2 overflow-y-auto pr-1" role="radiogroup" aria-label="WhatsApp number">
            {filteredAccounts.map((account) => {
              const active = account.wabaId === chosenWaba
              return (
                <button
                  key={account.wabaId}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setWabaId(account.wabaId)
                    setNumberDialogOpen(false)
                    setNumberQuery('')
                  }}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all',
                    active
                      ? 'border-primary-400 bg-primary-50/50 ring-2 ring-primary-100'
                      : 'border-border hover:border-primary-200 hover:bg-muted/40',
                  )}
                >
                  <NumberDetails account={account} isDefault={showDefault(account.wabaId)} />
                  <span
                    className={cn(
                      'grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors',
                      active ? 'border-primary-600 bg-primary-600 text-white' : 'border-input',
                    )}
                  >
                    {active && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                </button>
              )
            })}
            {filteredAccounts.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">No number matches &ldquo;{numberQuery}&rdquo;.</p>
            )}
          </div>
        </ModalBody>
      </Modal>
    </>,
    `${appName} wants to connect`,
  )
}

export default function ConsentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ConsentForm />
    </Suspense>
  )
}
