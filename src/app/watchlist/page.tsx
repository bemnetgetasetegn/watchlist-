'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Eye, Trash2, Star, Calendar, Clock, Filter, Search, Tv, Film, Plus } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { getCoupleId } from '@/lib/couple';
import { supabase } from '@/lib/supabase/client';
import { getPosterUrl } from '@/lib/tmdb/client';
import { toggleFavorite, markWatched, removeFromWatchlist } from '@/features/watchlist/actions';
import type { WatchlistItem, Couple } from '@/types';

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [couple, setCouple] = useState<Couple | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'movie' | 'tv' | 'favorite'>('all');
  const [addedByFilter, setAddedByFilter] = useState<'all' | 'him' | 'her'>('all');
  const [watchingId, setWatchingId] = useState<string | null>(null);

  useEffect(() => {
    const id = getCoupleId();
    if (!id) return;
    Promise.all([
      supabase.from('couples').select('*').eq('id', id).single(),
      supabase.from('watchlist').select('*, movie:movies(*)').eq('couple_id', id).eq('watched', false).order('created_at', { ascending: false }),
    ]).then(([coupleRes, watchlistRes]) => {
      setCouple(coupleRes.data);
      setItems((watchlistRes.data as WatchlistItem[]) || []);
      setLoading(false);
    });
  }, []);

  const handleToggleFavorite = async (item: WatchlistItem) => {
    await toggleFavorite(item.id, item.favorite);
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, favorite: !i.favorite } : i));
  };

  const handleMarkWatched = async (id: string) => {
    setWatchingId(id);
    await markWatched(id);
    setItems(prev => prev.filter(i => i.id !== id));
    setWatchingId(null);
  };

  const handleRemove = async (id: string) => {
    await removeFromWatchlist(id);
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const filtered = items.filter(item => {
    const matchSearch = !search || item.movie?.title?.toLowerCase().includes(search.toLowerCase());
    
    let matchMedia = true;
    if (mediaFilter === 'movie') matchMedia = (item.movie?.media_type || item.media_type) === 'movie';
    if (mediaFilter === 'tv') matchMedia = (item.movie?.media_type || item.media_type) === 'tv';
    if (mediaFilter === 'favorite') matchMedia = item.favorite;

    let matchAddedBy = true;
    if (addedByFilter === 'him') matchAddedBy = item.added_by === 'him';
    if (addedByFilter === 'her') matchAddedBy = item.added_by === 'her';

    return matchSearch && matchMedia && matchAddedBy;
  });

  const movieCount = items.filter(i => (i.movie?.media_type || i.media_type) === 'movie').length;
  const tvCount = items.filter(i => (i.movie?.media_type || i.media_type) === 'tv').length;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-white flex items-center gap-3">
              <span>🍿</span> Our Shared Watchlist
            </h1>
            <p className="text-text-secondary mt-1">
              {items.length} titles waiting for movie night ({movieCount} Movies, {tvCount} TV Series)
            </p>
          </div>

          <Link
            href="/discover"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-romantic text-white text-xs font-semibold shadow-glow-pink hover:scale-105 transition-all self-start md:self-auto"
          >
            <Plus className="w-4 h-4" /> Add Movies &amp; Series
          </Link>
        </div>

        {/* Search & Media Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-2xl glass border border-dark-border focus-within:border-primary/40 transition-all">
            <Search className="w-4 h-4 text-text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search in watchlist..."
              className="flex-1 bg-transparent text-white placeholder-text-muted outline-none text-sm"
            />
          </div>

          {/* Type tabs */}
          <div className="flex items-center p-1 rounded-2xl glass border border-white/10 overflow-x-auto">
            {[
              { id: 'all', label: `✨ All (${items.length})` },
              { id: 'movie', label: `🎬 Movies (${movieCount})` },
              { id: 'tv', label: `📺 Series (${tvCount})` },
              { id: 'favorite', label: `❤️ Favorites` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setMediaFilter(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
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
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-16 text-center rounded-3xl border border-white/10"
          >
            <div className="text-5xl mb-4">🍿</div>
            <p className="text-white font-semibold mb-1">
              {search || mediaFilter !== 'all' ? 'No titles match your filter.' : 'Your watchlist is empty!'}
            </p>
            <p className="text-text-muted text-sm max-w-md mx-auto">
              Start adding your favorite movies and TV series to watch together during date nights.
            </p>
            {!search && mediaFilter === 'all' && (
              <Link
                href="/discover"
                className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full bg-gradient-romantic text-white text-sm font-semibold shadow-glow-pink hover:scale-105 transition-all"
              >
                Discover Movies &amp; Series
              </Link>
            )}
          </motion.div>
        ) : (
          <AnimatePresence>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((item, i) => {
                const isTV = (item.movie?.media_type || item.media_type) === 'tv';
                const detailHref = `/movie/${item.movie_id}?type=${isTV ? 'tv' : 'movie'}`;

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, y: -20 }}
                    transition={{ delay: i * 0.04 }}
                    className="glass-card overflow-hidden group rounded-2xl border border-white/10 hover:border-primary/40 transition-all shadow-card"
                  >
                    <div className="flex gap-4 p-4">
                      {/* Poster */}
                      <Link href={detailHref} className="flex-shrink-0">
                        <div className="w-20 h-28 rounded-xl overflow-hidden bg-dark-card relative shadow-card">
                          {item.movie?.poster ? (
                            <Image
                              src={getPosterUrl(item.movie.poster, 'w185')}
                              alt={item.movie?.title || ''}
                              fill
                              className="object-cover group-hover:scale-110 transition-transform duration-500"
                              sizes="80px"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                              {isTV ? <Tv className="w-6 h-6 text-text-muted" /> : <Film className="w-6 h-6 text-text-muted" />}
                            </div>
                          )}
                          <span className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[8px] font-bold backdrop-blur-md border ${
                            isTV ? 'bg-purple-500/30 text-purple-300 border-purple-500/40' : 'bg-pink-500/30 text-pink-300 border-pink-500/40'
                          }`}>
                            {isTV ? 'TV' : 'FILM'}
                          </span>
                        </div>
                      </Link>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <Link href={detailHref}>
                          <h3 className="font-semibold text-white text-sm leading-snug hover:text-primary transition-colors line-clamp-2">
                            {item.movie?.title}
                          </h3>
                        </Link>

                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          {item.movie?.year && (
                            <span className="text-xs text-text-muted">{item.movie.year}</span>
                          )}
                          {item.movie?.rating && (
                            <span className="text-xs text-accent font-semibold flex items-center gap-0.5">
                              <Star className="w-3 h-3 fill-accent text-accent" />{item.movie.rating.toFixed(1)}
                            </span>
                          )}
                          {isTV ? (
                            item.movie?.number_of_seasons && (
                              <span className="text-xs text-text-muted flex items-center gap-0.5">
                                <Tv className="w-3 h-3 text-purple-400" />{item.movie.number_of_seasons}S
                              </span>
                            )
                          ) : (
                            item.movie?.runtime && (
                              <span className="text-xs text-text-muted flex items-center gap-0.5">
                                <Clock className="w-3 h-3" />{Math.floor(item.movie.runtime/60)}h{item.movie.runtime%60}m
                              </span>
                            )
                          )}
                        </div>

                        {item.movie?.genres && (
                          <div className="flex gap-1 mt-1.5 flex-wrap">
                            {item.movie.genres.slice(0, 2).map(g => (
                              <span key={g} className="px-2 py-0.5 rounded-full text-[10px] bg-secondary/15 text-secondary-light border border-secondary/20">{g}</span>
                            ))}
                          </div>
                        )}

                        <p className="text-[11px] text-text-muted mt-2">
                          Added by <span className="text-primary font-medium">
                            {item.added_by === 'him' ? (couple?.him_name || 'Him') : (couple?.her_name || 'Her')}
                          </span>
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 px-4 pb-4">
                      <button
                        onClick={() => handleMarkWatched(item.id)}
                        disabled={watchingId === item.id}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-green-500/20 text-green-300 text-xs font-semibold hover:bg-green-500/30 transition-all border border-green-500/30"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {watchingId === item.id ? 'Marking...' : 'Mark Watched'}
                      </button>
                      <button
                        onClick={() => handleToggleFavorite(item)}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                          item.favorite ? 'bg-primary text-white shadow-glow-pink' : 'glass border border-white/10 text-text-muted hover:text-primary'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${item.favorite ? 'fill-white' : ''}`} />
                      </button>
                      <button
                        onClick={() => handleRemove(item.id)}
                        className="w-9 h-9 rounded-xl flex items-center justify-center glass border border-white/10 text-text-muted hover:text-red-400 hover:border-red-400/30 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </div>
    </AppLayout>
  );
}
