'use client';

import { ProfileMenu } from "@/components/profile-menu";
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, Edit3,
  Flag, Grid2X2, Plus, RotateCcw, Images, Sun, X,
} from 'lucide-react';
import { createCalendarEvent, getCalendarData, saveCalendarNote } from '../planner-actions';

type Category = 'Event' | 'Goal' | 'Habit' | 'Journal reset' | 'To-do';
type CalendarItem = { id: string; day: string; title: string; category: string };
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
const filters = ['All items', 'Events', 'Goals', 'Habits', 'Journal resets', 'To-dos'] as const;
type Filter = typeof filters[number];
const eventColors: Record<string, string> = { Event: 'event', Goal: 'goal', Habit: 'habit', 'Journal reset': 'reset', 'To-do': 'todo' };
const filterCategories: Record<Filter, string> = { 'All items': '', Events: 'event', Goals: 'goal', Habits: 'habit', 'Journal resets': 'journal reset', 'To-dos': 'to-do' };
const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

function isoDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function CalendarPage() {
  const [month, setMonth] = useState(new Date(2027, 0, 1));
  const [view, setView] = useState<'Month' | 'Week' | 'Year'>('Month');
  const [filter, setFilter] = useState<Filter>('All items');
  const [items, setItems] = useState<CalendarItem[]>([]);
  const [goals, setGoals] = useState<{ id: string; title: string; area: string; period: string }[]>([]);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState('2027-01-01');
  const [showEventForm, setShowEventForm] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventCategory, setEventCategory] = useState<Category>('Event');
  const [note, setNote] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => { getCalendarData(month.getFullYear(), selectedDate).then((data) => { setItems(data.events); setGoals(data.goals); setNote(data.note); }).catch(() => setError('Could not load your calendar. Refresh to try again.')); }, [month, selectedDate]);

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
  const visibleItems = items.filter((item) => filter === 'All items' || item.category.toLowerCase().startsWith(filterCategories[filter]));

  function shiftMonth(direction: number) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + direction, 1));
  }

  function addEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = eventTitle.trim();
    if (!title) return;
    createCalendarEvent(selectedDate, title, eventCategory).then((item) => { setItems((current) => [...current, item]); setEventTitle(''); setShowEventForm(false); setError(''); }).catch(() => setError('Could not save this calendar item.'));
  }

  function renderDay(date: Date, index: number, compact = false) {
    const dayItems = visibleItems.filter((item) => item.day === isoDate(date));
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
          <nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <Link key={label} className={`nav-link ${label === 'Calendar' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</Link>)}</nav>
        </div>
        <div className="sync-status"><span>Synced · Saved</span><ProfileMenu /></div>
      </aside>

      <main className="main-content calendar-main">
        <header className="calendar-topbar">
          <div><h1>{monthNames[month.getMonth()]} {month.getFullYear()}</h1><p>Schedule events, track quarterly goals, and keep habits visible.</p></div>
          <div className="calendar-top-actions">
            <div className="view-switch" role="group" aria-label="Calendar view">{(['Month', 'Week', 'Year'] as const).map((option) => <button key={option} className={view === option ? 'active' : ''} onClick={() => setView(option)}>{option}</button>)}</div>
            <button className="primary-button" onClick={() => setShowEventForm((open) => !open)}><Plus size={16} />Add event</button>
          </div>
        </header>

        {error && <p role="alert" className="planner-error">{error}</p>}

        {showEventForm && <form className="event-form glass-panel" onSubmit={addEvent}>
          <label>Event title<input autoFocus value={eventTitle} onChange={(event) => setEventTitle(event.target.value)} placeholder="What’s happening?" /></label>
          <label>Date<input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} /></label>
          <label>Type<select value={eventCategory} onChange={(event) => setEventCategory(event.target.value as Category)}><option>Event</option><option>To-do</option><option>Goal</option><option>Habit</option><option>Journal reset</option></select></label>
          <button className="primary-button" type="submit">Add to calendar</button>
          <button type="button" className="close-event" aria-label="Close event form" onClick={() => setShowEventForm(false)}><X size={16} /></button>
        </form>}

        <div className="calendar-filters" role="group" aria-label="Filter calendar items">{filters.map((option) => <button key={option} className={filter === option ? 'active' : ''} aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}</button>)}</div>

        <div className="calendar-layout">
          <section className="month-card glass-panel">
            <header className="month-card-header"><div><h2>{monthNames[month.getMonth()]} {month.getFullYear()}</h2><span className="quarter-pill">Q{Math.floor(month.getMonth() / 3) + 1}</span></div><div className="month-controls"><button className="icon-button" aria-label="Previous month" onClick={() => shiftMonth(-1)}><ArrowLeft size={17} /></button><button className="icon-button" aria-label="Next month" onClick={() => shiftMonth(1)}><ArrowRight size={17} /></button></div></header>
            {view === 'Month' && renderMonthGrid(monthCells)}
            {view === 'Week' && <div className="week-view">{renderMonthGrid(weekCells)}</div>}
            {view === 'Year' && <div className="year-overview">{monthNames.map((name, index) => <button key={name} onClick={() => { setMonth(new Date(month.getFullYear(), index, 1)); setView('Month'); }}><strong>{name.slice(0, 3)}</strong><span>{items.filter((item) => new Date(`${item.day}T12:00:00`).getMonth() === index && new Date(`${item.day}T12:00:00`).getFullYear() === month.getFullYear()).length} items</span></button>)}</div>}
            <div className="selected-date-line"><CalendarDays size={15} /><span>Selected: {new Date(`${selectedDate}T12:00:00`).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}</span></div>
          </section>

          <aside className="calendar-rail">
            <section className="goals-overview glass-panel" id="goals"><header><div><h2>Goals</h2><p>Your saved planning areas</p></div><span className="active-count">{goals.length} Active</span></header>
              <div className="calendar-goals">{goals.map((goal) => <article className="calendar-goal" key={goal.id}><div className="goal-title-line"><strong>{goal.title}</strong><span>{goal.period}</span></div><p>{goal.area}</p></article>)}</div>
            </section>
            <form className="quick-note glass-panel" onSubmit={(event) => { event.preventDefault(); saveCalendarNote(selectedDate, note).then(() => { setNoteSaved(true); window.setTimeout(() => setNoteSaved(false), 2000); }).catch(() => setError('Could not save the note.')); }}><header><h3>Quick journal note</h3><Edit3 size={16} /></header><textarea rows={3} aria-label="Quick journal note" placeholder="Jot a thought for this day..." value={note} onChange={(event) => setNote(event.target.value)} /><button className="note-save" type="submit">{noteSaved ? 'Saved' : 'Save note'}</button></form>
          </aside>
        </div>
      </main>
    </div>
  </div>;
}
