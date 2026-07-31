'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, Camera, Edit2, Save, X, Film } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { getCoupleId } from '@/lib/couple';
import { supabase } from '@/lib/supabase/client';
import { getPosterUrl } from '@/lib/tmdb/client';
import { saveMemory } from '@/features/memories/actions';
import type { WatchlistItem, Couple } from '@/types';

interface MemoryData {
  id?: string;
  watchlist_id: string;
  quote?: string;
  memory_note?: string;
  photo_url?: string;
}

function MemoryCard({
  item,
  memory,
  couple,
  onSave,
}: {
  item: WatchlistItem;
  memory?: MemoryData;
  couple: Couple | null;
  onSave: (watchlistId: string, data: Partial<MemoryData>) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [quote, setQuote] = useState(memory?.quote || '');
  const [note, setNote] = useState(memory?.memory_note || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave(item.id, { quote, memory_note: note });
    setSaving(false);
    setEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden"
    >
      {/* Backdrop or poster header */}
      <div className="relative h-32 bg-dark-card overflow-hidden">
        {item.movie?.poster && (
          <Image
            src={getPosterUrl(item.movie.poster)}
            alt={item.movie?.title || ''}
            fill
            className="object-cover blur-sm scale-110 opacity-40"
            sizes="600px"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-dark-card to-transparent" />
        <div className="absolute inset-0 flex items-end p-4">
          <div className="flex items-end gap-3">
            <div className="w-14 h-20 rounded-lg overflow-hidden flex-shrink-0 shadow-card border border-dark-border relative">
              {item.movie?.poster ? (
                <Image
                  src={getPosterUrl(item.movie.poster, 'w185')}
                  alt={item.movie?.title || ''}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-dark flex items-center justify-center">
                  <Film className="w-5 h-5 text-text-muted" />
                </div>
              )}
            </div>
            <div>
              <Link href={`/movie/${item.movie_id}`}>
                <h3 className="font-semibold text-white hover:text-primary transition-colors">{item.movie?.title}</h3>
              </Link>
              {item.watched_date && (
                <p className="text-xs text-text-muted">
                  ❤️ Watched {new Date(item.watched_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Ratings */}
        {(item.rating_him || item.rating_her) && (
          <div className="absolute top-3 right-3 flex gap-2">
            {item.rating_him && (
              <div className="px-2 py-1 rounded-lg bg-dark/70 backdrop-blur text-xs">
                <span className="text-blue-400">{couple?.him_name || 'Him'}</span> <span className="text-accent font-bold">{item.rating_him}/10</span>
              </div>
            )}
            {item.rating_her && (
              <div className="px-2 py-1 rounded-lg bg-dark/70 backdrop-blur text-xs">
                <span className="text-pink-400">{couple?.her_name || 'Her'}</span> <span className="text-accent font-bold">{item.rating_her}/10</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Memory content */}
      <div className="p-4">
        {editing ? (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-text-muted mb-1 block">💬 Favorite quote or moment</label>
              <input
                type="text"
                value={quote}
                onChange={e => setQuote(e.target.value)}
                placeholder="We laughed so hard at this part..."
                className="w-full px-3 py-2 rounded-xl glass border border-dark-border text-white placeholder-text-muted text-sm outline-none focus:border-primary/40 transition-all"
              />
            </div>
            <div>
              <label className="text-xs text-text-muted mb-1 block">💕 Memory note</label>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Describe this movie night..."
                rows={3}
                className="w-full px-3 py-2 rounded-xl glass border border-dark-border text-white placeholder-text-muted text-sm outline-none focus:border-primary/40 transition-all resize-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:opacity-90 transition-all"
              >
                <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl glass border border-dark-border text-text-muted text-xs hover:text-white transition-all"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <div>
            {quote ? (
              <blockquote className="text-text-secondary italic text-sm border-l-2 border-primary pl-3 mb-2">&ldquo;{quote}&rdquo;</blockquote>
            ) : null}
            {note ? (
              <p className="text-text-muted text-sm">{note}</p>
            ) : null}
            {!quote && !note && (
              <p className="text-text-muted text-sm italic">No memory added yet...</p>
            )}
            <button
              onClick={() => setEditing(true)}
              className="mt-3 flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors"
            >
              <Edit2 className="w-3 h-3" />
              {quote || note ? 'Edit memory' : 'Add a memory'}
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function MemoriesPage() {
  const [watched, setWatched] = useState<WatchlistItem[]>([]);
  const [memories, setMemories] = useState<Record<string, MemoryData>>({});
  const [couple, setCouple] = useState<Couple | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = getCoupleId();
    if (!id) return;

    Promise.all([
      supabase.from('couples').select('*').eq('id', id).single(),
      supabase.from('watchlist').select('*, movie:movies(*)').eq('couple_id', id).eq('watched', true).order('watched_date', { ascending: false }),
      supabase.from('memories').select('*').eq('couple_id', id),
    ]).then(([coupleRes, watchedRes, memoriesRes]) => {
      setCouple(coupleRes.data);
      setWatched((watchedRes.data as WatchlistItem[]) || []);
      const memMap: Record<string, MemoryData> = {};
      (memoriesRes.data || []).forEach((m: any) => { memMap[m.watchlist_id] = m; });
      setMemories(memMap);
      setLoading(false);
    });
  }, []);

  const handleSaveMemory = async (watchlistId: string, data: Partial<MemoryData>) => {
    const id = getCoupleId();
    if (!id) return;
    const saved = await saveMemory({
      coupleId: id,
      watchlistId,
      quote: data.quote,
      memoryNote: data.memory_note,
    });
    setMemories(prev => ({ ...prev, [watchlistId]: { ...prev[watchlistId], ...data, watchlist_id: watchlistId } }));
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-white flex items-center gap-3">
            <Heart className="w-7 h-7 text-primary heartbeat" />
            Our Memories
          </h1>
          <p className="text-text-secondary mt-1">Every movie you&apos;ve watched together, preserved ❤️</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          </div>
        ) : watched.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-16 text-center">
            <div className="text-5xl mb-4">📸</div>
            <p className="text-white font-semibold mb-2">No memories yet</p>
            <p className="text-text-secondary">Start watching movies together to create memories!</p>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {watched.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <MemoryCard
                  item={item}
                  memory={memories[item.id]}
                  couple={couple}
                  onSave={handleSaveMemory}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
