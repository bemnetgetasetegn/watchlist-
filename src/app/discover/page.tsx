'use client';

import { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Star, Plus, Loader2, TrendingUp, X, Tv, Film } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { getCoupleId } from '@/lib/couple';
import { getPosterUrl } from '@/lib/tmdb/client';
import { addMovieToDb, addToWatchlist } from '@/features/watchlist/actions';

const GENRES = [
  { id: '28', name: 'Action' },
  { id: '35', name: 'Comedy' },
  { id: '18', name: 'Drama' },
  { id: '10749', name: 'Romance' },
  { id: '27', name: 'Horror' },
  { id: '878', name: 'Sci-Fi' },
  { id: '16', name: 'Animation' },
  { id: '53', name: 'Thriller' },
  { id: '99', name: 'Documentary' },
  { id: '14', name: 'Fantasy' },
  { id: '10759', name: 'Action & Adventure' },
  { id: '10765', name: 'Sci-Fi & Fantasy' },
];

function DiscoverContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [mediaType, setMediaType] = useState<'all' | 'movie' | 'tv'>('all');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [year, setYear] = useState('');
  const [person, setPerson] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set());
  const [coupleId, setCoupleIdState] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const id = getCoupleId();
    setCoupleIdState(id);
  }, []);

  const fetchMedia = useCallback(async (q: string, type: string, genre: string, y: string, p: string, pg: number) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set('q', q);
      if (type) params.set('type', type);
      if (genre) params.set('genre', genre);
      if (y) params.set('year', y);
      if (p) params.set('person', p);
      params.set('page', String(pg));
      const res = await fetch(`/api/movies/search?${params}`);
      const data = await res.json();
      if (pg === 1) setResults(data.results || []);
      else setResults(prev => [...prev, ...(data.results || [])]);
      setTotalPages(data.total_pages || 1);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchMedia(query, mediaType, selectedGenre, year, person, 1);
    }, 350);
    return () => clearTimeout(timer);
  }, [query, mediaType, selectedGenre, year, person, fetchMedia]);

  const loadMore = useCallback(() => {
    if (loading || page >= totalPages) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchMedia(query, mediaType, selectedGenre, year, person, nextPage);
  }, [loading, page, totalPages, fetchMedia, query, mediaType, selectedGenre, year, person]);

  // Infinite Scroll via Intersection Observer
  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading && page < totalPages) {
          loadMore();
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [loading, page, totalPages, loadMore]);

  const handleAddToWatchlist = async (item: any) => {
    if (!coupleId || addingId === item.id) return;
    setAddingId(item.id);
    try {
      await addMovieToDb({
        tmdb_id: item.id,
        media_type: item.media_type || (item.name ? 'tv' : 'movie'),
        title: item.title || item.name,
        poster: item.poster_path,
        backdrop: item.backdrop_path,
        year: (item.release_date || item.first_air_date) ? parseInt((item.release_date || item.first_air_date).split('-')[0]) : undefined,
        rating: item.vote_average,
        overview: item.overview,
        number_of_seasons: item.number_of_seasons || 1,
        number_of_episodes: item.number_of_episodes || 1,
      });
      await addToWatchlist(coupleId, item.id, 'him', item.media_type || (item.name ? 'tv' : 'movie'));
      setAddedIds(prev => new Set([...prev, item.id]));
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to add to watchlist. Please check your Supabase environment variables on Vercel.');
    } finally {
      setAddingId(null);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-serif font-bold text-white flex items-center gap-3">
            <span className="text-3xl">🔭</span> Discover Movies &amp; Series
          </h1>
          <p className="text-text-secondary mt-1 text-sm">Explore trending blockbusters, romantic series, and hidden gems together ❤️</p>
        </div>

        {/* Media Type Tabs (All / Movies / Series) & Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center p-1 rounded-2xl glass border border-white/10">
            {[
              { id: 'all', label: '✨ All Media' },
              { id: 'movie', label: '🎬 Movies' },
              { id: 'tv', label: '📺 TV Series' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setMediaType(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  mediaType === tab.id
                    ? 'bg-gradient-romantic text-white shadow-glow-pink'
                    : 'text-text-muted hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-semibold glass border transition-all ${
              selectedGenre || year || person
                ? 'border-primary text-primary bg-primary/10'
                : 'border-white/10 text-text-secondary hover:text-white'
            }`}
          >
            <Filter className="w-4 h-4" /> Filters
            {(selectedGenre || year || person) && <span className="w-2 h-2 rounded-full bg-primary" />}
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mb-6">
          <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl glass border border-white/10 focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/20 transition-all shadow-card">
            <Search className="w-5 h-5 text-text-muted flex-shrink-0" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search movies, TV series, actors, directors..."
              className="flex-1 bg-transparent text-white placeholder-text-muted outline-none text-sm"
            />
            {query && (
              <button onClick={() => setQuery('')} className="text-text-muted hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Drawer */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="glass-card p-5 mb-6 space-y-4 border border-primary/20 overflow-hidden rounded-2xl"
            >
              <div>
                <p className="text-xs text-text-muted mb-2 font-medium">Genre</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedGenre('')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                      !selectedGenre ? 'bg-primary text-white shadow-glow-pink' : 'glass text-text-muted hover:text-white'
                    }`}
                  >
                    All Genres
                  </button>
                  {GENRES.map(g => (
                    <button
                      key={g.id}
                      onClick={() => setSelectedGenre(selectedGenre === g.id ? '' : g.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                        selectedGenre === g.id ? 'bg-primary text-white shadow-glow-pink' : 'glass text-text-muted hover:text-white'
                      }`}
                    >
                      {g.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div>
                  <label className="text-xs text-text-muted mb-1 block">Release Year</label>
                  <input
                    type="number"
                    value={year}
                    onChange={e => setYear(e.target.value)}
                    placeholder="e.g. 2024"
                    className="w-full px-3 py-2 rounded-xl glass border border-white/10 text-white text-xs outline-none focus:border-primary/40"
                  />
                </div>
                <div>
                  <label className="text-xs text-text-muted mb-1 block">Actor or Director</label>
                  <input
                    type="text"
                    value={person}
                    onChange={e => setPerson(e.target.value)}
                    placeholder="e.g. Margot Robbie"
                    className="w-full px-3 py-2 rounded-xl glass border border-white/10 text-white text-xs outline-none focus:border-primary/40"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results */}
        {loading && page === 1 ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          </div>
        ) : results.length === 0 ? (
          <div className="glass-card p-16 text-center rounded-3xl border border-white/10">
            <p className="text-4xl mb-4">🎬</p>
            <p className="text-white font-semibold mb-1">No movies or series found</p>
            <p className="text-text-muted text-sm">Try a different search query or reset your filters.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {results.map((item, i) => {
                const isTV = item.media_type === 'tv' || (!item.title && item.name);
                const title = item.title || item.name;
                const releaseDate = item.release_date || item.first_air_date;
                const detailHref = `/movie/${item.id}?type=${isTV ? 'tv' : 'movie'}`;

                return (
                  <motion.div
                    key={`${item.id}-${i}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.02, 0.2) }}
                    whileHover={{ y: -6, scale: 1.03 }}
                    className="glass-card overflow-hidden cursor-pointer group relative rounded-2xl border border-white/10 hover:border-primary/40 transition-all duration-300 shadow-card"
                  >
                    {/* Media Type Badge */}
                    <div className="absolute top-2.5 right-2.5 z-20">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold backdrop-blur-md border ${
                        isTV ? 'bg-purple-500/30 text-purple-300 border-purple-500/40' : 'bg-pink-500/30 text-pink-300 border-pink-500/40'
                      }`}>
                        {isTV ? '📺 Series' : '🎬 Movie'}
                      </span>
                    </div>

                    <Link href={detailHref}>
                      <div className="poster-aspect relative bg-dark-card overflow-hidden">
                        {item.poster_path ? (
                          <Image
                            src={getPosterUrl(item.poster_path)}
                            alt={title}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 16vw"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            {isTV ? <Tv className="w-8 h-8 text-text-muted" /> : <Film className="w-8 h-8 text-text-muted" />}
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-dark/90 via-dark/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        {item.vote_average > 0 && (
                          <div className="absolute top-2.5 left-2.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-dark/80 backdrop-blur text-xs font-semibold text-accent border border-white/10">
                            <Star className="w-3 h-3 text-accent fill-accent" />
                            <span>{item.vote_average.toFixed(1)}</span>
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="p-3">
                      <Link href={detailHref}>
                        <p className="text-xs font-semibold text-white line-clamp-2 hover:text-primary transition-colors">{title}</p>
                      </Link>
                      {releaseDate && (
                        <p className="text-[10px] text-text-muted mt-0.5">{releaseDate.split('-')[0]}</p>
                      )}
                      {coupleId && (
                        <button
                          onClick={() => handleAddToWatchlist(item)}
                          disabled={addingId === item.id || addedIds.has(item.id)}
                          className={`mt-2.5 w-full flex items-center justify-center gap-1 py-1.5 rounded-xl text-[10px] font-semibold transition-all ${
                            addedIds.has(item.id)
                              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                              : 'bg-gradient-romantic text-white shadow-glow-pink hover:opacity-90'
                          }`}
                        >
                          {addingId === item.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : addedIds.has(item.id) ? (
                            '✓ Added to List'
                          ) : (
                            <><Plus className="w-3 h-3" /> Add to List</>
                          )}
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* INFINITE SCROLL SENTINEL & SPINNER */}
            <div ref={sentinelRef} className="py-10 flex flex-col items-center justify-center">
              {loading && (
                <div className="flex items-center gap-2 text-primary font-semibold text-xs bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading more movies &amp; series...
                </div>
              )}
              {page >= totalPages && (
                <p className="text-xs text-text-muted">You&apos;ve reached the end of the results ✨</p>
              )}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <AppLayout>
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          </div>
        </AppLayout>
      }
    >
      <DiscoverContent />
    </Suspense>
  );
}
