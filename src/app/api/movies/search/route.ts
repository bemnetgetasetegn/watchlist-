import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const page = searchParams.get('page') || '1';
  const genre = searchParams.get('genre') || '';
  const year = searchParams.get('year') || '';
  const person = searchParams.get('person') || '';
  const type = searchParams.get('type') || 'all'; // 'all' | 'movie' | 'tv'

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'TMDB API key not configured' }, { status: 500 });
  }

  let url: string;

  if (person) {
    const personRes = await fetch(
      `https://api.themoviedb.org/3/search/person?api_key=${apiKey}&query=${encodeURIComponent(person)}`
    );
    const personData = await personRes.json();
    if (!personData.results?.length) return NextResponse.json({ results: [] });
    const personId = personData.results[0].id;
    const discoverEndpoint = type === 'tv' ? 'discover/tv' : 'discover/movie';
    url = `https://api.themoviedb.org/3/${discoverEndpoint}?api_key=${apiKey}&with_people=${personId}&sort_by=popularity.desc&page=${page}`;
  } else if (genre) {
    const discoverEndpoint = type === 'tv' ? 'discover/tv' : 'discover/movie';
    const yearParam = type === 'tv' ? `&first_air_date_year=${year}` : `&primary_release_year=${year}`;
    url = `https://api.themoviedb.org/3/${discoverEndpoint}?api_key=${apiKey}&with_genres=${genre}&sort_by=popularity.desc&page=${page}${year ? yearParam : ''}`;
  } else if (year && !q) {
    const discoverEndpoint = type === 'tv' ? 'discover/tv' : 'discover/movie';
    const yearParam = type === 'tv' ? `first_air_date_year=${year}` : `primary_release_year=${year}`;
    url = `https://api.themoviedb.org/3/${discoverEndpoint}?api_key=${apiKey}&${yearParam}&sort_by=popularity.desc&page=${page}`;
  } else if (q) {
    if (type === 'movie') {
      url = `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${encodeURIComponent(q)}&page=${page}${year ? `&year=${year}` : ''}&include_adult=false`;
    } else if (type === 'tv') {
      url = `https://api.themoviedb.org/3/search/tv?api_key=${apiKey}&query=${encodeURIComponent(q)}&page=${page}${year ? `&first_air_date_year=${year}` : ''}&include_adult=false`;
    } else {
      url = `https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&query=${encodeURIComponent(q)}&page=${page}&include_adult=false`;
    }
  } else {
    if (type === 'movie') {
      url = `https://api.themoviedb.org/3/trending/movie/week?api_key=${apiKey}&page=${page}`;
    } else if (type === 'tv') {
      url = `https://api.themoviedb.org/3/trending/tv/week?api_key=${apiKey}&page=${page}`;
    } else {
      url = `https://api.themoviedb.org/3/trending/all/week?api_key=${apiKey}&page=${page}`;
    }
  }

  try {
    const res = await fetch(url, { next: { revalidate: 300 } });
    const data = await res.json();

    const normalizedResults = (data.results || [])
      .filter((item: any) => !item.media_type || item.media_type === 'movie' || item.media_type === 'tv')
      .map((item: any) => ({
        ...item,
        media_type: item.media_type || (type === 'all' ? (item.title ? 'movie' : 'tv') : type),
        title: item.title || item.name,
        release_date: item.release_date || item.first_air_date,
      }));

    return NextResponse.json({
      ...data,
      results: normalizedResults,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch media' }, { status: 500 });
  }
}
