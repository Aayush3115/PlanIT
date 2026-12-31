import Image from 'next/image';
import { AuthSignOut } from "@/components/auth-sign-out";
import { CalendarDays, CheckCircle2, UserRound, Edit3, Flag, Grid2X2, RotateCcw, Sparkles, Images, Sun } from 'lucide-react';

const navigation = [
  { label: 'Today', href: '/', icon: Sun }, { label: 'Journal', href: '/journal', icon: Edit3 },
  { label: 'Goals', href: '/goals', icon: Flag }, { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Habits', href: '/habits', icon: CheckCircle2 }, { label: 'Reset', href: '/reset', icon: RotateCcw },
  { label: 'Year', href: '/year', icon: Grid2X2 }, { label: 'Vision board', href: '/vision', icon: Images },
];
const months = [
  ['January', 'Q1', 'Portfolio launch & base mileage'],
  ['February', 'Q1', '10k practice race & winter reset'],
  ['March', 'Q1', 'Q1 review & spring studio refresh'],
  ['April', 'Q2', 'Half-marathon race day'],
  ['May', 'Q2', 'Book #10 & coastal weekend'],
  ['June', 'Q2', 'Mid-year reflection & Kyoto booking'],
  ['July', 'Q3', 'Summer creative sprint'],
  ['August', 'Q3', 'Travel savings target complete'],
  ['September', 'Q3', 'Autumn routine & Q3 reset'],
  ['October', 'Q4', 'Kyoto & Japanese Alps trip'],
  ['November', 'Q4', 'Gratitude month & Book #22'],
  ['December', 'Q4', 'Year-end retrospective & 2028 word'],
];

export default function YearPage() {
  return <div className="planner-page year-page">
    <div className="year-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel">
        <div><div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div>
          <nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <a key={label} className={`nav-link ${label === 'Year' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</a>)}</nav>
        </div><div className="sync-status"><span>Synced · Saved</span><details className="profile-menu"><summary className="profile-icon" aria-label="Open account menu" title="Account menu"><UserRound size={15} /></summary><div className="profile-menu-popover"><a href="/profile"><UserRound size={15} />Profile</a><AuthSignOut /></div></details></div>
      </aside>

      <main className="main-content year-main">
        <header className="year-topbar"><div><h1>2027 at a Glance</h1><p>Word for the year: <em>Optimistic</em></p></div><span className="days-ahead"><Sparkles size={16} />365 DAYS AHEAD</span></header>
        <section className="year-month-grid" aria-label="2027 monthly plan">{months.map(([name, quarter, note], index) => <a className={`year-month-card glass-panel quarter-${quarter.toLowerCase()}`} href="/calendar" key={name}>
          <div className="year-month-heading"><h2>{name}</h2><span>{quarter}</span></div><p>{note}</p><div className="month-card-footer"><span className="month-progress"><i style={{ width: `${[24, 31, 38, 42, 49, 55, 62, 69, 75, 82, 90, 100][index]}%` }} /></span><span className="month-number">{String(index + 1).padStart(2, '0')}</span></div>
        </a>)}</section>
      </main>
    </div>
  </div>;
}
