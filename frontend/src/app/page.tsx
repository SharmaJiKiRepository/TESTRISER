'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';

/**
 * Home Page
 * Redirects to appropriate dashboard based on user role
 * or to login if not authenticated
 */
export default function Home() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending) {
      if (!session) {
        router.push('/login');
      } else {
        const userRole = (session.user as any).role;
        if (userRole === 'admin') {
          router.push('/admin/dashboard');
        } else if (userRole === 'buyer') {
          router.push('/buyer/dashboard');
        }
      }
    }
  }, [session, isPending, router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}
