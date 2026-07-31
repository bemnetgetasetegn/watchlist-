'use client';

import { useState, useEffect, Suspense } from 'react';
import { use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Clock, Calendar, Play, Plus, Heart, ArrowLeft, Loader2, ExternalLink, Tv, Film } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { getCoupleId } from '@/lib/couple';
import { getBackdropUrl, getPosterUrl } from '@/lib/tmdb/client';
import { addMovieToDb, addToWatchlist } from '@/features/watchlist/actions';
import { supabase } from '@/lib/supabase/client';

function MediaDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const mediaType = searchParams.get('type') || 'movie';
  const router = useRouter();

  const [media, setMedia] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [onWatchlist, setOnWatchlist] = useState(false);
  const [coupleId, setCoupleIdState] = useState<string | null>(null);

  useEffect(() => {
    const cid = getCoupleId();
    setCoupleIdState(cid);

    fetch(`/api/movies/${id}?type=${mediaType}`)
      .then(r => r.json())
      .then(data => {
        setMedia(data);
        const trailer = data.videos?.results?.find(
          (v: any) => v.type === 'Trailer' && v.site === 'YouTube' && v.official
        ) || data.videos?.results?.find((v: any) => v.type === 'Trailer' && v.site === 'YouTube');
        if (trailer) setTrailerKey(trailer.key);
        setLoading(false);

        if (cid) {
          supabase
            .from('watchlist')
            .select('id')
            .eq('couple_id', cid)
            .eq('movie_id', parseInt(id))
            .single()
            .then(({ data: wl }) => { if (wl) setOnWatchlist(true); });
        }
      })
      .catch(() => setLoading(false));
  }, [id, mediaType]);

  const handleAddToWatchlist = async () => {
    if (!coupleId || adding) return;
    setAdding(true);
    try {
      await addMovieToDb({
        tmdb_id: media.id,
        imdb_id: media.imdb_id,
        media_type: mediaType as 'movie' | 'tv',
        title: media.title || media.name,
        poster: media.poster_path,
        backdrop: media.backdrop_path,
        year: (media.release_date || media.first_air_date) ? parseInt((media.release_date || media.first_air_date).split('-')[0]) : undefined,
        runtime: media.runtime || (media.episode_run_time?.[0] || 45),
        number_of_seasons: media.number_of_seasons || 1,
        number_of_episodes: media.number_of_episodes || 1,
        genres: media.genres?.map((g: any) => g.name),
        rating: media.vote_average,
        overview: media.overview,
      });
      await addToWatchlist(coupleId, media.id, 'him', mediaType as 'movie' | 'tv');
      setAdded(true);
      setOnWatchlist(true);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to add to watchlist. Please check your Supabase environment variables on Vercel.');
    } finally {
      setAdding(false);
    }
  };

  const director = media?.credits?.crew?.find((c: any) => c.job === 'Director');
  const cast = media?.credits?.cast?.slice(0, 12) || [];
  const similar = media?.similar?.results?.slice(0, 6) || [];
  const isTV = mediaType === 'tv';

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-full py-32">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!media || media.error) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <p className="text-5xl mb-4">🚫</p>
          <h2 className="text-xl font-bold text-white mb-2">Title Not Found</h2>
          <button onClick={() => router.back()} className="text-primary text-sm hover:underline">
            Go back
          </button>
        </div>
      </AppLayout>
    );
  }

  const title = media.title || media.name;
  const releaseYear = (media.release_date || media.first_air_date) ? (media.release_date || media.first_air_date).split('-')[0] : '';

  return (
    <AppLayout>
      <div className="relative min-h-full pb-16">
        {/* Backdrop Banner */}
        <div className="relative h-[450px] w-full overflow-hidden">
          {media.backdrop_path ? (
            <Image
              src={getBackdropUrl(media.backdrop_path)}
              alt={title}
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-dark-card to-dark" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-dark via-dark/50 to-transparent" />

          {/* Back button */}
          <button
            onClick={() => router.back()}
            className="absolute top-6 left-6 z-20 flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 text-white text-xs font-semibold hover:border-primary/40 transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        </div>

        {/* Content Overlay */}
        <div className="max-w-6xl mx-auto px-6 -mt-64 relative z-10">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Poster */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-56 md:w-72 poster-aspect relative rounded-3xl overflow-hidden shadow-card border border-white/15 flex-shrink-0 bg-dark-card"
            >
              {media.poster_path ? (
                <Image src={getPosterUrl(media.poster_path)} alt={title} fill className="object-cover" sizes="300px" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  {isTV ? <Tv className="w-16 h-16 text-text-muted" /> : <Film className="w-16 h-16 text-text-muted" />}
                </div>
              )}
              <div className="absolute top-4 right-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md border ${
                  isTV ? 'bg-purple-500/30 text-purple-300 border-purple-500/40' : 'bg-pink-500/30 text-pink-300 border-pink-500/40'
                }`}>
                  {isTV ? '📺 TV Series' : '🎬 Movie'}
                </span>
              </div>
            </motion.div>

            {/* Media Details */}
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex-1">
              <h1 className="text-4xl md:text-5xl font-serif font-extrabold text-white leading-tight mb-3">{title}</h1>

              {media.tagline && (
                <p className="text-text-secondary italic text-base mb-4">&ldquo;{media.tagline}&rdquo;</p>
              )}

              {/* Stats Bar */}
              <div className="flex items-center gap-4 flex-wrap mb-6 text-sm">
                {media.vote_average > 0 && (
                  <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-accent/15 border border-accent/30 text-accent font-bold">
                    <Star className="w-4 h-4 fill-accent text-accent" />
                    <span>{media.vote_average.toFixed(1)}</span>
                    <span className="text-text-muted font-normal text-xs">/10</span>
                  </div>
                )}
                {releaseYear && (
                  <span className="text-text-secondary flex items-center gap-1.5 glass px-3 py-1.5 rounded-full border border-white/10">
                    <Calendar className="w-4 h-4 text-primary" /> {releaseYear}
                  </span>
                )}
                {isTV ? (
                  media.number_of_seasons && (
                    <span className="text-text-secondary flex items-center gap-1.5 glass px-3 py-1.5 rounded-full border border-white/10">
                      <Tv className="w-4 h-4 text-purple-400" /> {media.number_of_seasons} {media.number_of_seasons === 1 ? 'Season' : 'Seasons'} ({media.number_of_episodes || 0} Episodes)
                    </span>
                  )
                ) : (
                  media.runtime && (
                    <span className="text-text-secondary flex items-center gap-1.5 glass px-3 py-1.5 rounded-full border border-white/10">
                      <Clock className="w-4 h-4 text-primary" /> {Math.floor(media.runtime / 60)}h {media.runtime % 60}m
                    </span>
                  )
                )}
              </div>

              {/* Genres */}
              {media.genres && (
                <div className="flex gap-2 flex-wrap mb-6">
                  {media.genres.map((g: any) => (
                    <span key={g.id} className="px-3 py-1 rounded-full text-xs font-semibold bg-secondary/15 text-secondary-light border border-secondary/30">
                      {g.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Overview */}
              <p className="text-text-secondary text-base leading-relaxed mb-8 max-w-3xl">{media.overview}</p>

              {/* Action Buttons */}
              <div className="flex items-center gap-4 flex-wrap mb-10">
                {trailerKey && (
                  <button
                    onClick={() => setShowTrailer(true)}
                    className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-romantic text-white font-bold text-sm shadow-glow-pink hover:scale-105 transition-all"
                  >
                    <Play className="w-4 h-4 fill-white" /> Watch Trailer
                  </button>
                )}

                {coupleId && (
                  <button
                    onClick={handleAddToWatchlist}
                    disabled={adding || onWatchlist}
                    className={`flex items-center gap-2 px-7 py-3.5 rounded-full font-bold text-sm transition-all ${
                      onWatchlist
                        ? 'bg-green-500/20 text-green-300 border border-green-500/40'
                        : 'glass border border-white/15 text-white hover:border-primary/40 hover:bg-white/5'
                    }`}
                  >
                    {adding ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : onWatchlist ? (
                      '✓ On Your Watchlist'
                    ) : (
                      <><Plus className="w-4 h-4 text-primary" /> Add to Couple Watchlist</>
                    )}
                  </button>
                )}

                {media.imdb_id && (
                  <a
                    href={`https://www.imdb.com/title/${media.imdb_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-4 py-3.5 rounded-full glass border border-white/10 text-text-muted hover:text-white text-xs transition-all"
                  >
                    IMDb <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {director && (
                <p className="text-sm text-text-muted mb-6">
                  Directed by <span className="text-white font-semibold">{director.name}</span>
                </p>
              )}
            </motion.div>
          </div>

          {/* Cast */}
          {cast.length > 0 && (
            <div className="mt-16">
              <h2 className="text-xl font-serif font-bold text-white mb-6 flex items-center gap-2">
                <span>🎭</span> Top Cast
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {cast.map((member: any) => (
                  <div key={member.id} className="glass-card p-3 rounded-2xl text-center border border-white/5">
                    <div className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-2 relative bg-dark-card">
                      {member.profile_path ? (
                        <Image src={getPosterUrl(member.profile_path, 'w185')} alt={member.name} fill className="object-cover" sizes="64px" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-text-muted text-xs">No Photo</div>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-white truncate">{member.name}</p>
                    <p className="text-[10px] text-text-muted truncate mt-0.5">{member.character}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TV Seasons Section */}
          {isTV && media.seasons && media.seasons.length > 0 && (
            <div className="mt-16">
              <h2 className="text-xl font-serif font-bold text-white mb-6 flex items-center gap-2">
                <Tv className="w-5 h-5 text-purple-400" /> Seasons &amp; Episodes
              </h2>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                {media.seasons.map((season: any) => (
                  <div key={season.id} className="glass-card p-4 rounded-2xl flex items-center gap-4 border border-white/5">
                    <div className="w-16 h-24 relative rounded-xl overflow-hidden bg-dark-card flex-shrink-0">
                      {season.poster_path ? (
                        <Image src={getPosterUrl(season.poster_path, 'w185')} alt={season.name} fill className="object-cover" sizes="64px" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-text-muted text-xs">No Poster</div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-sm">{season.name}</h3>
                      <p className="text-xs text-primary font-medium mt-0.5">{season.episode_count} Episodes</p>
                      {season.air_date && <p className="text-[10px] text-text-muted mt-1">{season.air_date.split('-')[0]}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Similar Recommendations */}
          {similar.length > 0 && (
            <div className="mt-16">
              <h2 className="text-xl font-serif font-bold text-white mb-6">You Might Also Like Together</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                {similar.map((s: any) => (
                  <motion.div key={s.id} whileHover={{ y: -4, scale: 1.04 }}>
                    <Link href={`/movie/${s.id}?type=${isTV ? 'tv' : 'movie'}`}>
                      <div className="poster-aspect rounded-2xl overflow-hidden bg-dark-card relative glass-card border border-white/10">
                        {s.poster_path ? (
                          <Image src={getPosterUrl(s.poster_path)} alt={s.title || s.name} fill className="object-cover" sizes="150px" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-text-muted text-xs">No Image</div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-dark to-transparent opacity-80" />
                        <p className="absolute bottom-2 left-2 right-2 text-xs font-semibold text-white truncate">{s.title || s.name}</p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Trailer Modal */}
        <AnimatePresence>
          {showTrailer && trailerKey && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-dark/90 backdrop-blur-xl flex items-center justify-center p-4"
              onClick={() => setShowTrailer(false)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                className="relative w-full max-w-4xl aspect-video rounded-3xl overflow-hidden glass-card shadow-card border border-white/20"
                onClick={e => e.stopPropagation()}
              >
                <button
                  onClick={() => setShowTrailer(false)}
                  className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-dark/80 text-white flex items-center justify-center border border-white/20 hover:bg-primary transition-all"
                >
                  ✕
                </button>
                <iframe
                  src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                  title="Trailer"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}

export default function MovieDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <AppLayout>
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        </AppLayout>
      }
    >
      <MediaDetailContent params={params} />
    </Suspense>
  );
}
