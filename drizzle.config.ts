import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    // Drizzle Kit can load the schema without credentials; database commands need DATABASE_URL.
    url: process.env.DATABASE_URL ?? '',
  },
});
