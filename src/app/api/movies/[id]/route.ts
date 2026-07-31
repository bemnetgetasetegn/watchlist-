import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'movie';
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ error: 'TMDB API key not configured' }, { status: 500 });
  }

  const endpoint = type === 'tv' ? 'tv' : 'movie';

  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/${endpoint}/${id}?api_key=${apiKey}&append_to_response=credits,videos,similar`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return NextResponse.json({ error: 'Media not found' }, { status: 404 });
    const data = await res.json();
    return NextResponse.json({
      ...data,
      media_type: type,
      title: data.title || data.name,
      release_date: data.release_date || data.first_air_date,
      runtime: data.runtime || (data.episode_run_time?.[0] || 45),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch media details' }, { status: 500 });
  }
}
