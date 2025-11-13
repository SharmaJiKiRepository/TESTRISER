import * as dotenv from 'dotenv';
import postgres from 'postgres';
import bcrypt from 'bcryptjs';

// Load environment variables
dotenv.config();

// Bcrypt configuration (same as auth controller)
const BCRYPT_SALT_ROUNDS = 10;

/**
 * Direct SQL Seed Script (Workaround for Windows USERNAME issue)
 * Uses direct SQL queries instead of Drizzle ORM
 * Works in both local and production environments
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
    console.log('🔐 Hashing passwords with bcrypt (salt rounds: ' + BCRYPT_SALT_ROUNDS + ')...');

    const hashedAdminPassword = await bcrypt.hash('admin123', BCRYPT_SALT_ROUNDS);
    const hashedBuyerPassword = await bcrypt.hash('buyer123', BCRYPT_SALT_ROUNDS);

    // Create admin user
    const adminResult = await sql`
      INSERT INTO users (email, password, name, role, email_verified, created_at, updated_at)
      VALUES (
        'admin@smartcontact.ai',
        ${hashedAdminPassword},
        'Admin User',
        'admin',
        true,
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

    // Create buyer user
    const buyerResult = await sql`
      INSERT INTO users (email, password, name, role, email_verified, created_at, updated_at)
      VALUES (
        'buyer@company.com',
        ${hashedBuyerPassword},
        'Buyer Company',
        'buyer',
        true,
        NOW(),
        NOW()
      )
      ON CONFLICT (email) DO NOTHING
      RETURNING email
    `;

    if (buyerResult && buyerResult[0]?.email) {
      console.log('✅ Buyer user created:', buyerResult[0].email);
    } else {
      console.log('ℹ️  Buyer user already exists');
    }

    // Verify users were created by querying
    const allUsers = await sql`SELECT email, role FROM users ORDER BY role`;
    console.log('\n📊 Current users in database:');
    allUsers.forEach((user) => {
      console.log(`  - ${user.email} (${user.role})`);
    });

    console.log('\n📋 Demo Credentials (Use these to login):');
    console.log('┌─────────────────────────────────────────────────┐');
    console.log('│ Admin: admin@smartcontact.ai / admin123         │');
    console.log('│ Buyer: buyer@company.com / buyer123             │');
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
