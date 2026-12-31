'use client';

import { ProfileMenu } from "@/components/profile-menu";
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, CalendarDays, Check, CheckCircle2, Droplets, Edit3, Flag, Footprints, Grid2X2, Plus, RotateCcw, Images, Sun, X, Flame, TrendingUp } from 'lucide-react';
import { createHabit, getHabitsWeek, setHabitDay } from '../planner-actions';

type Habit = { id: string; title: string; cadence: string; icon: 'journal' | 'walk' | 'read' | 'water' | 'custom'; days: boolean[] };
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const navigation = [
  { label: 'Today', href: '/', icon: Sun }, { label: 'Journal', href: '/journal', icon: Edit3 },
  { label: 'Goals', href: '/goals', icon: Flag }, { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Habits', href: '/habits', icon: CheckCircle2 }, { label: 'Reset', href: '/reset', icon: RotateCcw },
  { label: 'Year', href: '/year', icon: Grid2X2 }, { label: 'Vision board', href: '/vision', icon: Images },
];
const weekStart = () => { const date = new Date(); date.setHours(12, 0, 0, 0); date.setDate(date.getDate() - (date.getDay() + 6) % 7); return date; };
const asDay = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function HabitIcon({ type }: { type: Habit['icon'] }) {
  if (type === 'journal') return <Edit3 size={19} />;
  if (type === 'walk') return <Footprints size={19} />;
  if (type === 'read') return <BookOpen size={19} />;
  if (type === 'water') return <Droplets size={19} />;
  return <CheckCircle2 size={19} />;
}

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [start] = useState(weekStart);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCadence, setNewCadence] = useState('Daily');
  const [todayIndex] = useState(() => (new Date().getDay() + 6) % 7);
  const todayDone = habits.filter((habit) => habit.days[todayIndex]).length;
  const completedDays = habits.reduce((count, habit) => count + habit.days.filter(Boolean).length, 0);
  const weeklyCompletion = habits.length ? Math.round((completedDays / (habits.length * 7)) * 100) : 0;
  const weeklyLabel = useMemo(() => `${start.toLocaleDateString('en', { month: 'short', day: 'numeric' })} – ${new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6).toLocaleDateString('en', { month: 'short', day: 'numeric' })}`, [start]);

  useEffect(() => { getHabitsWeek(asDay(start)).then((items) => setHabits(items as Habit[])).catch(() => setError('Could not load habits. Refresh to try again.')); }, [start]);

  function toggleDay(habitId: string, dayIndex: number) {
    const habit = habits.find((item) => item.id === habitId); if (!habit) return;
    const done = !habit.days[dayIndex];
    setHabits((current) => current.map((item) => item.id !== habitId ? item : { ...item, days: item.days.map((wasDone, index) => index === dayIndex ? done : wasDone) }));
    setHabitDay(habitId, asDay(new Date(start.getFullYear(), start.getMonth(), start.getDate() + dayIndex)), done).catch(() => setError('Could not save that habit check-in.'));
  }

  function addHabit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    createHabit(title, newCadence).then((item) => { setHabits((current) => [...current, item as Habit]); setNewTitle(''); setShowForm(false); setError(''); }).catch(() => setError('Could not add this habit. It may already exist.'));
  }

  return <div className="planner-page habits-page">
    <div className="habits-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel">
        <div><div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div>
          <nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <Link key={label} className={`nav-link ${label === 'Habits' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</Link>)}</nav>
        </div><div className="sync-status"><span>Synced · Saved</span><ProfileMenu /></div>
      </aside>

      <main className="main-content habits-main">
        <header className="habits-topbar"><div><h1>Daily Habits</h1><p>Small daily rituals that compound across 2027.</p></div><button className="primary-button" onClick={() => setShowForm((open) => !open)}><Plus size={16} />Add habit</button></header>
        {showForm && <form className="new-habit-form glass-panel" onSubmit={addHabit}><label>Habit<input autoFocus value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="What would you like to practice?" /></label><label>Cadence<select value={newCadence} onChange={(event) => setNewCadence(event.target.value)}><option>Daily</option><option>5x / week</option><option>3x / week</option><option>Weekly</option></select></label><button className="primary-button" type="submit">Add habit</button><button className="close-habit-form" type="button" aria-label="Close add habit form" onClick={() => setShowForm(false)}><X size={16} /></button></form>}
        {error && <p role="alert" className="planner-error">{error}</p>}
        <section className="habit-stats">
          <article className="habit-stat glass-panel"><div><span>WEEKLY CHECK-INS</span><strong>{completedDays}</strong></div><Flame size={22} className="streak-icon" /></article>
          <article className="habit-stat glass-panel"><div><span>WEEKLY COMPLETION</span><strong>{weeklyCompletion}%</strong></div><TrendingUp size={22} className="trend-icon" /></article>
          <article className="habit-stat glass-panel"><div><span>TODAY&apos;S PROGRESS</span><strong>{todayDone} of {habits.length}</strong></div><CheckCircle2 size={22} className="today-icon" /></article>
        </section>
        <section className="habit-week-card glass-panel">
          <header className="habit-week-header"><div><h2>This week&apos;s rhythm</h2><p>{weeklyLabel}</p></div><div className="week-labels" aria-hidden="true">{weekdays.map((day, index) => <span key={index}>{day}</span>)}</div></header>
          <div className="habit-week-list">{habits.map((habit) => <article className="habit-week-row" key={habit.id}><div className="habit-description"><span className="habit-symbol"><HabitIcon type={habit.icon} /></span><div><h3>{habit.title}</h3><p>{habit.cadence}</p></div></div><div className="habit-day-checks">{habit.days.map((done, index) => { const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index); return <label key={index} className={`day-check ${done ? 'checked' : ''}`} title={`${dayNames[index]} ${date.getDate()}: ${done ? 'complete' : 'not complete'}`}><input type="checkbox" checked={done} onChange={() => toggleDay(habit.id, index)} aria-label={`${habit.title}, ${dayNames[index]} ${date.getDate()}`} /><span>{done ? <Check size={13} /> : null}</span></label>; })}</div></article>)}</div>
        </section>
      </main>
    </div>
  </div>;
}
