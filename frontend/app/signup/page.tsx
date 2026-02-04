/**
 * Premium Signup Page
 * Silicon Valley style registration with glassmorphism
 */

import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/SignupForm";
import { Container } from "@/components/layout/Container";
import { CheckCircle, Sparkles } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sign Up - Todo App",
  description: "Create a free account to start managing your tasks with Todo App.",
};

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-slate-50 to-zinc-100 dark:from-zinc-950 dark:via-slate-950 dark:to-zinc-950 flex items-center justify-center py-12 px-4 relative overflow-hidden">
      {/* Premium gradient overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary-500/10 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-primary-400/10 via-transparent to-transparent" />

      {/* Subtle animated gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/5 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-slate-500/5 rounded-full blur-3xl animate-pulse-slow animation-delay-500" />

      <Container size="sm" className="relative z-10">
        {/* Premium Logo/Brand */}
        <Link
          href="/"
          className="flex flex-col items-center justify-center gap-4 mb-12 group"
        >
          <div className="relative">
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity" />
            <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:scale-105 transition-all">
              <CheckCircle className="h-7 w-7 text-white" strokeWidth={2.5} />
            </div>
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-2">
              Tasks
              <Sparkles className="w-5 h-5 text-primary-500" />
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium mt-1">
              Premium Task Management
            </p>
          </div>
        </Link>

        {/* Signup Form */}
        <SignupForm />
      </Container>
    </div>
  );
}
