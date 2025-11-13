'use client';

import { useSession } from '@/lib/auth-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Phone, Target, TrendingUp } from 'lucide-react';

/**
 * Buyer Dashboard Page
 *
 * LOGGED IN AS: Buyer
 * ACCESS LEVEL: Buyer Only
 *
 * This page displays:
 * - Buyer's personal metrics (their leads, contacts, bookings)
 * - AI automation status for this buyer
 * - Recent activity specific to this buyer
 *
 * IMPORTANT:
 * - Only accessible with buyer role token
 * - Admin tokens will be rejected (403 Forbidden)
 * - Shows who is logged in and their role
 * - Buyers can only see their own data, not other buyers' data
 */
export default function BuyerDashboard() {
  const { data: session } = useSession();
  const user = session?.user as any;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">My Dashboard</h1>
        <p className="text-slate-600 mt-1">Welcome back! Here&apos;s your performance overview.</p>

        {/* User Info Display */}
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-sm font-semibold text-green-900">
            ✅ Logged in as: <span className="font-bold">{user?.name}</span>
          </p>
          <p className="text-sm text-green-700">
            Email: {user?.email} | Role: <span className="uppercase font-bold">{user?.role}</span>
          </p>
          <p className="text-xs text-green-600 mt-2">
            💡 As a buyer, you can access all /buyer/* routes. Admin routes will return 403
            Forbidden.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">My Leads</CardTitle>
            <Users className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">45</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              +12% from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Contacted</CardTitle>
            <Phone className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">32</div>
            <p className="text-xs text-slate-600 mt-1">71% contact rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Booked</CardTitle>
            <Target className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              26% conversion
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">AI Calls Made</CardTitle>
            <Phone className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">128</div>
            <p className="text-xs text-slate-600 mt-1">This week</p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium">Sarah Johnson</p>
                  <p className="text-xs text-slate-500">90210 → 10001 | Google Ads</p>
                </div>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">New</span>
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium">Mike Chen</p>
                  <p className="text-xs text-slate-500">94102 → 60601 | Facebook</p>
                </div>
                <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded">
                  Contacted
                </span>
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium">Emily Rodriguez</p>
                  <p className="text-xs text-slate-500">33101 → 98101 | Organic</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                  Booked
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Automation Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Auto Calling</p>
                  <p className="text-xs text-slate-500">45 leads called today</p>
                </div>
                <div className="w-12 h-6 bg-green-500 rounded-full flex items-center justify-end px-1">
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">SMS Follow-up</p>
                  <p className="text-xs text-slate-500">32 messages sent</p>
                </div>
                <div className="w-12 h-6 bg-green-500 rounded-full flex items-center justify-end px-1">
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Email Campaigns</p>
                  <p className="text-xs text-slate-500">Paused</p>
                </div>
                <div className="w-12 h-6 bg-slate-300 rounded-full flex items-center px-1">
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
