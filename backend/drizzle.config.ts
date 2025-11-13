import type { Config } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

export default {
  schema: './src/models/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  // Exclude PostgreSQL extension views from schema management
  tablesFilter: ['!pg_stat_statements*'],
  // Enable Drizzle Studio
  verbose: true,
  strict: true,
} satisfies Config;
