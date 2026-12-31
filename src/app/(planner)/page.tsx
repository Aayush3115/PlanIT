'use client';

import { useMemo, useState, type FormEvent } from 'react';
import Image from 'next/image';
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, UserRound, LogOut,
  Edit3, Flag, Flame, Grid2X2, Moon, Plus, RotateCcw, Sparkles, Images,
  Sun, Sunrise, X,
} from 'lucide-react';
import { authClient } from '@/lib/auth/client';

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

type Habit = { id: number; title: string; done: boolean };

export default function HomePage() {
  const { data: authSession } = authClient.useSession();
  const [habits, setHabits] = useState<Habit[]>([
    { id: 1, title: 'Morning journal pages', done: true },
    { id: 2, title: '25 min outdoor walk', done: true },
    { id: 3, title: 'Read 15 pages', done: false },
    { id: 4, title: 'Screen-free wind down', done: false },
  ]);
  const [quickTitle, setQuickTitle] = useState('');
  const [todos, setTodos] = useState<string[]>([]);
  const [priority, setPriority] = useState('Outline Q1 creative milestones for 2027');
  const [date, setDate] = useState(new Date(2026, 11, 29));
  const [sky, setSky] = useState('Auto');
  const complete = habits.filter((habit) => habit.done).length;
  const percent = habits.length ? Math.round((complete / habits.length) * 100) : 0;
  const firstName = authSession?.user.name?.split(' ')[0] || 'there';
  const dateLabel = useMemo(() => new Intl.DateTimeFormat('en', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).format(date), [date]);

  function addTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = quickTitle.trim();
    if (!value) return;
    setTodos((current) => [...current, value]);
    setQuickTitle('');
  }

  function shiftDate(direction: number) {
    setDate((current) => {
      const next = new Date(current);
      next.setDate(next.getDate() + direction);
      return next;
    });
  }

  return (
    <div className={`planner-page sky-${sky.toLowerCase()}`}>
      <div className="scenic-backdrop" aria-hidden="true" />
      <div className="planner-shell">
        <aside className="sidebar glass-panel">
          <div>
            <div className="brand-row">
              <Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority />
            </div>
            <nav className="side-nav" aria-label="Planner sections">
              {navigation.map(({ label, href, icon: Icon }, index) => (
                <a key={label} className={`nav-link ${index === 0 ? 'active' : ''}`} href={href}>
                  <Icon size={18} strokeWidth={index === 0 ? 2.4 : 1.9} />{label}
                </a>
              ))}
            </nav>
          </div>
          <div className="sync-status"><span>Synced · Saved</span><details className="profile-menu"><summary className="profile-icon" aria-label="Open account menu" title={authSession?.user.name || 'Account menu'}>{authSession?.user.image ? <Image src={authSession.user.image} alt="" width={28} height={28} unoptimized /> : <UserRound size={15} />}</summary><div className="profile-menu-popover"><a href="/profile"><UserRound size={15} />Profile</a><button type="button" onClick={async () => { await authClient.signOut(); window.location.replace('/login'); }}><LogOut size={15} />Log out</button></div></details></div>
        </aside>

        <main className="main-content" id="today">
          <header className="topbar">
            <div className="date-stepper glass-chip">
              <button className="icon-button" aria-label="Previous day" onClick={() => shiftDate(-1)}><ArrowLeft size={17} /></button>
              <span>{dateLabel}</span>
              <button className="icon-button" aria-label="Next day" onClick={() => shiftDate(1)}><ArrowRight size={17} /></button>
            </div>
            <div className="topbar-tools">
              <span className="glass-chip stat-chip"><Flame size={17} className="flame" fill="currentColor" />5 day streak</span>
              <span className="glass-chip stat-chip">120 pts</span>
              <span className="glass-chip stat-chip">Level 2</span>
              <div className="sky-switch glass-chip" role="group" aria-label="Sky atmosphere">
                <button className={sky === 'Auto' ? 'selected' : ''} onClick={() => setSky('Auto')}>Auto</button>
                <button className={sky === 'Morning' ? 'selected' : ''} aria-label="Morning sky" onClick={() => setSky('Morning')}><Sunrise size={15} /></button>
                <button className={sky === 'Day' ? 'selected' : ''} aria-label="Day sky" onClick={() => setSky('Day')}><Sun size={15} /></button>
                <button className={sky === 'Night' ? 'selected' : ''} aria-label="Night sky" onClick={() => setSky('Night')}><Moon size={15} /></button>
              </div>
            </div>
          </header>

          <section className="greeting-row">
            <div className="greeting-copy">
              <p className="eyebrow">A new day, a little more progress</p>
              <h1>Good evening, {firstName}</h1>
              <p className="word-line">My word for 2027 is <em>Optimistic</em><button className="tiny-edit" aria-label="Edit 2027 word"><Edit3 size={14} /></button></p>
            </div>
            <div className="summit-card glass-panel">
              <div className="progress-ring" style={{ '--progress': `${percent}%` } as React.CSSProperties}><span>{percent}%</span></div>
              <div><strong>{complete} of {habits.length} done</strong><small>{complete === habits.length ? 'Summit reached for today!' : `${habits.length - complete} more step${habits.length - complete === 1 ? '' : 's'} to the summit`}</small></div>
            </div>
          </section>

          <article className="reset-card glass-panel">
            <div><h2>My December reset</h2><p>Look back on the month, archive wins, and set intentions for January 2027</p></div>
            <a className="primary-button" href="/reset">Begin reset<ArrowRight size={16} /></a>
          </article>

          <section className="action-grid">
            <article className="content-card glass-panel">
              <div><h2>Today&apos;s priority</h2><p>The one thing that matters most</p></div>
              <form className="priority-form" onSubmit={(event) => { event.preventDefault(); }}>
                <input aria-label="Today's priority" value={priority} onChange={(event) => setPriority(event.target.value)} />
                <button className="primary-button compact" type="submit">Set</button>
              </form>
            </article>
            <article className="content-card glass-panel">
              <div><h2>Quick add</h2><p>Capture a to-do or calendar reminder</p></div>
              <form className="quick-form" onSubmit={addTodo}>
                <input aria-label="Add a to-do" placeholder="Add a to-do" value={quickTitle} onChange={(event) => setQuickTitle(event.target.value)} />
                <select aria-label="Schedule day" defaultValue="Today"><option>Today</option><option>Tomorrow</option><option>Jan 1, 2027</option></select>
                <button className="primary-button compact" type="submit"><Plus size={15} />Add</button>
              </form>
              {todos.length > 0 && <ul className="todo-list">{todos.map((todo, index) => <li key={`${todo}-${index}`}><Check size={14} />{todo}<button aria-label={`Remove ${todo}`} onClick={() => setTodos((current) => current.filter((_, item) => item !== index))}><X size={14} /></button></li>)}</ul>}
            </article>
          </section>

          <article className="habits-card glass-panel" id="habits">
            <header className="habits-header"><div><h2>Daily habits</h2><p>Each completed habit moves your hiker up the trail</p></div><span>{complete} of {habits.length} done</span></header>
            <div className="habit-list">
              {habits.map((habit) => <label className={`habit-row ${habit.done ? 'is-done' : ''}`} key={habit.id}>
                <span className="habit-name"><input type="checkbox" checked={habit.done} onChange={() => setHabits((current) => current.map((item) => item.id === habit.id ? { ...item, done: !item.done } : item))} /><span className="custom-check"><Check size={13} /></span>{habit.title}</span>
                <span className="habit-points">+10 pts</span>
              </label>)}
            </div>
          </article>
        </main>
      </div>
    </div>
  );
}
