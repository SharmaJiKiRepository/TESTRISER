'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, Search, TrendingUp, TrendingDown } from 'lucide-react';

/**
 * Students Management Page
 * View and manage registered students
 */
export default function StudentsPage() {
  // Dummy data - will be replaced with API calls
  const students = [
    {
      id: 1,
      name: 'Rahul Kumar',
      email: 'rahul@example.com',
      phone: '+91 9876543210',
      testsAttempted: 15,
      avgScore: 78.5,
      lastActive: '2 hours ago',
      performance: 'up',
    },
    {
      id: 2,
      name: 'Priya Sharma',
      email: 'priya@example.com',
      phone: '+91 9876543211',
      testsAttempted: 23,
      avgScore: 82.3,
      lastActive: '1 day ago',
      performance: 'up',
    },
    {
      id: 3,
      name: 'Amit Patel',
      email: 'amit@example.com',
      phone: '+91 9876543212',
      testsAttempted: 8,
      avgScore: 65.2,
      lastActive: '3 days ago',
      performance: 'down',
    },
    {
      id: 4,
      name: 'Sneha Reddy',
      email: 'sneha@example.com',
      phone: '+91 9876543213',
      testsAttempted: 18,
      avgScore: 89.7,
      lastActive: '5 hours ago',
      performance: 'up',
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Students</h1>
          <p className="text-slate-600 mt-1">Manage and monitor student performance</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Total Students</CardTitle>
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
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Active Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">342</div>
            <p className="text-xs text-slate-600 mt-1">27.4% of total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Avg. Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">76.8%</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" />
              +2.3% from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Tests Taken</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">8,453</div>
            <p className="text-xs text-slate-600 mt-1">This month</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className="mb-6">
        <CardContent className="py-4">
          <div className="flex gap-4 items-center">
            <Search className="w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search students by name, email, or phone..."
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <select className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
              <option>All Students</option>
              <option>Active (Last 7 days)</option>
              <option>Inactive (30+ days)</option>
              <option>High Performers (&gt;80%)</option>
              <option>Need Attention (&lt;60%)</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Students List */}
      <Card>
        <CardHeader>
          <CardTitle>All Students</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Contact</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">
                    Tests Attempted
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Avg. Score</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Last Active</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-primary">
                            {student.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{student.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-slate-900">{student.email}</p>
                      <p className="text-xs text-slate-500">{student.phone}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium">{student.testsAttempted}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-medium ${
                            student.avgScore >= 80
                              ? 'text-green-600'
                              : student.avgScore >= 60
                                ? 'text-yellow-600'
                                : 'text-red-600'
                          }`}
                        >
                          {student.avgScore}%
                        </span>
                        {student.performance === 'up' ? (
                          <TrendingUp className="w-4 h-4 text-green-600" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-slate-600">{student.lastActive}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-2">
                        <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                          <Eye className="w-4 h-4 text-blue-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-200">
            <p className="text-sm text-slate-600">Showing 1-4 of 1,247 students</p>
            <div className="flex gap-2">
              <Button className="bg-slate-200 text-slate-700 hover:bg-slate-300">Previous</Button>
              <Button className="bg-primary text-white hover:bg-primary/90">Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
