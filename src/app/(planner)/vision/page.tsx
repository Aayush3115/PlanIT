'use client';

import { AuthSignOut } from "@/components/auth-sign-out";
import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import { CalendarDays, CheckCircle2, UserRound, Edit3, Flag, Grid2X2, Plus, RotateCcw, Sparkles, Images, Sun, X } from 'lucide-react';

type Vision = { id: number; category: string; title: string; note: string; art: string };
const navigation = [
  { label: 'Today', href: '/', icon: Sun }, { label: 'Journal', href: '/journal', icon: Edit3 },
  { label: 'Goals', href: '/goals', icon: Flag }, { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Habits', href: '/habits', icon: CheckCircle2 }, { label: 'Reset', href: '/reset', icon: RotateCcw },
  { label: 'Year', href: '/year', icon: Grid2X2 }, { label: 'Vision board', href: '/vision', icon: Images },
];
const initialVisions: Vision[] = [
  { id: 1, category: 'Career', title: 'Make meaningful work', note: 'Publish a portfolio that tells the story behind the work.', art: 'portfolio' },
  { id: 2, category: 'Health', title: 'Find my steady pace', note: 'Build strength patiently. Celebrate the half-marathon finish.', art: 'trail' },
  { id: 3, category: 'Travel', title: 'A fall in Kyoto', note: 'Slow mornings, mountain air, and a new place to explore.', art: 'kyoto' },
  { id: 4, category: 'Growth', title: 'A year of good books', note: 'Make room for curiosity, one chapter at a time.', art: 'books' },
];

export default function VisionPage() {
  const [visions, setVisions] = useState(initialVisions);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Personal');
  const [note, setNote] = useState('');

  function addVision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setVisions((current) => [...current, { id: Date.now(), category, title: cleanTitle, note: note.trim() || 'A reminder of what I am growing toward.', art: 'new' }]);
    setTitle('');
    setNote('');
    setShowForm(false);
  }

  return <div className="planner-page vision-page">
    <div className="vision-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel"><div><div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div><nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <a key={label} className={`nav-link ${label === 'Vision board' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</a>)}</nav></div><div className="sync-status"><span>Synced · Saved</span><details className="profile-menu"><summary className="profile-icon" aria-label="Open account menu" title="Account menu"><UserRound size={15} /></summary><div className="profile-menu-popover"><a href="/profile"><UserRound size={15} />Profile</a><AuthSignOut /></div></details></div></aside>
      <main className="main-content vision-main">
        <header className="vision-heading"><div><span className="vision-kicker"><Sparkles size={14} /> YOUR NORTH STAR</span><h1>Vision Board</h1><p>A visual reminder of the life you&apos;re building, one small step at a time.</p></div><button className="primary-button" onClick={() => setShowForm((open) => !open)}><Plus size={16} />Add vision</button></header>
        <section className="vision-word-card glass-panel"><div><span>WORD FOR 2027</span><h2>Optimistic</h2><p>Choose curiosity over perfection. Make space for progress, and trust the path you&apos;re on.</p></div><div className="vision-word-mark"><Sparkles size={25} /><span>01 / 01</span></div></section>
        {showForm && <form className="new-vision-form glass-panel" onSubmit={addVision}><label>Vision<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What are you looking forward to?" /></label><label>Area<select value={category} onChange={(event) => setCategory(event.target.value)}><option>Personal</option><option>Health</option><option>Career</option><option>Growth</option><option>Travel</option></select></label><label>Note<input value={note} onChange={(event) => setNote(event.target.value)} placeholder="A few words to remember why" /></label><button className="primary-button" type="submit">Add to board</button><button className="close-vision-form" type="button" aria-label="Close add vision form" onClick={() => setShowForm(false)}><X size={16} /></button></form>}
        <div className="vision-board-heading"><div><h2>What I&apos;m growing toward</h2><p>Keep your intentions close when the day gets busy.</p></div><span>{visions.length} intentions</span></div>
        <section className="vision-grid">{visions.map((vision) => <article className={`vision-card glass-panel art-${vision.art}`} key={vision.id}><div className="vision-art" aria-hidden="true"><span>{vision.category}</span><Sparkles size={17} /></div><div className="vision-card-copy"><span className="vision-category">{vision.category}</span><h3>{vision.title}</h3><p>{vision.note}</p></div></article>)}</section>
      </main>
    </div>
  </div>;
}
