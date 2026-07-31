'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Calendar, Plus, Trash2, Film, X, Loader2 } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { getCoupleId } from '@/lib/couple';
import { getPosterUrl } from '@/lib/tmdb/client';
import { getMovieNights, addMovieNight, deleteMovieNight } from '@/features/memories/actions';
import { supabase } from '@/lib/supabase/client';
import type { MovieNight, WatchlistItem } from '@/types';

export default function CalendarPage() {
  const [nights, setNights] = useState<MovieNight[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [plannedDate, setPlannedDate] = useState('');
  const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const id = getCoupleId();
    if (!id) return;
    Promise.all([
      getMovieNights(id),
      supabase.from('watchlist').select('*, movie:movies(*)').eq('couple_id', id).eq('watched', false),
    ]).then(([nightsData, watchlistRes]) => {
      setNights(nightsData as MovieNight[]);
      setWatchlist((watchlistRes.data as WatchlistItem[]) || []);
      setLoading(false);
    });
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = getCoupleId();
    if (!id || !plannedDate) return;
    setAdding(true);
    try {
      const night = await addMovieNight(id, plannedDate, selectedMovieId || undefined, notes || undefined);
      // Fetch movie data for display
      const movie = selectedMovieId ? watchlist.find(w => w.movie_id === selectedMovieId)?.movie : undefined;
      setNights(prev => [...prev, { ...night, movie } as MovieNight].sort((a, b) => a.planned_date.localeCompare(b.planned_date)));
      setShowAdd(false);
      setPlannedDate('');
      setSelectedMovieId(null);
      setNotes('');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteMovieNight(id);
    setNights(prev => prev.filter(n => n.id !== id));
  };

  const upcoming = nights.filter(n => n.planned_date >= new Date().toISOString().split('T')[0]);
  const past = nights.filter(n => n.planned_date < new Date().toISOString().split('T')[0]);

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-white">Movie Night Calendar</h1>
            <p className="text-text-secondary mt-1">Plan your cozy movie nights 💕</p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-romantic text-white font-semibold text-sm hover:opacity-90 transition-all"
          >
            <Plus className="w-4 h-4" /> Plan a Night
          </button>
        </div>

        {/* Add form */}
        {showAdd && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-5 mb-6 border border-primary/20"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white">Plan a Movie Night</h2>
              <button onClick={() => setShowAdd(false)} className="text-text-muted hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs text-text-muted mb-1.5">Date</label>
                <input
                  type="date"
                  value={plannedDate}
                  onChange={e => setPlannedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  required
                  className="w-full px-3 py-2.5 rounded-xl glass border border-dark-border text-white outline-none focus:border-primary/40 transition-all text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1.5">Movie (optional)</label>
                <select
                  value={selectedMovieId || ''}
                  onChange={e => setSelectedMovieId(e.target.value ? parseInt(e.target.value) : null)}
                  className="w-full px-3 py-2.5 rounded-xl glass border border-dark-border text-white outline-none focus:border-primary/40 transition-all text-sm bg-dark-card"
                >
                  <option value="">Any movie from watchlist...</option>
                  {watchlist.map(item => (
                    <option key={item.movie_id} value={item.movie_id}>{item.movie?.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-text-muted mb-1.5">Notes (optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Popcorn + cozy blankets ♥"
                  className="w-full px-3 py-2.5 rounded-xl glass border border-dark-border text-white placeholder-text-muted outline-none focus:border-primary/40 transition-all text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={adding}
                className="w-full py-3 rounded-xl bg-gradient-romantic text-white font-semibold hover:opacity-90 transition-all"
              >
                {adding ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Plan it! ❤️'}
              </button>
            </form>
          </motion.div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          </div>
        ) : (
          <>
            {/* Upcoming */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" /> Upcoming ({upcoming.length})
              </h2>
              {upcoming.length === 0 ? (
                <div className="glass-card p-8 text-center">
                  <p className="text-text-muted text-sm">No upcoming movie nights planned. Add one above! 🍿</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcoming.map((night, i) => (
                    <NightCard key={night.id} night={night} onDelete={handleDelete} />
                  ))}
                </div>
              )}
            </div>

            {/* Past */}
            {past.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-text-secondary mb-4 flex items-center gap-2">
                  <Film className="w-5 h-5" /> Past Nights ({past.length})
                </h2>
                <div className="space-y-3">
                  {past.slice(0, 5).map((night) => (
                    <NightCard key={night.id} night={night} onDelete={handleDelete} past />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}

function NightCard({ night, onDelete, past }: { night: MovieNight; onDelete: (id: string) => void; past?: boolean }) {
  const date = new Date(night.planned_date + 'T12:00:00');
  const formatted = date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`glass-card p-4 flex items-center gap-4 ${ past ? 'opacity-60' : '' }`}
    >
      <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center flex-shrink-0 ${ past ? 'bg-dark-card' : 'bg-gradient-romantic' }`}>
        <span className="text-xs font-bold text-white">{date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</span>
        <span className="text-xl font-bold text-white">{date.getDate()}</span>
      </div>
      <div className="flex-1 min-w-0">
        {night.movie ? (
          <div className="flex items-center gap-2">
            {night.movie.poster && (
              <div className="w-8 h-12 rounded-lg overflow-hidden flex-shrink-0 relative">
                <Image src={getPosterUrl(night.movie.poster, 'w92')} alt={night.movie.title} fill className="object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <p className="font-semibold text-white truncate">{night.movie.title}</p>
              <p className="text-xs text-text-muted">{formatted}</p>
            </div>
          </div>
        ) : (
          <div>
            <p className="font-semibold text-white">🍿 Movie Night</p>
            <p className="text-xs text-text-muted">{formatted}</p>
          </div>
        )}
        {night.notes && <p className="text-xs text-text-secondary mt-1 italic">{night.notes}</p>}
      </div>
      {!past && (
        <button
          onClick={() => onDelete(night.id)}
          className="w-8 h-8 rounded-xl flex items-center justify-center glass border border-dark-border text-text-muted hover:text-red-400 hover:border-red-400/30 transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
}
