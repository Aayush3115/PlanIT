'use client';

import { AuthSignOut } from "@/components/auth-sign-out";
import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import { CalendarDays, CheckCircle2, UserRound, Edit3, Flag, Grid2X2, RotateCcw, Sparkles, Images, Sun, Check } from 'lucide-react';

const navigation = [
  { label: 'Today', href: '/', icon: Sun }, { label: 'Journal', href: '/journal', icon: Edit3 },
  { label: 'Goals', href: '/goals', icon: Flag }, { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Habits', href: '/habits', icon: CheckCircle2 }, { label: 'Reset', href: '/reset', icon: RotateCcw },
  { label: 'Year', href: '/year', icon: Grid2X2 }, { label: 'Vision board', href: '/vision', icon: Images },
];

export default function ResetPage() {
  const [highlights, setHighlights] = useState('Keeping my morning pages consistent and taking 25-minute afternoon walks before sunset.');
  const [release, setRelease] = useState('Checking work email after 8 PM and over-stuffing Monday to-do lists.');
  const [intentions, setIntentions] = useState(['Ship personal portfolio', 'Run 3x every week', 'Finish 2 books']);
  const [completed, setCompleted] = useState(false);

  function finishReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCompleted(true);
  }

  function updateIntention(index: number, value: string) {
    setIntentions((current) => current.map((item, itemIndex) => itemIndex === index ? value : item));
  }

  return <div className="planner-page reset-page">
    <div className="reset-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel"><div><div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div><nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <a key={label} className={`nav-link ${label === 'Reset' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</a>)}</nav></div><div className="sync-status"><span>{completed ? 'Reset complete' : 'Synced · Saved'}</span><details className="profile-menu"><summary className="profile-icon" aria-label="Open account menu" title="Account menu"><UserRound size={15} /></summary><div className="profile-menu-popover"><a href="/profile"><UserRound size={15} />Profile</a><AuthSignOut /></div></details></div></aside>
      <main className="main-content reset-main">
        <header className="reset-heading"><div><span className="reset-kicker">DECEMBER <span aria-hidden="true">→</span> JANUARY 2027</span><h1>Monthly Reset</h1><p>Close December gently and carry only what matters into January.</p></div><button className="primary-button" onClick={() => setCompleted(true)}>{completed ? <Check size={16} /> : null}{completed ? 'Reset complete' : 'Complete reset'}</button></header>
        {completed && <div className="reset-success" role="status"><CheckCircle2 size={17} /> Your January intentions are set. Here’s to a fresh start.</div>}
        <form className="reset-steps" onSubmit={finishReset}>
          <article className="reset-step glass-panel"><div className="reset-step-heading"><span className="step-number">01</span><div><h2>1. Highlights &amp; what worked in December</h2><p>Name the habits, people, or moments that gave you energy.</p></div></div><textarea rows={4} aria-label="December highlights" value={highlights} onChange={(event) => setHighlights(event.target.value)} /></article>
          <article className="reset-step glass-panel"><div className="reset-step-heading"><span className="step-number">02</span><div><h2>2. What I am leaving behind</h2><p>Let go of unfinished clutter or commitments that no longer fit.</p></div></div><textarea rows={4} aria-label="What to release" value={release} onChange={(event) => setRelease(event.target.value)} /></article>
          <article className="reset-step glass-panel"><div className="reset-step-heading"><span className="step-number">03</span><div><h2>3. Top 3 intentions for January 2027</h2><p>Set your anchor priorities for the first month of 2027.</p></div></div><div className="intention-fields">{intentions.map((intention, index) => <label key={index}><span>{index + 1}</span><input type="text" value={intention} aria-label={`Intention ${index + 1}`} onChange={(event) => updateIntention(index, event.target.value)} /></label>)}</div><button type="submit" className="primary-button reset-submit">{completed ? 'Update reset' : 'Save January intentions'}<Check size={15} /></button></article>
        </form>
      </main>
    </div>
  </div>;
}
