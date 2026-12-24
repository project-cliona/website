'use client'

import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState, Suspense, FormEvent } from 'react'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Label } from '@/components/ui/Label'
import { Button } from '@/components/ui/Button'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { apiClient } from '@/lib/axios'
import { notify } from '@/lib/toast'

const RESEND_COOLDOWN_SEC = 60

function ForgetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [email, setEmail] = useState(searchParams.get('email') ?? '')
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [error, setError] = useState<string>()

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
      await apiClient().post('/auth/forgetPassword', { email: target })
      setOtpSent(true)
      setCooldown(RESEND_COOLDOWN_SEC)
      notify.success(`If an account exists for ${target}, a reset code is on its way`)
    } catch (err) {
      notify.error(err, 'Could not send reset code')
    } finally {
      setLoading(false)
    }
  }

  const resetPassword = async () => {
    if (otp.length !== 6) {
      setError('Enter the 6-digit code from your email')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    setError(undefined)

    try {
      setLoading(true)
      await apiClient().post('/auth/resetPassword', { email, otp, password })
      notify.success('Password reset successfully. Please log in.')
      router.push('/auth/login')
    } catch (err) {
      notify.error(err, 'Could not reset password')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (otpSent) void resetPassword()
    else void sendCode()
  }

  return (
    <AuthLayout
      title={otpSent ? 'Set a new password' : 'Forgot your password?'}
      panelTitle="Back in a minute."
      panelSubtitle="Reset your password with a one-time code and pick up right where you left off."
      panelTagline="AI-First WhatsApp Engagement Platform"
      heroImage="/auth/signup-model-hd.jpg"
      heroAlt="Smiling woman reading a message on her phone"
    >
      <p className="text-small text-muted-foreground mt-2">
        {otpSent ? (
          <>
            Enter the code we sent to{' '}
            <span className="font-medium text-foreground break-all">{email}</span> and choose a
            new password.
          </>
        ) : (
          "Enter your account email and we'll send you a reset code."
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
          <>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="otp">Reset code</Label>
                <button
                  type="button"
                  onClick={() => void sendCode()}
                  disabled={loading || cooldown > 0}
                  className="text-sm text-primary font-medium hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                </button>
              </div>
              <Input
                id="otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="Enter 6-digit code"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                  setError(undefined)
                }}
                className="tracking-[0.3em] placeholder:tracking-normal"
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">New password</Label>
              <PasswordInput
                id="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError(undefined)
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm new password</Label>
              <PasswordInput
                id="confirmPassword"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  setError(undefined)
                }}
              />
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}
          </>
        )}

        <Button type="submit" size="lg" className="w-full" loading={loading} disabled={loading}>
          {otpSent
            ? loading ? 'Resetting...' : 'Reset password'
            : loading ? 'Sending code...' : 'Send reset code'}
        </Button>

        {otpSent && (
          <p className="text-center text-sm text-muted-foreground">
            Wrong email?{' '}
            <button
              type="button"
              onClick={() => {
                setOtpSent(false)
                setOtp('')
                setError(undefined)
              }}
              className="font-medium text-primary hover:underline"
            >
              Use a different email
            </button>
          </p>
        )}
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Remembered it?{' '}
        <Link href="/auth/login" className="text-primary font-medium hover:underline">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  )
}

export default function ForgetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ForgetPasswordForm />
    </Suspense>
  )
}
