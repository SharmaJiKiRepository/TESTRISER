'use client';

import { useSession } from '@/lib/auth-client';
import { Card } from '@/components/ui/card';

export default function BuyerAIAgentsPage() {
  const { data: session } = useSession();
  const user = session?.user as any;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">My AI Agents</h1>
        <p className="text-slate-600 mt-1">Control your AI automation settings</p>

        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-sm">
          <p className="font-semibold">
            ✅ Logged in as: {user?.name} ({user?.role})
          </p>
        </div>
      </div>

      <Card className="p-6">
        <p className="text-slate-600">AI agent controls and configuration</p>
      </Card>
    </div>
  );
}
