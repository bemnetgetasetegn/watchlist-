'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Star, Eye, Film, Edit2, Save, X, TrendingUp, Award, Copy, Check } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { getCoupleId } from '@/lib/couple';
import { supabase } from '@/lib/supabase/client';
import { updateCoupleNames } from '@/features/couple/actions';
import type { Couple, WatchlistItem } from '@/types';

export default function ProfilePage() {
  const [couple, setCouple] = useState<Couple | null>(null);
  const [watched, setWatched] = useState<WatchlistItem[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [himName, setHimName] = useState('');
  const [herName, setHerName] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = getCoupleId();
    if (!id) return;
    Promise.all([
      supabase.from('couples').select('*').eq('id', id).single(),
      supabase.from('watchlist').select('*, movie:movies(*)').eq('couple_id', id).eq('watched', true),
      supabase.from('watchlist').select('*, movie:movies(*)').eq('couple_id', id).eq('watched', false),
    ]).then(([coupleRes, watchedRes, watchlistRes]) => {
      const c = coupleRes.data as Couple;
      setCouple(c);
      setHimName(c?.him_name || '');
      setHerName(c?.her_name || '');
      setWatched((watchedRes.data as WatchlistItem[]) || []);
      setWatchlist((watchlistRes.data as WatchlistItem[]) || []);
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    const id = getCoupleId();
    if (!id) return;
    setSaving(true);
    await updateCoupleNames(id, himName, herName);
    setCouple(prev => prev ? { ...prev, him_name: himName, her_name: herName } : null);
    setSaving(false);
    setEditing(false);
  };

  const copyCode = async () => {
    if (couple?.invite_code) {
      await navigator.clipboard.writeText(couple.invite_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Compute stats
  const favorites = watched.filter(w => w.favorite).length;
  const dateNights = watched.filter(w => w.date_night).length;
  const avgHimRating = watched.filter(w => w.rating_him).reduce((s, w) => s + (w.rating_him || 0), 0) / (watched.filter(w => w.rating_him).length || 1);
  const avgHerRating = watched.filter(w => w.rating_her).reduce((s, w) => s + (w.rating_her || 0), 0) / (watched.filter(w => w.rating_her).length || 1);

  // Genre stats
  const genreCounts: Record<string, number> = {};
  watched.forEach(w => {
    (w.movie?.genres || []).forEach(g => {
      genreCounts[g] = (genreCounts[g] || 0) + 1;
    });
  });
  const topGenres = Object.entries(genreCounts).sort(([,a],[,b]) => b-a).slice(0, 3);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-32">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-white">Your Profile</h1>
          <p className="text-text-secondary mt-1">Your couple space ❤️</p>
        </div>

        {/* Couple card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 mb-6 bg-gradient-to-br from-primary/5 to-secondary/5 border border-primary/20"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-romantic flex items-center justify-center text-2xl shadow-glow-pink">
                ❤️
              </div>
              {editing ? (
                <div className="flex gap-2">
                  <input value={himName} onChange={e => setHimName(e.target.value)}
                    className="px-3 py-2 w-28 rounded-xl glass border border-dark-border text-white text-sm outline-none focus:border-primary/40"
                    placeholder="His name"
                  />
                  <span className="text-text-muted self-center">&amp;</span>
                  <input value={herName} onChange={e => setHerName(e.target.value)}
                    className="px-3 py-2 w-28 rounded-xl glass border border-dark-border text-white text-sm outline-none focus:border-primary/40"
                    placeholder="Her name"
                  />
                </div>
              ) : (
                <div>
                  <h2 className="text-xl font-serif font-bold text-white">{couple?.him_name} & {couple?.her_name}</h2>
                  <p className="text-text-muted text-xs">Together since {couple?.created_at ? new Date(couple.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : ''}</p>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              {editing ? (
                <>
                  <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-white text-xs font-semibold">
                    <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}
                  </button>
                  <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl glass border border-dark-border text-text-muted text-xs">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl glass border border-dark-border text-text-muted hover:text-white text-xs transition-all">
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
              )}
            </div>
          </div>

          {/* Invite code */}
          <div className="flex items-center gap-3 p-3 rounded-xl glass border border-dark-border">
            <div className="flex-1">
              <p className="text-xs text-text-muted mb-0.5">Invite Code</p>
              <p className="font-mono font-bold text-lg tracking-widest gradient-text">{couple?.invite_code}</p>
            </div>
            <button
              onClick={copyCode}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl glass border border-dark-border text-text-muted hover:text-white text-xs transition-all"
            >
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </motion.div>

        {/* Love counter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 mb-6 text-center bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20"
        >
          <p className="text-5xl mb-3">❤️</p>
          <p className="text-text-secondary">You&apos;ve watched together</p>
          <p className="text-5xl font-serif font-bold text-white my-2">{watched.length}</p>
          <p className="text-text-secondary">movies and counting</p>
        </motion.div>

        {/* Stats grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
        >
          {[
            { icon: <Film className="w-5 h-5 text-primary" />, label: 'Watched', value: watched.length, color: 'bg-primary/20' },
            { icon: <Eye className="w-5 h-5 text-green-400" />, label: 'On List', value: watchlist.length, color: 'bg-green-500/20' },
            { icon: <Heart className="w-5 h-5 text-red-400" />, label: 'Favorites', value: favorites, color: 'bg-red-500/20' },
            { icon: <Star className="w-5 h-5 text-accent" />, label: 'Date Nights', value: dateNights, color: 'bg-amber-500/20' },
          ].map(stat => (
            <div key={stat.label} className="glass-card p-4">
              <div className={`w-10 h-10 rounded-2xl ${stat.color} flex items-center justify-center mb-3`}>{stat.icon}</div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-text-muted mt-0.5">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Couple compatibility */}
        {watched.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6 mb-6"
          >
            <h2 className="text-xl font-serif font-semibold text-white mb-5 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" /> Couple Compatibility
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Ratings comparison */}
              <div>
                <p className="text-sm text-text-secondary mb-3">Average Ratings</p>
                <div className="space-y-3">
                  {watched.filter(w => w.rating_him).length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-blue-400">{couple?.him_name}</span>
                        <span className="text-sm font-bold text-white">{avgHimRating.toFixed(1)}/10</span>
                      </div>
                      <div className="h-2 rounded-full bg-dark-border overflow-hidden">
                        <div className="h-full bg-blue-400 rounded-full" style={{ width: `${avgHimRating * 10}%` }} />
                      </div>
                    </div>
                  )}
                  {watched.filter(w => w.rating_her).length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-pink-400">{couple?.her_name}</span>
                        <span className="text-sm font-bold text-white">{avgHerRating.toFixed(1)}/10</span>
                      </div>
                      <div className="h-2 rounded-full bg-dark-border overflow-hidden">
                        <div className="h-full bg-pink-400 rounded-full" style={{ width: `${avgHerRating * 10}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Top genres */}
              {topGenres.length > 0 && (
                <div>
                  <p className="text-sm text-text-secondary mb-3">Favorite Genres</p>
                  <div className="space-y-2">
                    {topGenres.map(([genre, count], i) => (
                      <div key={genre} className="flex items-center gap-3">
                        <span className="text-sm">{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</span>
                        <span className="text-sm text-white flex-1">{genre}</span>
                        <span className="text-xs text-text-muted">{count} films</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
