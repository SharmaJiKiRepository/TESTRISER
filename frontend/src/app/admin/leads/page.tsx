'use client';

import { useSession } from '@/lib/auth-client';
import { Card } from '@/components/ui/card';

/**
 * Admin - Leads Management Page
 * Shows all leads across all buyers
 */
export default function AdminLeadsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Leads Management</h1>
        <p className="text-slate-600 mt-1">View and manage all leads in the system</p>

        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm">
          <p className="font-semibold">
            ✅ Logged in as: {user?.name} ({user?.role})
          </p>
          <p className="text-xs mt-1">Admin can see all leads from all buyers</p>
        </div>
      </div>

      <Card className="p-6">
        <p className="text-slate-600">
          Admin leads management interface will be implemented here. This page shows all leads
          across the entire platform.
        </p>
      </Card>
    </div>
  );
}
