'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { authClient } from '@/lib/auth/client';

export default function LoginPage() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [message, setMessage] = useState('');
  const [working, setWorking] = useState(false);
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState<string | null>(null);
  useEffect(() => {
    if (!profilePicture) {
      setProfilePicturePreview(null);
      return;
    }
    const previewUrl = URL.createObjectURL(profilePicture);
    setProfilePicturePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [profilePicture]);
  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWorking(true);
    setMessage('');
    const formData = new FormData(event.currentTarget);
    try {
      if (verificationPending) {
        const result = await authClient.emailOtp.verifyEmail({
          email: pendingEmail,
          otp: String(formData.get('otp') ?? '').trim(),
        });
        if (result.error) throw new Error(result.error.message || 'That code could not be verified.');
        window.location.assign('/');
        return;
      }

      const email = String(formData.get('email') ?? '').trim();
      const password = String(formData.get('password') ?? '');
      if (isRegistering) {
        const result = await authClient.signUp.email({
          name: String(formData.get('name') ?? '').trim(),
          email,
          password,
        });
        if (result.error) throw new Error(result.error.message || 'Account registration failed.');
        setPendingEmail(email);
        setVerificationPending(true);
        setMessage(`We sent a six-digit code to ${email}.`);
      } else {
        const result = await authClient.signIn.email({ email, password });
        if (result.error) throw new Error(result.error.message || 'Sign-in failed.');
        window.location.assign('/');
        return;
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    } finally {
      setWorking(false);
    }
  }
  async function resendCode() {
    setWorking(true);
    setMessage('');
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({ email: pendingEmail, type: 'email-verification' });
      if (result.error) throw new Error(result.error.message || 'Could not resend the code.');
      setMessage(`A new code was sent to ${pendingEmail}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not resend the code. Please try again.');
    } finally {
      setWorking(false);
    }
  }
  return (
    <main className="login-page">
      <div className="login-backdrop" aria-hidden="true" />
      <section className="login-card glass-panel">
        <Image src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} className="login-logo" priority />
        <h1>{verificationPending ? 'Verify your email' : isRegistering ? 'Create your account' : 'Welcome back'}</h1>
        <p>{verificationPending ? `Enter the code we sent to ${pendingEmail}.` : isRegistering ? 'Start planning your next chapter.' : 'Sign in to continue your journey.'}</p>
        <form onSubmit={submitForm} onChange={() => setMessage('')}>
          {verificationPending ? <label><span>Verification code</span><div><Mail size={18} /><input name="otp" type="text" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="Enter 6-digit code" /></div></label> : <>
          {isRegistering && <>
            <label><span>Name</span><div><UserRound size={18} /><input name="name" type="text" required placeholder="Your name" autoComplete="name" /></div></label>
            <label className="login-picture-label"><span>Profile picture <small>(optional)</small></span><div className="login-picture-field"><UserRound size={18} /><input type="file" accept="image/*" aria-label="Choose a profile picture" onChange={(event) => setProfilePicture(event.target.files?.[0] ?? null)} /></div>{profilePicturePreview && <span className="login-picture-preview"><Image src={profilePicturePreview} alt="Selected profile picture preview" width={56} height={56} unoptimized /><span>Selected photo</span></span>}</label>
          </>}
          <label><span>Email</span><div><Mail size={18} /><input name="email" type="email" required placeholder="you@example.com" autoComplete="email" defaultValue={pendingEmail || undefined} /></div></label>
          <label><span>Password</span><div><LockKeyhole size={18} /><input name="password" type="password" required minLength={8} placeholder={isRegistering ? 'At least 8 characters' : 'Enter your password'} autoComplete={isRegistering ? 'new-password' : 'current-password'} /></div></label>
          </>}
          <button className="primary-button" type="submit" disabled={working}>{working ? 'Please wait…' : verificationPending ? 'Verify email' : isRegistering ? 'Create account' : 'Sign in'}<ArrowRight size={18} /></button>
          {message && <small className="login-message" role="status">{message}</small>}
        </form>
        {verificationPending ? <p className="login-switch">Didn’t get the code? <button type="button" disabled={working} onClick={resendCode}>Resend code</button><br /><button type="button" onClick={() => { setVerificationPending(false); setMessage(''); }}>Change email</button></p> : <p className="login-switch">
          {isRegistering ? 'Already have an account?' : 'New to PlanIT?'}{' '}
          <button type="button" onClick={() => { setIsRegistering(!isRegistering); setMessage(''); }}>
            {isRegistering ? 'Sign in' : 'Create an account'}
          </button>
        </p>}
        <Link href="/" className="login-back">Back to planner</Link>
      </section>
    </main>
  );
}
