'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Star, Loader2, Film, Tv } from 'lucide-react';
import { getPosterUrl } from '@/lib/tmdb/client';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();

  const search = useCallback(async (q: string) => {
    if (q.length < 2) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/movies/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data.results?.slice(0, 6) || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 350);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, search]);

  const handleSelect = (mediaId: number, mediaType = 'movie') => {
    setQuery('');
    setResults([]);
    setFocused(false);
    router.push(`/movie/${mediaId}?type=${mediaType}`);
  };

  return (
    <div className="relative">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl glass transition-all duration-300 ${
        focused ? 'ring-2 ring-primary/50 border-primary/30 shadow-glow-pink' : 'border-dark-border'
      }`}>
        <Search className="w-5 h-5 text-text-muted flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          placeholder="Search movies, TV series, actors..."
          className="flex-1 bg-transparent text-white placeholder-text-muted outline-none text-sm"
        />
        {loading && <Loader2 className="w-4 h-4 text-primary animate-spin flex-shrink-0" />}
        {query && !loading && (
          <button onClick={() => { setQuery(''); setResults([]); }} className="text-text-muted hover:text-white">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {results.length > 0 && focused && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 mt-2 glass-strong rounded-2xl overflow-hidden z-50 shadow-card border border-dark-border"
          >
            {results.map((item) => {
              const isTV = item.media_type === 'tv';
              const title = item.title || item.name;
              const date = item.release_date || item.first_air_date;
              return (
                <button
                  key={`${item.id}-${item.media_type}`}
                  onClick={() => handleSelect(item.id, item.media_type || 'movie')}
                  className="w-full flex items-center gap-3 p-3 hover:bg-primary/10 transition-colors text-left border-b border-white/5 last:border-0"
                >
                  <div className="w-10 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-dark-card relative">
                    {item.poster_path ? (
                      <Image
                        src={getPosterUrl(item.poster_path, 'w92')}
                        alt={title || ''}
                        width={40}
                        height={56}
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        {isTV ? <Tv className="w-4 h-4 text-text-muted" /> : <Film className="w-4 h-4 text-text-muted" />}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white truncate flex-1">{title}</p>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                        isTV ? 'bg-purple-500/20 text-purple-300' : 'bg-pink-500/20 text-pink-300'
                      }`}>
                        {isTV ? 'TV' : 'MOVIE'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      {date && (
                        <span className="text-xs text-text-muted">{date.split('-')[0]}</span>
                      )}
                      {item.vote_average > 0 && (
                        <span className="text-xs text-accent flex items-center gap-0.5 font-semibold">
                          <Star className="w-3 h-3 fill-accent text-accent" /> {item.vote_average.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
            <button
              onClick={() => router.push(`/discover?q=${encodeURIComponent(query)}`)}
              className="w-full p-3 text-center text-xs font-semibold text-primary hover:bg-primary/10 transition-colors border-t border-dark-border"
            >
              See all results for &ldquo;{query}&rdquo;
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
