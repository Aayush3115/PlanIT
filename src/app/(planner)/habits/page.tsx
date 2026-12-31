'use client';

import { AuthSignOut } from "@/components/auth-sign-out";
import { useMemo, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { BookOpen, CalendarDays, Check, CheckCircle2, UserRound, Droplets, Edit3, Flag, Footprints, Grid2X2, Plus, RotateCcw, Sparkles, Images, Sun, X, Flame, TrendingUp } from 'lucide-react';

type Habit = { id: number; title: string; cadence: string; streak: number; icon: 'journal' | 'walk' | 'read' | 'water' | 'custom'; days: boolean[] };
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const navigation = [
  { label: 'Today', href: '/', icon: Sun }, { label: 'Journal', href: '/journal', icon: Edit3 },
  { label: 'Goals', href: '/goals', icon: Flag }, { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Habits', href: '/habits', icon: CheckCircle2 }, { label: 'Reset', href: '/reset', icon: RotateCcw },
  { label: 'Year', href: '/year', icon: Grid2X2 }, { label: 'Vision board', href: '/vision', icon: Images },
];
const initialHabits: Habit[] = [
  { id: 1, title: 'Morning journal pages', cadence: 'Daily', streak: 12, icon: 'journal', days: [true, true, true, true, false, false, false] },
  { id: 2, title: '25 min outdoor walk or run', cadence: '5x / week', streak: 6, icon: 'walk', days: [true, true, false, true, false, false, false] },
  { id: 3, title: 'Read 15 pages', cadence: 'Daily', streak: 9, icon: 'read', days: [true, true, true, false, false, false, false] },
  { id: 4, title: '2L hydration', cadence: 'Daily', streak: 4, icon: 'water', days: [true, true, true, true, false, false, false] },
];

function HabitIcon({ type }: { type: Habit['icon'] }) {
  if (type === 'journal') return <Edit3 size={19} />;
  if (type === 'walk') return <Footprints size={19} />;
  if (type === 'read') return <BookOpen size={19} />;
  if (type === 'water') return <Droplets size={19} />;
  return <CheckCircle2 size={19} />;
}

export default function HabitsPage() {
  const [habits, setHabits] = useState(initialHabits);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCadence, setNewCadence] = useState('Daily');
  const todayIndex = 2;
  const todayDone = habits.filter((habit) => habit.days[todayIndex]).length;
  const completedDays = habits.reduce((count, habit) => count + habit.days.slice(0, 4).filter(Boolean).length, 0);
  const weeklyCompletion = habits.length ? Math.round((completedDays / (habits.length * 4)) * 100) : 0;
  const weeklyLabel = useMemo(() => 'Dec 28 – Jan 3', []);

  function toggleDay(habitId: number, dayIndex: number) {
    setHabits((current) => current.map((habit) => habit.id !== habitId ? habit : { ...habit, days: habit.days.map((done, index) => index === dayIndex ? !done : done) }));
  }

  function addHabit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    setHabits((current) => [...current, { id: Date.now(), title, cadence: newCadence, streak: 0, icon: 'custom', days: Array(7).fill(false) }]);
    setNewTitle('');
    setShowForm(false);
  }

  return <div className="planner-page habits-page">
    <div className="habits-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel">
        <div><div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div>
          <nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <a key={label} className={`nav-link ${label === 'Habits' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</a>)}</nav>
        </div><div className="sync-status"><span>Synced · Saved</span><details className="profile-menu"><summary className="profile-icon" aria-label="Open account menu" title="Account menu"><UserRound size={15} /></summary><div className="profile-menu-popover"><a href="/profile"><UserRound size={15} />Profile</a><AuthSignOut /></div></details></div>
      </aside>

      <main className="main-content habits-main">
        <header className="habits-topbar"><div><h1>Daily Habits</h1><p>Small daily rituals that compound across 2027.</p></div><button className="primary-button" onClick={() => setShowForm((open) => !open)}><Plus size={16} />Add habit</button></header>
        {showForm && <form className="new-habit-form glass-panel" onSubmit={addHabit}><label>Habit<input autoFocus value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="What would you like to practice?" /></label><label>Cadence<select value={newCadence} onChange={(event) => setNewCadence(event.target.value)}><option>Daily</option><option>5x / week</option><option>3x / week</option><option>Weekly</option></select></label><button className="primary-button" type="submit">Add habit</button><button className="close-habit-form" type="button" aria-label="Close add habit form" onClick={() => setShowForm(false)}><X size={16} /></button></form>}
        <section className="habit-stats">
          <article className="habit-stat glass-panel"><div><span>CURRENT STREAK</span><strong>12 days</strong></div><Flame size={22} className="streak-icon" /></article>
          <article className="habit-stat glass-panel"><div><span>WEEKLY COMPLETION</span><strong>{weeklyCompletion}%</strong></div><TrendingUp size={22} className="trend-icon" /></article>
          <article className="habit-stat glass-panel"><div><span>TODAY&apos;S PROGRESS</span><strong>{todayDone} of {habits.length}</strong></div><CheckCircle2 size={22} className="today-icon" /></article>
        </section>
        <section className="habit-week-card glass-panel">
          <header className="habit-week-header"><div><h2>This week&apos;s rhythm</h2><p>{weeklyLabel}</p></div><div className="week-labels" aria-hidden="true">{weekdays.map((day, index) => <span key={index}>{day}</span>)}</div></header>
          <div className="habit-week-list">{habits.map((habit) => <article className="habit-week-row" key={habit.id}><div className="habit-description"><span className="habit-symbol"><HabitIcon type={habit.icon} /></span><div><h3>{habit.title}</h3><p>{habit.cadence} <i>•</i> {habit.streak} day streak</p></div></div><div className="habit-day-checks">{habit.days.map((done, index) => <label key={index} className={`day-check ${done ? 'checked' : ''}`} title={`${dayNames[index]}: ${done ? 'complete' : 'not complete'}`}><input type="checkbox" checked={done} onChange={() => toggleDay(habit.id, index)} aria-label={`${habit.title}, ${dayNames[index]}`} /><span>{done ? <Check size={13} /> : null}</span></label>)}</div></article>)}</div>
        </section>
      </main>
    </div>
  </div>;
}
