'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';

export function AdminRedirect() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && session) {
      const userRole = (session.user as any).role;
      if (userRole === 'admin') {
        router.push('/admin/dashboard');
      }
    }
  }, [session, isPending, router]);

  // Render nothing - this component only handles redirect
  return null;
}
