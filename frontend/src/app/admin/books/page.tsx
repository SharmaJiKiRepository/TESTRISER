'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, FileText, Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

interface Book {
  id: string;
  title: string;
  filename: string;
  fileSize: number;
  subject: 'physics' | 'chemistry' | 'biology' | null;
  uploadStatus: 'pending' | 'processing' | 'completed' | 'failed';
  totalQuestionsExtracted: number;
  createdAt: string;
  processingCompletedAt?: string;
  errorMessage?: string;
}

export default function BooksManagementPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
  });

  // Fetch books on mount
  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/books`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch books');

      const result = await response.json();
      setBooks(result.data || []);
    } catch (error: any) {
      console.error('Error fetching books:', error);
      alert('Failed to fetch books: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Please select a PDF file');
        return;
      }
      setSelectedFile(file);
      // Auto-fill title from filename
      if (!formData.title) {
        const nameWithoutExt = file.name.replace('.pdf', '');
        setFormData((prev) => ({ ...prev, title: nameWithoutExt }));
      }
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) {
      alert('Please select a PDF file');
      return;
    }

    if (!formData.title) {
      alert('Please enter a title');
      return;
    }

    try {
      setIsUploading(true);
      const token = localStorage.getItem('token');

      const uploadFormData = new FormData();
      uploadFormData.append('pdfFile', selectedFile);
      uploadFormData.append('title', formData.title);
      if (formData.description) uploadFormData.append('description', formData.description);
      if (formData.subject) uploadFormData.append('subject', formData.subject);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/books/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: uploadFormData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }

      const result = await response.json();
      alert(result.message);

      // Reset form
      setSelectedFile(null);
      setFormData({ title: '', description: '', subject: '' });

      // Refresh books list
      fetchBooks();
    } catch (error: any) {
      console.error('Upload error:', error);
      alert('Upload failed: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'processing':
        return <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Books Management</h1>
          <p className="text-muted-foreground">Upload PDF books to extract NEET questions</p>
        </div>

        {/* Upload Form */}
        <Card>
          <CardHeader>
            <CardTitle>Upload New Book</CardTitle>
            <CardDescription>
              Upload a PDF containing NEET questions. Processing will start automatically.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="pdfFile">PDF File *</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="pdfFile"
                      type="file"
                      accept=".pdf"
                      onChange={handleFileChange}
                      disabled={isUploading}
                      className="cursor-pointer"
                    />
                    {selectedFile && (
                      <span className="text-sm text-muted-foreground">
                        {formatFileSize(selectedFile.size)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    type="text"
                    placeholder="e.g., NEET Physics 2023"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    disabled={isUploading}
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <select
                    id="subject"
                    className="w-full px-3 py-2 border rounded-md"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    disabled={isUploading}
                  >
                    <option value="">Select Subject (Optional)</option>
                    <option value="physics">Physics</option>
                    <option value="chemistry">Chemistry</option>
                    <option value="biology">Biology</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    type="text"
                    placeholder="Optional description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    disabled={isUploading}
                  />
                </div>
              </div>

              <Button type="submit" disabled={isUploading || !selectedFile}>
                {isUploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Book
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Books List */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Uploaded Books</CardTitle>
              <CardDescription>Track the status of your uploaded PDF books</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={fetchBooks} disabled={isLoading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading books...</div>
            ) : books.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No books uploaded yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {books.map((book) => (
                  <div
                    key={book.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      {getStatusIcon(book.uploadStatus)}
                      <div className="flex-1">
                        <h3 className="font-semibold">{book.title}</h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{book.filename}</span>
                          <span>{formatFileSize(book.fileSize)}</span>
                          {book.subject && (
                            <span className="capitalize px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
                              {book.subject}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            book.uploadStatus === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : book.uploadStatus === 'processing'
                                ? 'bg-blue-100 text-blue-700'
                                : book.uploadStatus === 'failed'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {book.uploadStatus}
                        </span>
                      </div>
                      {book.uploadStatus === 'completed' && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {book.totalQuestionsExtracted} questions extracted
                        </p>
                      )}
                      {book.uploadStatus === 'failed' && book.errorMessage && (
                        <p className="text-sm text-red-600 mt-1">{book.errorMessage}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
