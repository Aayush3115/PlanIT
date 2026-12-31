'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Eye, EyeOff, Flag, ImagePlus, RotateCcw } from 'lucide-react';

type AuthMode = 'signin' | 'register';

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarError, setAvatarError] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(mode === 'signin' ? 'Sign-in will be connected when authentication is added.' : 'Account creation will be connected when authentication is added.');
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setShowPassword(false);
    setMessage('');
    setAvatarError('');
  }

  return <main className="auth-page">
    <div className="auth-scenery" aria-hidden="true" />
    <div className="auth-shell">
      <section className="auth-welcome">
        <Link href="/" className="auth-brand" aria-label="PlanIT home"><span className="auth-brand-mark"><Image src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></span></Link>
        <div className="auth-welcome-copy"><span className="auth-eyebrow">2027 PERSONAL ALMANAC</span><h1>Begin your<br />2027 trail.</h1><p>A calm space for morning pages, quarterly milestones, and daily habits.</p></div>
        <ul className="auth-benefits"><li><BookOpen size={18} />Daily morning &amp; evening journal</li><li><Flag size={18} />Q1–Q4 goals &amp; habit streaks</li><li><RotateCcw size={18} />Guided monthly resets</li></ul>
        <span className="auth-motto">Plan thoughtfully. Grow steadily.</span>
      </section>

      <section className="auth-panel glass-panel" aria-label="Account access">
        <div className="auth-tabs" role="tablist" aria-label="Authentication mode"><button type="button" role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'active' : ''} onClick={() => switchMode('signin')}>Sign in</button><button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>Create account</button></div>

        <form className="auth-form" onSubmit={submit}>
          <header><h2>{mode === 'signin' ? 'Welcome back' : 'Create your planner'}</h2><p>{mode === 'signin' ? 'Sign in to sync your 2027 planner across devices.' : 'Set up your personal 2027 Horizon space in seconds.'}</p></header>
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
            <div className="auth-register-fields"><label>Full name<input name="name" type="text" autoComplete="name" placeholder="Aayush" required /></label></div>
          </>}
          <label>Email address<input name="email" type="email" autoComplete="email" placeholder={mode === 'signin' ? 'you@example.com' : 'you@example.com'} required /></label>
          <label className="auth-password-label"><span>{mode === 'signin' ? 'Password' : 'Create password'}{mode === 'signin' && <a href="#forgot-password" onClick={(event) => { event.preventDefault(); setMessage('Password reset will be connected when authentication is added.'); }}>Forgot password?</a>}</span><span className="auth-password"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} placeholder={mode === 'signin' ? 'Enter your password' : 'At least 8 characters'} minLength={mode === 'register' ? 8 : undefined} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((shown) => !shown)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
          <button className="primary-button auth-submit" type="submit">{mode === 'signin' ? 'Sign in to Horizon' : 'Create 2027 account'}<ArrowRight size={16} /></button>
          {message && <p className="auth-message" role="status">{message}</p>}
        </form>

        <div className="auth-divider"><span />or continue with<span /></div>
        <div className="auth-socials"><button type="button" disabled aria-label="Google sign-in coming soon"><b className="google-g">G</b><span>Google</span><small>Coming soon</small></button><button type="button" disabled aria-label="Apple sign-in coming soon"><b className="apple-mark">●</b><span>Apple</span><small>Coming soon</small></button></div>
        <Link href="/" className="auth-back">Back to planner</Link>
      </section>
    </div>
  </main>;
}
