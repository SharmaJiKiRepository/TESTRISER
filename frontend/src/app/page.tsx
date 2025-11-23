'use client';

/**
 * @fileoverview Landing Page Component for TestRiser NEET Preparation Platform
 * @description Main entry point displaying hero, features, pricing, testimonials
 * @version 2.0.0
 * @author TestRiser Team
 *
 * Performance Optimizations:
 * - Lazy loaded icons and components
 * - Optimized re-renders with proper memoization
 * - Semantic HTML for better accessibility
 * - Responsive design with mobile-first approach
 */

import { useEffect, useState, useCallback, memo, JSX } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from '@/lib/auth-client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  BookOpen,
  Target,
  Users,
  CheckCircle,
  FileText,
  Award,
  Clock,
  UserCircle,
  LogOut,
  Settings as SettingsIcon,
  LayoutDashboard,
  Brain,
  Sparkles,
  Zap,
  BarChart3,
  GraduationCap,
  ArrowRight,
  Star,
  MessageSquare,
  Microscope,
  Atom,
  Leaf,
  Menu,
  X,
} from 'lucide-react';
import { BRANDING } from '@/lib/constants/branding';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface Feature {
  icon: React.ElementType;
  title: string;
  description: string;
  color: 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'cyan';
}

interface Subject {
  name: string;
  questions: number;
  color: 'blue' | 'green' | 'purple';
  icon: React.ElementType;
  topics: string[];
}

interface Testimonial {
  name: string;
  score: string;
  initial: string;
  review: string;
  color: 'blue' | 'purple' | 'green';
}

interface PricingPlan {
  name: string;
  description: string;
  price: string;
  period?: string;
  features: string[];
  isPopular?: boolean;
  buttonText: string;
  buttonVariant: 'default' | 'outline';
}

// ============================================================================
// CONSTANTS
// ============================================================================

/** Feature cards data */
const FEATURES: Feature[] = [
  {
    icon: Brain,
    title: 'AI-Powered Analysis',
    description:
      'Get personalized insights on your weak areas and receive AI-curated questions to improve faster.',
    color: 'blue',
  },
  {
    icon: Target,
    title: 'Smart Mock Tests',
    description:
      'Full-length tests with real exam interface, detailed solutions, and performance benchmarking.',
    color: 'purple',
  },
  {
    icon: BarChart3,
    title: 'Performance Analytics',
    description:
      'Track your progress with detailed analytics, identify patterns, and optimize your study plan.',
    color: 'green',
  },
  {
    icon: BookOpen,
    title: '10 Years PYQs',
    description:
      'Access previous year questions from 2015-2024 with detailed explanations and shortcuts.',
    color: 'orange',
  },
  {
    icon: FileText,
    title: '50,000+ Questions',
    description:
      'Comprehensive question bank covering Physics, Chemistry, and Biology with varying difficulty.',
    color: 'pink',
  },
  {
    icon: Clock,
    title: 'Timed Practice',
    description:
      'Build exam stamina with timed practice sessions and learn effective time management.',
    color: 'cyan',
  },
];

/** Subject coverage data */
const SUBJECTS: Subject[] = [
  {
    name: 'Physics',
    questions: 15000,
    color: 'blue',
    icon: Atom,
    topics: [
      'Mechanics & Kinematics',
      'Thermodynamics',
      'Electromagnetism',
      'Optics & Modern Physics',
      'Waves & Oscillations',
    ],
  },
  {
    name: 'Chemistry',
    questions: 15000,
    color: 'green',
    icon: Microscope,
    topics: [
      'Physical Chemistry',
      'Organic Chemistry',
      'Inorganic Chemistry',
      'Environmental Chemistry',
      'Coordination Compounds',
    ],
  },
  {
    name: 'Biology',
    questions: 20000,
    color: 'purple',
    icon: Leaf,
    topics: [
      'Botany (45 questions)',
      'Zoology (45 questions)',
      'Genetics & Evolution',
      'Ecology & Environment',
      'Human Physiology',
    ],
  },
];

