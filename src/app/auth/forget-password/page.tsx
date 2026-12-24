'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useState, Suspense } from 'react'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Label } from '@/components/ui/Label'
import { Button } from '@/components/ui/Button'
import { apiClient } from '@/lib/axios'
import { notify } from '@/lib/toast'

function ForgetPasswordForm() {
    const router = useRouter()
    const searchParams = useSearchParams()

    const email = searchParams.get('email')
    const [otp, setOtp] = useState('')
    const [loading, setLoading] = useState(false)
    const [otpSent, setOtpSent] = useState(false)
    const [Email, setEmail] = useState(email ?? "")
    const [Password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")

    const sendOtp = async () => {
        try {
            setLoading(true)
            const target = (email ?? Email).trim()
            if (!target) {
                notify.error('Please enter your email')
                return
            }
            setEmail(target)
            await apiClient().post('/auth/forgetPassword', { email: target })
            setOtpSent(true)
            notify.success('OTP sent to your email')
        } catch (err) {
            notify.error(err, 'Could not send reset OTP')
        } finally {
            setLoading(false)
        }
    }

    const verifyOtp = async () => {
        try {
            if (Password.length < 8) {
                notify.error("Password must be at least 8 characters")
                return
            }
            if (Password !== confirmPassword) {
                notify.error("Passwords do not match")
                return
            }

            setLoading(true)

            await apiClient().post('/auth/resetPassword', {
                email: Email,
                otp,
                password: Password
            })
            notify.success('Password reset successfully. Please log in.')
            router.push('/auth/login')
        } catch (err) {
            notify.error(err, 'Could not reset password')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="max-w-md w-full border rounded-xl p-8 space-y-6">
                <div className="text-center">
                    <h1 className="text-2xl font-semibold">Enter your email</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        We'll send an OTP to your email
                    </p>
                </div>

                <div className="space-y-1">
                    <Label>Email</Label>
                    <Input value={Email} onChange={(e) => setEmail(e.target.value)}
                        disabled={!!email} />
                </div>

                {/* Send OTP */}
                {!otpSent && (
                    <Button
                        className="w-full"
                        onClick={sendOtp}
                        disabled={loading}
                    >
                        {loading ? 'Sending OTP...' : 'Send OTP'}
                    </Button>
                )}

                {/* OTP Input */}
                {otpSent && (
                    <>
                        <div className="space-y-1">
                            <Label>Enter OTP</Label>
                            <Input
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="6-digit OTP"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label>New Password</Label>
                            <PasswordInput
                                autoComplete="new-password"
                                value={Password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter new password"
                            />
                        </div>

                        <div className="space-y-1">
                            <Label>Confirm Password</Label>
                            <PasswordInput
                                autoComplete="new-password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                            />
                        </div>

                        <Button
                            className="w-full"
                            onClick={verifyOtp}
                            disabled={loading || otp.length !== 6}
                        >
                            {loading ? 'Verifying...' : 'Verify OTP'}
                        </Button>
                    </>
                )}
            </div>
        </div>
    )
}

export default function VerifyEmail() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <ForgetPasswordForm />
        </Suspense>
    )
}
