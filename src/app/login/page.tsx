'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Eye, EyeOff, Flag, ImagePlus, RotateCcw } from 'lucide-react';
import { authClient } from '@/lib/auth/client';

type AuthMode = 'signin' | 'register' | 'verify' | 'forgot' | 'reset';

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [working, setWorking] = useState(false);
  const { data: session, isPending: sessionPending } = authClient.useSession();

  useEffect(() => {
    if (session) window.location.replace('/');
  }, [session]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setWorking(true);
    setMessage('');
    try {
      const email = String(formData.get('email') ?? pendingEmail).trim();
      const password = String(formData.get('password') ?? '');

      if (mode === 'signin') {
        const result = await authClient.signIn.email({ email, password });
        if (result.error) throw new Error(result.error.message || 'Sign-in failed. Check your email and password.');
        window.location.replace('/');
        return;
      }
      if (mode === 'register') {
        const result = await authClient.signUp.email({
          name: String(formData.get('name') ?? '').trim(),
          email,
          password,
          ...(avatarPreview ? { image: avatarPreview } : {}),
        });
        if (result.error) throw new Error(result.error.message || 'Account registration failed.');
        setPendingEmail(email);
        setMode('verify');
        setMessage(`We sent a six-digit code to ${email}.`);
        return;
      }
      if (mode === 'verify') {
        const result = await authClient.emailOtp.verifyEmail({ email: pendingEmail, otp: String(formData.get('otp') ?? '').trim() });
        if (result.error) throw new Error(result.error.message || 'That code could not be verified.');
        window.location.replace('/');
        return;
      }
      if (mode === 'forgot') {
        const result = await authClient.emailOtp.requestPasswordReset({ email });
        if (result.error) throw new Error(result.error.message || 'Could not send a reset code.');
        setPendingEmail(email);
        setMode('reset');
        setMessage(`We sent a password reset code to ${email}.`);
        return;
      }
      const result = await authClient.emailOtp.resetPassword({
        email: pendingEmail,
        otp: String(formData.get('otp') ?? '').trim(),
        password,
      });
      if (result.error) throw new Error(result.error.message || 'Could not reset the password.');
      setMode('signin');
      setMessage('Password updated. Sign in with your new password.');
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
      const result = mode === 'verify'
        ? await authClient.emailOtp.sendVerificationOtp({ email: pendingEmail, type: 'email-verification' })
        : await authClient.emailOtp.requestPasswordReset({ email: pendingEmail });
      if (result.error) throw new Error(result.error.message || 'Could not resend the code.');
      setMessage(`A new code was sent to ${pendingEmail}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not resend the code. Please try again.');
    } finally {
      setWorking(false);
    }
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setShowPassword(false);
    setMessage('');
    setAvatarError('');
  }

  const showingCredentials = mode === 'signin' || mode === 'register';
  const heading = mode === 'signin' ? 'Welcome back'
    : mode === 'register' ? 'Create your planner'
      : mode === 'verify' ? 'Verify your email'
        : mode === 'forgot' ? 'Reset your password' : 'Choose a new password';
  const description = mode === 'signin' ? 'Sign in to sync your 2027 planner across devices.'
    : mode === 'register' ? 'Set up your personal 2027 Horizon space in seconds.'
      : mode === 'verify' ? `Enter the code we sent to ${pendingEmail}.`
        : mode === 'forgot' ? 'Enter your email and we’ll send you a reset code.'
          : `Enter the reset code sent to ${pendingEmail}, then choose a new password.`;

  return <main className="auth-page">
    <div className="auth-scenery" aria-hidden="true" />
    <div className="auth-shell">
      <section className="auth-welcome">
        <Link href="/login" className="auth-brand" aria-label="PlanIT sign in"><span className="auth-brand-mark"><Image src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></span></Link>
        <div className="auth-welcome-copy"><span className="auth-eyebrow">2027 PERSONAL ALMANAC</span><h1>Begin your<br />2027 trail.</h1><p>A calm space for morning pages, quarterly milestones, and daily habits.</p></div>
        <ul className="auth-benefits"><li><BookOpen size={18} />Daily morning &amp; evening journal</li><li><Flag size={18} />Q1–Q4 goals &amp; habit streaks</li><li><RotateCcw size={18} />Guided monthly resets</li></ul>
        <span className="auth-motto">Plan thoughtfully. Grow steadily.</span>
      </section>

      <section className="auth-panel glass-panel" aria-label="Account access">
        {showingCredentials ? <div className="auth-tabs" role="tablist" aria-label="Authentication mode"><button type="button" role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'active' : ''} onClick={() => switchMode('signin')}>Sign in</button><button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>Create account</button></div> : <button className="auth-step-back" type="button" onClick={() => switchMode(mode === 'reset' || mode === 'forgot' ? 'signin' : 'register')}>← Back</button>}

        <form className="auth-form" onSubmit={submit}>
          <header><h2>{heading}</h2><p>{description}</p></header>
          {mode === 'register' && <>
            <div className="auth-avatar-upload">
              <div className="auth-avatar-preview">{avatarPreview ? <Image src={avatarPreview} alt="Profile picture preview" width={48} height={48} unoptimized /> : <ImagePlus size={20} />}</div>
              <div className="auth-avatar-copy"><strong>Profile picture</strong><span>Optional · JPG or PNG up to 5 MB</span></div>
              <label className="auth-upload-button">Upload photo<input type="file" accept="image/jpeg,image/png" aria-label="Upload profile picture" onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                if (!['image/jpeg', 'image/png'].includes(file.type)) { setAvatarError('Choose a JPG or PNG image.'); setAvatarPreview(''); return; }
                if (file.size > 5 * 1024 * 1024) { setAvatarError('Choose an image smaller than 5 MB.'); setAvatarPreview(''); return; }
                setAvatarError('');
                const reader = new FileReader();
                reader.onload = () => setAvatarPreview(typeof reader.result === 'string' ? reader.result : '');
                reader.readAsDataURL(file);
              }} /></label>
            </div>
            {avatarError && <p className="auth-avatar-error" role="alert">{avatarError}</p>}
            <div className="auth-register-fields"><label>Full name<input name="name" type="text" autoComplete="name" placeholder="Your name" required /></label></div>
          </>}
          {(showingCredentials || mode === 'forgot') && <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>}
          {(mode === 'verify' || mode === 'reset') && <label>Six-digit code<input name="otp" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="Enter code" required /></label>}
          {(mode === 'signin' || mode === 'register' || mode === 'reset') && <label className="auth-password-label"><span>{mode === 'reset' ? 'New password' : mode === 'signin' ? 'Password' : 'Create password'}{mode === 'signin' && <button className="auth-inline-link" type="button" onClick={() => switchMode('forgot')}>Forgot password?</button>}</span><span className="auth-password"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} placeholder={mode === 'signin' ? 'Enter your password' : 'At least 8 characters'} minLength={mode === 'signin' ? undefined : 8} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>}
          <button className="primary-button auth-submit" type="submit" disabled={working || sessionPending}>{working ? 'Please wait…' : mode === 'signin' ? 'Sign in to Horizon' : mode === 'register' ? 'Create 2027 account' : mode === 'verify' ? 'Verify email' : mode === 'forgot' ? 'Send reset code' : 'Update password'}<ArrowRight size={16} /></button>
          {message && <p className="auth-message" role="status">{message}</p>}
        </form>

        {(mode === 'verify' || mode === 'reset') && <p className="auth-code-actions">Didn’t get the code? <button type="button" disabled={working} onClick={resendCode}>Resend code</button></p>}
        {showingCredentials && <>
          <div className="auth-divider"><span />or continue with<span /></div>
          <div className="auth-socials"><button type="button" disabled aria-label="Google sign-in coming soon"><b className="google-g">G</b><span>Google</span><small>Coming soon</small></button><button type="button" disabled aria-label="Apple sign-in coming soon"><b className="apple-mark">●</b><span>Apple</span><small>Coming soon</small></button></div>
        </>}
      </section>
    </div>
  </main>;
}
