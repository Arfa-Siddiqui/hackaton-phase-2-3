'use client'

/**
 * Enhanced Dashboard Page
 * Premium task management interface with modern design
 * Features clean header, theme toggle, and beautiful task UI
 */

import { AuthGuard } from '@/components/auth/AuthGuard';
import { TaskListClient } from '@/components/tasks/TaskListClient';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/layout/Container';
import { useRouter } from 'next/navigation';
import { clearAuthToken, getAuthToken } from '@/lib/auth';
import { apiPost } from '@/lib/api-client';
import { LogOut, CheckCircle2, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function DashboardPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    // Extract user email from JWT token if needed for display
    // For now, we'll just show "User" or fetch from API
    const fetchUserInfo = async () => {
      try {
        const token = await getAuthToken();
        if (token) {
          // Decode JWT to get user info (simple base64 decode)
          const payload = JSON.parse(atob(token.split('.')[1]));
          setUserEmail(payload.sub || payload.email || 'User');
        }
      } catch {
        // Token decode failed - user will see default display
      }
    };

    fetchUserInfo();
  }, []);

  const handleLogout = async () => {
    try {
      // Call logout API endpoint
      await apiPost('/api/auth/logout');
    } catch {
      // Logout API failure is non-critical - clear token anyway
    } finally {
      // Clear token and redirect regardless of API result
      clearAuthToken();
      router.push('/login');
    }
  };

  return (
    <AuthGuard>
      {/* Clean SaaS Background - Linear/Vercel aesthetic */}
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b0b0b] transition-colors duration-300">
        {/* Premium Header - Constrained */}
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800 shadow-sm">
          <div className="max-w-app mx-auto px-6">
            <div className="flex items-center justify-between py-4">
              {/* Logo and Title with premium styling - Responsive */}
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="p-2 sm:p-2.5 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg sm:rounded-xl shadow-md hover:shadow-lg transition-shadow">
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />
                </div>
                <div>
                  <h1 className="text-base sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                    Tasks
                  </h1>
                  {userEmail && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium hidden sm:block">
                      {userEmail}
                    </p>
                  )}
                </div>
              </div>

              {/* Actions with premium spacing - Responsive */}
              <div className="flex items-center gap-1 sm:gap-1.5">
                {/* AI Chat Link - Phase III */}
                <Link href="/chat">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<MessageCircle className="w-4 h-4" />}
                    className="hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/30 dark:hover:text-primary-400 transition-colors"
                  >
                    <span className="hidden sm:inline">AI Chat</span>
                    <span className="sm:hidden">Chat</span>
                  </Button>
                </Link>

                <ThemeToggle />

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  leftIcon={<LogOut className="w-4 h-4" />}
                  className="hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-900/30 dark:hover:text-error-400 transition-colors"
                >
                  <span className="hidden sm:inline">Log out</span>
                  <span className="sm:hidden">Exit</span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main content - Constrained with proper spacing */}
        <main className="max-w-app mx-auto px-6 py-10">
          <div className="space-y-6">
            <TaskListClient />
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
