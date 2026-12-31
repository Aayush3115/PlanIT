'use client';

import { AuthSignOut } from "@/components/auth-sign-out";
import { useState } from 'react';
import Image from 'next/image';
import { Award, CalendarDays, Check, CheckCircle2, Edit3, Flag, Flame, Grid2X2, Images, MapPin, RotateCcw, Sparkles, Sun, UserRound, X } from 'lucide-react';

const navigation = [
  { label: 'Today', href: '/', icon: Sun }, { label: 'Journal', href: '/journal', icon: Edit3 },
  { label: 'Goals', href: '/goals', icon: Flag }, { label: 'Calendar', href: '/calendar', icon: CalendarDays },
  { label: 'Habits', href: '/habits', icon: CheckCircle2 }, { label: 'Reset', href: '/reset', icon: RotateCcw },
  { label: 'Year', href: '/year', icon: Grid2X2 }, { label: 'Vision board', href: '/vision', icon: Images },
];
const badges = [
  { title: '7-Day Ember', detail: '7 consecutive days logged', icon: Flame, color: 'ember' },
  { title: 'December Reset', detail: 'Completed year-end review', icon: RotateCcw, color: 'reset-badge' },
  { title: 'Morning Writer', detail: '25+ morning journal entries', icon: Edit3, color: 'writer' },
  { title: '2027 Architect', detail: 'Mapped Q1–Q4 milestones', icon: Flag, color: 'architect' },
];

export default function ProfilePage() {
  const [name, setName] = useState('Aayush');
  const [location, setLocation] = useState('San Francisco, CA');
  const [bio, setBio] = useState('Mapping 2027 with calm morning pages, steady half-marathon training, and deliberate creative work.');
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  function saveProfile() {
    setEditing(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return <div className="planner-page profile-page">
    <div className="profile-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel"><div><div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div><nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <a key={label} className="nav-link" href={href}><Icon size={18} />{label}</a>)}</nav></div><div className="sync-status"><span>{saved ? 'Saved just now' : 'Synced · Saved'}</span><details className="profile-menu"><summary className="profile-icon" aria-label="Open account menu" title="Account menu"><UserRound size={15} /></summary><div className="profile-menu-popover"><a href="/profile"><UserRound size={15} />Profile</a><AuthSignOut /></div></details></div></aside>
      <main className="main-content profile-main">
        <section className="profile-identity glass-panel">
          <div className="profile-identity-content">
            <div className="profile-portrait" aria-hidden="true"><UserRound size={40} strokeWidth={1.4} /></div>
            <div className="profile-copy">
              <div className="profile-name-line">{editing ? <input className="profile-name-input" aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} /> : <h1>{name}</h1>}<span className="level-pill">Level 2 Trailblazer</span></div>
              <p className="profile-handle">@aayush <i>·</i> <MapPin size={13} /> {editing ? <input className="profile-location-input" aria-label="Location" value={location} onChange={(event) => setLocation(event.target.value)} /> : location}</p>
              {editing ? <textarea className="profile-bio-input" aria-label="Profile bio" rows={3} value={bio} onChange={(event) => setBio(event.target.value)} /> : <p className="profile-bio">{bio}</p>}
            </div>
          </div>
          <div className="profile-actions">{editing ? <><button className="subtle-button" onClick={() => setEditing(false)}><X size={15} />Cancel</button><button className="primary-button" onClick={saveProfile}><Check size={15} />Save profile</button></> : <button className="primary-button" onClick={() => setEditing(true)}><Edit3 size={15} />Edit profile</button>}</div>
        </section>

        <section className="profile-stats" aria-label="Planner progress"><article className="profile-stat glass-panel"><span>CURRENT STREAK</span><strong>12 days</strong><Flame size={19} /></article><article className="profile-stat glass-panel"><span>TOTAL POINTS</span><strong>120 pts</strong><Sparkles size={19} /></article><article className="profile-stat glass-panel"><span>JOURNAL ENTRIES</span><strong>42</strong><Edit3 size={19} /></article><article className="profile-stat glass-panel"><span>ACTIVE GOALS</span><strong>6</strong><Flag size={19} /></article></section>

        <div className="profile-details">
          <section className="north-star-profile glass-panel"><div><span>2027 WORD OF THE YEAR</span><h2>Optimistic</h2></div><p>Choose curiosity over perfection, protect quiet mornings, and celebrate weekly progress on the trail.</p><footer><span>Member since Dec 2026</span><span className="q1-ready"><CheckCircle2 size={13} />Q1 READY</span></footer></section>
          <section className="trail-badges glass-panel"><header><div><h2>Trail Badges</h2><p>Milestones unlocked along your 2027 climb</p></div><span>4 OF 12</span></header><div className="badge-list">{badges.map(({ title, detail, icon: Icon, color }) => <article className="badge-row" key={title}><span className={`badge-icon ${color}`}><Icon size={18} /></span><div><h3>{title}</h3><p>{detail}</p></div><Award className="badge-award" size={15} /></article>)}</div></section>
        </div>
      </main>
    </div>
  </div>;
}
