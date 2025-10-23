export interface Song {
  id: string;
  title: string;
  artist: string;
  album?: string;
  category?: string; // e.g., genre like 'Rock', 'Pop', 'Jazz'
  duration: number; // in seconds
  url: string; // URL to the audio file (object URL for local files)
  dataUrl: string; // Base64 data URL for the audio file
  coverArt?: string; // URL to the cover art image (blob URL for local files)
  coverArtDataUrl?: string; // Base64 data URL for cover art
  playCount?: number; // Number of times the song has been played
  year?: number; // Release year
  lyrics?: string; // Song lyrics
  tags?: string[]; // Additional genres or tags
  // Additional metadata from online sources
  fetchedMetadata?: {
    releaseDate?: string;
    genres?: string[];
    coverArtUrl?: string;
    lyricsUrl?: string;
  };
}

export interface Playlist {
  id: string;
  name: string;
  songs: Song[];
}
