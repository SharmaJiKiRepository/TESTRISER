'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Upload, Edit, Trash2, Filter } from 'lucide-react';

/**
 * Questions Management Page
 * Allows admin to add questions manually or upload from PDF
 */
export default function QuestionsPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [addMethod, setAddMethod] = useState<'manual' | 'pdf' | null>(null);

  // Dummy data - will be replaced with API calls
  const questions = [
    {
      id: 1,
      subject: 'Physics',
      topic: 'Mechanics',
      question: 'A particle moves with uniform velocity. The...',
      paper: 'NEET 2024',
      difficulty: 'Medium',
    },
    {
      id: 2,
      subject: 'Chemistry',
      topic: 'Organic Chemistry',
      question: 'Which of the following compounds is most acidic?',
      paper: 'NEET 2024',
      difficulty: 'Hard',
    },
    {
      id: 3,
      subject: 'Biology',
      topic: 'Genetics',
      question: 'DNA replication occurs during which phase?',
      paper: 'NEET 2023',
      difficulty: 'Easy',
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Questions Bank</h1>
          <p className="text-slate-600 mt-1">Manage questions for NEET papers and mock tests</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => {
              setAddMethod('pdf');
              setShowAddModal(true);
            }}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload from PDF
          </Button>
          <Button
            onClick={() => {
              setAddMethod('manual');
              setShowAddModal(true);
            }}
            className="bg-primary text-white hover:bg-primary/90"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Manually
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Total Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5,430</div>
            <p className="text-xs text-slate-600 mt-1">All subjects</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Physics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">1,810</div>
            <p className="text-xs text-slate-600 mt-1">33.3%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Chemistry</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">1,810</div>
            <p className="text-xs text-slate-600 mt-1">33.3%</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Biology</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">1,810</div>
            <p className="text-xs text-slate-600 mt-1">33.3%</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="py-4">
          <div className="flex gap-4 items-center">
            <Filter className="w-5 h-5 text-slate-400" />
            <select className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
              <option>All Subjects</option>
              <option>Physics</option>
              <option>Chemistry</option>
              <option>Biology</option>
            </select>
            <select className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
              <option>All Papers</option>
              <option>NEET 2024</option>
              <option>NEET 2023</option>
              <option>NEET 2022</option>
            </select>
            <select className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
              <option>All Difficulty</option>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
            <input
              type="text"
              placeholder="Search questions..."
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </CardContent>
      </Card>

      {/* Questions List */}
      <Card>
        <CardHeader>
          <CardTitle>All Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {questions.map((q) => (
              <div
                key={q.id}
                className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                        {q.subject}
                      </span>
                      <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded">
                        {q.topic}
                      </span>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${
                          q.difficulty === 'Easy'
                            ? 'bg-green-100 text-green-700'
                            : q.difficulty === 'Medium'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {q.difficulty}
                      </span>
                    </div>
                    <p className="text-slate-900 font-medium mb-1">{q.question}</p>
                    <p className="text-sm text-slate-500">Paper: {q.paper}</p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                      <Edit className="w-4 h-4 text-blue-600" />
                    </button>
                    <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add Question Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {addMethod === 'manual' ? 'Add Question Manually' : 'Upload Questions from PDF'}
            </h2>

            {addMethod === 'manual' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                    <select className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                      <option>Select Subject</option>
                      <option>Physics</option>
                      <option>Chemistry</option>
                      <option>Biology</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Topic</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="e.g., Mechanics"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Question Text
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    rows={3}
                    placeholder="Enter the question..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Option A
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Option B
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Option C
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Option D
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Correct Answer
                    </label>
                    <select className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                      <option>Select Answer</option>
                      <option>A</option>
                      <option>B</option>
                      <option>C</option>
                      <option>D</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Difficulty
                    </label>
                    <select className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                      <option>Medium</option>
                      <option>Easy</option>
                      <option>Hard</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Explanation
                  </label>
                  <textarea
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    rows={3}
                    placeholder="Explain the correct answer..."
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center">
                  <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-2">
                    Drag and drop your PDF file here, or click to browse
                  </p>
                  <Button className="bg-primary text-white hover:bg-primary/90">
                    Select PDF File
                  </Button>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900 font-medium mb-2">PDF Format Guidelines:</p>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Questions should be clearly numbered</li>
                    <li>• Include subject and topic information</li>
                    <li>• Mark correct answers clearly</li>
                    <li>• Add explanations after each question</li>
                  </ul>
                </div>
              </div>
            )}

            <div className="flex gap-2 mt-6">
              <Button
                onClick={() => {
                  setShowAddModal(false);
                  setAddMethod(null);
                }}
                className="flex-1 bg-slate-200 text-slate-700 hover:bg-slate-300"
              >
                Cancel
              </Button>
              <Button className="flex-1 bg-primary text-white hover:bg-primary/90">
                {addMethod === 'manual' ? 'Add Question' : 'Upload & Process'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
