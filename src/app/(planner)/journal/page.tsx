'use client';

import { ProfileMenu } from "@/components/profile-menu";
import { useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, Edit3, Flag, Flame, Grid2X2, Heart, RotateCcw, Images,
  Sun, X,
} from 'lucide-react';
import { getCalendarData, getGoals, getJournalEntry, saveJournal } from '../planner-actions';
import { LocalTime } from '../local-time';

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
  const [intention, setIntention] = useState('');
  const [evening, setEvening] = useState('');
  const [wins, setWins] = useState<string[]>([]);
  const [winDraft, setWinDraft] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [upcoming, setUpcoming] = useState<{ day: string; title: string }[]>([]);
  const [goalSummary, setGoalSummary] = useState<{ id: string; title: string; progress: number }[]>([]);
  const [dayOffset, setDayOffset] = useState(0);
  const baseDate = new Date(2026, 11, 29 + dayOffset);
  const dateLabel = new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(baseDate);
  const day = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}-${String(baseDate.getDate()).padStart(2, '0')}`;

  useEffect(() => {
    getJournalEntry(day).then((entry) => { setMood(entry.mood || 'Optimistic'); setIntention(entry.intention); setEvening(entry.evening); setWins(entry.wins); setError(''); }).catch(() => setError('Could not load this journal entry.'));
    Promise.all([getCalendarData(2027, day), getGoals()]).then(([calendar, goals]) => {
      setUpcoming(calendar.events.filter((event) => event.day >= day).slice(0, 3).map(({ day: eventDay, title }) => ({ day: eventDay, title })));
      setGoalSummary(goals.slice(0, 3).map((goal) => ({ id: goal.id, title: goal.title, progress: goal.progress })));
    }).catch(() => setError('Could not load your planner overview.'));
  }, [day]);

  function saveEntry(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    saveJournal(day, mood, intention, evening, wins).then(() => { setSaved(true); setError(''); window.setTimeout(() => setSaved(false), 2200); }).catch(() => setError('Could not save this journal entry.'));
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
              {navigation.map(({ label, href, icon: Icon }) => <Link key={label} className={`nav-link ${label === 'Journal' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</Link>)}
            </nav>
          </div>
          <div className="sync-status"><span>{saved ? 'Saved just now' : 'Synced · Saved'}</span><ProfileMenu /></div>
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
          {error && <p role="alert" className="planner-error">{error}</p>}

          <div className="journal-grid">
            <section className="journal-writing">
              <article className="journal-card glass-panel">
                <header className="journal-card-heading"><div><h2>Morning intention</h2><p>What would make today feel meaningful?</p></div><LocalTime /></header>
                <textarea aria-label="Morning intention" rows={3} value={intention} onChange={(event) => setIntention(event.target.value)} />
              </article>

              <article className="journal-card glass-panel">
                <header className="journal-card-heading"><div><h2>Three small wins</h2><p>Moments worth remembering from today</p></div></header>
                <div className="wins-list">
                  {wins.map((win, index) => <div className="win-row" key={`${index}-${win}`}><CheckCircle2 size={18} /><span>{win}</span><button aria-label={`Remove win ${index + 1}`} onClick={() => setWins((current) => current.filter((_, itemIndex) => itemIndex !== index))}><X size={15} /></button></div>)}
                  {wins.length < 10 && <input className="win-input" placeholder="Add a win or gratitude note..." aria-label="Add a small win" value={winDraft} onChange={(event) => setWinDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && winDraft.trim()) { event.preventDefault(); setWins((current) => [...current, winDraft.trim()]); setWinDraft(''); } }} />}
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
                <div className="upcoming-list">{upcoming.map((item) => <div key={`${item.day}-${item.title}`}><span>{item.title}</span><time>{new Date(`${item.day}T12:00:00`).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</time></div>)}{upcoming.length === 0 && <p>No upcoming events saved.</p>}</div>
              </article>

              <article className="journal-card glass-panel goals-card" id="goals">
                <header className="rail-heading"><h3>Q1 2027 Goals</h3><Link href="/goals">View all</Link></header>
                {goalSummary.map((goal, index) => <div className="goal-progress" key={goal.id}><div><span>{goal.title}</span><small>{goal.progress}%</small></div><div className="meter"><i className={index ? 'sage-meter' : ''} style={{ width: `${goal.progress}%` }} /></div></div>)}
                {goalSummary.length === 0 && <p>No goals saved yet.</p>}
              </article>
              <div className="save-note"><Heart size={14} /> Your reflections stay yours.</div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
