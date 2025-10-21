import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const playlistId = process.env.YOUTUBE_PLAYLIST_ID;

  console.log('API Key:', apiKey ? 'Present' : 'Missing');
  console.log('Playlist ID:', playlistId);

  if (!apiKey || !playlistId) {
    return NextResponse.json({ error: 'Missing API key or playlist ID' }, { status: 500 });
  }

  try {
    const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=20&key=${apiKey}`;
    console.log('Fetching URL:', url);
    
    const res = await fetch(url);
    const data = await res.json();
    
    console.log('Response status:', res.status);
    console.log('Response data:', JSON.stringify(data, null, 2));

    if (!res.ok) {
      return NextResponse.json({ error: data.error?.message || 'Failed to fetch from YouTube' }, { status: res.status });
    }

    if (!data.items) {
      return NextResponse.json({ error: 'No videos found in playlist' }, { status: 404 });
    }

    const videos = data.items.map((item: any) => ({
      id: item.snippet.resourceId.videoId,
      title: item.snippet.title,
      thumbnail: item.snippet.thumbnails.medium.url,
      artist: item.snippet.videoOwnerChannelTitle,
      url: `https://www.youtube.com/watch?v=${item.snippet.resourceId.videoId}`,
      channel: item.snippet.videoOwnerChannelTitle,
    }));

    console.log('Processed videos:', videos.length);
    return NextResponse.json(videos);
  } catch (error) {
    console.error('Error fetching jams:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
