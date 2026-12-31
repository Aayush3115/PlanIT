'use client';

import { ProfileMenu } from "@/components/profile-menu";
import { useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CalendarDays, CheckCircle2, Edit3, Flag, Grid2X2, Plus, RotateCcw, Images, Sun, X } from 'lucide-react';
import { addGoalMilestone, createGoal, getGoals, setGoalMilestoneDone } from '../planner-actions';

type Area = 'Health' | 'Career' | 'Growth' | 'Travel';
type Goal = {
  id: string;
  area: Area;
  period: string;
  progress: number;
  title: string;
  description: string;
  milestones: { id: string; title: string; done: boolean }[];
};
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
const areas = ['All areas', 'Health', 'Career', 'Growth', 'Travel'] as const;

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [error, setError] = useState('');
  const [areaFilter, setAreaFilter] = useState<(typeof areas)[number]>('All areas');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<Area>('Health');
  const [period, setPeriod] = useState('Q1');
  const [milestoneDrafts, setMilestoneDrafts] = useState<Record<string, string>>({});
  const filteredGoals = goals.filter((goal) => areaFilter === 'All areas' || goal.area === areaFilter);

  useEffect(() => { getGoals().then((items) => setGoals(items as Goal[])).catch(() => setError('Could not load your goals. Refresh to try again.')); }, []);

  function addGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    createGoal(cleanTitle, area, period).then((goal) => { setGoals((current) => [...current, goal as Goal]); setTitle(''); setShowForm(false); setError(''); }).catch(() => setError('Could not create this goal.'));
  }

  function toggleMilestone(goalId: string, milestoneIndex: number) {
    const goal = goals.find((item) => item.id === goalId); const milestone = goal?.milestones[milestoneIndex]; if (!milestone) return;
    const done = !milestone.done;
    setGoals((current) => current.map((item) => item.id !== goalId ? item : { ...item, milestones: item.milestones.map((row, index) => index === milestoneIndex ? { ...row, done } : row), progress: item.milestones.length ? Math.round((item.milestones.filter((row, index) => index === milestoneIndex ? done : row.done).length / item.milestones.length) * 100) : 0 }));
    setGoalMilestoneDone(milestone.id, done).catch(() => setError('Could not save milestone progress.'));
  }

  function addMilestone(goalId: string, event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = milestoneDrafts[goalId]?.trim(); if (!title) return;
    addGoalMilestone(goalId, title).then((milestone) => {
      setGoals((current) => current.map((goal) => goal.id === goalId ? { ...goal, milestones: [...goal.milestones, milestone], progress: Math.round(goal.progress * goal.milestones.length / (goal.milestones.length + 1)) } : goal));
      setMilestoneDrafts((current) => ({ ...current, [goalId]: '' })); setError('');
    }).catch(() => setError('Could not add that milestone.'));
  }

  return <div className="planner-page goals-page">
    <div className="goals-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel">
        <div>
          <div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div>
          <nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <Link key={label} className={`nav-link ${label === 'Goals' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</Link>)}</nav>
        </div>
        <div className="sync-status"><span>Synced · Saved</span><ProfileMenu /></div>
      </aside>

      <main className="main-content goals-main">
        <header className="goals-topbar"><div><h1>2027 Goals</h1><p>Break big 2027 intentions into calm quarterly milestones.</p></div><button className="primary-button" onClick={() => setShowForm((open) => !open)}><Plus size={16} />New goal</button></header>
        {showForm && <form className="new-goal-form glass-panel" onSubmit={addGoal}><label>Goal name<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What do you want to work toward?" /></label><label>Life area<select value={area} onChange={(event) => setArea(event.target.value as Area)}>{areas.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label><label>Timeframe<select value={period} onChange={(event) => setPeriod(event.target.value)}><option>Q1</option><option>Q2</option><option>Q3</option><option>Q4</option><option>2027</option></select></label><button className="primary-button" type="submit">Create goal</button><button className="close-goal-form" type="button" aria-label="Close new goal form" onClick={() => setShowForm(false)}><X size={16} /></button></form>}
        {error && <p role="alert" className="planner-error">{error}</p>}
        <section className="goal-filter-row"><div className="area-filters" role="group" aria-label="Filter by life area">{areas.map((item) => <button key={item} className={areaFilter === item ? 'active' : ''} aria-pressed={areaFilter === item} onClick={() => setAreaFilter(item)}>{item}</button>)}</div><span className="goal-count">{goals.length} ACTIVE</span></section>
        <section className="goals-grid">{filteredGoals.map((goal) => <article className="goal-card glass-panel" key={goal.id}>
          <div className="goal-card-main"><div className="goal-card-meta"><span className="area-pill">{goal.area} · {goal.period}</span><span className="goal-percent">{goal.progress}%</span></div><h2>{goal.title}</h2><p className="goal-description">{goal.description}</p><div className="big-goal-meter"><i className={`meter-${goal.area.toLowerCase()}`} style={{ width: `${goal.progress}%` }} /></div></div>
          <div className="milestone-list">{goal.milestones.map((milestone, index) => <label className={`milestone-row ${milestone.done ? 'completed' : ''}`} key={milestone.id}><input type="checkbox" checked={milestone.done} onChange={() => toggleMilestone(goal.id, index)} /><span className="milestone-check"><CheckCircle2 size={16} /></span><span>{milestone.title}</span></label>)}<form className="goal-milestone-form" onSubmit={(event) => addMilestone(goal.id, event)}><input aria-label={`New milestone for ${goal.title}`} placeholder="Add a milestone" value={milestoneDrafts[goal.id] ?? ''} onChange={(event) => setMilestoneDrafts((current) => ({ ...current, [goal.id]: event.target.value }))} /><button type="submit" aria-label={`Add milestone to ${goal.title}`}><Plus size={15} /></button></form></div>
        </article>)}</section>
      </main>
    </div>
  </div>;
}
