import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
});

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const plannerPreference = pgTable('planner_preference', {
  userId: text('user_id').primaryKey().references(() => user.id, { onDelete: 'cascade' }),
  yearWord: text('year_word').notNull().default('Optimistic'),
  sky: text('sky').notNull().default('Auto'),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const dailyPriority = pgTable('daily_priority', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  day: date('day', { mode: 'string' }).notNull(),
  title: text('title').notNull(),
  done: boolean('done').notNull().default(false),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const habit = pgTable('habit', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  cadence: text('cadence').notNull().default('Daily'),
  icon: text('icon').notNull().default('custom'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => [uniqueIndex('habit_user_title_unique').on(table.userId, table.title)]);

export const habitCompletion = pgTable('habit_completion', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  habitId: text('habit_id').notNull().references(() => habit.id, { onDelete: 'cascade' }),
  day: date('day', { mode: 'string' }).notNull(),
}, (table) => [uniqueIndex('habit_completion_habit_day_unique').on(table.habitId, table.day)]);

export const todayTodo = pgTable('today_todo', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  day: date('day', { mode: 'string' }).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const plannerGoal = pgTable('planner_goal', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  area: text('area').notNull(),
  period: text('period').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const goalMilestone = pgTable('goal_milestone', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  goalId: text('goal_id').notNull().references(() => plannerGoal.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  done: boolean('done').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const calendarEvent = pgTable('calendar_event', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  day: date('day', { mode: 'string' }).notNull(),
  title: text('title').notNull(),
  category: text('category').notNull().default('Event'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const journalEntry = pgTable('journal_entry', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  day: date('day', { mode: 'string' }).notNull(),
  mood: text('mood').notNull().default(''),
  intention: text('intention').notNull().default(''),
  evening: text('evening').notNull().default(''),
  wins: jsonb('wins').$type<string[]>().notNull().default([]),
  quickNote: text('quick_note').notNull().default(''),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => [uniqueIndex('journal_entry_user_day_unique').on(table.userId, table.day)]);

export const monthlyReset = pgTable('monthly_reset', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  year: integer('year').notNull(),
  month: integer('month').notNull(),
  highlights: text('highlights').notNull().default(''),
  release: text('release').notNull().default(''),
  intentions: jsonb('intentions').$type<string[]>().notNull().default([]),
  completedAt: timestamp('completed_at'),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => [uniqueIndex('monthly_reset_user_month_unique').on(table.userId, table.year, table.month)]);

export const visionItem = pgTable('vision_item', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  category: text('category').notNull(),
  title: text('title').notNull(),
  note: text('note').notNull().default(''),
  art: text('art').notNull().default('new'),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const plannerProfile = pgTable('planner_profile', {
  userId: text('user_id').primaryKey().references(() => user.id, { onDelete: 'cascade' }),
  location: text('location').notNull().default(''),
  bio: text('bio').notNull().default(''),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const authSchema = {
  user, session, account, verification, plannerPreference,
  dailyPriority, habit, habitCompletion, todayTodo, plannerGoal, goalMilestone,
  calendarEvent, journalEntry, monthlyReset, visionItem, plannerProfile,
};
