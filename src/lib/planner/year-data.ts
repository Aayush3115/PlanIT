import 'server-only';

import { and, asc, eq, gte, lt } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import { calendarEvent, plannerGoal, plannerPreference } from '@/lib/db/schema';

export async function loadYearOverview(userId: string, year: number) {
  const start = `${year}-01-01`;
  const end = `${year + 1}-01-01`;
  const [events, goals, preference] = await Promise.all([
    getDb().select({ day: calendarEvent.day, title: calendarEvent.title, category: calendarEvent.category })
      .from(calendarEvent).where(and(eq(calendarEvent.userId, userId), gte(calendarEvent.day, start), lt(calendarEvent.day, end)))
      .orderBy(asc(calendarEvent.day), asc(calendarEvent.createdAt)),
    getDb().select({ title: plannerGoal.title, period: plannerGoal.period })
      .from(plannerGoal).where(eq(plannerGoal.userId, userId)).orderBy(asc(plannerGoal.createdAt)),
    getDb().select({ yearWord: plannerPreference.yearWord }).from(plannerPreference).where(eq(plannerPreference.userId, userId)).limit(1),
  ]);
  const months = Array.from({ length: 12 }, (_, index) => {
    const monthEvents = events.filter((event) => Number(event.day.slice(5, 7)) === index + 1);
    const quarter = `Q${Math.floor(index / 3) + 1}`;
    const monthGoals = goals.filter((goal) => goal.period === quarter || goal.period === String(year));
    const note = [...monthEvents.map((item) => item.title), ...monthGoals.map((item) => item.title)].slice(0, 2).join(' · ');
    return { name: new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(year, index, 1))), quarter, note: note || 'Add a goal or calendar event', count: monthEvents.length + monthGoals.length };
  });
  return { yearWord: preference[0]?.yearWord ?? 'Optimistic', months };
}
