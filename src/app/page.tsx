'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Heart, Film, Tv, Star, Sparkles, Play, ChevronDown, Flame, Compass, Calendar, ArrowRight } from 'lucide-react';
import { getCoupleId } from '@/lib/couple';
import { getPosterUrl } from '@/lib/tmdb/client';

const FLOATING_EMOJIS = ['🎬', '❤️', '📺', '🍿', '🌟', '✨', '💕', '🎥', '💖'];

const FEATURES = [
  {
    icon: '🍿',
    title: 'Shared Watchlist',
    desc: 'Build your movie & series bucket list together. Add titles, react, and decide what to watch next.',
    color: 'from-pink-500/20 to-rose-500/20',
    border: 'border-pink-500/30',
  },
  {
    icon: '❤️',
    title: 'Date Night Picker',
    desc: 'Can\'t decide what to watch? Spin the date night wheel to pick the perfect movie or series.',
    color: 'from-purple-500/20 to-violet-500/20',
    border: 'border-purple-500/30',
  },
  {
    icon: '📸',
    title: 'Cherish Memories',
    desc: 'Every movie night becomes a memory. Rate together (Him vs Her), add quotes, and store photos.',
    color: 'from-amber-500/20 to-yellow-500/20',
    border: 'border-amber-500/30',
  },
  {
    icon: '🔭',
    title: 'Discover Movies & Series',
    desc: 'Explore thousands of trending blockbusters, romantic series, and hidden indie gems together.',
    color: 'from-cyan-500/20 to-blue-500/20',
    border: 'border-cyan-500/30',
  },
];

