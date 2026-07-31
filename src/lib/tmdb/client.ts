const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_API_KEY = process.env.TMDB_API_KEY;
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', TMDB_API_KEY || '');
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`TMDB API error: ${res.status}`);
  return res.json();
}

export async function searchMulti(query: string, page = 1) {
  const res = await tmdbFetch<{ results: any[]; total_results: number; total_pages: number; page: number }>(
    '/search/multi',
    { query, page: String(page), include_adult: 'false' }
  );
  // Filter only movies and tv shows
  return {
    ...res,
    results: (res.results || [])
      .filter((item: any) => item.media_type === 'movie' || item.media_type === 'tv')
      .map((item: any) => ({
        ...item,
        media_type: item.media_type || (item.title ? 'movie' : 'tv'),
        title: item.title || item.name,
        release_date: item.release_date || item.first_air_date,
      })),
  };
}

export async function searchMovies(query: string, page = 1) {
  const res = await tmdbFetch<{ results: any[]; total_results: number; total_pages: number; page: number }>(
    '/search/movie',
    { query, page: String(page), include_adult: 'false' }
  );
  return {
    ...res,
    results: (res.results || []).map((item: any) => ({ ...item, media_type: 'movie' })),
  };
}

export async function searchTV(query: string, page = 1) {
  const res = await tmdbFetch<{ results: any[]; total_results: number; total_pages: number; page: number }>(
    '/search/tv',
    { query, page: String(page), include_adult: 'false' }
  );
  return {
    ...res,
    results: (res.results || []).map((item: any) => ({
      ...item,
      media_type: 'tv',
      title: item.name,
      release_date: item.first_air_date,
    })),
  };
}

export async function searchByPerson(query: string) {
  const people = await tmdbFetch<{ results: { id: number; name: string; known_for_department: string }[] }>(
    '/search/person',
    { query }
  );
  if (!people.results.length) return { results: [] };
  const personId = people.results[0].id;
  const moviesRes = await tmdbFetch<{ results: any[] }>('/discover/movie', {
    with_people: String(personId),
    sort_by: 'popularity.desc',
  });
  return {
    results: (moviesRes.results || []).map((item: any) => ({ ...item, media_type: 'movie' })),
  };
}

export async function discoverByGenre(genreId: string, page = 1, type: 'movie' | 'tv' = 'movie') {
  const endpoint = type === 'tv' ? '/discover/tv' : '/discover/movie';
  const res = await tmdbFetch<{ results: any[]; total_results: number; total_pages: number; page: number }>(
    endpoint,
    {
      with_genres: genreId,
      sort_by: 'popularity.desc',
      page: String(page),
    }
  );
  return {
    ...res,
    results: (res.results || []).map((item: any) => ({
      ...item,
      media_type: type,
      title: item.title || item.name,
      release_date: item.release_date || item.first_air_date,
    })),
  };
}

export async function discoverByYear(year: string, page = 1, type: 'movie' | 'tv' = 'movie') {
  const endpoint = type === 'tv' ? '/discover/tv' : '/discover/movie';
  const params: Record<string, string> = {
    sort_by: 'popularity.desc',
    page: String(page),
  };
  if (type === 'tv') {
    params.first_air_date_year = year;
  } else {
    params.primary_release_year = year;
  }

  const res = await tmdbFetch<{ results: any[]; total_results: number; total_pages: number; page: number }>(
    endpoint,
    params
  );
  return {
    ...res,
    results: (res.results || []).map((item: any) => ({
      ...item,
      media_type: type,
      title: item.title || item.name,
      release_date: item.release_date || item.first_air_date,
    })),
  };
}

export async function getMovieDetails(movieId: number) {
  const data = await tmdbFetch<any>(`/movie/${movieId}`, { append_to_response: 'credits,videos,similar' });
  return {
    ...data,
    media_type: 'movie' as const,
    title: data.title,
  };
}

export async function getTVDetails(tvId: number) {
  const data = await tmdbFetch<any>(`/tv/${tvId}`, { append_to_response: 'credits,videos,similar' });
  return {
    ...data,
    media_type: 'tv' as const,
    title: data.name,
    release_date: data.first_air_date,
    runtime: data.episode_run_time?.[0] || 45,
  };
}

export async function getMediaDetails(id: number, type: 'movie' | 'tv' = 'movie') {
  return type === 'tv' ? getTVDetails(id) : getMovieDetails(id);
}

export async function getTrendingAll() {
  const res = await tmdbFetch<{ results: any[] }>('/trending/all/week');
  return {
    results: (res.results || [])
      .filter((item: any) => item.media_type === 'movie' || item.media_type === 'tv')
      .map((item: any) => ({
        ...item,
        title: item.title || item.name,
        release_date: item.release_date || item.first_air_date,
      })),
  };
}

export async function getTrendingMovies() {
  const res = await tmdbFetch<{ results: any[] }>('/trending/movie/week');
  return {
    results: (res.results || []).map((item: any) => ({ ...item, media_type: 'movie' })),
  };
}

export async function getTrendingSeries() {
  const res = await tmdbFetch<{ results: any[] }>('/trending/tv/week');
  return {
    results: (res.results || []).map((item: any) => ({
      ...item,
      media_type: 'tv',
      title: item.name,
      release_date: item.first_air_date,
    })),
  };
}

export async function getPopularMovies() {
  const res = await tmdbFetch<{ results: any[] }>('/movie/popular');
  return {
    results: (res.results || []).map((item: any) => ({ ...item, media_type: 'movie' })),
  };
}

export async function getPopularSeries() {
  const res = await tmdbFetch<{ results: any[] }>('/tv/popular');
  return {
    results: (res.results || []).map((item: any) => ({
      ...item,
      media_type: 'tv',
      title: item.name,
      release_date: item.first_air_date,
    })),
  };
}

export async function getGenres(type: 'movie' | 'tv' = 'movie') {
  return tmdbFetch<{ genres: { id: number; name: string }[] }>(`/genre/${type}/list`);
}

export function getPosterUrl(path: string | null | undefined, size = 'w500') {
  if (!path) return '/placeholder-poster.jpg';
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getBackdropUrl(path: string | null | undefined, size = 'w1280') {
  if (!path) return '/placeholder-backdrop.jpg';
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}
