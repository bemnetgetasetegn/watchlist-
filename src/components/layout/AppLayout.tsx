'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Search, List, Eye, Heart, Star, Calendar,
  User, Menu, X, Film, Sparkles, Copy, Check, Dice5
} from 'lucide-react';
import { getCoupleId } from '@/lib/couple';
import { supabase } from '@/lib/supabase/client';
import type { Couple } from '@/types';
import SearchBar from '@/components/movies/SearchBar';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/discover', label: 'Discover', icon: Search },
  { href: '/watchlist', label: 'Watchlist', icon: List },
  { href: '/watched', label: 'Watched', icon: Eye },
  { href: '/memories', label: 'Memories', icon: Heart },
  { href: '/date-night', label: 'Date Night', icon: Star },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [couple, setCouple] = useState<Couple | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const id = getCoupleId();
    if (!id) {
      router.push('/onboarding');
      return;
    }
    supabase.from('couples').select('*').eq('id', id).single().then(({ data }) => {
      if (data) setCouple(data);
    });
  }, [router]);

  const copyInviteCode = async () => {
    if (couple?.invite_code) {
      await navigator.clipboard.writeText(couple.invite_code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-text-primary flex flex-col font-sans selection:bg-primary selection:text-white">
      {/* Dynamic Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-[150px]" />
      </div>

      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 w-full glass-strong border-b border-white/10 backdrop-blur-2xl bg-[#0B0F19]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          
          {/* Left: Brand Logo & Title */}
          <div className="flex items-center gap-3">
            <Link href="/dashboard" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-2xl bg-gradient-romantic flex items-center justify-center shadow-glow-pink group-hover:scale-105 transition-all">
                <Film className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <span className="font-serif font-bold text-white text-lg leading-none block">Our Movie Date</span>
                <span className="text-[10px] font-semibold text-primary block mt-0.5">❤️ Movies &amp; Series</span>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/5 p-1 rounded-2xl border border-white/10">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-romantic text-white shadow-glow-pink'
                      : 'text-text-muted hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Partner Pill, Date Night Quick Action, Mobile Menu */}
          <div className="flex items-center gap-3">
            {/* Quick Date Night Button */}
            <Link
              href="/date-night"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-romantic text-white text-xs font-bold shadow-glow-pink hover:scale-105 transition-all"
            >
              <Dice5 className="w-3.5 h-3.5" />
              <span>Date Night 🎲</span>
            </Link>

            {/* Couple Profile & Code Pill */}
            {couple && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass border border-white/10">
                <div className="w-6 h-6 rounded-full bg-gradient-romantic flex items-center justify-center text-[10px] font-bold text-white shadow-glow-pink">
                  ❤️
                </div>
                <div className="hidden md:block">
                  <p className="text-xs font-bold text-white leading-none">{couple.him_name} &amp; {couple.her_name}</p>
                </div>
                <button
                  onClick={copyInviteCode}
                  title="Click to copy invite code"
                  className="flex items-center gap-1 text-[10px] font-mono font-bold text-primary hover:text-white transition-colors bg-primary/10 px-2 py-0.5 rounded-md border border-primary/20"
                >
                  {copiedCode ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-2.5 h-2.5" />}
                  {copiedCode ? 'COPIED!' : couple.invite_code}
                </button>
              </div>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl glass border border-white/10 text-text-muted hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE SLIDE-OUT MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden glass-strong border-b border-white/10 overflow-hidden sticky top-16 z-30"
          >
            <div className="p-4 grid grid-cols-2 gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-romantic text-white shadow-glow-pink'
                        : 'glass text-text-secondary hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto pb-20 lg:pb-8 relative z-10">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="h-full"
        >
          {children}
        </motion.div>
      </main>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass-strong border-t border-white/10 backdrop-blur-2xl bg-[#0B0F19]/90">
        <div className="flex items-center justify-around py-2 px-1">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                  isActive ? 'text-primary font-bold' : 'text-text-muted hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px]">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
