'use client';

import { AuthSignOut } from "@/components/auth-sign-out";
import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import { CalendarDays, CheckCircle2, UserRound, Edit3, Flag, Grid2X2, Plus, RotateCcw, Sparkles, Images, Sun, X } from 'lucide-react';

type Area = 'Health' | 'Career' | 'Growth' | 'Travel';
type Goal = {
  id: number;
  area: Area;
  period: string;
  progress: number;
  title: string;
  description: string;
  milestones: { title: string; done: boolean }[];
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
const initialGoals: Goal[] = [
  { id: 1, area: 'Health', period: 'Q1', progress: 35, title: 'Run my first half-marathon', description: 'Build up to 21.1 km steadily by April 2027 without injury.', milestones: [{ title: 'Complete 4-week base mileage', done: true }, { title: 'Run 10k practice race in February', done: false }] },
  { id: 2, area: 'Career', period: 'Q1', progress: 65, title: 'Launch personal design portfolio', description: 'Publish three deep-dive case studies and refresh studio bio.', milestones: [{ title: 'Write 3 case study drafts', done: true }, { title: 'Ship live site by Jan 15', done: false }] },
  { id: 3, area: 'Growth', period: '2027', progress: 12, title: 'Read 24 books across 2027', description: 'Two books a month across fiction, design craft, and biographies.', milestones: [{ title: 'Curate Q1 reading list', done: true }, { title: 'Read 15 pages every evening', done: false }] },
  { id: 4, area: 'Travel', period: 'Q3', progress: 48, title: 'Autumn trip to Kyoto & Alps', description: 'Save $3,000 by August and book ryokan stays in advance.', milestones: [{ title: 'Automate $300 monthly transfer', done: true }, { title: 'Draft 10-day rail itinerary', done: false }] },
];

export default function GoalsPage() {
  const [goals, setGoals] = useState(initialGoals);
  const [areaFilter, setAreaFilter] = useState<(typeof areas)[number]>('All areas');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<Area>('Health');
  const [period, setPeriod] = useState('Q1');
  const filteredGoals = goals.filter((goal) => areaFilter === 'All areas' || goal.area === areaFilter);

  function addGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setGoals((current) => [...current, { id: Date.now(), area, period, progress: 0, title: cleanTitle, description: 'Add a short description for this goal.', milestones: [{ title: 'Choose the first milestone', done: false }, { title: 'Set a steady weekly rhythm', done: false }] }]);
    setTitle('');
    setShowForm(false);
  }

  function toggleMilestone(goalId: number, milestoneIndex: number) {
    setGoals((current) => current.map((goal) => goal.id !== goalId ? goal : {
      ...goal,
      progress: Math.max(0, Math.min(100, goal.progress + (goal.milestones[milestoneIndex].done ? -5 : 5))),
      milestones: goal.milestones.map((milestone, index) => index === milestoneIndex ? { ...milestone, done: !milestone.done } : milestone),
    }));
  }

  return <div className="planner-page goals-page">
    <div className="goals-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel">
        <div>
          <div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div>
          <nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <a key={label} className={`nav-link ${label === 'Goals' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</a>)}</nav>
        </div>
        <div className="sync-status"><span>Synced · Saved</span><details className="profile-menu"><summary className="profile-icon" aria-label="Open account menu" title="Account menu"><UserRound size={15} /></summary><div className="profile-menu-popover"><a href="/profile"><UserRound size={15} />Profile</a><AuthSignOut /></div></details></div>
      </aside>

      <main className="main-content goals-main">
        <header className="goals-topbar"><div><h1>2027 Goals</h1><p>Break big 2027 intentions into calm quarterly milestones.</p></div><button className="primary-button" onClick={() => setShowForm((open) => !open)}><Plus size={16} />New goal</button></header>
        {showForm && <form className="new-goal-form glass-panel" onSubmit={addGoal}><label>Goal name<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What do you want to work toward?" /></label><label>Life area<select value={area} onChange={(event) => setArea(event.target.value as Area)}>{areas.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label><label>Timeframe<select value={period} onChange={(event) => setPeriod(event.target.value)}><option>Q1</option><option>Q2</option><option>Q3</option><option>Q4</option><option>2027</option></select></label><button className="primary-button" type="submit">Create goal</button><button className="close-goal-form" type="button" aria-label="Close new goal form" onClick={() => setShowForm(false)}><X size={16} /></button></form>}
        <section className="goal-filter-row"><div className="area-filters" role="group" aria-label="Filter by life area">{areas.map((item) => <button key={item} className={areaFilter === item ? 'active' : ''} aria-pressed={areaFilter === item} onClick={() => setAreaFilter(item)}>{item}</button>)}</div><span className="goal-count">6 ACTIVE <i>•</i> 2 COMPLETED</span></section>
        <section className="goals-grid">{filteredGoals.map((goal) => <article className="goal-card glass-panel" key={goal.id}>
          <div className="goal-card-main"><div className="goal-card-meta"><span className="area-pill">{goal.area} · {goal.period}</span><span className="goal-percent">{goal.progress}%</span></div><h2>{goal.title}</h2><p className="goal-description">{goal.description}</p><div className="big-goal-meter"><i className={`meter-${goal.area.toLowerCase()}`} style={{ width: `${goal.progress}%` }} /></div></div>
          <div className="milestone-list">{goal.milestones.map((milestone, index) => <label className={`milestone-row ${milestone.done ? 'completed' : ''}`} key={milestone.title}><input type="checkbox" checked={milestone.done} onChange={() => toggleMilestone(goal.id, index)} /><span className="milestone-check"><CheckCircle2 size={16} /></span><span>{milestone.title}</span></label>)}</div>
        </article>)}</section>
      </main>
    </div>
  </div>;
}
