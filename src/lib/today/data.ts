import 'server-only';

import { and, asc, count, eq } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import { dailyPriority, habit, habitCompletion, plannerPreference, todayTodo } from '@/lib/db/schema';

const starterHabits = [
  'Morning journal pages',
  '25 min outdoor walk',
  'Read 15 pages',
  'Screen-free wind down',
];

export function isDay(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function shiftDay(day: string, amount: number) {
  const dateValue = new Date(`${day}T12:00:00Z`);
  dateValue.setUTCDate(dateValue.getUTCDate() + amount);
  return dateValue.toISOString().slice(0, 10);
}

export async function loadTodayData(userId: string, day: string) {
  const db = getDb();
  await db.insert(habit).values(starterHabits.map((title, sortOrder) => ({
    id: crypto.randomUUID(), userId, title, sortOrder,
  }))).onConflictDoNothing();
  await db.insert(plannerPreference).values({ userId }).onConflictDoNothing();

  const [habits, completions, priorities, todos, preferences, completionRows] = await Promise.all([
    db.select({ id: habit.id, title: habit.title }).from(habit)
      .where(eq(habit.userId, userId)).orderBy(asc(habit.sortOrder), asc(habit.createdAt)),
    db.select({ habitId: habitCompletion.habitId }).from(habitCompletion)
      .where(and(eq(habitCompletion.userId, userId), eq(habitCompletion.day, day))),
    db.select({ id: dailyPriority.id, title: dailyPriority.title }).from(dailyPriority)
      .where(and(eq(dailyPriority.userId, userId), eq(dailyPriority.day, day)))
      .orderBy(asc(dailyPriority.updatedAt)),
    db.select({ id: todayTodo.id, title: todayTodo.title, day: todayTodo.day }).from(todayTodo)
      .where(and(eq(todayTodo.userId, userId), eq(todayTodo.day, day))).orderBy(asc(todayTodo.createdAt)),
    db.select({ yearWord: plannerPreference.yearWord, sky: plannerPreference.sky }).from(plannerPreference)
      .where(eq(plannerPreference.userId, userId)).limit(1),
    db.select({ day: habitCompletion.day, total: count() }).from(habitCompletion)
      .where(eq(habitCompletion.userId, userId)).groupBy(habitCompletion.day),
  ]);

  const doneIds = new Set(completions.map((item) => item.habitId));
  const totalHabits = habits.length;
  const completed = doneIds.size;
  const points = completionRows.reduce((sum, row) => sum + Number(row.total) * 10, 0);
  const completedDaySet = new Set(completionRows
    .filter((row) => totalHabits > 0 && Number(row.total) >= totalHabits)
    .map((row) => row.day));
  let streak = 0;
  let cursor = completedDaySet.has(day) ? day : shiftDay(day, -1);
  while (completedDaySet.has(cursor)) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }

  return {
    day,
    priorities,
    todos,
    habits: habits.map((item) => ({ ...item, done: doneIds.has(item.id) })),
    yearWord: preferences[0]?.yearWord ?? 'Optimistic',
    sky: preferences[0]?.sky ?? 'Auto',
    points,
    level: Math.floor(points / 100) + 1,
    streak,
    complete: completed,
  };
}
