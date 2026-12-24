'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState, Suspense, FormEvent } from 'react'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Button } from '@/components/ui/Button'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { apiClient } from '@/lib/axios'
import { useUser } from '@/providers/userProvider'
import { notify } from '@/lib/toast'

const RESEND_COOLDOWN_SEC = 60

function EmailCodeLoginForm() {
  const searchParams = useSearchParams()
  const { refetchUser, refetchProfile } = useUser()

  const [email, setEmail] = useState(searchParams.get('email') ?? '')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(id)
  }, [cooldown])

  const sendCode = async () => {
    const target = email.trim()
    if (!/^\S+@\S+\.\S+$/.test(target)) {
      notify.error('Please enter a valid email')
      return
    }
    try {
      setLoading(true)
      setEmail(target)
      await apiClient().post('/auth/passwordlesslogin', { email: target })
      setOtpSent(true)
      setCooldown(RESEND_COOLDOWN_SEC)
      notify.success(`Code sent to ${target}`)
    } catch (err) {
      notify.error(err, 'Could not send the code')
    } finally {
      setLoading(false)
    }
  }

  const verifyCode = async () => {
    try {
      setLoading(true)
      const response = await apiClient().post('/auth/verifyOTP', { email, otp })
      localStorage.setItem('accessToken', response.data.result.accessToken)
      // UserProvider routes on to /kyc or /app once these resolve.
      await Promise.all([refetchUser(), refetchProfile()])
      notify.success('Logged in successfully')
    } catch (err) {
      notify.error(err, 'Invalid or expired code')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (otpSent) void verifyCode()
    else void sendCode()
  }

  return (
    <AuthLayout
      title="Log in with email code"
      panelTitle="Welcome back."
      panelSubtitle="No password needed. We'll email you a one-time code to sign in securely."
      panelTagline="AI-First WhatsApp Engagement Platform"
      heroImage="/auth/onboarding-3-hd.jpg"
      heroAlt="Smiling woman on a phone call"
    >
      <p className="text-small text-muted-foreground mt-2">
        {otpSent ? (
          <>
            Enter the 6-digit code we sent to{' '}
            <span className="font-medium text-foreground break-all">{email}</span>
          </>
        ) : (
          "Enter your email and we'll send you a one-time code."
        )}
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
        {!otpSent ? (
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
            />
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="otp">Verification code</Label>
              <button
                type="button"
                onClick={() => {
                  setOtpSent(false)
                  setOtp('')
                }}
                className="text-sm text-primary font-medium hover:underline"
              >
                Use a different email
              </button>
            </div>
            <Input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="Enter 6-digit code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="tracking-[0.3em] placeholder:tracking-normal"
              autoFocus
            />
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={loading}
          disabled={loading || (otpSent && otp.length !== 6)}
        >
          {otpSent
            ? loading ? 'Verifying...' : 'Log in'
            : loading ? 'Sending code...' : 'Send code'}
        </Button>

        {otpSent && (
          <p className="text-center text-sm text-muted-foreground">
            Didn&apos;t get it?{' '}
            <button
              type="button"
              onClick={() => void sendCode()}
              disabled={loading || cooldown > 0}
              className="font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
            </button>
          </p>
        )}
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Prefer your password?{' '}
        <Link href="/auth/login" className="text-primary font-medium hover:underline">
          Log in with password
        </Link>
      </p>
    </AuthLayout>
  )
}

export default function EmailCodeLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <EmailCodeLoginForm />
    </Suspense>
  )
}
