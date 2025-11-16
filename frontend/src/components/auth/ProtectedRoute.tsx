'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';

/**
 * Protected Route Component
 * Redirects to login if user is not authenticated
 * Optionally checks for required role
 */
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'student';
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session) {
      router.push('/login');
      return;
    }

    // Check role if specified
    if (session?.user && requiredRole) {
      const userRole = (session.user as any).role;
      if (userRole !== requiredRole) {
        // Redirect to appropriate dashboard based on actual role
        if (userRole === 'admin') {
          router.push('/admin/dashboard');
        } else if (userRole === 'student') {
          router.push('/student/dashboard');
        } else {
          router.push('/login');
        }
      }
    }
  }, [session, isPending, requiredRole, router]);

  // Show loading state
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

  // If not authenticated, don't render children (will redirect)
  if (!session) {
    return null;
  }

  return <>{children}</>;
}