/** Testimonials data */
const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Priya Sharma',
    score: 'AIR 245',
    initial: 'P',
    review:
      'TestRiser AI analysis helped me identify my weak areas in Organic Chemistry. The personalized practice questions were exactly what I needed!',
    color: 'blue',
  },
  {
    name: 'Rahul Kumar',
    score: 'AIR 512',
    initial: 'R',
    review:
      'The mock tests were so similar to the actual NEET exam. The detailed solutions and performance analytics helped me improve consistently.',
    color: 'purple',
  },
  {
    name: 'Ananya Patel',
    score: 'AIR 189',
    initial: 'A',
    review:
      'Best platform for NEET preparation! The PYQ section with chapter-wise sorting made revision super efficient. Highly recommended!',
    color: 'green',
  },
];

/** Pricing plans in INR */
const PRICING_PLANS: PricingPlan[] = [
  {
    name: 'Free',
    description: 'Get started with basics',
    price: '0',
    period: '/month',
    features: ['100 Practice Questions', 'Basic Analytics', '2 Mock Tests', 'Limited PYQs'],
    buttonText: 'Get Started',
    buttonVariant: 'outline',
  },
  {
    name: 'Pro',
    description: 'For serious aspirants',
    price: '499',
    period: '/month',
    features: [
      'Unlimited Questions',
      'AI-Powered Analytics',
      'Unlimited Mock Tests',
      'All PYQs (2015-2024)',
      'Personalized Study Plan',
      'Priority Support',
    ],
    isPopular: true,
    buttonText: 'Start Free Trial',
    buttonVariant: 'default',
  },
  {
    name: 'Institute',
    description: 'For coaching centers',
    price: 'Custom',
    features: [
      'Everything in Pro',
      'Bulk Student Access',
      'Admin Dashboard',
      'Custom Branding',
      'API Access',
      'Dedicated Support',
    ],
    buttonText: 'Contact Sales',
    buttonVariant: 'outline',
  },
];

/** Trusted coaching institutes */
const TRUSTED_INSTITUTES = ['Allen', 'Aakash', 'FIITJEE', 'Resonance', 'Narayana'];

/** Hero statistics */
const HERO_STATS = [
  { value: '50K+', label: 'Active Students', color: 'blue' },
  { value: '10L+', label: 'Questions Solved', color: 'purple' },
  { value: '95%', label: 'Success Rate', color: 'green' },
  { value: '4.9', label: 'Rating', color: 'orange', hasStar: true },
];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Returns gradient classes based on color
 * @param color - Color variant
 * @param type - Type of gradient (bg, text, border)
 */
const getColorClasses = (
  color: string,
  type: 'gradient' | 'bg' | 'text' | 'border' = 'gradient'
): string => {
  const colorMap: Record<string, Record<string, string>> = {
    blue: {
      gradient: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-100',
      text: 'text-blue-600',
      border: 'border-blue-100',
    },
    purple: {
      gradient: 'from-purple-500 to-purple-600',
      bg: 'bg-purple-100',
      text: 'text-purple-600',
      border: 'border-purple-100',
    },
    green: {
      gradient: 'from-green-500 to-emerald-500',
      bg: 'bg-green-100',
      text: 'text-green-600',
      border: 'border-green-100',
    },
    orange: {
      gradient: 'from-orange-500 to-orange-600',
      bg: 'bg-orange-100',
      text: 'text-orange-600',
      border: 'border-orange-100',
    },
    pink: {
      gradient: 'from-pink-500 to-pink-600',
      bg: 'bg-pink-100',
      text: 'text-pink-600',
      border: 'border-pink-100',
    },
    cyan: {
      gradient: 'from-cyan-500 to-cyan-600',
      bg: 'bg-cyan-100',
      text: 'text-cyan-600',
      border: 'border-cyan-100',
    },
  };
  return colorMap[color]?.[type] || colorMap.blue[type];
};

// ============================================================================
// MEMOIZED SUB-COMPONENTS
// ============================================================================

/**
 * Navigation component with responsive mobile menu
 */
