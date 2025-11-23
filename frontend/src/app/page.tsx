import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { Navigation } from '@/components/landing/Navigation';
import { HeroSection } from '@/components/landing/HeroSection';
import { AdminRedirect } from '@/components/landing/AdminRedirect';

// Lazy load below-the-fold sections for better initial load performance
const TrustedBySection = dynamic(
  () =>
    import('@/components/landing/LazySections').then((mod) => ({ default: mod.TrustedBySection })),
  { loading: () => <SectionSkeleton height="h-24" /> }
);

const FeaturesSection = dynamic(
  () =>
    import('@/components/landing/LazySections').then((mod) => ({ default: mod.FeaturesSection })),
  { loading: () => <SectionSkeleton height="h-96" /> }
);

const SubjectsSection = dynamic(
  () =>
    import('@/components/landing/LazySections').then((mod) => ({ default: mod.SubjectsSection })),
  { loading: () => <SectionSkeleton height="h-96" /> }
);

const HowItWorksSection = dynamic(
  () =>
    import('@/components/landing/LazySections').then((mod) => ({ default: mod.HowItWorksSection })),
  { loading: () => <SectionSkeleton height="h-64" /> }
);

const TestimonialsSection = dynamic(
  () =>
    import('@/components/landing/LazySections').then((mod) => ({
      default: mod.TestimonialsSection,
    })),
  { loading: () => <SectionSkeleton height="h-80" /> }
);

const PricingSection = dynamic(
  () =>
    import('@/components/landing/LazySections').then((mod) => ({ default: mod.PricingSection })),
  { loading: () => <SectionSkeleton height="h-96" /> }
);

const CTASection = dynamic(
  () => import('@/components/landing/LazySections').then((mod) => ({ default: mod.CTASection })),
  { loading: () => <SectionSkeleton height="h-48" /> }
);

const Footer = dynamic(
  () => import('@/components/landing/LazySections').then((mod) => ({ default: mod.Footer })),
  { loading: () => <SectionSkeleton height="h-64" /> }
);

// Lightweight skeleton for lazy-loaded sections
function SectionSkeleton({ height }: { height: string }) {
  return <div className={`${height} bg-gradient-to-r from-slate-100 to-slate-50 animate-pulse`} />;
}

/**
 * Home Page Component
 * @description Main landing page for TestRiser NEET preparation platform
 *
 * Performance optimizations:
 * - Server-rendered Hero section for fast FCP
 * - Client-side Navigation for interactivity
 * - Dynamic imports for below-the-fold sections
 * - Suspense boundaries for streaming
 */
export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Admin redirect handler - client component */}
      <AdminRedirect />

      {/* Navigation - client component for session handling */}
      <Navigation />

      <main>
        {/* Hero section - rendered immediately */}
        <HeroSection />

        {/* Below-the-fold content - lazy loaded */}
        <Suspense fallback={<SectionSkeleton height="h-24" />}>
          <TrustedBySection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton height="h-96" />}>
          <FeaturesSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton height="h-96" />}>
          <SubjectsSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton height="h-64" />}>
          <HowItWorksSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton height="h-80" />}>
          <TestimonialsSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton height="h-96" />}>
          <PricingSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton height="h-48" />}>
          <CTASection />
        </Suspense>
      </main>

      <Suspense fallback={<SectionSkeleton height="h-64" />}>
        <Footer />
      </Suspense>
    </div>
  );
}
