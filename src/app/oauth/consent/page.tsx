'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { Eye, PencilLine, Send, Smartphone, TriangleAlert } from 'lucide-react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/checkbox'
import { useUser } from '@/providers/userProvider'
import { useConnectWaba } from '@/hooks/useConnectWaba'
import { decideConsent, fetchConsentRequest, type McpScope } from '@/lib/api/integrations'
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
    detail: 'Templates, campaigns, contacts, conversations and delivery reports.',
    defaultOn: true,
    required: true,
  },
  {
    scope: 'whatsapp:write',
    icon: PencilLine,
    title: 'Edit contacts, lists and templates',
    detail: 'Create and update them. New templates still go to Meta for review.',
    defaultOn: true,
  },
  {
    scope: 'whatsapp:send',
    icon: Send,
    title: 'Send messages and launch campaigns',
    detail: 'Uses your credits and messages real customers. You can turn this on later by reconnecting.',
    defaultOn: false,
  },
]

function ConsentForm() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const requestId = searchParams.get('request') ?? ''
  const { user, userAuthLoading, logout } = useUser()

  const [granted, setGranted] = useState<Set<McpScope> | null>(null)
  const [wabaId, setWabaId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState<'allow' | 'deny' | null>(null)

  // Signed out: log in (or sign up) first, then come straight back here.
  useEffect(() => {
    if (userAuthLoading || user) return
    rememberReturnTo(`${pathname}?${searchParams.toString()}`)
    router.replace('/auth/login')
  }, [user, userAuthLoading, pathname, searchParams, router])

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

  const layout = (children: React.ReactNode, title = `Connect ${appName} to Squalto`) => (
    <AuthLayout
      title={title}
      panelTitle="Your workspace, right in your AI assistant."
      panelSubtitle="Ask about campaigns, tidy up contacts and draft templates by chat. You decide what it can do."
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
        This page is opened by an app you are connecting to Squalto. Start again from that app.
      </p>,
      'Nothing to connect',
    )
  }

  if (userAuthLoading || !user || isLoading) {
    return layout(<div className="mt-8 h-40 animate-pulse rounded-xl bg-muted" />, 'Connecting to Squalto')
  }

  if (error || !data) {
    return layout(
      <p className="mt-4 text-small text-muted-foreground">
        This connection request has expired or was already used. Go back to the app and click
        Connect again.
      </p>,
      'Request expired',
    )
  }

  return layout(
    <>
      <p className="mt-2 text-small text-muted-foreground">
        <span className="font-medium text-foreground">{appName}</span> wants to access your Squalto
        account. You&apos;ll go back to{' '}
        <span className="font-medium text-foreground">{data.redirectHost}</span> afterwards.
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Signed in as {user.email}.{' '}
        <button
          type="button"
          onClick={() => {
            rememberReturnTo(`${pathname}?${searchParams.toString()}`)
            void logout()
          }}
          className="font-medium text-primary hover:underline"
        >
          Not you?
        </button>
      </p>

      {/* Permissions */}
      <fieldset className="mt-6 space-y-2">
        <legend className="mb-2 text-sm font-semibold text-foreground">{appName} will be able to</legend>
        {offered.map(({ scope, icon: Icon, title, detail, required }) => {
          const on = selected.has(scope)
          const isSend = scope === 'whatsapp:send'
          return (
            <label
              key={scope}
              htmlFor={`scope-${scope}`}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors',
                on ? 'border-primary-200 bg-primary-50/60' : 'border-border',
                required && 'cursor-default',
              )}
            >
              <Checkbox
                id={`scope-${scope}`}
                checked={on}
                disabled={required}
                onCheckedChange={(checked) => toggle(scope, checked === true)}
                className="mt-0.5"
              />
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <Icon className="h-3.5 w-3.5 text-primary-600" />
                  {title}
                </span>
                <span className={cn('block text-xs', isSend ? 'text-amber-700' : 'text-muted-foreground')}>
                  {detail}
                </span>
              </span>
            </label>
          )
        })}
      </fieldset>

      {/* WhatsApp number */}
      <div className="mt-6">
        <p className="mb-2 text-sm font-semibold text-foreground">WhatsApp number</p>
        {data.accounts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-4">
            <p className="text-sm text-foreground">You haven&apos;t connected a WhatsApp number yet.</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Connect one now, or later: contacts and lists work in the meantime, and {appName} picks
              up your first number automatically.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              loading={isConnecting}
              onClick={() => void connect()}
            >
              <Smartphone className="h-4 w-4" />
              Connect WhatsApp
            </Button>
            {connectError && <p className="mt-2 text-xs text-destructive">{connectError}</p>}
          </div>
        ) : (
          <div className="space-y-2" role="radiogroup" aria-label="WhatsApp number">
            {data.accounts.map((account) => {
              const active = account.wabaId === chosenWaba
              return (
                <button
                  key={account.wabaId}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setWabaId(account.wabaId)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors',
                    active ? 'border-primary-300 bg-primary-50/60 ring-1 ring-primary-200' : 'border-border hover:bg-muted/50',
                  )}
                >
                  <span
                    className={cn(
                      'grid h-4 w-4 shrink-0 place-items-center rounded-full border',
                      active ? 'border-primary' : 'border-input',
                    )}
                  >
                    {active && <span className="h-2 w-2 rounded-full bg-primary" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-foreground">
                      {account.phoneNumber ?? account.wabaId}
                    </span>
                    {account.businessName && (
                      <span className="block text-xs text-muted-foreground">{account.businessName}</span>
                    )}
                  </span>
                </button>
              )
            })}
            {data.accounts.length > 1 && (
              <p className="text-xs text-muted-foreground">
                {appName} only works with the number you pick. Connect again to use another one.
              </p>
            )}
          </div>
        )}
        {selected.has('whatsapp:send') && chosenAccount && !chosenAccount.sendable && (
          <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-700">
            <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            This number can&apos;t send right now. Fix it in the Squalto dashboard before sending from {appName}.
          </p>
        )}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3">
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
      <p className="mt-4 text-center text-xs text-muted-foreground">
        You can disconnect {appName} any time from Integrations in your dashboard.
      </p>
    </>,
  )
}

export default function ConsentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ConsentForm />
    </Suspense>
  )
}
