'use client';

import { useSession } from '@/lib/auth-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Target, TrendingUp, Clock, Award, FileText, Play } from 'lucide-react';
import Link from 'next/link';

/**
 * Student Dashboard Page
 *
 * LOGGED IN AS: Student
 * ACCESS LEVEL: Student Only
 *
 * This page displays:
 * - Student's progress and statistics
 * - Available tests and practice materials
 * - Recent activity
 * - Quick actions to start tests
 */
export default function StudentDashboard() {
  const { data: session } = useSession();
  const user = session?.user as any;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Welcome back, {user?.name}!</h1>
        <p className="text-slate-600 mt-1">Continue your NEET preparation journey</p>

        {/* User Info Display */}
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm font-semibold text-blue-900">
            ✅ Logged in as: <span className="font-bold">{user?.name}</span>
          </p>
          <p className="text-sm text-blue-700">
            Email: {user?.email} | Role: <span className="uppercase font-bold">{user?.role}</span>
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Tests Attempted</CardTitle>
            <Target className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              +3 this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Average Score</CardTitle>
            <Award className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">78.5%</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              +5.2% improvement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Study Time</CardTitle>
            <Clock className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">45 hrs</div>
            <p className="text-xs text-slate-600 mt-1">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Practice Questions</CardTitle>
            <FileText className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">342</div>
            <p className="text-xs text-slate-600 mt-1">Solved</p>
          </CardContent>
        </Card>
      </div>

      {/* Available Tests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Available NEET Papers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[2024, 2023, 2022, 2021, 2020].map((year) => (
                <div
                  key={year}
                  className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">NEET {year}</p>
                      <p className="text-sm text-slate-500">180 questions • 3 hours</p>
                    </div>
                  </div>
                  <Button size="sm" className="bg-primary text-white hover:bg-primary/90">
                    <Play className="w-4 h-4 mr-1" />
                    Start
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mock Tests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Full NEET Mock Test 1</p>
                    <p className="text-sm text-slate-500">180 questions • 3 hours</p>
                  </div>
                </div>
                <Button size="sm" className="bg-primary text-white hover:bg-primary/90">
                  <Play className="w-4 h-4 mr-1" />
                  Start
                </Button>
              </div>

              <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium">Physics Mock Test</p>
                    <p className="text-sm text-slate-500">45 questions • 45 min</p>
                  </div>
                </div>
                <Button size="sm" className="bg-primary text-white hover:bg-primary/90">
                  <Play className="w-4 h-4 mr-1" />
                  Start
                </Button>
              </div>

              <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium">Chemistry Mock Test</p>
                    <p className="text-sm text-slate-500">45 questions • 45 min</p>
                  </div>
                </div>
                <Button size="sm" className="bg-primary text-white hover:bg-primary/90">
                  <Play className="w-4 h-4 mr-1" />
                  Start
                </Button>
              </div>

              <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-purple-600" />
                  <div>
                    <p className="font-medium">Biology Mock Test</p>
                    <p className="text-sm text-slate-500">90 questions • 90 min</p>
                  </div>
                </div>
                <Button size="sm" className="bg-primary text-white hover:bg-primary/90">
                  <Play className="w-4 h-4 mr-1" />
                  Start
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Subject-wise Practice & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Practice by Subject</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Physics</span>
                  <span className="text-slate-600">120 / 1810 questions</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '6.6%' }}></div>
                </div>
                <Button size="sm" variant="outline" className="w-full">
                  Continue Practice
                </Button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Chemistry</span>
                  <span className="text-slate-600">95 / 1810 questions</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '5.2%' }}></div>
                </div>
                <Button size="sm" variant="outline" className="w-full">
                  Continue Practice
                </Button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium">Biology</span>
                  <span className="text-slate-600">127 / 1810 questions</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: '7%' }}></div>
                </div>
                <Button size="sm" variant="outline" className="w-full">
                  Continue Practice
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Completed NEET 2023</p>
                  <p className="text-xs text-slate-500">Score: 560/720 • 2 days ago</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Practiced Physics - Mechanics</p>
                  <p className="text-xs text-slate-500">25 questions • 3 days ago</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Completed Biology Mock Test</p>
                  <p className="text-xs text-slate-500">Score: 72/90 • 5 days ago</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">Attempted NEET 2022</p>
                  <p className="text-xs text-slate-500">Score: 540/720 • 1 week ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
