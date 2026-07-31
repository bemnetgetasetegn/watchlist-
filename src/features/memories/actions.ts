'use server';

import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export async function saveMemory(data: {
  coupleId: string;
  watchlistId: string;
  quote?: string;
  memoryNote?: string;
}) {
  const supabase = getSupabase();
  const { data: memory, error } = await supabase
    .from('memories')
    .upsert({
      couple_id: data.coupleId,
      watchlist_id: data.watchlistId,
      quote: data.quote,
      memory_note: data.memoryNote,
    }, { onConflict: 'watchlist_id' })
    .select()
    .single();
  if (error) throw error;
  return memory;
}

export async function getMemories(coupleId: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('memories')
    .select(`*, watchlist_item:watchlist(*, movie:movies(*))`)
    .eq('couple_id', coupleId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getMovieNights(coupleId: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('movie_nights')
    .select(`*, movie:movies(*)`)
    .eq('couple_id', coupleId)
    .order('planned_date', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function addMovieNight(coupleId: string, plannedDate: string, movieId?: number, notes?: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('movie_nights')
    .insert({ couple_id: coupleId, planned_date: plannedDate, movie_id: movieId, notes })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteMovieNight(id: string) {
  const supabase = getSupabase();
  const { error } = await supabase.from('movie_nights').delete().eq('id', id);
  if (error) throw error;
}
