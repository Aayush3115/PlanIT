'use server';

import { and, asc, count, eq, gte, lt } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import {
  calendarEvent, goalMilestone, habit, habitCompletion, journalEntry, monthlyReset,
  plannerGoal, plannerProfile, plannerPreference, todayTodo, user, visionItem,
} from '@/lib/db/schema';
import { requireSession } from '@/lib/auth/session';
import { isDay } from '@/lib/today/data';

async function owner() {
  const session = await requireSession();
  return session.user.id;
}

const clean = (value: string, max = 240) => value.trim().slice(0, max);
const dayRange = (year: number) => ({ start: `${year}-01-01`, end: `${year + 1}-01-01` });

export async function getHabitsWeek(startDay: string) {
  if (!isDay(startDay)) throw new Error('Choose a valid week.');
  const userId = await owner();
  const start = new Date(`${startDay}T12:00:00Z`);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start); date.setUTCDate(date.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });
  const [habits, completions] = await Promise.all([
    getDb().select({ id: habit.id, title: habit.title, cadence: habit.cadence, icon: habit.icon })
      .from(habit).where(eq(habit.userId, userId)).orderBy(asc(habit.sortOrder), asc(habit.createdAt)),
    getDb().select({ habitId: habitCompletion.habitId, day: habitCompletion.day })
      .from(habitCompletion).where(and(eq(habitCompletion.userId, userId), gte(habitCompletion.day, days[0]), lt(habitCompletion.day, (() => { const d = new Date(`${days[6]}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); })()))),
  ]);
  return habits.map((item) => ({ ...item, days: days.map((day) => completions.some((entry) => entry.habitId === item.id && entry.day === day)) }));
}

export async function createHabit(title: string, cadence: string) {
  const value = clean(title, 120);
  if (!value || !['Daily', '5x / week', '3x / week', 'Weekly'].includes(cadence)) throw new Error('Enter a habit and choose a cadence.');
  const userId = await owner();
  const id = crypto.randomUUID();
  await getDb().insert(habit).values({ id, userId, title: value, cadence, icon: 'custom' });
  return { id, title: value, cadence, icon: 'custom', days: Array(7).fill(false) };
}

export async function setHabitDay(habitId: string, day: string, done: boolean) {
  if (!isDay(day)) throw new Error('Choose a valid date.');
  const userId = await owner();
  const db = getDb();
  const owned = await db.select({ id: habit.id }).from(habit).where(and(eq(habit.id, habitId), eq(habit.userId, userId))).limit(1);
  if (!owned.length) throw new Error('Habit not found.');
  if (done) await db.insert(habitCompletion).values({ id: crypto.randomUUID(), userId, habitId, day }).onConflictDoNothing();
  else await db.delete(habitCompletion).where(and(eq(habitCompletion.userId, userId), eq(habitCompletion.habitId, habitId), eq(habitCompletion.day, day)));
}

export async function getGoals() {
  const userId = await owner();
  const [goals, milestones] = await Promise.all([
    getDb().select().from(plannerGoal).where(eq(plannerGoal.userId, userId)).orderBy(asc(plannerGoal.sortOrder), asc(plannerGoal.createdAt)),
    getDb().select().from(goalMilestone).where(eq(goalMilestone.userId, userId)).orderBy(asc(goalMilestone.sortOrder)),
  ]);
  return goals.map((goal) => {
    const children = milestones.filter((milestone) => milestone.goalId === goal.id);
    return { ...goal, milestones: children, progress: children.length ? Math.round(children.filter((item) => item.done).length * 100 / children.length) : 0 };
  });
}

export async function createGoal(title: string, area: string, period: string) {
  const value = clean(title, 180);
  if (!value || !['Health', 'Career', 'Growth', 'Travel'].includes(area) || !['Q1', 'Q2', 'Q3', 'Q4', '2027'].includes(period)) throw new Error('Enter a valid goal.');
  const userId = await owner();
  const id = crypto.randomUUID();
  await getDb().insert(plannerGoal).values({ id, userId, title: value, area, period, description: '' });
  return { id, userId, title: value, area, period, description: '', milestones: [], progress: 0 };
}

export async function addGoalMilestone(goalId: string, title: string) {
  const value = clean(title, 180);
  if (!value) throw new Error('Enter a milestone.');
  const userId = await owner();
  const owned = await getDb().select({ id: plannerGoal.id }).from(plannerGoal).where(and(eq(plannerGoal.id, goalId), eq(plannerGoal.userId, userId))).limit(1);
  if (!owned.length) throw new Error('Goal not found.');
  const id = crypto.randomUUID();
  await getDb().insert(goalMilestone).values({ id, userId, goalId, title: value });
  return { id, userId, goalId, title: value, done: false, sortOrder: 0 };
}

export async function setGoalMilestoneDone(milestoneId: string, done: boolean) {
  const userId = await owner();
  await getDb().update(goalMilestone).set({ done }).where(and(eq(goalMilestone.id, milestoneId), eq(goalMilestone.userId, userId)));
}

export async function getCalendarData(year: number, day: string) {
  if (year < 2000 || year > 2100 || !isDay(day)) throw new Error('Choose a valid calendar date.');
  const userId = await owner(); const range = dayRange(year);
  const [events, todos, goals, entry] = await Promise.all([
    getDb().select().from(calendarEvent).where(and(eq(calendarEvent.userId, userId), gte(calendarEvent.day, range.start), lt(calendarEvent.day, range.end))).orderBy(asc(calendarEvent.day), asc(calendarEvent.createdAt)),
    getDb().select({ id: todayTodo.id, userId: todayTodo.userId, day: todayTodo.day, title: todayTodo.title, createdAt: todayTodo.createdAt }).from(todayTodo).where(and(eq(todayTodo.userId, userId), gte(todayTodo.day, range.start), lt(todayTodo.day, range.end))).orderBy(asc(todayTodo.day), asc(todayTodo.createdAt)),
    getDb().select({ id: plannerGoal.id, title: plannerGoal.title, area: plannerGoal.area, period: plannerGoal.period }).from(plannerGoal).where(eq(plannerGoal.userId, userId)).orderBy(asc(plannerGoal.createdAt)),
    getDb().select({ quickNote: journalEntry.quickNote }).from(journalEntry).where(and(eq(journalEntry.userId, userId), eq(journalEntry.day, day))).limit(1),
  ]);
  const items = [...events, ...todos.map((todo) => ({ ...todo, category: 'To-do' }))].sort((a, b) => a.day.localeCompare(b.day));
  return { events: items, goals, note: entry[0]?.quickNote ?? '' };
}

export async function createCalendarEvent(day: string, title: string, category: string) {
  const value = clean(title, 180);
  if (!isDay(day) || !value || !['Event', 'Goal', 'Habit', 'Journal reset', 'To-do'].includes(category)) throw new Error('Enter a valid calendar item.');
  const userId = await owner(); const item = { id: crypto.randomUUID(), userId, day, title: value, category };
  await getDb().insert(calendarEvent).values(item); return item;
}

export async function getJournalEntry(day: string) {
  if (!isDay(day)) throw new Error('Choose a valid day.');
  const userId = await owner();
  const rows = await getDb().select().from(journalEntry).where(and(eq(journalEntry.userId, userId), eq(journalEntry.day, day))).limit(1);
  return rows[0] ?? { id: '', userId, day, mood: 'Optimistic', intention: '', evening: '', wins: [], quickNote: '' };
}

export async function saveJournal(day: string, mood: string, intention: string, evening: string, wins: string[]) {
  if (!isDay(day) || !['Optimistic', 'Grounded', 'Calm', 'Energized', 'Reflective'].includes(mood)) throw new Error('Choose a valid journal date and mood.');
  const userId = await owner(); const db = getDb();
  const values = { mood, intention: intention.slice(0, 12000), evening: evening.slice(0, 12000), wins: wins.map((item) => clean(item, 500)).filter(Boolean).slice(0, 10), updatedAt: new Date() };
  await db.insert(journalEntry).values({ id: crypto.randomUUID(), userId, day, ...values }).onConflictDoUpdate({ target: [journalEntry.userId, journalEntry.day], set: values });
}

export async function saveCalendarNote(day: string, quickNote: string) {
  if (!isDay(day)) throw new Error('Choose a valid date.');
  const userId = await owner(); const db = getDb(); const value = quickNote.slice(0, 4000);
  await db.insert(journalEntry).values({ id: crypto.randomUUID(), userId, day, quickNote: value }).onConflictDoUpdate({ target: [journalEntry.userId, journalEntry.day], set: { quickNote: value, updatedAt: new Date() } });
}

export async function getMonthlyReset(year: number, month: number) {
  if (year < 2000 || year > 2100 || month < 1 || month > 12) throw new Error('Choose a valid month.');
  const userId = await owner(); const rows = await getDb().select().from(monthlyReset).where(and(eq(monthlyReset.userId, userId), eq(monthlyReset.year, year), eq(monthlyReset.month, month))).limit(1);
  return rows[0] ?? { highlights: '', release: '', intentions: ['', '', ''], completedAt: null };
}

export async function saveMonthlyReset(year: number, month: number, highlights: string, release: string, intentions: string[], completed: boolean) {
  if (year < 2000 || year > 2100 || month < 1 || month > 12) throw new Error('Choose a valid month.');
  const userId = await owner(); const db = getDb();
  const values = { highlights: highlights.slice(0, 12000), release: release.slice(0, 12000), intentions: intentions.map((item) => clean(item, 300)).slice(0, 3), completedAt: completed ? new Date() : null, updatedAt: new Date() };
  await db.insert(monthlyReset).values({ id: crypto.randomUUID(), userId, year, month, ...values }).onConflictDoUpdate({ target: [monthlyReset.userId, monthlyReset.year, monthlyReset.month], set: values });
}

export async function getVisions() {
  const userId = await owner(); const db = getDb();
  const [items, preference] = await Promise.all([
    db.select().from(visionItem).where(eq(visionItem.userId, userId)).orderBy(asc(visionItem.sortOrder), asc(visionItem.createdAt)),
    db.select({ yearWord: plannerPreference.yearWord }).from(plannerPreference).where(eq(plannerPreference.userId, userId)).limit(1),
  ]);
  return { items, yearWord: preference[0]?.yearWord ?? 'Optimistic' };
}

export async function createVision(title: string, category: string, note: string) {
  const value = clean(title, 180);
  if (!value || !['Personal', 'Health', 'Career', 'Growth', 'Travel'].includes(category)) throw new Error('Enter a valid vision.');
  const userId = await owner(); const item = { id: crypto.randomUUID(), userId, title: value, category, note: clean(note, 800), art: 'new', sortOrder: 0 };
  await getDb().insert(visionItem).values(item); return item;
}

export async function getPlannerProfile() {
  const userId = await owner(); const db = getDb();
  const [account, details, entries, goals, prefs, completions] = await Promise.all([
    db.select({ name: user.name, image: user.image, createdAt: user.createdAt }).from(user).where(eq(user.id, userId)).limit(1),
    db.select().from(plannerProfile).where(eq(plannerProfile.userId, userId)).limit(1),
    db.select({ total: count() }).from(journalEntry).where(eq(journalEntry.userId, userId)),
    db.select({ total: count() }).from(plannerGoal).where(eq(plannerGoal.userId, userId)),
    db.select({ yearWord: plannerPreference.yearWord }).from(plannerPreference).where(eq(plannerPreference.userId, userId)).limit(1),
    db.select({ total: count() }).from(habitCompletion).where(eq(habitCompletion.userId, userId)),
  ]);
  return { name: account[0]?.name ?? '', image: account[0]?.image ?? null, createdAt: account[0]?.createdAt ?? null, location: details[0]?.location ?? '', bio: details[0]?.bio ?? '', journalCount: Number(entries[0]?.total ?? 0), goalCount: Number(goals[0]?.total ?? 0), points: Number(completions[0]?.total ?? 0) * 10, yearWord: prefs[0]?.yearWord ?? 'Optimistic' };
}

export async function savePlannerProfile(location: string, bio: string) {
  const userId = await owner(); const db = getDb(); const values = { location: clean(location, 180), bio: clean(bio, 1200), updatedAt: new Date() };
  await db.insert(plannerProfile).values({ userId, ...values }).onConflictDoUpdate({ target: plannerProfile.userId, set: values });
}
