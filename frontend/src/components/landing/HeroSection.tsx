import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sparkles, CheckCircle, ArrowRight, Zap, Star } from 'lucide-react';

const HERO_STATS = [
  {
    value: '50K+',
    label: 'Active Students',
    bgClass: 'from-blue-50 to-blue-100',
    textClass: 'text-blue-600',
  },
  {
    value: '10L+',
    label: 'Questions Solved',
    bgClass: 'from-purple-50 to-purple-100',
    textClass: 'text-purple-600',
  },
  {
    value: '95%',
    label: 'Success Rate',
    bgClass: 'from-green-50 to-green-100',
    textClass: 'text-green-600',
  },
  {
    value: '4.9',
    label: 'Rating',
    bgClass: 'from-orange-50 to-orange-100',
    textClass: 'text-orange-600',
    hasStar: true,
  },
];

export function HeroSection() {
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
                    className={`text-center p-3 sm:p-4 bg-gradient-to-br ${stat.bgClass} rounded-xl sm:rounded-2xl`}
                  >
                    <div
                      className={`text-2xl sm:text-3xl lg:text-4xl font-bold ${stat.textClass} mb-0.5`}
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
}
