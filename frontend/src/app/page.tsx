'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from '@/lib/auth-client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BookOpen,
  Target,
  TrendingUp,
  Users,
  CheckCircle,
  FileText,
  Award,
  Clock,
  UserCircle,
  LogOut,
  Settings as SettingsIcon,
  LayoutDashboard,
} from 'lucide-react';
import { BRANDING } from '@/lib/constants/branding';

/**
 * Home Page / Landing Page
 * For NEET Exam Preparation Platform
 * Shows landing page for guests, redirects authenticated users to their dashboard
 */
export default function Home() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    setIsProfileOpen(false);
    router.push('/login');
  };

  useEffect(() => {
    // Redirect only admin users to their dashboard
    // Students stay on the home page with profile dropdown
    if (!isPending && session) {
      const userRole = (session.user as any).role;
      if (userRole === 'admin') {
        router.push('/admin/dashboard');
      }
      // Students remain on landing page and see profile dropdown
    }
  }, [session, isPending, router]);

  // Show landing page only for guests (non-authenticated users)
  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't show anything for admins (they will be redirected)
  if (session && (session.user as any).role === 'admin') {
    return null; // Will redirect in useEffect
  }

  // Students and guests will see the landing page
  const user = session?.user as any;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-2xl">📚</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">{BRANDING.APP_NAME_FULL}</h1>
                <p className="text-xs text-slate-600">{BRANDING.TAGLINE}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {session && user?.role === 'student' ? (
                // Profile dropdown for logged-in students
                <div className="relative">
                  <button
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-white">
                        {user?.name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-slate-900">{user?.name}</span>
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileOpen && (
                    <>
                      {/* Backdrop */}
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setIsProfileOpen(false)}
                      ></div>

                      {/* Menu */}
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-slate-200 z-20">
                        <div className="px-4 py-3 border-b border-slate-200">
                          <p className="text-sm font-medium text-slate-900">{user?.name}</p>
                          <p className="text-xs text-slate-500">{user?.email}</p>
                        </div>
                        <div className="py-2">
                          <Link
                            href="/student/profile"
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center space-x-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition-colors"
                          >
                            <UserCircle className="w-4 h-4" />
                            <span>Profile</span>
                          </Link>
                          <Link
                            href="/student/dashboard"
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center space-x-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition-colors"
                          >
                            <LayoutDashboard className="w-4 h-4" />
                            <span>Dashboard</span>
                          </Link>
                          <Link
                            href="/student/settings"
                            onClick={() => setIsProfileOpen(false)}
                            className="flex items-center space-x-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition-colors"
                          >
                            <SettingsIcon className="w-4 h-4" />
                            <span>Settings</span>
                          </Link>
                        </div>
                        <div className="border-t border-slate-200 py-2">
                          <button
                            onClick={handleLogout}
                            className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Logout</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                // Sign In / Get Started buttons for guests
                <>
                  <Link href="/login">
                    <Button variant="outline">Sign In</Button>
                  </Link>
                  <Link href="/signup">
                    <Button className="bg-primary text-white hover:bg-primary/90">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
            Ace Your <span className="text-primary">NEET Exam</span>
            <br />
            with Smart Preparation
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
            Access 10 years of NEET papers, 5,000+ practice questions, and full-length mock tests.
            Track your progress and improve with detailed analytics.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="bg-primary text-white hover:bg-primary/90 px-8">
                Start Free Trial
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="px-8">
                Sign In
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">10+</div>
              <div className="text-sm text-slate-600">Years of Papers</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">5,000+</div>
              <div className="text-sm text-slate-600">Questions</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">25+</div>
              <div className="text-sm text-slate-600">Mock Tests</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">1,000+</div>
              <div className="text-sm text-slate-600">Students</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-slate-900 mb-4">
            Everything You Need to Succeed
          </h2>
          <p className="text-center text-slate-600 mb-12 max-w-2xl mx-auto">
            Comprehensive NEET preparation tools designed to help you achieve your medical dream
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-2 hover:border-primary transition-colors">
              <CardHeader>
                <BookOpen className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">NEET Papers</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">
                  Access previous 10 years NEET question papers (2015-2024) with solutions
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-colors">
              <CardHeader>
                <Target className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">Mock Tests</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">
                  Full-length and subject-wise mock tests with real exam simulation
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-colors">
              <CardHeader>
                <FileText className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">Practice Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">
                  5,000+ questions across Physics, Chemistry, and Biology
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary transition-colors">
              <CardHeader>
                <TrendingUp className="w-10 h-10 text-primary mb-2" />
                <CardTitle className="text-lg">Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">
                  Track your progress with detailed performance analytics
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-slate-900 mb-12">How It Works</h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">1. Create Account</h3>
              <p className="text-slate-600">
                Sign up for free and get instant access to our platform
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">2. Take Tests</h3>
              <p className="text-slate-600">Practice with previous papers and attempt mock tests</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">3. Improve & Succeed</h3>
              <p className="text-slate-600">Analyze your performance and improve continuously</p>
            </div>
          </div>
        </div>
      </section>

      {/* Subject Coverage */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-slate-900 mb-12">
            Complete Subject Coverage
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <CheckCircle className="w-5 h-5" />
                  Physics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-700 mb-3">45 questions per paper</p>
                <ul className="text-sm text-slate-600 space-y-1">
                  <li>• Mechanics</li>
                  <li>• Thermodynamics</li>
                  <li>• Electromagnetism</li>
                  <li>• Optics & Modern Physics</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-green-50 border-green-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-700">
                  <CheckCircle className="w-5 h-5" />
                  Chemistry
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-700 mb-3">45 questions per paper</p>
                <ul className="text-sm text-slate-600 space-y-1">
                  <li>• Physical Chemistry</li>
                  <li>• Organic Chemistry</li>
                  <li>• Inorganic Chemistry</li>
                  <li>• Environmental Chemistry</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-purple-50 border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-700">
                  <CheckCircle className="w-5 h-5" />
                  Biology
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-700 mb-3">90 questions per paper</p>
                <ul className="text-sm text-slate-600 space-y-1">
                  <li>• Botany (45 questions)</li>
                  <li>• Zoology (45 questions)</li>
                  <li>• Genetics & Evolution</li>
                  <li>• Ecology & Environment</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Start Your NEET Journey?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of students preparing for NEET with Testriser
          </p>
          <Link href="/signup">
            <Button size="lg" className="bg-white text-primary hover:bg-gray-100 px-8">
              Create Free Account
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-lg">📚</span>
                </div>
                <span className="font-bold">{BRANDING.APP_NAME_FULL}</span>
              </div>
              <p className="text-sm text-slate-400">Your trusted NEET exam preparation platform</p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <Link href="/about" className="hover:text-white">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/features" className="hover:text-white">
                    Features
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <Link href="/privacy" className="hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Get Started</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <Link href="/signup" className="hover:text-white">
                    Sign Up
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white">
                    Sign In
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 text-center text-sm text-slate-400">
            <p>&copy; 2024 {BRANDING.APP_NAME_FULL}. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
