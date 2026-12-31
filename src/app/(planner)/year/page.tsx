import Image from 'next/image';
import Link from 'next/link';
import { ProfileMenu } from "@/components/profile-menu";
import { CalendarDays, CheckCircle2, Edit3, Flag, Grid2X2, RotateCcw, Sparkles, Images, Sun } from 'lucide-react';
import { requireSession } from '@/lib/auth/session';
import { loadYearOverview } from '@/lib/planner/year-data';

const navigation = [
  { label: 'Today', href: '/', icon: Sun }, { label: 'Journal', href: '/journal', icon: Edit3 },
  { label: 'Goals', href: '/goals', icon: Flag }, { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Habits', href: '/habits', icon: CheckCircle2 }, { label: 'Reset', href: '/reset', icon: RotateCcw },
  { label: 'Year', href: '/year', icon: Grid2X2 }, { label: 'Vision board', href: '/vision', icon: Images },
];
export default async function YearPage() {
  const session = await requireSession();
  const year = 2027;
  const { yearWord, months } = await loadYearOverview(session.user.id, year);
  return <div className="planner-page year-page">
    <div className="year-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel">
        <div><div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div>
          <nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <Link key={label} className={`nav-link ${label === 'Year' ? 'active' : ''}`} href={href}><Icon size={18} />{label}</Link>)}</nav>
        </div><div className="sync-status"><span>Synced · Saved</span><ProfileMenu /></div>
      </aside>

      <main className="main-content year-main">
        <header className="year-topbar"><div><h1>{year} at a Glance</h1><p>Word for the year: <em>{yearWord}</em></p></div><span className="days-ahead"><Sparkles size={16} />{months.reduce((sum, month) => sum + month.count, 0)} PLANNED ITEMS</span></header>
        <section className="year-month-grid" aria-label={`${year} monthly plan`}>{months.map(({ name, quarter, note, count }, index) => <Link className={`year-month-card glass-panel quarter-${quarter.toLowerCase()}`} href={`/calendar?month=${index + 1}&year=${year}`} key={name}>
          <div className="year-month-heading"><h2>{name}</h2><span>{quarter}</span></div><p>{note}</p><div className="month-card-footer"><span className="month-progress"><i style={{ width: `${Math.min(100, count * 18)}%` }} /></span><span className="month-number">{String(index + 1).padStart(2, '0')}</span></div>
        </Link>)}</section>
      </main>
    </div>
  </div>;
}
