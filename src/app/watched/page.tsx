'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, Star, Calendar, MessageSquare, Film, Tv } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { getCoupleId } from '@/lib/couple';
import { supabase } from '@/lib/supabase/client';
import { getPosterUrl } from '@/lib/tmdb/client';
import { toggleFavorite } from '@/features/watchlist/actions';
import type { WatchlistItem, Couple } from '@/types';

function StarRating({ value, label, color }: { value?: number; label: string; color: string }) {
  if (!value) return null;
  return (
    <div className="flex items-center gap-1.5">
      <span className={`text-xs font-semibold ${color}`}>{label}</span>
      <div className="flex gap-0.5">
        {[1,2,3,4,5].map(i => (
          <Star
            key={i}
            className={`w-3 h-3 ${i <= Math.round(value/2) ? 'text-accent fill-accent' : 'text-dark-border'}`}
          />
        ))}
      </div>
      <span className="text-xs text-text-muted font-bold">{value}/10</span>
    </div>
  );
}

export default function WatchedPage() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [couple, setCouple] = useState<Couple | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'favorites' | 'date-night'>('all');

  useEffect(() => {
    const id = getCoupleId();
    if (!id) return;
    Promise.all([
      supabase.from('couples').select('*').eq('id', id).single(),
      supabase.from('watchlist').select('*, movie:movies(*)').eq('couple_id', id).eq('watched', true).order('watched_date', { ascending: false }),
    ]).then(([coupleRes, watchedRes]) => {
      setCouple(coupleRes.data);
      setItems((watchedRes.data as WatchlistItem[]) || []);
      setLoading(false);
    });
  }, []);

  const handleToggleFavorite = async (item: WatchlistItem) => {
    await toggleFavorite(item.id, item.favorite);
    setItems(prev => prev.map(i => i.id === item.id ? { ...i, favorite: !i.favorite } : i));
  };

  const filtered = items.filter(item => {
    if (filter === 'favorites') return item.favorite;
    if (filter === 'date-night') return item.date_night;
    return true;
  });

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-white flex items-center gap-3">
              <span>💽</span> Watched Together
            </h1>
            <p className="text-text-secondary mt-1">{items.length} movies &amp; series you&apos;ve enjoyed ❤️</p>
          </div>
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-8">
          {(['all', 'favorites', 'date-night'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-xs font-semibold capitalize transition-all ${
                filter === f ? 'bg-gradient-romantic text-white shadow-glow-pink' : 'glass border border-white/10 text-text-secondary hover:border-primary/30'
              }`}
            >
              {f === 'date-night' ? '💕 Date Night Picks' : f === 'favorites' ? '♥ Favorites' : '✨ All Watched'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-16 text-center rounded-3xl border border-white/10">
            <div className="text-5xl mb-4">💽</div>
            <p className="text-text-secondary text-sm">{filter !== 'all' ? 'No titles match this filter.' : 'You haven\'t marked any movies or series as watched yet!'}</p>
          </motion.div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="timeline-line hidden sm:block" />

            <div className="space-y-6">
              {filtered.map((item, i) => {
                const isTV = (item.movie?.media_type || item.media_type) === 'tv';
                const detailHref = `/movie/${item.movie_id}?type=${isTV ? 'tv' : 'movie'}`;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex gap-4 sm:pl-14 relative"
                  >
                    {/* Timeline dot */}
                    <div className="timeline-dot absolute left-0 top-4 hidden sm:flex shadow-glow-pink">
                      {item.favorite ? <Heart className="w-4 h-4 text-white fill-white" /> : isTV ? <Tv className="w-4 h-4 text-white" /> : <Film className="w-4 h-4 text-white" />}
                    </div>

                    {/* Card */}
                    <div className="glass-card flex gap-4 p-4 flex-1 rounded-2xl border border-white/10 hover:border-primary/30 transition-all shadow-card">
                      <Link href={detailHref} className="flex-shrink-0">
                        <div className="w-20 h-28 rounded-xl overflow-hidden bg-dark-card relative shadow-card">
                          {item.movie?.poster ? (
                            <Image
                              src={getPosterUrl(item.movie.poster, 'w185')}
                              alt={item.movie?.title || ''}
                              fill
                              className="object-cover hover:scale-110 transition-transform duration-500"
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

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link href={detailHref}>
                            <h3 className="font-semibold text-white hover:text-primary transition-colors text-sm leading-snug">{item.movie?.title}</h3>
                          </Link>
                          <button
                            onClick={() => handleToggleFavorite(item)}
                            className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                              item.favorite ? 'text-primary' : 'text-text-muted hover:text-primary'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${item.favorite ? 'fill-primary' : ''}`} />
                          </button>
                        </div>

                        {item.watched_date && (
                          <p className="text-xs text-text-muted flex items-center gap-1.5 mt-1">
                            <Calendar className="w-3 h-3 text-primary" />
                            {new Date(item.watched_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                            {item.date_night && <span className="ml-2 px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30 text-[10px] font-bold">💕 Date Night Pick</span>}
                          </p>
                        )}

                        <div className="mt-2.5 space-y-1">
                          <StarRating value={item.rating_him} label={couple?.him_name || 'Him'} color="text-blue-400" />
                          <StarRating value={item.rating_her} label={couple?.her_name || 'Her'} color="text-pink-400" />
                        </div>

                        {item.notes && (
                          <div className="mt-2.5 flex items-start gap-2 glass rounded-xl p-2.5 border border-white/5">
                            <MessageSquare className="w-3.5 h-3.5 text-text-muted flex-shrink-0 mt-0.5" />
                            <p className="text-xs text-text-secondary italic">&ldquo;{item.notes}&rdquo;</p>
                          </div>
                        )}

                        <Link
                          href={`/memories`}
                          className="inline-flex items-center gap-1 mt-2.5 text-xs text-primary font-semibold hover:underline"
                        >
                          <Heart className="w-3.5 h-3.5" /> Memory logged
                        </Link>
                      </div>
                    </div>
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
