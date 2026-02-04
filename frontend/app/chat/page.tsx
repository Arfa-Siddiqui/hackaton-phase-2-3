'use client';

/**
 * Chat Page
 * Phase III: AI-Powered Todo Chatbot
 *
 * Protected route that renders the ChatInterface component.
 * Accessible from /chat, linked from dashboard header.
 */

import { AuthGuard } from '@/components/auth/AuthGuard';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function ChatPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-slate-50 dark:bg-[#0b0b0b] transition-colors duration-300 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800 shadow-sm">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between py-4">
              {/* Back to Dashboard */}
              <div className="flex items-center gap-3">
                <Link href="/dashboard">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<ArrowLeft className="w-4 h-4" />}
                    className="hover:bg-slate-100 dark:hover:bg-zinc-800"
                  >
                    <span className="hidden sm:inline">Back to Tasks</span>
                    <span className="sm:hidden">Back</span>
                  </Button>
                </Link>
              </div>

              {/* Logo */}
              <div className="flex items-center gap-2">
                <div className="p-2 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg shadow-sm">
                  <CheckCircle2 className="w-4 h-4 text-white" strokeWidth={2.5} />
                </div>
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 hidden sm:block">
                  Todo App
                </span>
              </div>

              {/* Theme Toggle */}
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Chat Interface - Fill remaining height */}
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-6">
          <div className="h-[calc(100vh-140px)]">
            <ChatInterface />
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
