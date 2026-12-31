'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react';

export default function LoginPage() {
  const [submitted, setSubmitted] = useState(false);
  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }
  return <main className="login-page"><div className="login-backdrop" aria-hidden="true" /><section className="login-card glass-panel"><Image src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} className="login-logo" priority /><h1>Welcome back</h1><p>Sign in to continue your journey.</p><form onSubmit={signIn}><label><span>Email</span><div><Mail size={16} /><input type="email" required placeholder="you@example.com" autoComplete="email" /></div></label><label><span>Password</span><div><LockKeyhole size={16} /><input type="password" required placeholder="Enter your password" autoComplete="current-password" /></div></label><button className="primary-button" type="submit">Sign in<ArrowRight size={15} /></button>{submitted && <small className="login-message">Sign-in will be connected when authentication is added.</small>}</form><Link href="/" className="login-back">Back to planner</Link></section></main>;
}
