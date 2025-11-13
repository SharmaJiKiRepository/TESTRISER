'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Sidebar } from '@/components/layout/Sidebar';
import { useSession } from '@/lib/auth-client';

/**
 * Admin Layout
 * Wraps all admin pages with:
 * 1. Protected route (requires authentication)
 * 2. Role check (requires admin role)
 * 3. Sidebar navigation
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();

  return (
    <ProtectedRoute requiredRole="admin">
      <div className="flex min-h-screen">
        <Sidebar role="admin" userName={session?.user?.name} />
        <main className="flex-1 bg-slate-50">{children}</main>
      </div>
    </ProtectedRoute>
  );
}
