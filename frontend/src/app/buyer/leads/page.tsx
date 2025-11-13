'use client';

import { useSession } from '@/lib/auth-client';
import { Card } from '@/components/ui/card';

/**
 * Buyer - My Leads Page
 * Shows only this buyer's leads
 */
export default function BuyerLeadsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">My Leads</h1>
        <p className="text-slate-600 mt-1">View and manage your assigned leads</p>

        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-sm">
          <p className="font-semibold">
            ✅ Logged in as: {user?.name} ({user?.role})
          </p>
          <p className="text-xs mt-1">You can only see your own leads</p>
        </div>
      </div>

      <Card className="p-6">
        <p className="text-slate-600">
          Buyer leads management interface will be implemented here. This page shows only the leads
          assigned to this buyer.
        </p>
      </Card>
    </div>
  );
}