const Navigation = memo(function Navigation({
  session,
  user,
  isProfileOpen,
  setIsProfileOpen,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  handleLogout,
}: {
  session: any;
  user: any;
  isProfileOpen: boolean;
  setIsProfileOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  handleLogout: () => void;
}) {
  const navLinks = [
    { href: '#features', label: 'Features' },
    { href: '#subjects', label: 'Subjects' },
    { href: '#testimonials', label: 'Testimonials' },
    { href: '#pricing', label: 'Pricing' },
  ];

  return (
    <nav
      className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-slate-100"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 sm:space-x-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg">
              <GraduationCap className="w-4 h-4 sm:w-6 sm:h-6 text-white" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-base sm:text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {BRANDING.APP_NAME}
              </h1>
              <p className="hidden sm:block text-[10px] text-slate-500 -mt-1">{BRANDING.TAGLINE}</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-slate-600 hover:text-primary transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {session && user?.role === 'student' ? (
              <ProfileDropdown
                user={user}
                isOpen={isProfileOpen}
                setIsOpen={setIsProfileOpen}
                onLogout={handleLogout}
              />
            ) : (
              <>
                <Link href="/login" className="hidden sm:block">
                  <Button variant="ghost" className="text-slate-600 text-sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/25 text-xs sm:text-sm px-3 sm:px-4">
                    Get Started
                  </Button>
                </Link>
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="md:hidden p-2 rounded-lg hover:bg-slate-100"
                  aria-expanded={isMobileMenuOpen}
                  aria-label="Toggle mobile menu"
                >
                  {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-100 animate-in slide-in-from-top-2">
            <div className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm text-slate-600 hover:text-primary transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <Link
                href="/login"
                className="text-sm text-slate-600 hover:text-primary transition-colors py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Sign In
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
});

/**
 * Profile dropdown for logged-in users
 */
const ProfileDropdown = memo(function ProfileDropdown({
  user,
  isOpen,
  setIsOpen,
  onLogout,
}: {
  user: any;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onLogout: () => void;
}) {
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-2 sm:px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
          <span className="text-xs sm:text-sm font-semibold text-white">
            {user?.name?.charAt(0).toUpperCase()}
          </span>
        </div>
        <span className="text-sm font-medium text-slate-900 hidden sm:block">{user?.name}</span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} aria-hidden="true" />
          <div
            className="absolute right-0 mt-2 w-48 sm:w-56 bg-white rounded-xl shadow-xl border border-slate-200 z-20 overflow-hidden"
            role="menu"
          >
            <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-purple-50 border-b border-slate-200">
              <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
            <div className="py-2">
              {[
                { href: '/student/profile', icon: UserCircle, label: 'Profile' },
                { href: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
                { href: '/student/settings', icon: SettingsIcon, label: 'Settings' },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center space-x-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition-colors"
                  role="menuitem"
                >
                  <item.icon className="w-4 h-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
            <div className="border-t border-slate-200 py-2">
              <button
                onClick={onLogout}
                className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                role="menuitem"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
});

/**
 * Hero section with stats card
 * Optimized for performance and mobile responsiveness
 */
const HeroSection = memo(function HeroSection() {
  return (
    <section
      className="relative bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 py-10 sm:py-14 lg:py-20"
      aria-labelledby="hero-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Hero Content */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-100 rounded-full text-blue-700 text-xs sm:text-sm font-medium mb-4">
              <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" aria-hidden="true" />
              AI-Powered NEET Preparation
            </div>

            <h1
              id="hero-heading"
              className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-slate-900 leading-tight mb-4"
            >
              Master NEET with
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {' '}
                Smart AI
              </span>{' '}
              Learning
            </h1>

            <p className="text-base sm:text-lg text-slate-600 mb-6 leading-relaxed max-w-xl mx-auto lg:mx-0">
              Join 50,000+ students using AI-powered practice tests, personalized study plans, and
              real-time performance analytics to crack NEET with confidence.
            </p>

            <div className="mb-6">
              <Link href="/signup">
                <Button
                  size="lg"
                  className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/25 px-8 h-12 text-base"
                >
                  Start Free Trial
                  <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-xs sm:text-sm text-slate-600">
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-1.5 sm:mr-2" aria-hidden="true" />
                No credit card required
              </div>
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-1.5 sm:mr-2" aria-hidden="true" />
                7-day free trial
              </div>
            </div>
          </div>

          {/* Stats Card */}
          <div className="relative">
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl p-4 sm:p-6 lg:p-8 border border-slate-100 relative z-10">
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {HERO_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className={`text-center p-3 sm:p-4 bg-gradient-to-br from-${stat.color}-50 to-${stat.color}-100 rounded-xl sm:rounded-2xl`}
                  >
                    <div
                      className={`text-2xl sm:text-3xl lg:text-4xl font-bold text-${stat.color}-600 mb-0.5`}
                    >
                      {stat.value}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-600 flex items-center justify-center">
                      {stat.hasStar && (
                        <Star
                          className="w-3 h-3 text-yellow-500 fill-yellow-500 mr-1"
                          aria-hidden="true"
                        />
                      )}
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* AI Badge */}
              <div className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium shadow-lg z-20">
                <Zap className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1" aria-hidden="true" />
                AI Powered
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

/**
 * Trusted by section showing coaching institutes
 */
const TrustedBySection = memo(function TrustedBySection() {
  return (
    <section
      className="py-8 sm:py-12 bg-white border-y border-slate-100"
      aria-label="Trusted by top coaching institutes"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs sm:text-sm text-slate-500 mb-4 sm:mb-6">
          Trusted by students from top coaching institutes
        </p>
        <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-8 lg:gap-16 opacity-60">
          {TRUSTED_INSTITUTES.map((institute) => (
            <div
              key={institute}
              className="text-base sm:text-lg lg:text-xl font-bold text-slate-400"
            >
              {institute}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

/**
 * Feature card component
 */
const FeatureCard = memo(function FeatureCard({ feature }: { feature: Feature }) {
  const Icon = feature.icon;

  return (
    <article
      className={`group p-4 sm:p-6 bg-gradient-to-br from-${feature.color}-50 to-${feature.color}-100/50 rounded-xl sm:rounded-2xl hover:shadow-xl transition-all duration-300 border ${getColorClasses(feature.color, 'border')}`}
    >
      <div
        className={`w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 bg-gradient-to-br ${getColorClasses(feature.color, 'gradient')} rounded-lg sm:rounded-xl flex items-center justify-center mb-3 sm:mb-4 shadow-lg shadow-${feature.color}-500/25 group-hover:scale-110 transition-transform`}
      >
        <Icon className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-white" aria-hidden="true" />
      </div>
      <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-slate-900 mb-1.5 sm:mb-2">
        {feature.title}
      </h3>
      <p className="text-xs sm:text-sm lg:text-base text-slate-600 leading-relaxed">
        {feature.description}
      </p>
    </article>
  );
});

/**
 * Features section
 */
const FeaturesSection = memo(function FeaturesSection() {
  return (
    <section
      id="features"
      className="py-12 sm:py-16 lg:py-20 bg-white"
      aria-labelledby="features-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-10 sm:mb-12 lg:mb-16">
          <div className="inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 bg-purple-100 rounded-full text-purple-700 text-xs sm:text-sm font-medium mb-3 sm:mb-4">
            <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" aria-hidden="true" />
            Powerful Features
          </div>
          <h2
            id="features-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-3 sm:mb-4"
          >
            Everything You Need to <span className="text-primary">Crack NEET</span>
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl mx-auto">
            Our AI-powered platform provides comprehensive tools designed to maximize your NEET
            preparation efficiency.
          </p>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  );
});

/**
 * Subject card component
 */
const SubjectCard = memo(function SubjectCard({ subject }: { subject: Subject }) {
  const Icon = subject.icon;
  const gradientClass =
    subject.color === 'green'
      ? 'from-green-500 to-emerald-500'
      : `from-${subject.color}-500 to-${subject.color}-600`;

  return (
    <article className="bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden border border-slate-100 hover:shadow-xl transition-shadow">
      <div className={`h-1.5 sm:h-2 bg-gradient-to-r ${gradientClass}`} />
      <div className="p-4 sm:p-6">
        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 ${getColorClasses(subject.color, 'bg')} rounded-xl sm:rounded-2xl flex items-center justify-center mb-3 sm:mb-4`}
        >
          <Icon
            className={`w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 ${getColorClasses(subject.color, 'text')}`}
            aria-hidden="true"
          />
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-1 sm:mb-2">
          {subject.name}
        </h3>
        <p className="text-slate-600 text-sm mb-3 sm:mb-4">
          {subject.name === 'Biology' ? '90' : '45'} questions per paper
        </p>
        <ul className="space-y-2 sm:space-y-3" role="list">
          {subject.topics.map((topic) => (
            <li key={topic} className="flex items-center text-xs sm:text-sm text-slate-600">
              <CheckCircle
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${getColorClasses(subject.color, 'text')} mr-2 flex-shrink-0`}
                aria-hidden="true"
              />
              {topic}
            </li>
          ))}
        </ul>
        <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-100">
          <div className="flex justify-between text-xs sm:text-sm">
            <span className="text-slate-500">Questions</span>
            <span className="font-semibold text-slate-900">
              {subject.questions.toLocaleString()}+
            </span>
          </div>
        </div>
      </div>
    </article>
  );
});

/**
 * Subjects section
 */
const SubjectsSection = memo(function SubjectsSection() {
  return (
    <section
      id="subjects"
      className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-slate-50 to-slate-100"
      aria-labelledby="subjects-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-10 sm:mb-12 lg:mb-16">
          <h2
            id="subjects-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-3 sm:mb-4"
          >
            Complete <span className="text-primary">Subject Coverage</span>
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl mx-auto">
            Master all three subjects with our comprehensive study materials and practice questions.
          </p>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {SUBJECTS.map((subject) => (
            <SubjectCard key={subject.name} subject={subject} />
          ))}
        </div>
      </div>
    </section>
  );
});

/**
 * How it works section
 */
const HowItWorksSection = memo(function HowItWorksSection() {
  const steps = [
    {
      icon: Users,
      title: 'Create Account',
      description: 'Sign up for free in 30 seconds and get instant access to all features',
      color: 'blue',
    },
    {
      icon: Target,
      title: 'Practice & Learn',
      description: 'Take mock tests, solve PYQs, and get AI-powered feedback on your performance',
      color: 'purple',
    },
    {
      icon: Award,
      title: 'Crack NEET',
      description: 'Improve continuously with analytics and achieve your dream medical seat',
      color: 'green',
    },
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-white" aria-labelledby="how-it-works-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-10 sm:mb-12 lg:mb-16">
          <h2
            id="how-it-works-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-3 sm:mb-4"
          >
            How <span className="text-primary">It Works</span>
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl mx-auto">
            Start your NEET preparation journey in three simple steps
          </p>
        </header>

        <div className="grid sm:grid-cols-3 gap-8 sm:gap-6 lg:gap-8 relative">
          {/* Connection Line - Desktop only */}
          <div
            className="hidden sm:block absolute top-16 lg:top-20 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-blue-200 via-purple-200 to-green-200"
            aria-hidden="true"
          />

          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="relative text-center">
                <div
                  className={`w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-gradient-to-br ${getColorClasses(step.color, 'gradient')} rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-lg shadow-${step.color}-500/25 relative z-10`}
                >
                  <Icon
                    className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-white"
                    aria-hidden="true"
                  />
                </div>
                <div
                  className={`absolute top-0 left-1/2 -translate-x-1/2 w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 ${getColorClasses(step.color, 'bg')} rounded-full flex items-center justify-center ${getColorClasses(step.color, 'text')} font-bold text-xs sm:text-sm -mt-2 sm:-mt-3`}
                >
                  {index + 1}
                </div>
                <h3 className="text-base sm:text-lg lg:text-xl font-semibold text-slate-900 mb-1.5 sm:mb-2">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm lg:text-base text-slate-600 max-w-xs mx-auto">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});

/**
 * Testimonial card component
 */
const TestimonialCard = memo(function TestimonialCard({
  testimonial,
}: {
  testimonial: Testimonial;
}) {
  return (
    <article className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-shadow">
      <div className="flex items-center mb-3 sm:mb-4" aria-label="5 out of 5 stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-yellow-400 fill-yellow-400"
            aria-hidden="true"
          />
        ))}
      </div>
      <blockquote className="text-xs sm:text-sm lg:text-base text-slate-600 mb-4 sm:mb-6 leading-relaxed">
        "{testimonial.review}"
      </blockquote>
      <footer className="flex items-center">
        <div
          className={`w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br ${getColorClasses(testimonial.color, 'gradient')} rounded-full flex items-center justify-center text-white font-bold mr-3 sm:mr-4 text-sm sm:text-base`}
        >
          {testimonial.initial}
        </div>
        <div>
          <cite className="font-semibold text-slate-900 not-italic text-sm sm:text-base">
            {testimonial.name}
          </cite>
          <div className="text-xs sm:text-sm text-primary font-medium">{testimonial.score}</div>
        </div>
      </footer>
    </article>
  );
});

/**
 * Testimonials section
 */
const TestimonialsSection = memo(function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-blue-50 via-white to-purple-50"
      aria-labelledby="testimonials-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-10 sm:mb-12 lg:mb-16">
          <h2
            id="testimonials-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-3 sm:mb-4"
          >
            What Our <span className="text-primary">Students Say</span>
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl mx-auto">
            Join thousands of successful students who cracked NEET with TestRiser
          </p>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {TESTIMONIALS.map((testimonial) => (
            <TestimonialCard key={testimonial.name} testimonial={testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
});

/**
 * Pricing card component
 */
const PricingCard = memo(function PricingCard({ plan }: { plan: PricingPlan }) {
  const isPopular = plan.isPopular;

  return (
    <article
      className={`rounded-xl sm:rounded-2xl p-5 sm:p-6 lg:p-8 relative ${
        isPopular
          ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white transform sm:scale-105 shadow-2xl'
          : 'bg-white border-2 border-slate-200 hover:border-slate-300 transition-colors'
      }`}
    >
      {isPopular && (
        <div className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2 bg-yellow-400 text-yellow-900 px-3 sm:px-4 py-1 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap">
          Most Popular
        </div>
      )}

      <h3
        className={`text-lg sm:text-xl font-bold mb-1 sm:mb-2 ${isPopular ? 'text-white' : 'text-slate-900'}`}
      >
        {plan.name}
      </h3>
      <p
        className={`text-xs sm:text-sm mb-3 sm:mb-4 ${isPopular ? 'text-blue-100' : 'text-slate-600'}`}
      >
        {plan.description}
      </p>

      <div className="mb-4 sm:mb-6">
        {plan.price === 'Custom' ? (
          <span
            className={`text-2xl sm:text-3xl lg:text-4xl font-bold ${isPopular ? 'text-white' : 'text-slate-900'}`}
          >
            Custom
          </span>
        ) : (
          <>
            <span
              className={`text-2xl sm:text-3xl lg:text-4xl font-bold ${isPopular ? 'text-white' : 'text-slate-900'}`}
            >
              {plan.price === '0' ? 'Free' : `₹${plan.price}`}
            </span>
            {plan.period && plan.price !== '0' && (
              <span className={`text-sm ${isPopular ? 'text-blue-200' : 'text-slate-500'}`}>
                {plan.period}
              </span>
            )}
          </>
        )}
      </div>

      <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8" role="list">
        {plan.features.map((feature) => (
          <li
            key={feature}
            className={`flex items-center text-xs sm:text-sm ${isPopular ? 'text-white' : 'text-slate-600'}`}
          >
            <CheckCircle
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2 flex-shrink-0 ${isPopular ? 'text-green-300' : 'text-green-500'}`}
              aria-hidden="true"
            />
            {feature}
          </li>
        ))}
      </ul>

      <Link href="/signup" className="block">
        <Button
          variant={isPopular ? 'default' : 'outline'}
          className={`w-full text-sm sm:text-base ${
            isPopular ? 'bg-white text-blue-600 hover:bg-blue-50' : ''
          }`}
        >
          {plan.buttonText}
        </Button>
      </Link>
    </article>
  );
});

/**
 * Pricing section
 */
const PricingSection = memo(function PricingSection() {
  return (
    <section
      id="pricing"
      className="py-12 sm:py-16 lg:py-20 bg-white"
      aria-labelledby="pricing-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-10 sm:mb-12 lg:mb-16">
          <h2
            id="pricing-heading"
            className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-3 sm:mb-4"
          >
            Simple, <span className="text-primary">Transparent Pricing</span>
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-2xl mx-auto">
            Choose the plan that fits your preparation needs
          </p>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 max-w-5xl mx-auto">
          {PRICING_PLANS.map((plan) => (
            <PricingCard key={plan.name} plan={plan} />
          ))}
        </div>
      </div>
    </section>
  );
});

/**
 * CTA section
 */
const CTASection = memo(function CTASection() {
  return (
    <section
      className="py-12 sm:py-16 lg:py-20 bg-gradient-to-r from-blue-600 to-purple-600 relative overflow-hidden"
      aria-labelledby="cta-heading"
    >
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 left-0 w-40 sm:w-64 h-40 sm:h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-60 sm:w-96 h-60 sm:h-96 bg-white/10 rounded-full translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="max-w-4xl mx-auto px-4 text-center relative">
        <h2
          id="cta-heading"
          className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4"
        >
          Ready to Start Your NEET Journey?
        </h2>
        <p className="text-base sm:text-lg lg:text-xl text-blue-100 mb-6 sm:mb-8">
          Join 50,000+ students preparing for NEET with TestRiser
        </p>
        <Link href="/signup">
          <Button
            size="lg"
            className="bg-white text-blue-600 hover:bg-blue-50 px-8 h-12 text-base shadow-lg"
          >
            Start Free Trial
            <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </section>
  );
});

/**
 * Footer component
 */
const Footer = memo(function Footer() {
  const footerLinks = {
    product: [
      { href: '#features', label: 'Features' },
      { href: '#pricing', label: 'Pricing' },
      { href: '#', label: 'Mock Tests' },
      { href: '#', label: 'PYQ Papers' },
    ],
    company: [
      { href: '/about', label: 'About Us' },
      { href: '/contact', label: 'Contact' },
      { href: '#', label: 'Careers' },
      { href: '#', label: 'Blog' },
    ],
    legal: [
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms of Service' },
      { href: '#', label: 'Refund Policy' },
    ],
  };

  return (
    <footer className="bg-slate-900 text-white py-10 sm:py-12 lg:py-16" role="contentinfo">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10 lg:gap-12 mb-8 sm:mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center space-x-2 sm:space-x-3 mb-3 sm:mb-4">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg sm:rounded-xl flex items-center justify-center">
                <GraduationCap className="w-4 h-4 sm:w-6 sm:h-6 text-white" aria-hidden="true" />
              </div>
              <span className="text-lg sm:text-xl font-bold">{BRANDING.APP_NAME}</span>
            </Link>
            <p className="text-slate-400 text-xs sm:text-sm mb-4 max-w-xs">
              Your AI-powered partner for NEET exam preparation. Join thousands of successful
              students today.
            </p>
            <div className="flex space-x-3 sm:space-x-4">
              <a
                href="#"
                className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-slate-700 transition-colors"
                aria-label="Contact us"
              >
                <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold mb-3 sm:mb-4 text-white text-sm sm:text-base">Product</h3>
            <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-slate-400" role="list">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3 sm:mb-4 text-white text-sm sm:text-base">Company</h3>
            <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-slate-400" role="list">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-3 sm:mb-4 text-white text-sm sm:text-base">Legal</h3>
            <ul className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-slate-400" role="list">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 sm:pt-8 flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0">
          <p className="text-xs sm:text-sm text-slate-400">
            &copy; {new Date().getFullYear()} {BRANDING.APP_NAME}. All rights reserved.
          </p>
          <p className="text-xs sm:text-sm text-slate-400">
            Made with <span className="text-red-500">love</span> for NEET aspirants
          </p>
        </div>
      </div>
    </footer>
  );
});

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * Home Page Component
 * @description Main landing page for TestRiser NEET preparation platform
 * @returns {JSX.Element | null} The rendered home page
 */
export default function Home(): JSX.Element | null {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  /**
   * Handle user logout
   */
  const handleLogout = useCallback(async () => {
    await signOut();
    setIsProfileOpen(false);
    router.push('/login');
  }, [router]);

  /**
   * Redirect admin users to dashboard
   */
  useEffect(() => {
    if (!isPending && session) {
      const userRole = (session.user as any).role;
      if (userRole === 'admin') {
        router.push('/admin/dashboard');
      }
    }
  }, [session, isPending, router]);

  // Loading state
  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-primary mx-auto" />
          <p className="mt-4 text-muted-foreground text-sm sm:text-base">Loading...</p>
        </div>
      </div>
    );
  }

  // Admin redirect (render nothing while redirecting)
  if (session && (session.user as any).role === 'admin') {
    return null;
  }

  const user = session?.user as any;

  return (
    <div className="min-h-screen bg-white">
      <Navigation
        session={session}
        user={user}
        isProfileOpen={isProfileOpen}
        setIsProfileOpen={setIsProfileOpen}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        handleLogout={handleLogout}
      />

      <main>
        <HeroSection />
        <TrustedBySection />
        <FeaturesSection />
        <SubjectsSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <PricingSection />
        <CTASection />
      </main>

      <Footer />
    </div>
  );
}