export default function LandingPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'movies' | 'tv'>('all');
  const [trending, setTrending] = useState<any[]>([]);
  const [floatingItems, setFloatingItems] = useState<{ emoji: string; x: number; y: number; size: number; delay: number; duration: number }[]>([]);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, -100]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);

  useEffect(() => {
    setMounted(true);
    const id = getCoupleId();
    if (id) {
      router.push('/dashboard');
      return;
    }
    setFloatingItems(
      Array.from({ length: 18 }, (_, i) => ({
        emoji: FLOATING_EMOJIS[i % FLOATING_EMOJIS.length],
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 20 + 16,
        delay: Math.random() * 5,
        duration: Math.random() * 8 + 6,
      }))
    );

    // Fetch trending media for showcase
    fetch('/api/movies/search?type=all')
      .then(res => res.json())
      .then(data => setTrending(data.results?.slice(0, 8) || []))
      .catch(() => {});
  }, [router]);

  if (!mounted) return null;

  const filteredTrending = trending.filter(item => {
    if (activeTab === 'movies') return item.media_type === 'movie';
    if (activeTab === 'tv') return item.media_type === 'tv';
    return true;
  });

  return (
    <div className="min-h-screen bg-[#0B0F19] text-text-primary overflow-hidden relative">
      {/* Dynamic Background Glows */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#160b1e] to-[#0F172A]" />
        <div className="absolute top-10 left-1/4 w-[500px] h-[500px] bg-primary/15 rounded-full blur-[140px]" />
        <div className="absolute bottom-20 right-1/4 w-[500px] h-[500px] bg-secondary/15 rounded-full blur-[140px]" />
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-accent/10 rounded-full blur-[160px] -translate-x-1/2 -translate-y-1/2" />
      </div>

      {/* Floating Emojis */}
      {floatingItems.map((item, i) => (
        <motion.div
          key={i}
          className="fixed pointer-events-none z-0 select-none opacity-[0.07]"
          style={{ left: `${item.x}%`, top: `${item.y}%`, fontSize: item.size }}
          animate={{ y: [0, -30, 0], rotate: [0, 15, -15, 0] }}
          transition={{ duration: item.duration, delay: item.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          {item.emoji}
        </motion.div>
      ))}

      {/* Header */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-romantic flex items-center justify-center shadow-glow-pink">
            <Film className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-serif font-bold text-white text-xl tracking-tight">Our Movie Date</span>
            <span className="text-primary text-xs font-semibold block -mt-1">❤️ Movies &amp; Series</span>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
          <Link
            href="/onboarding"
            className="px-5 py-2.5 rounded-full text-sm font-medium text-text-secondary hover:text-white glass border border-white/10 hover:border-primary/40 transition-all"
          >
            Join Space
          </Link>
          <Link
            href="/onboarding"
            className="px-6 py-2.5 rounded-full text-sm font-semibold bg-gradient-romantic text-white shadow-glow-pink hover:scale-105 transition-all"
          >
            Create Couple Space ❤️
          </Link>
        </motion.div>
      </nav>

      {/* Hero Section */}
      <motion.section
        style={{ y: heroY, opacity: heroOpacity }}
        className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-12 pb-24 max-w-5xl mx-auto"
      >
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-primary/30 text-primary text-sm font-medium shadow-glow-pink">
            <Sparkles className="w-4 h-4" />
            The cutest movie &amp; TV app for couples
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl md:text-7xl font-serif font-extrabold text-white leading-[1.15] mb-6 tracking-tight"
        >
          Movies &amp; Series are
          <br />
          <span className="gradient-text">better together.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-lg md:text-xl text-text-secondary max-w-2xl mb-10 leading-relaxed font-light"
        >
          Track what you watch, discover romantic series &amp; blockbusters together, spin the date night picker wheel, and preserve your favorite movie memories.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <Link
            href="/onboarding"
            className="group flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-romantic text-white font-bold text-lg shadow-glow-pink hover:scale-105 transition-all duration-300"
          >
            <Heart className="w-5 h-5 group-hover:scale-125 transition-transform heartbeat" />
            Start Watching Together ❤️
          </Link>
          <Link
            href="/onboarding"
            className="flex items-center gap-2 px-7 py-4 rounded-full glass border border-white/10 text-white font-semibold hover:border-primary/40 hover:bg-white/5 transition-all"
          >
            Enter Partner Code <ArrowRight className="w-4 h-4 text-primary" />
          </Link>
        </motion.div>

        {/* Feature Badges */}
        <div className="flex items-center gap-6 mt-12 text-xs font-medium text-text-secondary flex-wrap justify-center">
          <span className="flex items-center gap-1.5"><Film className="w-4 h-4 text-primary" /> 500,000+ Movies</span>
          <span className="flex items-center gap-1.5"><Tv className="w-4 h-4 text-purple-400" /> TV Series &amp; Shows</span>
          <span className="flex items-center gap-1.5"><Star className="w-4 h-4 text-amber-400" /> Dual Ratings (Him &amp; Her)</span>
        </div>
      </motion.section>

      {/* Showcase Section: Movies & Series Tabs */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-24">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-white flex items-center gap-2">
              <Flame className="w-6 h-6 text-primary" /> What Couples Are Watching Now
            </h2>
            <p className="text-sm text-text-secondary mt-1">Explore trending blockbusters and binge-worthy TV series</p>
          </div>

          {/* Filter tabs */}
          <div className="flex items-center p-1 rounded-2xl glass border border-white/10 self-start md:self-auto">
            {[
              { id: 'all', label: '✨ All Trending' },
              { id: 'movies', label: '🎬 Movies' },
              { id: 'tv', label: '📺 TV Series' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-romantic text-white shadow-glow-pink'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Media Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-5">
          {filteredTrending.map((item, i) => {
            const isTV = item.media_type === 'tv';
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                whileHover={{ y: -6, scale: 1.03 }}
                className="glass-card rounded-2xl overflow-hidden border border-white/10 group cursor-pointer"
              >
                <Link href={`/onboarding`}>
                  <div className="poster-aspect relative bg-dark-card overflow-hidden">
                    {item.poster_path ? (
                      <Image
                        src={getPosterUrl(item.poster_path)}
                        alt={item.title || ''}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                        sizes="(max-width: 768px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        {isTV ? <Tv className="w-10 h-10 text-text-muted" /> : <Film className="w-10 h-10 text-text-muted" />}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/40 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                    
                    {/* Badge */}
                    <div className="absolute top-3 right-3 z-10">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-md border ${
                        isTV ? 'bg-purple-500/30 text-purple-300 border-purple-500/40' : 'bg-pink-500/30 text-pink-300 border-pink-500/40'
                      }`}>
                        {isTV ? '📺 Series' : '🎬 Movie'}
                      </span>
                    </div>

                    {/* Rating */}
                    {item.vote_average > 0 && (
                      <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full bg-dark/80 backdrop-blur border border-white/10 text-xs font-semibold text-accent">
                        <Star className="w-3.5 h-3.5 fill-accent text-accent" />
                        {item.vote_average.toFixed(1)}
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-semibold text-white truncate group-hover:text-primary transition-colors">{item.title}</h3>
                    <p className="text-xs text-text-muted mt-1">{item.release_date ? item.release_date.split('-')[0] : ''}</p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-3">
            Designed for couples who <span className="gradient-text">love stories</span>
          </h2>
          <p className="text-text-secondary text-sm max-w-lg mx-auto">Everything you need to turn standard movie nights into cozy memory dates.</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -8 }}
              className={`glass-card p-6 rounded-3xl bg-gradient-to-br ${feature.color} border ${feature.border}`}
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-white font-bold text-lg mb-2">{feature.title}</h3>
              <p className="text-text-secondary text-xs leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pb-24">
        <div className="glass-card p-12 rounded-3xl text-center bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/5 border border-primary/30 shadow-glow-pink">
          <div className="text-5xl mb-4 heartbeat inline-block">❤️</div>
          <h2 className="text-3xl font-serif font-bold text-white mb-3">Ready for your next movie night?</h2>
          <p className="text-text-secondary mb-8 text-sm max-w-md mx-auto">Create your free couple space in 10 seconds. No password or email needed!</p>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-3 px-10 py-4 rounded-full bg-gradient-romantic text-white font-bold text-lg shadow-glow-pink hover:scale-105 transition-all"
          >
            <Heart className="w-5 h-5" />
            Create Our Space ❤️
          </Link>
        </div>
      </section>

      <footer className="relative z-10 text-center py-8 text-text-muted text-xs border-t border-dark-border">
        <p>Our Movie Date ❤️ — Made for couples who watch movies &amp; series together</p>
      </footer>
    </div>
  );
}
