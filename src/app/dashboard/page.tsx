'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart, Star, Eye, List, Sparkles, Play, TrendingUp, Calendar, Film, Tv } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { getCoupleId } from '@/lib/couple';
import { supabase } from '@/lib/supabase/client';
import { getPosterUrl } from '@/lib/tmdb/client';
import type { Couple, WatchlistItem } from '@/types';

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string | number; color: string }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      className="glass-card p-5 rounded-2xl border border-white/10 shadow-card"
    >
      <div className={`w-10 h-10 rounded-2xl ${color} flex items-center justify-center mb-3 shadow-glow-pink`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-text-muted mt-1">{label}</p>
    </motion.div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [couple, setCouple] = useState<Couple | null>(null);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [watched, setWatched] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = getCoupleId();
    if (!id) { router.push('/onboarding'); return; }

    Promise.all([
      supabase.from('couples').select('*').eq('id', id).single(),
      supabase.from('watchlist').select('*, movie:movies(*)').eq('couple_id', id).eq('watched', false).order('created_at', { ascending: false }).limit(6),
      supabase.from('watchlist').select('*, movie:movies(*)').eq('couple_id', id).eq('watched', true).order('watched_date', { ascending: false }).limit(4),
    ]).then(([coupleRes, watchlistRes, watchedRes]) => {
      setCouple(coupleRes.data);
      setWatchlist((watchlistRes.data as WatchlistItem[]) || []);
      setWatched((watchedRes.data as WatchlistItem[]) || []);
      setLoading(false);
    });
  }, [router]);

  const favorites = watched.filter(w => w.favorite).length;
  const dateNights = watched.filter(w => w.date_night).length;
  const tvSeriesCount = watched.filter(w => (w.movie?.media_type || w.media_type) === 'tv').length;
  const movieCount = watched.filter(w => (w.movie?.media_type || w.media_type) === 'movie').length;

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-full py-32">
          <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <Heart className="w-7 h-7 text-primary heartbeat" />
            <h1 className="text-3xl font-serif font-bold text-white">
              {couple ? `${couple.him_name} & ${couple.her_name}` : 'Our Movie Date'}
            </h1>
          </div>
          <p className="text-text-secondary text-sm">Your romantic movies &amp; series dashboard ❤️</p>
        </motion.div>

        {/* Love counter banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 mb-8 rounded-3xl bg-gradient-to-r from-primary/15 via-secondary/15 to-accent/10 border border-primary/30 relative overflow-hidden shadow-glow-pink"
        >
          <div className="absolute right-6 top-1/2 -translate-y-1/2 text-6xl opacity-20 select-none">❤️</div>
          <p className="text-text-secondary text-xs font-semibold mb-1 uppercase tracking-wider">Love Counter</p>
          <p className="text-4xl font-serif font-extrabold text-white">
            <span className="gradient-text">{watched.length}</span> titles watched together
          </p>
          <p className="text-text-muted text-xs mt-1.5 flex items-center gap-3">
            <span>🎬 {movieCount} Movies</span>
            <span>📺 {tvSeriesCount} TV Series</span>
            <span>🍿 {watchlist.length} on Watchlist</span>
          </p>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<List className="w-5 h-5 text-primary" />}
            label="On Watchlist"
            value={watchlist.length}
            color="bg-primary/20"
          />
          <StatCard
            icon={<Eye className="w-5 h-5 text-green-400" />}
            label="Watched Together"
            value={watched.length}
            color="bg-green-500/20"
          />
          <StatCard
            icon={<Heart className="w-5 h-5 text-red-400" />}
            label="Favorites"
            value={favorites}
            color="bg-red-500/20"
          />
          <StatCard
            icon={<Star className="w-5 h-5 text-accent" />}
            label="Date Night Picks"
            value={dateNights}
            color="bg-amber-500/20"
          />
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Link href="/date-night">
            <motion.div
              whileHover={{ y: -4, scale: 1.02 }}
              className="glass-card p-5 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/30 cursor-pointer shadow-card"
            >
              <Sparkles className="w-8 h-8 text-primary mb-3" />
              <p className="font-bold text-white text-base">Date Night Picker</p>
              <p className="text-xs text-text-muted mt-1">Spin the wheel for a Movie or Series 🎲</p>
            </motion.div>
          </Link>
          <Link href="/discover">
            <motion.div
              whileHover={{ y: -4, scale: 1.02 }}
              className="glass-card p-5 rounded-2xl bg-gradient-to-br from-secondary/20 to-purple-500/20 border border-secondary/30 cursor-pointer shadow-card"
            >
              <TrendingUp className="w-8 h-8 text-secondary-light mb-3" />
              <p className="font-bold text-white text-base">Discover Movies &amp; Series</p>
              <p className="text-xs text-text-muted mt-1">Explore trending blockbusters &amp; shows</p>
            </motion.div>
          </Link>
          <Link href="/calendar">
            <motion.div
              whileHover={{ y: -4, scale: 1.02 }}
              className="glass-card p-5 rounded-2xl bg-gradient-to-br from-accent/20 to-amber-500/20 border border-accent/30 cursor-pointer shadow-card"
            >
              <Calendar className="w-8 h-8 text-accent mb-3" />
              <p className="font-bold text-white text-base">Plan Date Night</p>
              <p className="text-xs text-text-muted mt-1">Schedule cozy viewing sessions</p>
            </motion.div>
          </Link>
        </div>

        {/* Watchlist preview */}
        {watchlist.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                <span>🍿</span> Up Next on Watchlist
              </h2>
              <Link href="/watchlist" className="text-primary text-xs font-semibold hover:underline">View all →</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {watchlist.slice(0, 6).map((item, i) => {
                const isTV = (item.movie?.media_type || item.media_type) === 'tv';
                const detailHref = `/movie/${item.movie_id}?type=${isTV ? 'tv' : 'movie'}`;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={{ y: -6, scale: 1.04 }}
                  >
                    <Link href={detailHref}>
                      <div className="poster-aspect rounded-2xl overflow-hidden glass-card bg-dark-card relative group border border-white/10">
                        {item.movie?.poster ? (
                          <Image
                            src={getPosterUrl(item.movie.poster)}
                            alt={item.movie?.title || ''}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                            sizes="(max-width: 768px) 50vw, 16vw"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            {isTV ? <Tv className="w-8 h-8 text-text-muted" /> : <Film className="w-8 h-8 text-text-muted" />}
                          </div>
                        )}
                        <span className={`absolute top-2 right-2 px-1.5 py-0.5 rounded text-[8px] font-bold backdrop-blur-md border ${
                          isTV ? 'bg-purple-500/30 text-purple-300 border-purple-500/40' : 'bg-pink-500/30 text-pink-300 border-pink-500/40'
                        }`}>
                          {isTV ? 'TV' : 'FILM'}
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-t from-dark/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-xs font-semibold text-white mt-2 truncate group-hover:text-primary transition-colors">{item.movie?.title}</p>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent watched */}
        {watched.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
                <span>❤️</span> Recently Watched
              </h2>
              <Link href="/watched" className="text-primary text-xs font-semibold hover:underline">View all →</Link>
            </div>
            <div className="space-y-3">
              {watched.slice(0, 3).map((item, i) => {
                const isTV = (item.movie?.media_type || item.media_type) === 'tv';
                const detailHref = `/movie/${item.movie_id}?type=${isTV ? 'tv' : 'movie'}`;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-card p-4 rounded-2xl flex items-center gap-4 border border-white/10 hover:border-primary/30 transition-all shadow-card"
                  >
                    <Link href={detailHref} className="flex-shrink-0">
                      <div className="w-12 h-16 rounded-xl overflow-hidden bg-dark-card relative">
                        {item.movie?.poster ? (
                          <Image
                            src={getPosterUrl(item.movie.poster, 'w92')}
                            alt={item.movie?.title || ''}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            {isTV ? <Tv className="w-5 h-5 text-text-muted" /> : <Film className="w-5 h-5 text-text-muted" />}
                          </div>
                        )}
                      </div>
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Link href={detailHref}>
                          <p className="font-semibold text-white truncate text-sm hover:text-primary transition-colors">{item.movie?.title}</p>
                        </Link>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold border ${
                          isTV ? 'bg-purple-500/30 text-purple-300 border-purple-500/40' : 'bg-pink-500/30 text-pink-300 border-pink-500/40'
                        }`}>
                          {isTV ? 'TV' : 'FILM'}
                        </span>
                      </div>
                      {item.watched_date && (
                        <p className="text-xs text-text-muted mt-0.5">
                          Watched on {new Date(item.watched_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </p>
                      )}
                      {(item.rating_him || item.rating_her) && (
                        <div className="flex items-center gap-3 mt-1 text-xs">
                          {item.rating_him && <span className="text-blue-400 font-semibold">⭐ {couple?.him_name || 'Him'}: {item.rating_him}/10</span>}
                          {item.rating_her && <span className="text-pink-400 font-semibold">♥ {couple?.her_name || 'Her'}: {item.rating_her}/10</span>}
                        </div>
                      )}
                    </div>
                    {item.favorite && <Heart className="w-5 h-5 text-primary fill-primary flex-shrink-0" />}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
