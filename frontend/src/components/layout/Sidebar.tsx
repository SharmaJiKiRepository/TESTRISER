'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Phone,
  Bot,
  BarChart3,
  CreditCard,
  Settings,
  LogOut,
} from 'lucide-react';
import { signOut } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { BRANDING } from '@/lib/constants/branding';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface SidebarProps {
  role: 'admin' | 'buyer';
  userName?: string;
}

/**
 * Sidebar Navigation Component
 * Displays different navigation items based on user role
 */
export function Sidebar({ role, userName }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Navigation items based on role
  const navItems: NavItem[] = [
    {
      label: 'Dashboard',
      href: `/${role}/dashboard`,
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      label: 'Leads',
      href: `/${role}/leads`,
      icon: <Users className="w-5 h-5" />,
    },
    {
      label: 'Calls',
      href: `/${role}/calls`,
      icon: <Phone className="w-5 h-5" />,
    },
    {
      label: 'AI Agents',
      href: `/${role}/ai-agents`,
      icon: <Bot className="w-5 h-5" />,
    },
    {
      label: 'Analytics',
      href: `/${role}/analytics`,
      icon: <BarChart3 className="w-5 h-5" />,
    },
    {
      label: 'Billing',
      href: `/${role}/billing`,
      icon: <CreditCard className="w-5 h-5" />,
    },
    {
      label: 'Settings',
      href: `/${role}/settings`,
      icon: <Settings className="w-5 h-5" />,
    },
  ];

  const handleLogout = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-xl">🤖</span>
          </div>
          <div>
            <h1 className="text-lg font-bold">{BRANDING.APP_NAME_FULL}</h1>
            <p className="text-xs text-slate-400">{BRANDING.TAGLINE}</p>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center">
            <span className="text-sm">{userName?.charAt(0).toUpperCase() || 'U'}</span>
          </div>
          <div>
            <p className="text-sm font-medium">{userName}</p>
            <p className="text-xs text-slate-400 capitalize">{role}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center space-x-3 px-6 py-3 text-sm transition-colors',
                isActive
                  ? 'bg-slate-800 text-white border-l-4 border-primary'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>

      {/* Footer */}
      <div className="p-4 text-xs text-slate-500 text-center">
        Powered by {BRANDING.APP_NAME_FULL}
      </div>
    </aside>
  );
}
