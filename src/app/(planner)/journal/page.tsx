'use client';

import { AuthSignOut } from "@/components/auth-sign-out";
import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, UserRound, Edit3, Flag, Flame, Grid2X2, Heart, Moon, RotateCcw, Sparkles, Images,
  Sun, X,
} from 'lucide-react';

const navigation = [
  { label: 'Today', href: '/', icon: Sun },
  { label: 'Journal', href: '/journal', icon: Edit3 },
  { label: 'Goals', href: '/goals', icon: Flag },
  { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Habits', href: '/habits', icon: CheckCircle2 },
  { label: 'Reset', href: '/reset', icon: RotateCcw },
  { label: 'Year', href: '/year', icon: Grid2X2 },
  { label: 'Vision board', href: '/vision', icon: Images },
];
const moods = ['Optimistic', 'Grounded', 'Calm', 'Energized', 'Reflective'];
const week = [
  ['M', '28', ''], ['T', '29', 'today'], ['W', '30', ''], ['T', '31', ''],
  ['F', '1', 'next-month'], ['S', '2', ''], ['S', '3', ''],
];

export default function JournalPage() {
  const [mood, setMood] = useState('Optimistic');
  const [intention, setIntention] = useState('Move through my deep work block without rushing, take a long walk before sunset, and map out January’s reading & running rhythm.');
  const [evening, setEvening] = useState('');
  const [thirdWin, setThirdWin] = useState('');
  const [saved, setSaved] = useState(false);
  const [dayOffset, setDayOffset] = useState(0);
  const baseDate = new Date(2026, 11, 29 + dayOffset);
  const dateLabel = new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(baseDate);

  function saveEntry(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  }

  return (
    <div className="planner-page journal-page">
      <div className="journal-backdrop" aria-hidden="true" />
      <div className="planner-shell">
        <aside className="sidebar glass-panel">
          <div>
            <div className="brand-row">
              <Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority />
            </div>
            <nav className="side-nav" aria-label="Planner sections">
              {navigation.map(({ label, href, icon: Icon }) => <a key={label} className={`nav-link ${label === 'Journal' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</a>)}
            </nav>
          </div>
          <div className="sync-status"><span>{saved ? 'Saved just now' : 'Synced · Saved'}</span><details className="profile-menu"><summary className="profile-icon" aria-label="Open account menu" title="Account menu"><UserRound size={15} /></summary><div className="profile-menu-popover"><a href="/profile"><UserRound size={15} />Profile</a><AuthSignOut /></div></details></div>
        </aside>

        <main className="main-content journal-main">
          <header className="topbar">
            <div className="date-stepper glass-chip">
              <button className="icon-button" aria-label="Previous entry" onClick={() => setDayOffset((value) => value - 1)}><ArrowLeft size={17} /></button>
              <span>{dateLabel}</span>
              <button className="icon-button" aria-label="Next entry" onClick={() => setDayOffset((value) => value + 1)}><ArrowRight size={17} /></button>
            </div>
            <div className="journal-actions"><span className="glass-chip stat-chip"><Flame size={17} className="flame" fill="currentColor" />5 day journal streak</span><button className="primary-button" onClick={() => saveEntry()}><Check size={16} />{saved ? 'Saved' : 'Save entry'}</button></div>
          </header>

          <section className="journal-heading">
            <div><h1>Daily Journal</h1><p>Quiet space to reflect on today and carry clarity into 2027.</p></div>
            <div className="mood-picker" role="group" aria-label="Today's mood"><span>Feeling:</span>{moods.map((item) => <button key={item} className={mood === item ? 'chosen' : ''} aria-pressed={mood === item} onClick={() => setMood(item)}>{item}</button>)}</div>
          </section>

          <div className="journal-grid">
            <section className="journal-writing">
              <article className="journal-card glass-panel">
                <header className="journal-card-heading"><div><h2>Morning intention</h2><p>What would make today feel meaningful?</p></div><span className="time-pill">08:30 AM</span></header>
                <textarea aria-label="Morning intention" rows={3} value={intention} onChange={(event) => setIntention(event.target.value)} />
              </article>

              <article className="journal-card glass-panel">
                <header className="journal-card-heading"><div><h2>Three small wins</h2><p>Moments worth remembering from today</p></div></header>
                <div className="wins-list">
                  <div className="win-row"><CheckCircle2 size={18} /><span>Wrapped up the Q1 design roadmap ahead of schedule</span></div>
                  <div className="win-row"><CheckCircle2 size={18} /><span>Cooked a warm soup and called Mom while walking</span></div>
                  {thirdWin && <div className="win-row"><CheckCircle2 size={18} /><span>{thirdWin}</span><button aria-label="Remove third win" onClick={() => setThirdWin('')}><X size={15} /></button></div>}
                  {!thirdWin && <input className="win-input" placeholder="Add a third win or gratitude note..." aria-label="Third small win" value={thirdWin} onChange={(event) => setThirdWin(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} />}
                </div>
              </article>

              <article className="journal-card glass-panel">
                <header className="journal-card-heading"><div><h2>Evening unwind</h2><p>What are you letting go of before tomorrow?</p></div></header>
                <textarea aria-label="Evening unwind" rows={3} placeholder="Write freely for a few minutes..." value={evening} onChange={(event) => setEvening(event.target.value)} />
              </article>
            </section>

            <aside className="journal-rail">
              <article className="north-star-card">
                <span>2027 NORTH STAR</span><h2>{mood}</h2><p>Choose curiosity over perfection and celebrate small weekly progress.</p>
              </article>

              <article className="journal-card glass-panel week-card">
                <header className="rail-heading"><h3>This week</h3><span>DEC / JAN</span></header>
                <div className="week-grid">{week.map(([letter, day, className], index) => <div key={index} className={`week-day ${className}`}><span>{letter}</span><b>{day}</b></div>)}</div>
                <div className="upcoming-list"><div><span>December Monthly Reset</span><time>Dec 31</time></div><div><span>2027 Vision Board Kickoff</span><time>Jan 1</time></div></div>
              </article>

              <article className="journal-card glass-panel goals-card" id="goals">
                <header className="rail-heading"><h3>Q1 2027 Goals</h3><a href="#goals">View all</a></header>
                <div className="goal-progress"><div><span>Read 12 books</span><small>2 / 12</small></div><div className="meter"><i style={{ width: '17%' }} /></div></div>
                <div className="goal-progress"><div><span>Half-marathon prep</span><small>35%</small></div><div className="meter"><i className="sage-meter" style={{ width: '35%' }} /></div></div>
              </article>
              <div className="save-note"><Heart size={14} /> Your reflections stay yours.</div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
