'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { signIn } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BRANDING, EMAILS } from '@/lib/constants/branding';
import { DEMO_CREDENTIALS } from '@/lib/constants/auth';

// Form validation schema
const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

/**
 * Login Page
 *
 * HOW TO USE:
 *
 * 1. ADMIN LOGIN:
 *    Email: admin@testriser.com
 *    Password: admin123
 *    - Will redirect to /admin/dashboard
 *    - Can only access /admin/* routes
 *    - Cannot access /student/* routes (will get 403 Forbidden)
 *
 * 2. STUDENT LOGIN:
 *    Email: student@testriser.com
 *    Password: student123
 *    - Will redirect to /student/dashboard
 *    - Can only access /student/* routes
 *    - Cannot access /admin/* routes (will get 403 Forbidden)
 *
 * The system uses role-based authentication with JWT.
 * Tokens are shared between Next.js frontend and Express backend.
 */
export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true);
      setError('');

      // Call signIn function with email and password
      const result = await signIn(data.email, data.password);

      // Redirect based on user role
      if (result.user.role === 'admin') {
        router.push('/admin/dashboard');
      } else if (result.user.role === 'student') {
        router.push('/student/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-2xl text-white">🤖</span>
            </div>
          </div>
          <CardTitle className="text-2xl text-center">{BRANDING.APP_NAME_FULL}</CardTitle>
          <CardDescription className="text-center">
            {BRANDING.TAGLINE} - Sign in to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                {...register('email')}
                disabled={isLoading}
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
                disabled={isLoading}
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>

            {error && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-muted rounded-lg space-y-3 text-sm">
            <p className="font-semibold">Demo Credentials:</p>
            <div>
              <p className="font-medium">{DEMO_CREDENTIALS.ADMIN.label}:</p>
              <p className="text-muted-foreground">
                {EMAILS.ADMIN} / {DEMO_CREDENTIALS.ADMIN.password}
              </p>
            </div>
            <div>
              <p className="font-medium">{DEMO_CREDENTIALS.STUDENT.label}:</p>
              <p className="text-muted-foreground">
                {EMAILS.DEMO_STUDENT} / {DEMO_CREDENTIALS.STUDENT.password}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
