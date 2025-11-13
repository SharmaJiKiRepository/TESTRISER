import * as dotenv from 'dotenv';
import postgres from 'postgres';
import bcrypt from 'bcryptjs';

// Load environment variables
dotenv.config();

// Bcrypt configuration (same as auth controller)
const BCRYPT_SALT_ROUNDS = 10;

/**
 * Direct SQL Seed Script for TestRiser
 * Uses direct SQL queries instead of Drizzle ORM
 * Idempotent - safe to run multiple times
 */
async function seed() {
  console.log('🌱 Starting database seeding...');
  console.log('📍 Environment:', process.env.NODE_ENV || 'development');
  console.log(
    '🔗 Database URL:',
    process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@') || 'NOT SET'
  );

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set in environment variables');
  }

  const sql = postgres(process.env.DATABASE_URL, {
    ssl: process.env.NODE_ENV === 'production' ? 'require' : 'prefer',
    max: 1,
  });

  try {
    console.log('\n✓ Connected to database successfully');

    // Check if database is already seeded
    const existingUsers = await sql`SELECT COUNT(*) as count FROM users`;
    const userCount = parseInt(existingUsers[0].count);

    if (userCount > 0) {
      console.log(`ℹ️  Database already seeded (${userCount} users found)`);
      console.log('   Skipping seed to prevent duplicates');
      console.log('   Use FORCE_SEED=true to force re-seeding');

      // Show existing users
      const allUsers = await sql`SELECT email, role FROM users ORDER BY role`;
      console.log('\n📊 Current users in database:');
      allUsers.forEach((user) => {
        console.log(`  - ${user.email} (${user.role})`);
      });

      // Only proceed if FORCE_SEED is set
      if (process.env.FORCE_SEED !== 'true') {
        await sql.end();
        process.exit(0);
      } else {
        console.log('\n⚠️  FORCE_SEED enabled - proceeding with seed...');
      }
    }

    console.log('🔐 Hashing passwords with bcrypt (salt rounds: ' + BCRYPT_SALT_ROUNDS + ')...');

    const hashedAdminPassword = await bcrypt.hash('admin123', BCRYPT_SALT_ROUNDS);
    const hashedStudentPassword = await bcrypt.hash('student123', BCRYPT_SALT_ROUNDS);

    // Create admin user (with dummy registration number for unique constraint)
    const adminResult = await sql`
      INSERT INTO users (email, password, name, role, email_verified, registration_number, created_at, updated_at)
      VALUES (
        'admin@testriser.com',
        ${hashedAdminPassword},
        'Admin User',
        'admin',
        true,
        'ADMIN001',
        NOW(),
        NOW()
      )
      ON CONFLICT (email) DO NOTHING
      RETURNING email
    `;

    if (adminResult && adminResult[0]?.email) {
      console.log('✅ Admin user created:', adminResult[0].email);
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    // Create demo student user
    const studentResult = await sql`
      INSERT INTO users (email, password, name, role, email_verified, registration_number, created_at, updated_at)
      VALUES (
        'student@testriser.com',
        ${hashedStudentPassword},
        'Demo Student',
        'student',
        true,
        'NEET2024001',
        NOW(),
        NOW()
      )
      ON CONFLICT (email) DO NOTHING
      RETURNING email
    `;

    if (studentResult && studentResult[0]?.email) {
      console.log('✅ Student user created:', studentResult[0].email);
    } else {
      console.log('ℹ️  Student user already exists');
    }

    // Verify users were created by querying
    const allUsers = await sql`SELECT email, role FROM users ORDER BY role`;
    console.log('\n📊 Current users in database:');
    allUsers.forEach((user) => {
      console.log(`  - ${user.email} (${user.role})`);
    });

    console.log('\n📋 Demo Credentials (Use these to login):');
    console.log('┌─────────────────────────────────────────────────┐');
    console.log('│ Admin:   admin@testriser.com / admin123         │');
    console.log('│ Student: student@testriser.com / student123     │');
    console.log('└─────────────────────────────────────────────────┘');
    console.log('\n✨ Seeding complete!');

    await sql.end();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed!');
    console.error('Error details:', error);
    if (error instanceof Error) {
      console.error('Message:', error.message);
      console.error('Stack:', error.stack);
    }
    await sql.end();
    process.exit(1);
  }
}

seed();
