'use client';

import { AuthSignOut } from "@/components/auth-sign-out";
import { useMemo, useState, type FormEvent } from 'react';
import Image from 'next/image';
import {
  ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, UserRound, Edit3,
  Flag, Grid2X2, Plus, RotateCcw, Sparkles, Images, Sun, X,
} from 'lucide-react';

type Category = 'Event' | 'Goal' | 'Habit' | 'Journal reset';
type CalendarItem = { id: number; date: string; title: string; category: Category };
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
const initialItems: CalendarItem[] = [
  { id: 1, date: '2026-12-29', title: 'Today', category: 'Habit' },
  { id: 2, date: '2026-12-31', title: 'Reset', category: 'Journal reset' },
  { id: 3, date: '2027-01-01', title: '2027 Kickoff', category: 'Goal' },
  { id: 4, date: '2027-01-04', title: '5k Run', category: 'Habit' },
  { id: 5, date: '2027-01-08', title: 'Book club', category: 'Event' },
  { id: 6, date: '2027-01-10', title: 'Weekly check', category: 'Journal reset' },
  { id: 7, date: '2027-01-15', title: 'Portfolio', category: 'Goal' },
];
const filters = ['All items', 'Events', 'Goals', 'Habits', 'Journal resets'] as const;
type Filter = typeof filters[number];
const eventColors: Record<Category, string> = { Event: 'event', Goal: 'goal', Habit: 'habit', 'Journal reset': 'reset' };
const goals = [
  { title: 'Run first half-marathon', progress: '4 / 12 wks', detail: 'Health · Target Apr 2027', value: 33, color: 'sage' },
  { title: 'Launch personal portfolio', progress: '65%', detail: 'Career · Target Jan 15', value: 65, color: 'pine' },
  { title: 'Read 24 books in 2027', progress: '2 / 24', detail: 'Growth · Year-long', value: 8, color: 'lavender' },
];
const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

function isoDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function CalendarPage() {
  const [month, setMonth] = useState(new Date(2027, 0, 1));
  const [view, setView] = useState<'Month' | 'Week' | 'Year'>('Month');
  const [filter, setFilter] = useState<Filter>('All items');
  const [items, setItems] = useState(initialItems);
  const [selectedDate, setSelectedDate] = useState('2027-01-01');
  const [showEventForm, setShowEventForm] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventCategory, setEventCategory] = useState<Category>('Event');
  const [note, setNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  const monthCells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const mondayOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const cellCount = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;
    return Array.from({ length: cellCount }, (_, index) => new Date(month.getFullYear(), month.getMonth(), index - mondayOffset + 1));
  }, [month]);
  const weekCells = useMemo(() => {
    const selected = new Date(`${selectedDate}T12:00:00`);
    const mondayOffset = (selected.getDay() + 6) % 7;
    const monday = new Date(selected);
    monday.setDate(selected.getDate() - mondayOffset);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      return date;
    });
  }, [selectedDate]);
  const visibleItems = items.filter((item) => filter === 'All items' || item.category.toLowerCase().startsWith(filter === 'Journal resets' ? 'journal' : filter.slice(0, -1).toLowerCase()));

  function shiftMonth(direction: number) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + direction, 1));
  }

  function addEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = eventTitle.trim();
    if (!title) return;
    setItems((current) => [...current, { id: Date.now(), date: selectedDate, title, category: eventCategory }]);
    setEventTitle('');
    setShowEventForm(false);
  }

  function renderDay(date: Date, index: number, compact = false) {
    const dayItems = visibleItems.filter((item) => item.date === isoDate(date));
    const isCurrentMonth = date.getMonth() === month.getMonth();
    return <button key={`${isoDate(date)}-${index}`} type="button" className={`calendar-day ${isCurrentMonth ? '' : 'outside-month'} ${selectedDate === isoDate(date) ? 'selected-day' : ''}`} onClick={() => setSelectedDate(isoDate(date))} aria-label={`${date.toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })}${dayItems.length ? `, ${dayItems.length} items` : ''}`}>
      <span className="calendar-day-number">{date.getDate()}</span>
      <span className="calendar-day-items">{dayItems.slice(0, compact ? 1 : 2).map((item) => <span key={item.id} className={`calendar-event ${eventColors[item.category]}`}>{item.title}</span>)}</span>
      {!compact && dayItems.length > 2 && <span className="more-items">+{dayItems.length - 2} more</span>}
    </button>;
  }

  function renderMonthGrid(cells: Date[], compact = false) {
    return <><div className="weekday-grid">{weekdays.map((day) => <span key={day}>{compact ? day.slice(0, 1) : day}</span>)}</div><div className={`calendar-grid ${compact ? 'compact-grid' : ''}`}>{cells.map((date, index) => renderDay(date, index, compact))}</div></>;
  }

  return <div className="planner-page calendar-page">
    <div className="calendar-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel">
        <div>
          <div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div>
          <nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <a key={label} className={`nav-link ${label === 'Calendar' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</a>)}</nav>
        </div>
        <div className="sync-status"><span>Synced · Saved</span><details className="profile-menu"><summary className="profile-icon" aria-label="Open account menu" title="Account menu"><UserRound size={15} /></summary><div className="profile-menu-popover"><a href="/profile"><UserRound size={15} />Profile</a><AuthSignOut /></div></details></div>
      </aside>

      <main className="main-content calendar-main">
        <header className="calendar-topbar">
          <div><h1>{monthNames[month.getMonth()]} {month.getFullYear()}</h1><p>Schedule events, track quarterly goals, and keep habits visible.</p></div>
          <div className="calendar-top-actions">
            <div className="view-switch" role="group" aria-label="Calendar view">{(['Month', 'Week', 'Year'] as const).map((option) => <button key={option} className={view === option ? 'active' : ''} onClick={() => setView(option)}>{option}</button>)}</div>
            <button className="primary-button" onClick={() => setShowEventForm((open) => !open)}><Plus size={16} />Add event</button>
          </div>
        </header>

        {showEventForm && <form className="event-form glass-panel" onSubmit={addEvent}>
          <label>Event title<input autoFocus value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} placeholder="What’s happening?" /></label>
          <label>Date<input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} /></label>
          <label>Type<select value={eventCategory} onChange={(event) => setEventCategory(event.target.value as Category)}><option>Event</option><option>Goal</option><option>Habit</option><option>Journal reset</option></select></label>
          <button className="primary-button" type="submit">Add to calendar</button>
          <button type="button" className="close-event" aria-label="Close event form" onClick={() => setShowEventForm(false)}><X size={16} /></button>
        </form>}

        <div className="calendar-filters" role="group" aria-label="Filter calendar items">{filters.map((option) => <button key={option} className={filter === option ? 'active' : ''} aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}</button>)}</div>

        <div className="calendar-layout">
          <section className="month-card glass-panel">
            <header className="month-card-header"><div><h2>{monthNames[month.getMonth()]} {month.getFullYear()}</h2><span className="quarter-pill">Q{Math.floor(month.getMonth() / 3) + 1}</span></div><div className="month-controls"><button className="icon-button" aria-label="Previous month" onClick={() => shiftMonth(-1)}><ArrowLeft size={17} /></button><button className="icon-button" aria-label="Next month" onClick={() => shiftMonth(1)}><ArrowRight size={17} /></button></div></header>
            {view === 'Month' && renderMonthGrid(monthCells)}
            {view === 'Week' && <div className="week-view">{renderMonthGrid(weekCells)}</div>}
            {view === 'Year' && <div className="year-overview">{monthNames.map((name, index) => <button key={name} onClick={() => { setMonth(new Date(month.getFullYear(), index, 1)); setView('Month'); }}><strong>{name.slice(0, 3)}</strong><span>{items.filter((item) => new Date(`${item.date}T12:00:00`).getMonth() === index && new Date(`${item.date}T12:00:00`).getFullYear() === month.getFullYear()).length} items</span></button>)}</div>}
            <div className="selected-date-line"><CalendarDays size={15} /><span>Selected: {new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}</span></div>
          </section>

          <aside className="calendar-rail">
            <section className="goals-overview glass-panel" id="goals"><header><div><h2>2027 Goals</h2><p>Active Q1 milestones</p></div><span className="active-count">3 Active</span></header>
              <div className="calendar-goals">{goals.map((goal) => <article className="calendar-goal" key={goal.title}><div className="goal-title-line"><strong>{goal.title}</strong><span>{goal.progress}</span></div><p>{goal.detail}</p><div className="goal-meter"><i className={goal.color} style={{ width: `${goal.value}%` }} /></div></article>)}</div>
            </section>
            <form className="quick-note glass-panel" onSubmit={(event) => { event.preventDefault(); setNoteSaved(true); window.setTimeout(() => setNoteSaved(false), 2000); }}><header><h3>Quick journal note</h3><Edit3 size={16} /></header><textarea rows={3} aria-label="Quick journal note" placeholder="Jot a thought for January..." value={note} onChange={(event) => setNote(event.target.value)} /><button className="note-save" type="submit">{noteSaved ? 'Saved' : 'Save note'}</button></form>
          </aside>
        </div>
      </main>
    </div>
  </div>;
}
