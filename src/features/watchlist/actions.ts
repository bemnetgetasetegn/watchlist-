'use server';

import { createClient } from '@supabase/supabase-js';
import type { Movie, MediaType } from '@/types';

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key || url.includes('your-project') || url.includes('placeholder')) {
    throw new Error('Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY) are not configured in Vercel settings.');
  }

  return createClient(url, key);
}

export async function addMovieToDb(movie: Movie) {
  const supabase = getSupabase();
  
  // Try upserting with full columns (including media_type, seasons, episodes)
  const fullPayload = {
    tmdb_id: movie.tmdb_id,
    imdb_id: movie.imdb_id,
    media_type: movie.media_type || 'movie',
    title: movie.title,
    poster: movie.poster,
    backdrop: movie.backdrop,
    year: movie.year,
    runtime: movie.runtime,
    number_of_seasons: movie.number_of_seasons || 1,
    number_of_episodes: movie.number_of_episodes || 1,
    genres: movie.genres,
    rating: movie.rating,
    overview: movie.overview,
  };

  const { error } = await supabase.from('movies').upsert(fullPayload, { onConflict: 'tmdb_id' });

  if (error) {
    // If Supabase schema doesn't have media_type column yet, fallback to base payload
    if (error.message.includes('media_type') || error.message.includes('schema cache')) {
      const legacyPayload = {
        tmdb_id: movie.tmdb_id,
        imdb_id: movie.imdb_id,
        title: movie.title,
        poster: movie.poster,
        backdrop: movie.backdrop,
        year: movie.year,
        runtime: movie.runtime,
        genres: movie.genres,
        rating: movie.rating,
        overview: movie.overview,
      };
      const { error: legacyError } = await supabase.from('movies').upsert(legacyPayload, { onConflict: 'tmdb_id' });
      if (legacyError) {
        console.error('Error saving movie to DB (legacy):', legacyError);
        throw new Error(`Failed to save movie: ${legacyError.message}`);
      }
      return;
    }
    console.error('Error saving movie to DB:', error);
    throw new Error(`Failed to save movie: ${error.message}`);
  }
}

export async function addToWatchlist(coupleId: string, movieId: number, addedBy: 'him' | 'her', mediaType: MediaType = 'movie') {
  const supabase = getSupabase();
  
  const payload = {
    couple_id: coupleId,
    movie_id: movieId,
    media_type: mediaType,
    added_by: addedBy,
  };

  const { data, error } = await supabase.from('watchlist').upsert(payload, { onConflict: 'couple_id,movie_id' }).select().single();

  if (error) {
    // Fallback if media_type column is missing in watchlist table
    if (error.message.includes('media_type') || error.message.includes('schema cache')) {
      const legacyPayload = {
        couple_id: coupleId,
        movie_id: movieId,
        added_by: addedBy,
      };
      const { data: legacyData, error: legacyError } = await supabase.from('watchlist').upsert(legacyPayload, { onConflict: 'couple_id,movie_id' }).select().single();
      if (legacyError) {
        console.error('Error adding to watchlist (legacy):', legacyError);
        throw new Error(`Failed to add to watchlist: ${legacyError.message}`);
      }
      return legacyData;
    }
    console.error('Error adding to watchlist:', error);
    throw new Error(`Failed to add to watchlist: ${error.message}`);
  }

  return data;
}

export async function removeFromWatchlist(watchlistId: string) {
  const supabase = getSupabase();
  const { error } = await supabase.from('watchlist').delete().eq('id', watchlistId);
  if (error) throw error;
}

export async function toggleFavorite(watchlistId: string, current: boolean) {
  const supabase = getSupabase();
  const { error } = await supabase
    .from('watchlist')
    .update({ favorite: !current })
    .eq('id', watchlistId);
  if (error) throw error;
}

export async function markWatched(
  watchlistId: string,
  ratingHim?: number,
  ratingHer?: number,
  notes?: string,
  dateNight?: boolean
) {
  const supabase = getSupabase();
  const { error } = await supabase
    .from('watchlist')
    .update({
      watched: true,
      watched_date: new Date().toISOString().split('T')[0],
      rating_him: ratingHim,
      rating_her: ratingHer,
      notes,
      date_night: dateNight ?? false,
    })
    .eq('id', watchlistId);
  if (error) throw error;
}

export async function updateWatchlistItem(
  watchlistId: string,
  data: {
    rating_him?: number;
    rating_her?: number;
    notes?: string;
    date_night?: boolean;
    favorite?: boolean;
  }
) {
  const supabase = getSupabase();
  const { error } = await supabase.from('watchlist').update(data).eq('id', watchlistId);
  if (error) throw error;
}

export async function getWatchlist(coupleId: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('watchlist')
    .select(`*, movie:movies(*)`)
    .eq('couple_id', coupleId)
    .eq('watched', false)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getWatched(coupleId: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('watchlist')
    .select(`*, movie:movies(*)`)
    .eq('couple_id', coupleId)
    .eq('watched', true)
    .order('watched_date', { ascending: false });
  if (error) throw error;
  return data || [];
}
