import type { Config } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

export default {
  schema: './src/models/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
    // Enable SSL for Supabase and other cloud providers
    ssl: process.env.DATABASE_URL?.includes('supabase.com') || process.env.DATABASE_URL?.includes('amazonaws.com')
      ? { rejectUnauthorized: false }
      : false,
  },
  // Exclude PostgreSQL extension views from schema management
  tablesFilter: ['!pg_stat_statements*'],
  // Enable Drizzle Studio
  verbose: true,
  strict: true,
} satisfies Config;
