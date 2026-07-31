export type MediaType = 'movie' | 'tv';

export interface Couple {
  id: string;
  invite_code: string;
  him_name: string;
  her_name: string;
  created_at: string;
}

export interface Movie {
  tmdb_id: number;
  imdb_id?: string;
  media_type: MediaType;
  title: string;
  poster?: string;
  backdrop?: string;
  year?: number;
  runtime?: number;
  number_of_seasons?: number;
  number_of_episodes?: number;
  genres?: string[];
  rating?: number;
  overview?: string;
}

export interface WatchlistItem {
  id: string;
  couple_id: string;
  movie_id: number;
  media_type: MediaType;
  added_by: 'him' | 'her';
  watched: boolean;
  watched_date?: string;
  date_night: boolean;
  rating_him?: number;
  rating_her?: number;
  notes?: string;
  favorite: boolean;
  created_at: string;
  movie?: Movie;
}

export interface Memory {
  id: string;
  couple_id: string;
  watchlist_id: string;
  photo_url?: string;
  quote?: string;
  memory_note?: string;
  created_at: string;
  watchlist_item?: WatchlistItem;
}

export interface MovieNight {
  id: string;
  couple_id: string;
  movie_id?: number;
  media_type?: MediaType;
  planned_date: string;
  notes?: string;
  created_at: string;
  movie?: Movie;
}

// TMDB API types
export interface TMDBMedia {
  id: number;
  media_type?: MediaType;
  title?: string;
  name?: string; // TV shows use name
  overview: string;
  poster_path?: string;
  backdrop_path?: string;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  genres?: { id: number; name: string }[];
  genre_ids?: number[];
  imdb_id?: string;
  seasons?: {
    id: number;
    name: string;
    overview: string;
    poster_path?: string;
    season_number: number;
    episode_count: number;
    air_date?: string;
  }[];
}

export interface TMDBCastMember {
  id: number;
  name: string;
  character: string;
  profile_path?: string;
  order: number;
}

export interface TMDBCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path?: string;
}

export interface TMDBVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

export interface TMDBSearchResult {
  results: TMDBMedia[];
  total_results: number;
  total_pages: number;
  page: number;
}
