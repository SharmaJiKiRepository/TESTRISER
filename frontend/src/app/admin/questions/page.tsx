'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Upload, Edit, Trash2, Filter, RefreshCw, CheckCircle } from 'lucide-react';

/**
 * Questions Management Page
 * Allows admin to add questions manually or upload from PDF
 */
export default function QuestionsPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [addMethod, setAddMethod] = useState<'manual' | 'pdf' | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [questions, setQuestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pdfFormData, setPdfFormData] = useState({
    subject: '',
    topic: '',
    paperId: '',
  });

  // Fetch questions on mount
  useEffect(() => {
    fetchQuestions();
  }, []);

  const fetchQuestions = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/questions`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch questions');

      const result = await response.json();
      setQuestions(result.data || []);
    } catch (error: any) {
      console.error('Error fetching questions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Please select a PDF file');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handlePDFUpload = async () => {
    if (!selectedFile) {
      alert('Please select a PDF file');
      return;
    }

    if (!pdfFormData.subject) {
      alert('Please select a subject');
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress('Uploading PDF...');
      const token = localStorage.getItem('token');

      const formData = new FormData();
      formData.append('pdfFile', selectedFile);
      formData.append('subject', pdfFormData.subject);
      if (pdfFormData.topic) formData.append('topic', pdfFormData.topic);
      if (pdfFormData.paperId) formData.append('paperId', pdfFormData.paperId);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/questions/upload-pdf`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }

      const result = await response.json();
      setUploadProgress('Processing complete! ' + result.message);

      // Reset form
      setTimeout(() => {
        setSelectedFile(null);
        setPdfFormData({ subject: '', topic: '', paperId: '' });
        setShowAddModal(false);
        setUploadProgress('');
        fetchQuestions(); // Refresh questions list
      }, 2000);
    } catch (error: any) {
      console.error('Upload error:', error);
      alert('Upload failed: ' + error.message);
      setUploadProgress('');
    } finally {
      setIsUploading(false);
    }
  };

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
            <div className="text-2xl font-bold">{questions.length.toLocaleString()}</div>
            <p className="text-xs text-slate-600 mt-1">All subjects</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Physics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {questions.filter((q) => q.subject === 'physics').length.toLocaleString()}
            </div>
            <p className="text-xs text-slate-600 mt-1">
              {questions.length > 0
                ? (
                    (questions.filter((q) => q.subject === 'physics').length / questions.length) *
                    100
                  ).toFixed(1)
                : 0}
              %
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Chemistry</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {questions.filter((q) => q.subject === 'chemistry').length.toLocaleString()}
            </div>
            <p className="text-xs text-slate-600 mt-1">
              {questions.length > 0
                ? (
                    (questions.filter((q) => q.subject === 'chemistry').length / questions.length) *
                    100
                  ).toFixed(1)
                : 0}
              %
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-slate-600">Biology</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {questions.filter((q) => q.subject === 'biology').length.toLocaleString()}
            </div>
            <p className="text-xs text-slate-600 mt-1">
              {questions.length > 0
                ? (
                    (questions.filter((q) => q.subject === 'biology').length / questions.length) *
                    100
                  ).toFixed(1)
                : 0}
              %
            </p>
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
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Questions ({questions.length})</CardTitle>
          <Button onClick={fetchQuestions} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <RefreshCw className="w-8 h-8 animate-spin mx-auto text-slate-400" />
              <p className="text-slate-500 mt-2">Loading questions...</p>
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-500">No questions found. Upload a PDF to get started!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.slice(0, 50).map((q, index) => (
                <div
                  key={q.id}
                  className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      {/* Tags row */}
                      <div className="flex items-center gap-2 mb-3 flex-wrap">
                        <span className="px-2 py-1 bg-slate-800 text-white text-xs font-medium rounded">
                          #{index + 1}
                        </span>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded capitalize">
                          {q.subject}
                        </span>
                        {q.examYear && (
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded">
                            {q.examType || 'NEET'} {q.examYear}
                          </span>
                        )}
                        {q.topic && (
                          <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded">
                            {q.topic}
                          </span>
                        )}
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded capitalize ${
                            q.difficulty === 'easy'
                              ? 'bg-green-100 text-green-700'
                              : q.difficulty === 'medium'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {q.difficulty}
                        </span>
                        <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded">
                          Answer: {q.correctAnswer}
                        </span>
                      </div>

                      {/* Question text - show full text */}
                      <div className="mb-3 p-3 bg-slate-50 rounded-lg">
                        <p className="text-sm font-semibold text-slate-500 mb-1">Question:</p>
                        <p className="text-slate-900 font-medium">
                          {q.questionText || 'No question text available'}
                        </p>
                      </div>

                      {/* Options grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                        <div
                          className={`p-2 rounded ${q.correctAnswer === 'A' ? 'bg-green-50 border border-green-200' : 'bg-white border border-slate-200'}`}
                        >
                          <span
                            className={`font-semibold ${q.correctAnswer === 'A' ? 'text-green-700' : 'text-slate-600'}`}
                          >
                            A:
                          </span>
                          <span
                            className={`ml-2 ${q.correctAnswer === 'A' ? 'text-green-700' : 'text-slate-700'}`}
                          >
                            {q.optionA || '-'}
                          </span>
                        </div>
                        <div
                          className={`p-2 rounded ${q.correctAnswer === 'B' ? 'bg-green-50 border border-green-200' : 'bg-white border border-slate-200'}`}
                        >
                          <span
                            className={`font-semibold ${q.correctAnswer === 'B' ? 'text-green-700' : 'text-slate-600'}`}
                          >
                            B:
                          </span>
                          <span
                            className={`ml-2 ${q.correctAnswer === 'B' ? 'text-green-700' : 'text-slate-700'}`}
                          >
                            {q.optionB || '-'}
                          </span>
                        </div>
                        <div
                          className={`p-2 rounded ${q.correctAnswer === 'C' ? 'bg-green-50 border border-green-200' : 'bg-white border border-slate-200'}`}
                        >
                          <span
                            className={`font-semibold ${q.correctAnswer === 'C' ? 'text-green-700' : 'text-slate-600'}`}
                          >
                            C:
                          </span>
                          <span
                            className={`ml-2 ${q.correctAnswer === 'C' ? 'text-green-700' : 'text-slate-700'}`}
                          >
                            {q.optionC || '-'}
                          </span>
                        </div>
                        <div
                          className={`p-2 rounded ${q.correctAnswer === 'D' ? 'bg-green-50 border border-green-200' : 'bg-white border border-slate-200'}`}
                        >
                          <span
                            className={`font-semibold ${q.correctAnswer === 'D' ? 'text-green-700' : 'text-slate-600'}`}
                          >
                            D:
                          </span>
                          <span
                            className={`ml-2 ${q.correctAnswer === 'D' ? 'text-green-700' : 'text-slate-700'}`}
                          >
                            {q.optionD || '-'}
                          </span>
                        </div>
                      </div>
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
              {questions.length > 50 && (
                <p className="text-center text-slate-500 py-4">
                  Showing first 50 of {questions.length} questions. Use filters to narrow down.
                </p>
              )}
            </div>
          )}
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
                {/* File Upload Area */}
                <div
                  className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                  onClick={handleFileSelect}
                >
                  {selectedFile ? (
                    <div>
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                      <p className="text-slate-900 font-medium mb-1">{selectedFile.name}</p>
                      <p className="text-sm text-slate-600">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                      <Button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                        }}
                        className="mt-4 bg-slate-200 text-slate-700 hover:bg-slate-300"
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                      <p className="text-slate-600 mb-2">Click here to select your PDF file</p>
                      <p className="text-sm text-slate-400">Maximum file size: 50MB</p>
                    </>
                  )}
                </div>

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {/* Subject and Topic Selection */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Subject *
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      value={pdfFormData.subject}
                      onChange={(e) => setPdfFormData({ ...pdfFormData, subject: e.target.value })}
                    >
                      <option value="">Select Subject</option>
                      <option value="physics">Physics</option>
                      <option value="chemistry">Chemistry</option>
                      <option value="biology">Biology</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Topic (Optional)
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="e.g., Mechanics"
                      value={pdfFormData.topic}
                      onChange={(e) => setPdfFormData({ ...pdfFormData, topic: e.target.value })}
                    />
                  </div>
                </div>

                {/* Upload Progress */}
                {uploadProgress && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-sm text-green-900 font-medium">{uploadProgress}</p>
                  </div>
                )}

                {/* Guidelines */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900 font-medium mb-2">PDF Format Guidelines:</p>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Questions should be clearly numbered</li>
                    <li>• Include all 4 options (A, B, C, D)</li>
                    <li>• Mark correct answers clearly</li>
                    <li>• Add explanations after each question (optional)</li>
                  </ul>
                </div>
              </div>
            )}

            <div className="flex gap-2 mt-6">
              <Button
                onClick={() => {
                  setShowAddModal(false);
                  setAddMethod(null);
                  setSelectedFile(null);
                  setPdfFormData({ subject: '', topic: '', paperId: '' });
                }}
                className="flex-1 bg-slate-200 text-slate-700 hover:bg-slate-300"
                disabled={isUploading}
              >
                Cancel
              </Button>
              <Button
                onClick={addMethod === 'pdf' ? handlePDFUpload : undefined}
                className="flex-1 bg-primary text-white hover:bg-primary/90"
                disabled={isUploading || (addMethod === 'pdf' && !selectedFile)}
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : addMethod === 'manual' ? (
                  'Add Question'
                ) : (
                  'Upload & Process'
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
