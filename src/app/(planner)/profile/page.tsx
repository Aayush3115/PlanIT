'use client';

import { ProfileMenu } from "@/components/profile-menu";
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Award, CalendarDays, Check, CheckCircle2, Edit3, Flag, Flame, Grid2X2, Images, MapPin, RotateCcw, Sparkles, Sun, UserRound, X } from 'lucide-react';
import { authClient } from '@/lib/auth/client';
import { getPlannerProfile, savePlannerProfile } from '../planner-actions';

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
  const { data: session } = authClient.useSession();
  const avatarInput = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState('');
  const [name, setName] = useState('Aayush');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [stats, setStats] = useState({ journalCount: 0, goalCount: 0, points: 0, yearWord: 'Optimistic' });
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getPlannerProfile().then((profile) => { setName(profile.name); setLocation(profile.location); setBio(profile.bio); setStats({ journalCount: profile.journalCount, goalCount: profile.goalCount, points: profile.points, yearWord: profile.yearWord }); }).catch(() => setAvatarError('Could not load your profile details.'));
  }, []);

  async function saveProfile() {
    const result = await authClient.updateUser({
      name: name.trim(),
      ...(avatarPreview ? { image: avatarPreview } : {}),
    });
    if (result.error) {
      setAvatarError(result.error.message || 'Could not save your profile. Please try again.');
      return;
    }
    try { await savePlannerProfile(location, bio); } catch { setAvatarError('Your name was saved, but the profile details could not be saved.'); return; }
    setEditing(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  function chooseAvatar(file?: File) {
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setAvatarError('Choose a JPG or PNG image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Choose an image smaller than 5 MB.');
      return;
    }
    setAvatarError('');
    setEditing(true);
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(typeof reader.result === 'string' ? reader.result : null);
    reader.readAsDataURL(file);
  }

  function cancelEdit() {
    setEditing(false);
    setAvatarPreview(null);
    setAvatarError('');
    if (session?.user.name) setName(session.user.name);
    if (avatarInput.current) avatarInput.current.value = '';
  }

  return <div className="planner-page profile-page">
    <div className="profile-backdrop" aria-hidden="true" />
    <div className="planner-shell">
      <aside className="sidebar glass-panel"><div><div className="brand-row"><Image className="brand-logo" src="/images/planit-logo.png" alt="PlanIT — Plan, Track, Grow" width={1000} height={600} priority /></div><nav className="side-nav" aria-label="Planner sections">{navigation.map(({ label, href, icon: Icon }) => <Link key={label} className="nav-link" href={href}><Icon size={18} />{label}</Link>)}</nav></div><div className="sync-status"><span>{saved ? 'Saved just now' : 'Synced · Saved'}</span><ProfileMenu /></div></aside>
      <main className="main-content profile-main">
        <section className="profile-identity glass-panel">
          <div className="profile-identity-content">
            <div className="profile-avatar-control">
              <button type="button" className="profile-portrait" aria-label="Choose a new profile picture" title="Click to choose a new profile picture" onClick={() => { setEditing(true); avatarInput.current?.click(); }}>
                {avatarPreview || session?.user.image ? <Image src={avatarPreview || session?.user.image || ''} alt="Profile picture" width={98} height={98} unoptimized /> : <UserRound size={40} strokeWidth={1.4} />}
              </button>
              <input ref={avatarInput} className="profile-avatar-input" type="file" accept="image/jpeg,image/png" aria-label="Choose a new profile picture" onChange={(event) => chooseAvatar(event.target.files?.[0])} />
              {avatarError && <small className="profile-avatar-error" role="alert">{avatarError}</small>}
            </div>
            <div className="profile-copy">
              <div className="profile-name-line">{editing ? <input className="profile-name-input" aria-label="Name" value={name} onChange={(event) => setName(event.target.value)} /> : <h1>{name}</h1>}<span className="level-pill">Level 2 Trailblazer</span></div>
              <p className="profile-handle">@aayush <i>·</i> <MapPin size={13} /> {editing ? <input className="profile-location-input" aria-label="Location" value={location} onChange={(event) => setLocation(event.target.value)} /> : location}</p>
              {editing ? <textarea className="profile-bio-input" aria-label="Profile bio" rows={3} value={bio} onChange={(event) => setBio(event.target.value)} /> : <p className="profile-bio">{bio || 'Add a short introduction about what you are working toward.'}</p>}
            </div>
          </div>
          <div className="profile-actions">{editing ? <><button className="subtle-button" onClick={cancelEdit}><X size={15} />Cancel</button><button className="primary-button" onClick={saveProfile}><Check size={15} />Save profile</button></> : <button className="primary-button" onClick={() => setEditing(true)}><Edit3 size={15} />Edit profile</button>}</div>
        </section>

        <section className="profile-stats" aria-label="Planner progress"><article className="profile-stat glass-panel"><span>POINTS</span><strong>{stats.points} pts</strong><Flame size={19} /></article><article className="profile-stat glass-panel"><span>LEVEL</span><strong>Level {Math.floor(stats.points / 100) + 1}</strong><Sparkles size={19} /></article><article className="profile-stat glass-panel"><span>JOURNAL ENTRIES</span><strong>{stats.journalCount}</strong><Edit3 size={19} /></article><article className="profile-stat glass-panel"><span>ACTIVE GOALS</span><strong>{stats.goalCount}</strong><Flag size={19} /></article></section>

        <div className="profile-details">
          <section className="north-star-profile glass-panel"><div><span>2027 WORD OF THE YEAR</span><h2>{stats.yearWord}</h2></div><p>Choose curiosity over perfection, protect quiet mornings, and celebrate weekly progress on the trail.</p><footer><span>PlanIT profile</span><span className="q1-ready"><CheckCircle2 size={13} />YOUR NORTH STAR</span></footer></section>
          <section className="trail-badges glass-panel"><header><div><h2>Trail Badges</h2><p>Milestones unlocked along your 2027 climb</p></div><span>4 OF 12</span></header><div className="badge-list">{badges.map(({ title, detail, icon: Icon, color }) => <article className="badge-row" key={title}><span className={`badge-icon ${color}`}><Icon size={18} /></span><div><h3>{title}</h3><p>{detail}</p></div><Award className="badge-award" size={15} /></article>)}</div></section>
        </div>
      </main>
    </div>
  </div>;
}
