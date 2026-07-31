'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Star, Clock, Play, RotateCcw, Heart, Tv, Film } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { getCoupleId } from '@/lib/couple';
import { supabase } from '@/lib/supabase/client';
import { getPosterUrl } from '@/lib/tmdb/client';
import { markWatched } from '@/features/watchlist/actions';
import type { WatchlistItem } from '@/types';

export default function DateNightPage() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [picked, setPicked] = useState<WatchlistItem | null>(null);
  const [mediaFilter, setMediaFilter] = useState<'all' | 'movie' | 'tv'>('all');
  const [rolling, setRolling] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [loading, setLoading] = useState(true);
  const [marked, setMarked] = useState(false);

  useEffect(() => {
    const id = getCoupleId();
    if (!id) return;
    supabase
      .from('watchlist')
      .select('*, movie:movies(*)')
      .eq('couple_id', id)
      .eq('watched', false)
      .then(({ data }) => {
        setWatchlist((data as WatchlistItem[]) || []);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (showConfetti) {
      import('canvas-confetti').then(({ default: confetti }) => {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#FF4D8D', '#A855F7', '#FFB703', '#FF8FAB', '#C084FC'],
        });
        setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#FF4D8D', '#FFB703'] }), 300);
        setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#A855F7', '#FF4D8D'] }), 500);
      });
    }
  }, [showConfetti]);

  const pool = watchlist.filter(item => {
    if (mediaFilter === 'movie') return (item.movie?.media_type || item.media_type) === 'movie';
    if (mediaFilter === 'tv') return (item.movie?.media_type || item.media_type) === 'tv';
    return true;
  });

  const pickMedia = async () => {
    if (pool.length === 0 || rolling) return;
    setRolling(true);
    setShowConfetti(false);
    setPicked(null);
    setMarked(false);

    let iterations = 0;
    const maxIterations = 20;
    const interval = setInterval(() => {
      const random = pool[Math.floor(Math.random() * pool.length)];
      setPicked(random);
      iterations++;
      if (iterations >= maxIterations) {
        clearInterval(interval);
        const final = pool[Math.floor(Math.random() * pool.length)];
        setPicked(final);
        setRolling(false);
        setTimeout(() => setShowConfetti(true), 200);
      }
    }, 100);
  };

  const handleMarkWatched = async () => {
    if (!picked) return;
    await markWatched(picked.id, undefined, undefined, undefined, true);
    setMarked(true);
    setWatchlist(prev => prev.filter(i => i.id !== picked.id));
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-5xl mb-3"
          >
            🎲
          </motion.div>
          <h1 className="text-3xl font-serif font-bold text-white mb-2">Date Night Picker</h1>
          <p className="text-text-secondary text-sm">
            Can&apos;t decide what to watch tonight? Let the romantic wheel choose for you! ✨
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center p-1 rounded-2xl glass border border-white/10">
            {[
              { id: 'all', label: '✨ All Titles' },
              { id: 'movie', label: '🎬 Movies Only' },
              { id: 'tv', label: '📺 Series Only' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setMediaFilter(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  mediaFilter === tab.id
                    ? 'bg-gradient-romantic text-white shadow-glow-pink'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          </div>
        ) : pool.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-12 text-center rounded-3xl border border-white/10">
            <p className="text-5xl mb-4">🍿</p>
            <p className="text-white font-semibold mb-1">No matching titles in your watchlist!</p>
            <p className="text-text-muted text-sm mb-6">Add some movies or TV series to your list first.</p>
            <Link href="/discover" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-romantic text-white text-sm font-semibold shadow-glow-pink hover:scale-105 transition-all">
              <Sparkles className="w-4 h-4" /> Discover Titles
            </Link>
          </motion.div>
        ) : (
          <>
            {/* Pick button */}
            <div className="flex justify-center mb-8">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={pickMedia}
                disabled={rolling}
                className="relative flex flex-col items-center gap-3 px-12 py-8 rounded-3xl bg-gradient-romantic text-white font-bold text-xl shadow-glow-pink hover:opacity-90 disabled:opacity-80 transition-all overflow-hidden"
              >
                <div className="absolute inset-0 shimmer" />
                <motion.div
                  animate={rolling ? { rotate: 360 } : {}}
                  transition={{ duration: 0.5, repeat: rolling ? Infinity : 0, ease: 'linear' }}
                >
                  <Sparkles className="w-10 h-10" />
                </motion.div>
                {rolling ? 'Choosing...' : picked ? 'Pick Again 🎲' : 'Spin Date Night Wheel ❤️'}
              </motion.button>
            </div>

            {/* Picked item */}
            <AnimatePresence mode="wait">
              {picked && (
                <motion.div
                  key={picked.id}
                  initial={{ opacity: 0, y: 30, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                  className={`glass-card overflow-hidden rounded-3xl ${
                    !rolling ? 'border-2 border-primary/40 shadow-glow-pink' : 'border border-white/10'
                  }`}
                >
                  {!rolling && showConfetti && (
                    <div className="bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 p-3 text-center border-b border-primary/30">
                      <p className="text-primary font-bold text-sm">🎉 Tonight&apos;s Romantic Pick! 🎉</p>
                    </div>
                  )}

                  <div className="flex gap-5 p-5">
                    <div className="w-28 flex-shrink-0">
                      <div className="poster-aspect rounded-2xl overflow-hidden relative shadow-card bg-dark-card">
                        {picked.movie?.poster ? (
                          <Image
                            src={getPosterUrl(picked.movie.poster)}
                            alt={picked.movie?.title || ''}
                            fill
                            className="object-cover"
                            sizes="112px"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            {(picked.movie?.media_type || picked.media_type) === 'tv' ? (
                              <Tv className="w-8 h-8 text-text-muted" />
                            ) : (
                              <Film className="w-8 h-8 text-text-muted" />
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h2 className="text-xl font-serif font-bold text-white leading-snug">{picked.movie?.title}</h2>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          (picked.movie?.media_type || picked.media_type) === 'tv'
                            ? 'bg-purple-500/30 text-purple-300 border-purple-500/40'
                            : 'bg-pink-500/30 text-pink-300 border-pink-500/40'
                        }`}>
                          {(picked.movie?.media_type || picked.media_type) === 'tv' ? '📺 TV Series' : '🎬 Movie'}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-text-muted mb-3">
                        {picked.movie?.year && <span>{picked.movie.year}</span>}
                        {(picked.movie?.media_type || picked.media_type) === 'tv' ? (
                          picked.movie?.number_of_seasons && <span>{picked.movie.number_of_seasons} Seasons</span>
                        ) : (
                          picked.movie?.runtime && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {Math.floor(picked.movie.runtime/60)}h {picked.movie.runtime%60}m
                            </span>
                          )
                        )}
                        {picked.movie?.rating && (
                          <span className="flex items-center gap-1 text-accent font-semibold">
                            <Star className="w-3.5 h-3.5 fill-accent" />{picked.movie.rating.toFixed(1)}
                          </span>
                        )}
                      </div>

                      {picked.movie?.overview && (
                        <p className="text-text-secondary text-xs leading-relaxed line-clamp-3 mb-4">
                          {picked.movie.overview}
                        </p>
                      )}

                      {!rolling && (
                        <div className="flex gap-2">
                          <Link
                            href={`/movie/${picked.movie_id}?type=${(picked.movie?.media_type || picked.media_type) === 'tv' ? 'tv' : 'movie'}`}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass border border-white/10 text-xs font-semibold text-white hover:border-primary/40 transition-all"
                          >
                            <Play className="w-3.5 h-3.5" /> Details &amp; Trailer
                          </Link>
                          {!marked ? (
                            <button
                              onClick={handleMarkWatched}
                              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-romantic text-white text-xs font-semibold shadow-glow-pink hover:opacity-90 transition-all"
                            >
                              <Heart className="w-3.5 h-3.5" /> We watched it!
                            </button>
                          ) : (
                            <span className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-500/20 text-green-300 text-xs font-semibold border border-green-500/30">
                              ✓ Marked watched!
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <p className="text-center text-text-muted text-xs mt-6">
              {pool.length} titles in random pool
            </p>
          </>
        )}
      </div>
    </AppLayout>
  );
}
