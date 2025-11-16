'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2, Eye, Clock, FileText } from 'lucide-react';

/**
 * Mock Tests Management Page
 * Allows admin to create and manage mock tests
 */
export default function MockTestsPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Dummy data - will be replaced with API calls
  const mockTests = [
    {
      id: 1,
      title: 'Full NEET Mock Test 1',
      type: 'Full Test',
      questions: 180,
      duration: 180,
      status: 'Published',
    },
    {
      id: 2,
      title: 'Physics Chapter-wise Test',
      type: 'Subject-wise',
      questions: 45,
      duration: 45,
      status: 'Published',
    },
    {
      id: 3,
      title: 'Biology Mock Test 2',
      type: 'Subject-wise',
      questions: 90,
      duration: 90,
      status: 'Draft',
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Mock Tests</h1>
          <p className="text-slate-600 mt-1">Create and manage practice tests for students</p>
        </div>
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-primary text-white hover:bg-primary/90"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Mock Test
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Total Tests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">25</div>
            <p className="text-xs text-slate-600 mt-1">All types</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Full Tests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">8</div>
            <p className="text-xs text-slate-600 mt-1">180 questions each</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Subject-wise</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">12</div>
            <p className="text-xs text-slate-600 mt-1">Per subject tests</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Chapter-wise</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">5</div>
            <p className="text-xs text-slate-600 mt-1">Topic focused</p>
          </CardContent>
        </Card>
      </div>

      {/* Mock Tests List */}
      <Card>
        <CardHeader>
          <CardTitle>All Mock Tests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Title</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Questions</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Duration</th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">Status</th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockTests.map((test) => (
                  <tr key={test.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium">{test.title}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                        {test.type}
                      </span>
                    </td>
                    <td className="py-3 px-4">{test.questions}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-slate-400" />
                        {test.duration} min
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          test.status === 'Published'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {test.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-2">
                        <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                          <Eye className="w-4 h-4 text-slate-600" />
                        </button>
                        <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                          <Edit className="w-4 h-4 text-blue-600" />
                        </button>
                        <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Create Mock Test Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
            <h2 className="text-xl font-bold mb-4">Create New Mock Test</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Test Title</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., Full NEET Mock Test 3"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Test Type</label>
                  <select className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                    <option>Full Test</option>
                    <option>Subject-wise (Physics)</option>
                    <option>Subject-wise (Chemistry)</option>
                    <option>Subject-wise (Biology)</option>
                    <option>Chapter-wise</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="180"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  rows={3}
                  placeholder="Brief description of the mock test..."
                />
              </div>

              <div className="border-t border-slate-200 pt-4">
                <h3 className="font-medium text-slate-900 mb-3">Question Selection</h3>

                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <input type="radio" name="questionMethod" id="auto" defaultChecked />
                    <label htmlFor="auto" className="flex-1">
                      <p className="font-medium text-slate-900">Auto-select Questions</p>
                      <p className="text-sm text-slate-600">
                        Automatically pick questions based on test type
                      </p>
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    <input type="radio" name="questionMethod" id="manual" />
                    <label htmlFor="manual" className="flex-1">
                      <p className="font-medium text-slate-900">Manually Select Questions</p>
                      <p className="text-sm text-slate-600">
                        Choose specific questions for the test
                      </p>
                    </label>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">Test Configuration</p>
                    <p className="text-sm text-blue-700 mt-1">
                      Full Test: 180 questions (Physics: 45, Chemistry: 45, Biology: 90)
                    </p>
                    <p className="text-sm text-blue-700">Subject-wise: 45-90 questions</p>
                    <p className="text-sm text-blue-700">Chapter-wise: 20-30 questions</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <Button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 bg-slate-200 text-slate-700 hover:bg-slate-300"
              >
                Cancel
              </Button>
              <Button className="flex-1 bg-primary text-white hover:bg-primary/90">
                Create Test
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
