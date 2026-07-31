'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Star, Heart, Eye, Plus, Clock, Calendar, Tv, Film } from 'lucide-react';
import { getPosterUrl } from '@/lib/tmdb/client';
import type { WatchlistItem, Movie } from '@/types';

interface MovieCardProps {
  movie: Movie;
  watchlistItem?: WatchlistItem;
  onAddToWatchlist?: (movie: Movie) => void;
  onToggleFavorite?: (id: string) => void;
  onMarkWatched?: (id: string) => void;
  onRemove?: (id: string) => void;
  partnerName?: string;
  myName?: string;
  showActions?: boolean;
}

export default function MovieCard({
  movie,
  watchlistItem,
  onAddToWatchlist,
  onToggleFavorite,
  onMarkWatched,
  onRemove,
  partnerName,
  myName,
  showActions = true,
}: MovieCardProps) {
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const posterUrl = movie.poster ? getPosterUrl(movie.poster) : '/placeholder-poster.jpg';
  const isFavorite = watchlistItem?.favorite;
  const isWatched = watchlistItem?.watched;
  const isTV = movie.media_type === 'tv';

  const addedByName = watchlistItem
    ? watchlistItem.added_by === 'him' ? (myName || 'Him') : (partnerName || 'Her')
    : null;

  const detailHref = `/movie/${movie.tmdb_id}?type=${movie.media_type || 'movie'}`;

  return (
    <motion.div
      className="glass-card relative overflow-hidden cursor-pointer group rounded-2xl border border-white/10 hover:border-primary/40 transition-all duration-300 shadow-card hover:shadow-glow-pink"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {/* Favorite badge */}
      {isFavorite && (
        <div className="absolute top-3 left-3 z-20">
          <div className="w-7 h-7 rounded-full bg-gradient-romantic flex items-center justify-center shadow-glow-pink">
            <Heart className="w-3.5 h-3.5 text-white fill-white" />
          </div>
        </div>
      )}

      {/* Media Type Badge (Movie vs Series) */}
      <div className="absolute top-3 right-3 z-20 flex gap-1">
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-md border ${
          isTV
            ? 'bg-purple-500/30 text-purple-300 border-purple-500/40'
            : 'bg-pink-500/30 text-pink-300 border-pink-500/40'
        }`}>
          {isTV ? '📺 Series' : '🎬 Movie'}
        </span>
      </div>

      {/* Watched badge */}
      {isWatched && (
        <div className="absolute top-10 right-3 z-20">
          <div className="px-2 py-0.5 rounded-full bg-green-500/30 backdrop-blur-md border border-green-500/50 flex items-center gap-1">
            <Eye className="w-3 h-3 text-green-300" />
            <span className="text-green-300 text-[10px] font-semibold">Watched</span>
          </div>
        </div>
      )}

      {/* Poster */}
      <Link href={detailHref}>
        <div className="poster-aspect relative overflow-hidden rounded-t-2xl bg-dark-card">
          {!imageError ? (
            <Image
              src={posterUrl}
              alt={movie.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              onError={() => setImageError(true)}
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            />
          ) : (
            <div className="absolute inset-0 bg-dark-card flex items-center justify-center">
              {isTV ? <Tv className="w-12 h-12 text-text-muted" /> : <Film className="w-12 h-12 text-text-muted" />}
            </div>
          )}

          {/* Overlay on hover */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-t from-dark via-dark/60 to-transparent"
            animate={{ opacity: isHovered ? 1 : 0.4 }}
            transition={{ duration: 0.3 }}
          />

          {/* Quick action buttons on hover */}
          <motion.div
            className="absolute bottom-3 left-3 right-3 flex gap-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            transition={{ duration: 0.2 }}
          >
            {showActions && onAddToWatchlist && !watchlistItem && (
              <button
                onClick={(e) => { e.preventDefault(); onAddToWatchlist(movie); }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gradient-romantic text-white text-xs font-semibold shadow-glow-pink hover:opacity-90 transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            )}
            {watchlistItem && onToggleFavorite && (
              <button
                onClick={(e) => { e.preventDefault(); onToggleFavorite(watchlistItem.id); }}
                className={`flex items-center justify-center w-9 h-9 rounded-xl transition-colors ${
                  isFavorite ? 'bg-primary text-white' : 'bg-dark-card text-text-secondary hover:text-primary'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
              </button>
            )}
            {watchlistItem && !isWatched && onMarkWatched && (
              <button
                onClick={(e) => { e.preventDefault(); onMarkWatched(watchlistItem.id); }}
                className="flex items-center justify-center gap-1.5 flex-1 py-2 rounded-xl bg-green-600 text-white text-xs font-semibold hover:bg-green-500 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" /> Watched
              </button>
            )}
          </motion.div>
        </div>
      </Link>

      {/* Info */}
      <div className="p-3.5">
        <Link href={detailHref}>
          <h3 className="font-semibold text-sm text-white leading-tight line-clamp-2 hover:text-primary transition-colors">
            {movie.title}
          </h3>
        </Link>

        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {movie.year && (
            <span className="text-xs text-text-muted flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {movie.year}
            </span>
          )}
          {isTV ? (
            movie.number_of_seasons && (
              <span className="text-xs text-text-muted flex items-center gap-1">
                <Tv className="w-3 h-3" /> {movie.number_of_seasons} {movie.number_of_seasons === 1 ? 'Season' : 'Seasons'}
              </span>
            )
          ) : (
            movie.runtime && (
              <span className="text-xs text-text-muted flex items-center gap-1">
                <Clock className="w-3 h-3" /> {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
              </span>
            )
          )}
          {movie.rating && (
            <span className="text-xs flex items-center gap-1 text-accent font-semibold ml-auto">
              <Star className="w-3 h-3 fill-accent text-accent" /> {movie.rating.toFixed(1)}
            </span>
          )}
        </div>

        {movie.genres && movie.genres.length > 0 && (
          <div className="flex gap-1 mt-2 flex-wrap">
            {movie.genres.slice(0, 2).map((genre) => (
              <span
                key={genre}
                className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-secondary/15 text-secondary-light border border-secondary/20"
              >
                {genre}
              </span>
            ))}
          </div>
        )}

        {addedByName && (
          <p className="text-xs text-text-muted mt-2">Added by <span className="text-primary font-medium">{addedByName}</span></p>
        )}
      </div>
    </motion.div>
  );
}
