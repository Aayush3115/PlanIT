import { drizzle } from 'drizzle-orm/neon-http';
import { authSchema } from './schema';

let database: ReturnType<typeof drizzle<typeof authSchema>> | undefined;

export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to use the database.');
  }

  database ??= drizzle(databaseUrl, { schema: authSchema });
  return database;
}
