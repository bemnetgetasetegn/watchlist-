'use server';

import { createClient } from '@supabase/supabase-js';
import type { Movie, MediaType } from '@/types';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export async function addMovieToDb(movie: Movie) {
  const supabase = getSupabase();
  const { error } = await supabase.from('movies').upsert({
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
  }, { onConflict: 'tmdb_id' });
  if (error) throw error;
}

export async function addToWatchlist(coupleId: string, movieId: number, addedBy: 'him' | 'her', mediaType: MediaType = 'movie') {
  const supabase = getSupabase();
  const { data, error } = await supabase.from('watchlist').insert({
    couple_id: coupleId,
    movie_id: movieId,
    media_type: mediaType,
    added_by: addedBy,
  }).select().single();
  if (error) throw error;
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
