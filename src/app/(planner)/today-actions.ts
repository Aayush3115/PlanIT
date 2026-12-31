'use server';

import { and, eq } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import { dailyPriority, habit, habitCompletion, plannerPreference } from '@/lib/db/schema';
import { requireSession } from '@/lib/auth/session';
import { isDay, loadTodayData } from '@/lib/today/data';

async function currentUserId() {
  const session = await requireSession();
  return session.user.id;
}

export async function loadDashboardDay(day: string) {
  if (!isDay(day)) throw new Error('Choose a valid date.');
  return loadTodayData(await currentUserId(), day);
}

export async function addDailyPriority(day: string, title: string) {
  if (!isDay(day)) throw new Error('Choose a valid date.');
  const value = title.trim().slice(0, 240);
  if (!value) throw new Error('Enter a priority first.');
  const userId = await currentUserId();
  const item = { id: crypto.randomUUID(), userId, day, title: value };
  await getDb().insert(dailyPriority).values(item);
  return { id: item.id, title: item.title, done: false };
}

export async function setDailyPriorityDone(id: string, day: string, done: boolean) {
  if (!id || id.length > 100 || !isDay(day)) throw new Error('Choose a valid priority.');
  const userId = await currentUserId();
  await getDb().update(dailyPriority).set({ done }).where(and(
    eq(dailyPriority.id, id), eq(dailyPriority.userId, userId), eq(dailyPriority.day, day),
  ));
}

export async function setDashboardHabitDone(habitId: string, day: string, done: boolean) {
  if (!isDay(day)) throw new Error('Choose a valid date.');
  const userId = await currentUserId();
  const db = getDb();
  const ownedHabit = await db.select({ id: habit.id }).from(habit)
    .where(and(eq(habit.id, habitId), eq(habit.userId, userId))).limit(1);
  if (!ownedHabit.length) throw new Error('Habit not found.');
  if (done) {
    await db.insert(habitCompletion).values({ id: crypto.randomUUID(), userId, habitId, day }).onConflictDoNothing();
  } else {
    await db.delete(habitCompletion).where(and(
      eq(habitCompletion.userId, userId), eq(habitCompletion.habitId, habitId), eq(habitCompletion.day, day),
    ));
  }
}

export async function saveDashboardPreferences(yearWord: string, sky: string) {
  const word = yearWord.trim().slice(0, 60);
  if (!word || !['Auto', 'Morning', 'Day', 'Night'].includes(sky)) throw new Error('Invalid planner preference.');
  const userId = await currentUserId();
  await getDb().insert(plannerPreference).values({ userId, yearWord: word, sky })
    .onConflictDoUpdate({ target: plannerPreference.userId, set: { yearWord: word, sky, updatedAt: new Date() } });
  return { yearWord: word, sky };
}
