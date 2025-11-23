'use client';

import { useState, useCallback, memo } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from '@/lib/auth-client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  UserCircle,
  LogOut,
  Settings as SettingsIcon,
  LayoutDashboard,
  GraduationCap,
  Menu,
  X,
} from 'lucide-react';
import { BRANDING } from '@/lib/constants/branding';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#subjects', label: 'Subjects' },
  { href: '#testimonials', label: 'Testimonials' },
  { href: '#pricing', label: 'Pricing' },
];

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

export function Navigation() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = useCallback(async () => {
    await signOut();
    setIsProfileOpen(false);
    router.push('/login');
  }, [router]);

  const user = session?.user as any;
  const isStudent = session && user?.role === 'student';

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
            {NAV_LINKS.map((link) => (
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
            {isPending ? (
              <div className="w-8 h-8 rounded-full bg-slate-100 animate-pulse" />
            ) : isStudent ? (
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
              {NAV_LINKS.map((link) => (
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
}
