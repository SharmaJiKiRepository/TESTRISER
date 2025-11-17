'use client';

import { useSession } from '@/lib/auth-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FileText, BookOpen, Target, GraduationCap, TrendingUp } from 'lucide-react';

/**
 * Admin Dashboard Page
 *
 * LOGGED IN AS: Admin
 * ACCESS LEVEL: Admin Only
 *
 * This page displays:
 * - Overview metrics (students, questions, papers, mock tests)
 * - Platform-wide statistics for NEET exam preparation
 * - Quick actions for admin tasks
 *
 * IMPORTANT:
 * - Only accessible with admin role token
 * - Student tokens will be rejected (403 Forbidden)
 * - Shows who is logged in and their role
 */
export default function AdminDashboard() {
  const { data: session } = useSession();
  const user = session?.user as any;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600 mt-1">
          Welcome back! Here&apos;s your NEET exam platform overview.
        </p>

        {/* User Info Display */}
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm font-semibold text-blue-900">
            ✅ Logged in as: <span className="font-bold">{user?.name}</span>
          </p>
          <p className="text-sm text-blue-700">
            Email: {user?.email} | Role: <span className="uppercase font-bold">{user?.role}</span>
          </p>
          <p className="text-xs text-blue-600 mt-2">
            💡 As an admin, you can manage papers, questions, mock tests, and students.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Students</CardTitle>
            <Users className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,247</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              +156 this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Questions</CardTitle>
            <FileText className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5,430</div>
            <p className="text-xs text-slate-600 mt-1">Across all subjects</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">NEET Papers</CardTitle>
            <BookOpen className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">10</div>
            <p className="text-xs text-slate-600 mt-1">2015-2024 papers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Mock Tests</CardTitle>
            <Target className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">25</div>
            <p className="text-xs text-slate-600 mt-1">Full & subject-wise</p>
          </CardContent>
        </Card>
      </div>

      {/* Subject Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Physics Questions</CardTitle>
            <GraduationCap className="w-4 h-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">1,810</div>
            <p className="text-xs text-slate-600 mt-1">45 per paper</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Chemistry Questions
            </CardTitle>
            <GraduationCap className="w-4 h-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">1,810</div>
            <p className="text-xs text-slate-600 mt-1">45 per paper</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Biology Questions</CardTitle>
            <GraduationCap className="w-4 h-4 text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">1,810</div>
            <p className="text-xs text-slate-600 mt-1">90 per paper (Botany + Zoology)</p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">New student registered</p>
                  <p className="text-xs text-slate-500">Rahul Kumar - 5 mins ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Mock test completed</p>
                  <p className="text-xs text-slate-500">
                    Full NEET Test - Priya Sharma - 20 mins ago
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">New paper published</p>
                  <p className="text-xs text-slate-500">NEET 2024 - 1 hour ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Questions added</p>
                  <p className="text-xs text-slate-500">50 Physics questions - 2 hours ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <button className="w-full py-2 px-4 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                Add New Paper
              </button>
              <button className="w-full py-2 px-4 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors">
                Create Mock Test
              </button>
              <button className="w-full py-2 px-4 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors">
                Add Questions
              </button>
              <button className="w-full py-2 px-4 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors">
                View All Students
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
