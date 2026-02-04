/**
 * Premium Landing Page
 * Stunning hero section with glassmorphism and animations
 * Silicon Valley aesthetic inspired by Linear, Vercel, and Cron
 */

import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Button } from "@/components/ui/Button";
import { CheckCircle, Zap, Shield, Sparkles, ArrowRight, Star, TrendingUp } from "lucide-react";

export default function Home() {
  const features = [
    {
      icon: Sparkles,
      title: "Beautiful Design",
      description: "Premium interface with glassmorphism and smooth animations",
      gradient: "from-primary-500 to-primary-600",
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Instant updates with optimistic UI for seamless experience",
      gradient: "from-warning-500 to-warning-600",
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Enterprise-grade security with JWT authentication",
      gradient: "from-success-500 to-success-600",
    },
    {
      icon: TrendingUp,
      title: "Stay Productive",
      description: "Smart features like priority indicators and keyboard shortcuts",
      gradient: "from-error-500 to-error-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-slate-50 to-zinc-100 dark:from-zinc-950 dark:via-slate-950 dark:to-zinc-950 relative overflow-hidden">
      {/* Animated gradient orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/20 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary-400/20 rounded-full blur-3xl animate-pulse-slow animation-delay-500" />
      <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-slate-500/10 rounded-full blur-3xl animate-pulse-slow animation-delay-300" />

      {/* Radial gradient overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary-500/10 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-primary-400/10 via-transparent to-transparent" />

      {/* Hero Section */}
      <section className="relative pt-20 sm:pt-32 pb-16 sm:pb-24">
        <Container>
          <div className="text-center space-y-8 sm:space-y-10 animate-fade-in-up">
            {/* Logo Badge */}
            <div className="inline-block">
              <div className="relative group">
                {/* Glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl blur-xl opacity-40 group-hover:opacity-60 transition-opacity" />
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-2xl">
                  <CheckCircle className="h-10 w-10 sm:h-12 sm:h-12 text-white" strokeWidth={2.5} />
                </div>
              </div>
            </div>

            {/* Heading with premium typography */}
            <div className="space-y-6">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold text-zinc-900 dark:text-zinc-50 leading-[1.1] tracking-tighter">
                Task Management
                <br />
                <span className="bg-gradient-to-r from-primary-600 via-primary-500 to-primary-400 bg-clip-text text-transparent">
                  Made Beautiful
                </span>
              </h1>

              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-zinc-200/50 dark:border-zinc-800/50 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                <Star className="w-4 h-4 text-primary-500 fill-primary-500" />
                Premium Experience
              </div>
            </div>

            {/* Subheading */}
            <p className="text-lg sm:text-xl lg:text-2xl text-zinc-600 dark:text-zinc-400 max-w-3xl mx-auto leading-relaxed font-medium">
              The modern way to organize your life. Beautiful, fast, and designed
              for productivity with a premium Silicon Valley aesthetic.
            </p>

            {/* CTA Buttons with enhanced styling */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
              <Link href="/signup" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="primary"
                  className="min-w-[200px] group shadow-lg hover:shadow-xl transition-all"
                >
                  Get Started Free
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/login" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="ghost"
                  className="min-w-[200px] glass border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                >
                  Sign In
                </Button>
              </Link>
            </div>

            {/* Social Proof with premium styling */}
            <div className="flex items-center justify-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 pt-4">
              <div className="flex -space-x-2">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-zinc-200 to-zinc-300 dark:from-zinc-700 dark:to-zinc-800 border-2 border-white dark:border-zinc-950"
                  />
                ))}
              </div>
              <span className="font-medium">
                Join <span className="text-zinc-900 dark:text-zinc-100">1,000+</span> productive people
              </span>
            </div>
          </div>
        </Container>
      </section>

      {/* Features Section with Premium Cards */}
      <section className="relative py-16 sm:py-24">
        <Container>
          {/* Section Header */}
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
              Everything you need
            </h2>
            <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
              Powerful features wrapped in a beautiful, intuitive interface
            </p>
          </div>

          {/* Feature Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group relative animate-fade-in-up"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Card with glassmorphism */}
                  <div className="relative h-full p-8 rounded-2xl glass border border-zinc-200/50 dark:border-zinc-800/50 hover:border-zinc-300/50 dark:hover:border-zinc-700/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                    {/* Gradient icon background */}
                    <div className="mb-6">
                      <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} shadow-lg`}>
                        <Icon className="h-7 w-7 text-white" strokeWidth={2} />
                      </div>
                    </div>

                    {/* Content */}
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-3 tracking-tight">
                      {feature.title}
                    </h3>
                    <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">
                      {feature.description}
                    </p>

                    {/* Hover gradient line */}
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-b-2xl" />
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="relative py-16 sm:py-24">
        <Container>
          <div className="relative overflow-hidden rounded-3xl glass border border-zinc-200/50 dark:border-zinc-800/50 p-12 sm:p-16 text-center">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-primary-600/10 rounded-3xl" />

            <div className="relative space-y-8">
              <div className="space-y-4">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                  Ready to get organized?
                </h2>
                <p className="text-lg sm:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
                  Join thousands of users who have transformed their productivity
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/signup" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="primary"
                    className="min-w-[200px] shadow-lg hover:shadow-xl transition-all"
                  >
                    Start Free Today
                  </Button>
                </Link>
              </div>

              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                No credit card required • Free forever
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Premium Footer */}
      <footer className="relative py-12 border-t border-zinc-200/50 dark:border-zinc-800/50">
        <Container>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            {/* Logo and tagline */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-md">
                <CheckCircle className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                  Tasks
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Premium Task Management
                </p>
              </div>
            </div>

            {/* Copyright */}
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              &copy; {new Date().getFullYear()} Built with Next.js & FastAPI
            </p>
          </div>
        </Container>
      </footer>
    </div>
  );
}
