import { Song } from './types';

// MusicBrainz API base URL
const MUSICBRAINZ_API_BASE = 'https://musicbrainz.org/ws/2';

// Function to fetch metadata from MusicBrainz
export async function fetchSongMetadata(title: string, artist: string): Promise<Partial<Song>> {
  try {
    // Search for recordings (songs) by artist and title
    const searchQuery = `recording:"${title}" AND artist:"${artist}"`;
    const searchUrl = `${MUSICBRAINZ_API_BASE}/recording?query=${encodeURIComponent(searchQuery)}&fmt=json&limit=1`;

    const response = await fetch(searchUrl);
    if (!response.ok) {
      throw new Error(`MusicBrainz API error: ${response.status}`);
    }

    const data = await response.json();
    if (data.recordings && data.recordings.length > 0) {
      const recording = data.recordings[0];

      // Extract metadata
      const metadata: Partial<Song> = {};

      // Get release date from first release
      if (recording.releases && recording.releases.length > 0) {
        const release = recording.releases[0];
        if (release.date) {
          metadata.year = new Date(release.date).getFullYear();
          metadata.fetchedMetadata = {
            ...metadata.fetchedMetadata,
            releaseDate: release.date,
          };
        }
        // Get album from release
        if (release.title && !metadata.album) {
          metadata.album = release.title;
        }
      }

      // Get genres/tags
      if (recording.tags && recording.tags.length > 0) {
        const genres = recording.tags.map((tag: { name: string }) => tag.name);
        metadata.tags = genres;
        metadata.fetchedMetadata = {
          ...metadata.fetchedMetadata,
          genres,
        };
      }

      // Note: MusicBrainz doesn't provide lyrics or cover art directly
      // For cover art, we could use Cover Art Archive API
      // For lyrics, we'd need a different API like Genius or Musixmatch

      return metadata;
    }

    return {}; // No metadata found
  } catch (error) {
    console.error('Error fetching metadata from MusicBrainz:', error);
    return {};
  }
}

// Function to enrich a song with fetched metadata
export async function enrichSongWithMetadata(song: Song): Promise<Song> {
  const fetchedData = await fetchSongMetadata(song.title, song.artist);
  return {
    ...song,
    ...fetchedData,
  };
}

// Function to enrich multiple songs
export async function enrichSongsWithMetadata(songs: Song[]): Promise<Song[]> {
  const enrichedSongs = await Promise.all(
    songs.map(song => enrichSongWithMetadata(song))
  );
  return enrichedSongs;
}
