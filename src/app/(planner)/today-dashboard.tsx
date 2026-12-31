'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import {
  ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2,
  Edit3, Flag, Flame, Grid2X2, Moon, Plus, RotateCcw, Images,
  Sun, Sunrise, X,
} from 'lucide-react';
import { ProfileMenu } from '@/components/profile-menu';
import {
  addDashboardTodo, addDailyPriority, loadDashboardDay, removeDashboardTodo,
  saveDashboardPreferences, setDashboardHabitDone,
} from './today-actions';
import type { DashboardData } from '@/lib/today/types';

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

function shiftDay(day: string, amount: number) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function formatDay(day: string) {
  return new Intl.DateTimeFormat('en', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${day}T12:00:00Z`));
}

export function TodayDashboard({ initialData, firstName }: { initialData: DashboardData; firstName: string }) {
  const [data, setData] = useState(initialData);
  const [priorityDraft, setPriorityDraft] = useState('');
  const [quickTitle, setQuickTitle] = useState('');
  const [todoOffset, setTodoOffset] = useState('0');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const percent = data.habits.length ? Math.round((data.complete / data.habits.length) * 100) : 0;

  async function changeDay(amount: number) {
    const nextDay = shiftDay(data.day, amount);
    setBusy(true);
    try {
      const next = await loadDashboardDay(nextDay);
      setData(next);
      setPriorityDraft('');
      setMessage('');
    } catch {
      setMessage('Could not load that day. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function savePriority(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const item = await addDailyPriority(data.day, priorityDraft);
      setData((current) => ({ ...current, priorities: [...current.priorities, item] }));
      setPriorityDraft('');
      setMessage('Priority saved.');
    } catch {
      setMessage('Could not save the priority. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function addTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const targetDay = shiftDay(data.day, Number(todoOffset));
    setBusy(true);
    try {
      const todo = await addDashboardTodo(quickTitle, targetDay);
      if (targetDay === data.day) setData((current) => ({ ...current, todos: [...current.todos, todo] }));
      setQuickTitle('');
      setMessage('To-do saved.');
    } catch {
      setMessage('Could not save the to-do. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function removeTodo(id: string) {
    setData((current) => ({ ...current, todos: current.todos.filter((todo) => todo.id !== id) }));
    try {
      await removeDashboardTodo(id);
    } catch {
      setMessage('Could not remove the to-do. Please try again.');
      const refreshed = await loadDashboardDay(data.day);
      setData(refreshed);
    }
  }

  async function toggleHabit(id: string, done: boolean) {
    const nextHabits = data.habits.map((item) => item.id === id ? { ...item, done } : item);
    setData((current) => ({ ...current, habits: nextHabits, complete: nextHabits.filter((item) => item.done).length }));
    try {
      await setDashboardHabitDone(id, data.day, done);
      const refreshed = await loadDashboardDay(data.day);
      setData(refreshed);
    } catch {
      setMessage('Could not save habit progress. Please try again.');
      const refreshed = await loadDashboardDay(data.day);
      setData(refreshed);
    }
  }

  async function updateSky(sky: string) {
    setData((current) => ({ ...current, sky }));
    try {
      const preferences = await saveDashboardPreferences(data.yearWord, sky);
      setData((current) => ({ ...current, ...preferences }));
    } catch {
      setMessage('Could not save the sky preference. Please try again.');
    }
  }

  async function editYearWord() {
    const word = window.prompt('Your word for 2027', data.yearWord);
    if (word === null || !word.trim()) return;
    try {
      const preferences = await saveDashboardPreferences(word, data.sky);
      setData((current) => ({ ...current, ...preferences }));
    } catch {
      setMessage('Could not save your year word. Please try again.');
    }
  }

  return (
    <div className={`planner-page sky-${data.sky.toLowerCase()}`}>
      <div className="scenic-backdrop" aria-hidden="true" />
      <div className="planner-shell">
        <aside className="sidebar glass-panel">
          <div>
            <div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div>
            <nav className="side-nav" aria-label="Planner sections">
              {navigation.map(({ label, href, icon: Icon }, index) => <a key={label} className={`nav-link ${index === 0 ? 'active' : ''}`} href={href}><Icon size={18} strokeWidth={index === 0 ? 2.4 : 1.9} />{label}</a>)}
            </nav>
          </div>
          <div className="sync-status"><span>Synced · Saved</span><ProfileMenu /></div>
        </aside>

        <main className="main-content" id="today" aria-busy={busy}>
          <header className="topbar">
            <div className="date-stepper glass-chip">
              <button className="icon-button" aria-label="Previous day" onClick={() => changeDay(-1)} disabled={busy}><ArrowLeft size={17} /></button>
              <span>{formatDay(data.day)}</span>
              <button className="icon-button" aria-label="Next day" onClick={() => changeDay(1)} disabled={busy}><ArrowRight size={17} /></button>
            </div>
            <div className="topbar-tools">
              <span className="glass-chip stat-chip"><Flame size={17} className="flame" fill="currentColor" />{data.streak} day streak</span>
              <span className="glass-chip stat-chip">{data.points} pts</span>
              <span className="glass-chip stat-chip">Level {data.level}</span>
              <div className="sky-switch glass-chip" role="group" aria-label="Sky atmosphere">
                <button className={data.sky === 'Auto' ? 'selected' : ''} onClick={() => updateSky('Auto')}>Auto</button>
                <button className={data.sky === 'Morning' ? 'selected' : ''} aria-label="Morning sky" onClick={() => updateSky('Morning')}><Sunrise size={15} /></button>
                <button className={data.sky === 'Day' ? 'selected' : ''} aria-label="Day sky" onClick={() => updateSky('Day')}><Sun size={15} /></button>
                <button className={data.sky === 'Night' ? 'selected' : ''} aria-label="Night sky" onClick={() => updateSky('Night')}><Moon size={15} /></button>
              </div>
            </div>
          </header>

          <section className="greeting-row">
            <div className="greeting-copy">
              <p className="eyebrow">A new day, a little more progress</p>
              <h1>Good evening, {firstName}</h1>
              <p className="word-line">My word for 2027 is <em>{data.yearWord}</em><button className="tiny-edit" aria-label="Edit 2027 word" onClick={editYearWord}><Edit3 size={14} /></button></p>
            </div>
            <div className="summit-card glass-panel">
              <div className="progress-ring" style={{ '--progress': `${percent}%` } as React.CSSProperties}><span>{percent}%</span></div>
              <div><strong>{data.complete} of {data.habits.length} done</strong><small>{data.complete === data.habits.length ? 'Summit reached for today!' : `${data.habits.length - data.complete} more step${data.habits.length - data.complete === 1 ? '' : 's'} to the summit`}</small></div>
            </div>
          </section>

          <article className="reset-card glass-panel">
            <div><h2>My December reset</h2><p>Look back on the month, archive wins, and set intentions for January 2027</p></div>
            <a className="primary-button" href="/reset">Begin reset<ArrowRight size={16} /></a>
          </article>

          <section className="action-grid">
            <article className="content-card glass-panel">
              <div><h2>Today&apos;s priority</h2><p>The one thing that matters most</p></div>
              <form className="priority-form" onSubmit={savePriority}>
                <input aria-label="Today's priority" placeholder="Add a priority" value={priorityDraft} onChange={(event) => setPriorityDraft(event.target.value)} maxLength={240} />
                <button className="primary-button compact" type="submit" disabled={busy || !priorityDraft.trim()}>Set</button>
              </form>
              {data.priorities.length > 0 && <ol className="priority-list">{data.priorities.map((item) => <li key={item.id}>{item.title}</li>)}</ol>}
            </article>
            <article className="content-card glass-panel">
              <div><h2>Quick add</h2><p>Capture a to-do or calendar reminder</p></div>
              <form className="quick-form" onSubmit={addTodo}>
                <input aria-label="Add a to-do" placeholder="Add a to-do" value={quickTitle} onChange={(event) => setQuickTitle(event.target.value)} maxLength={180} />
                <select aria-label="Schedule day" value={todoOffset} onChange={(event) => setTodoOffset(event.target.value)}><option value="0">Today</option><option value="1">Tomorrow</option></select>
                <button className="primary-button compact" type="submit" disabled={busy}><Plus size={15} />Add</button>
              </form>
              {data.todos.length > 0 && <ul className="todo-list">{data.todos.map((todo) => <li key={todo.id}><Check size={14} />{todo.title}<button aria-label={`Remove ${todo.title}`} onClick={() => removeTodo(todo.id)}><X size={14} /></button></li>)}</ul>}
            </article>
          </section>

          <article className="habits-card glass-panel" id="habits">
            <header className="habits-header"><div><h2>Daily habits</h2><p>Each completed habit moves your hiker up the trail</p></div><span>{data.complete} of {data.habits.length} done</span></header>
            <div className="habit-list">
              {data.habits.map((item) => <label className={`habit-row ${item.done ? 'is-done' : ''}`} key={item.id}>
                <span className="habit-name"><input type="checkbox" checked={item.done} onChange={(event) => toggleHabit(item.id, event.target.checked)} /><span className="custom-check"><Check size={13} /></span>{item.title}</span>
                <span className="habit-points">+10 pts</span>
              </label>)}
            </div>
          </article>
          {message && <p className="dashboard-status" role="status">{message}</p>}
        </main>
      </div>
    </div>
  );
}
