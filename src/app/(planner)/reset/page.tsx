'use client';

import { ProfileMenu } from "@/components/profile-menu";
import { useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CalendarDays, CheckCircle2, Edit3, Flag, Grid2X2, RotateCcw, Images, Sun, Check } from 'lucide-react';
import { getMonthlyReset, saveMonthlyReset } from '../planner-actions';

const navigation = [
  { label: 'Today', href: '/', icon: Sun }, { label: 'Journal', href: '/journal', icon: Edit3 },
  { label: 'Goals', href: '/goals', icon: Flag }, { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Habits', href: '/habits', icon: CheckCircle2 }, { label: 'Reset', href: '/reset', icon: RotateCcw },
  { label: 'Year', href: '/year', icon: Grid2X2 }, { label: 'Vision board', href: '/vision', icon: Images },
];

export default function ResetPage() {
  const [highlights, setHighlights] = useState('');
  const [release, setRelease] = useState('');
  const [intentions, setIntentions] = useState(['', '', '']);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { getMonthlyReset(2026, 12).then((data) => { setHighlights(data.highlights); setRelease(data.release); setIntentions(data.intentions.length ? data.intentions : ['', '', '']); setCompleted(Boolean(data.completedAt)); }).catch(() => setError('Could not load your monthly reset.')); }, []);

  function finishReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveMonthlyReset(2026, 12, highlights, release, intentions, true).then(() => { setCompleted(true); setError(''); }).catch(() => setError('Could not save your reset.'));
  }

  function updateIntention(index: number, value: string) {
    setIntentions((current) => current.map((item, itemIndex) => itemIndex === index ? value : item));
  }

  return <div className="planner-page reset-page">
    <div className="reset-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel"><div><div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div><nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <Link key={label} className={`nav-link ${label === 'Reset' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</Link>)}</nav></div><div className="sync-status"><span>{completed ? 'Reset complete' : 'Synced · Saved'}</span><ProfileMenu /></div></aside>
      <main className="main-content reset-main">
        <header className="reset-heading"><div><span className="reset-kicker">DECEMBER <span aria-hidden="true">→</span> JANUARY 2027</span><h1>Monthly Reset</h1><p>Close December gently and carry only what matters into January.</p></div><button className="primary-button" type="button" onClick={() => saveMonthlyReset(2026, 12, highlights, release, intentions, true).then(() => { setCompleted(true); setError(''); }).catch(() => setError('Could not save your reset.'))}>{completed ? <Check size={16} /> : null}{completed ? 'Reset complete' : 'Complete reset'}</button></header>
        {completed && <div className="reset-success" role="status"><CheckCircle2 size={17} /> Your January intentions are set. Here’s to a fresh start.</div>}
        {error && <p role="alert" className="planner-error">{error}</p>}
        <form className="reset-steps" onSubmit={finishReset}>
          <article className="reset-step glass-panel"><div className="reset-step-heading"><span className="step-number">01</span><div><h2>1. Highlights &amp; what worked in December</h2><p>Name the habits, people, or moments that gave you energy.</p></div></div><textarea rows={4} aria-label="December highlights" value={highlights} onChange={(event) => setHighlights(event.target.value)} /></article>
          <article className="reset-step glass-panel"><div className="reset-step-heading"><span className="step-number">02</span><div><h2>2. What I am leaving behind</h2><p>Let go of unfinished clutter or commitments that no longer fit.</p></div></div><textarea rows={4} aria-label="What to release" value={release} onChange={(event) => setRelease(event.target.value)} /></article>
          <article className="reset-step glass-panel"><div className="reset-step-heading"><span className="step-number">03</span><div><h2>3. Top 3 intentions for January 2027</h2><p>Set your anchor priorities for the first month of 2027.</p></div></div><div className="intention-fields">{intentions.map((intention, index) => <label key={index}><span>{index + 1}</span><input type="text" value={intention} aria-label={`Intention ${index + 1}`} onChange={(event) => updateIntention(index, event.target.value)} /></label>)}</div><button type="submit" className="primary-button reset-submit">{completed ? 'Update reset' : 'Save January intentions'}<Check size={15} /></button></article>
        </form>
      </main>
    </div>
  </div>;
}
