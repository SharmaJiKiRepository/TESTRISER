'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Sidebar } from '@/components/layout/Sidebar';
import { useSession } from '@/lib/auth-client';

/**
 * Student Layout
 * Wraps all student pages with:
 * 1. Protected route (requires authentication)
 * 2. Role check (requires student role)
 * 3. Sidebar navigation with student-specific menu items
 */
export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();

  return (
    <ProtectedRoute requiredRole="student">
      <div className="flex min-h-screen">
        <Sidebar role="student" userName={session?.user?.name} />
        <main className="flex-1 bg-slate-50">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
