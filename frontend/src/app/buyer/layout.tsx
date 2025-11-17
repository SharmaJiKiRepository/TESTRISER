'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Sidebar } from '@/components/layout/Sidebar';
import { useSession } from '@/lib/auth-client';

/**
 * Buyer Layout
 * Wraps all buyer pages with:
 * 1. Protected route (requires authentication)
 * 2. Role check (requires buyer role)
 * 3. Sidebar navigation
 *
 * IMPORTANT:
 * - Only buyers can access routes under /buyer/*
 * - Admin tokens will be rejected with 403 Forbidden
 */
export default function BuyerLayout({ children }: { children: React.ReactNode }) {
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
