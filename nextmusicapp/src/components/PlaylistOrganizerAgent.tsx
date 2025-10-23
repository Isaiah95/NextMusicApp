'use client';

import { useState } from 'react';
import { Song, Playlist } from '@/lib/types';
import { categorizeSong, getCategories, getMoods, filterSongsByMood } from '@/lib/categorize';

interface Suggestion {
  id: string;
  type: 'create_playlist' | 'sort_playlist' | 'optimize_playlist';
  title: string;
  description: string;
  action: () => void;
}

interface PlaylistOrganizerAgentProps {
  songs: Song[];
  onCreatePlaylist: (playlist: Playlist) => void;
  onUpdateSongs: (songs: Song[]) => void;
}

export default function PlaylistOrganizerAgent({ songs, onCreatePlaylist, onUpdateSongs }: PlaylistOrganizerAgentProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [playlistType, setPlaylistType] = useState<string>('');

  const analyzeAndSuggest = () => {
    setIsAnalyzing(true);
    const newSuggestions: Suggestion[] = [];
    const categories = getCategories(songs);

    // Suggestion 1: Create playlist for uncategorized songs
    const uncategorizedSongs = songs.filter(song => !song.category);
    if (uncategorizedSongs.length > 0) {
      newSuggestions.push({
        id: 'uncategorized_playlist',
        type: 'create_playlist',
        title: 'Create Playlist for Uncategorised Songs',
        description: `Found ${uncategorizedSongs.length} songs without categories. Create a playlist to organize them.`,
        action: () => {
          const categorizedSongs = uncategorizedSongs.map(song => ({
            ...song,
            category: categorizeSong(song),
          }));
          const playlist: Playlist = {
            id: Date.now().toString(),
            name: 'Uncategorized Songs',
            songs: categorizedSongs,
          };
          onCreatePlaylist(playlist);
          // Update the songs with categories
          const updatedSongs = songs.map(song =>
            song.category ? song : { ...song, category: categorizeSong(song) }
          );
          onUpdateSongs(updatedSongs);
          // Remove this suggestion
          setSuggestions(suggestions.filter(s => s.id !== 'uncategorized_playlist'));
        },
      });
    }

    // Suggestion 2: Sort playlist by artist
    const artists = [...new Set(songs.map(song => song.artist))];
    if (artists.length > 1) {
      newSuggestions.push({
        id: 'sort_by_artist',
        type: 'sort_playlist',
        title: 'Sort Playlist by Artist',
        description: 'Organize your playlist alphabetically by artist for easier navigation.',
        action: () => {
          const sortedSongs = [...songs].sort((a, b) => a.artist.localeCompare(b.artist));
          onUpdateSongs(sortedSongs);
          setSuggestions(suggestions.filter(s => s.id !== 'sort_by_artist'));
        },
      });
    }

    // Suggestion 3: Create playlists by genre if there are multiple genres
    if (categories.length > 1) {
      newSuggestions.push({
        id: 'genre_playlists',
        type: 'create_playlist',
        title: 'Create Genre-Based Playlists',
        description: `Create separate playlists for each genre (${categories.join(', ')}).`,
        action: () => {
          categories.forEach(category => {
            const genreSongs = songs.filter(song => song.category === category);
            if (genreSongs.length > 0) {
              const playlist: Playlist = {
                id: Date.now().toString() + Math.random(),
                name: `${category} Playlist`,
                songs: genreSongs,
              };
              onCreatePlaylist(playlist);
            }
          });
          setSuggestions(suggestions.filter(s => s.id !== 'genre_playlists'));
        },
      });
    }

    // Suggestion 3.5: Create playlist for specified type if input provided
    if (playlistType.trim()) {
      const typeSongs = songs.filter(song =>
        song.category?.toLowerCase().includes(playlistType.toLowerCase()) ||
        song.tags?.some(tag => tag.toLowerCase().includes(playlistType.toLowerCase())) ||
        song.title.toLowerCase().includes(playlistType.toLowerCase()) ||
        song.artist.toLowerCase().includes(playlistType.toLowerCase())
      );
      if (typeSongs.length > 0) {
        newSuggestions.push({
          id: 'type_playlist',
          type: 'create_playlist',
          title: `Create ${playlistType} Playlist`,
          description: `Create a playlist with ${typeSongs.length} songs matching "${playlistType}".`,
          action: () => {
            const playlist: Playlist = {
              id: Date.now().toString(),
              name: `${playlistType} Playlist`,
              songs: typeSongs,
            };
            onCreatePlaylist(playlist);
            setSuggestions(suggestions.filter(s => s.id !== 'type_playlist'));
          },
        });
      }
    }

    // Suggestion 4: Optimize playlist by removing duplicates
    const uniqueSongs = new Map<string, Song>();
    songs.forEach(song => {
      const key = `${song.title}-${song.artist}`;
      if (!uniqueSongs.has(key)) {
        uniqueSongs.set(key, song);
      }
    });
    const duplicates = songs.length - uniqueSongs.size;
    if (duplicates > 0) {
      newSuggestions.push({
        id: 'remove_duplicates',
        type: 'optimize_playlist',
        title: 'Remove Duplicate Songs',
        description: `Found ${duplicates} duplicate songs. Remove them to clean up your playlist.`,
        action: () => {
          const deduplicatedSongs = Array.from(uniqueSongs.values());
          onUpdateSongs(deduplicatedSongs);
          setSuggestions(suggestions.filter(s => s.id !== 'remove_duplicates'));
        },
      });
    }

    // Suggestion 5: Create mood-based playlists
    const moods = getMoods(songs);
    if (moods.length > 1) {
      newSuggestions.push({
        id: 'mood_playlists',
        type: 'create_playlist',
        title: 'Create Mood-Based Playlists',
        description: `Create playlists based on mood (${moods.join(', ')}) for different occasions.`,
        action: () => {
          moods.forEach(mood => {
            const moodSongs = filterSongsByMood(songs, mood);
            if (moodSongs.length > 0) {
              const playlist: Playlist = {
                id: Date.now().toString() + Math.random(),
                name: `${mood} Mood Playlist`,
                songs: moodSongs,
              };
              onCreatePlaylist(playlist);
            }
          });
          setSuggestions(suggestions.filter(s => s.id !== 'mood_playlists'));
        },
      });
    }

    // Suggestion 6: Sort playlist by title
    newSuggestions.push({
      id: 'sort_by_title',
      type: 'sort_playlist',
      title: 'Sort Playlist by Title',
      description: 'Organize your playlist alphabetically by song title.',
      action: () => {
        const sortedSongs = [...songs].sort((a, b) => a.title.localeCompare(b.title));
        onUpdateSongs(sortedSongs);
        setSuggestions(suggestions.filter(s => s.id !== 'sort_by_title'));
      },
    });

    // Suggestion 7: Sort playlist by duration (shortest first)
    newSuggestions.push({
      id: 'sort_by_duration_short',
      type: 'sort_playlist',
      title: 'Sort Playlist by Duration (Shortest First)',
      description: 'Sort songs from shortest to longest for quick listening sessions.',
      action: () => {
        const sortedSongs = [...songs].sort((a, b) => a.duration - b.duration);
        onUpdateSongs(sortedSongs);
        setSuggestions(suggestions.filter(s => s.id !== 'sort_by_duration_short'));
      },
    });

    // Suggestion 8: Sort playlist by duration (longest first)
    newSuggestions.push({
      id: 'sort_by_duration_long',
      type: 'sort_playlist',
      title: 'Sort Playlist by Duration (Longest First)',
      description: 'Sort songs from longest to shortest for extended listening.',
      action: () => {
        const sortedSongs = [...songs].sort((a, b) => b.duration - a.duration);
        onUpdateSongs(sortedSongs);
        setSuggestions(suggestions.filter(s => s.id !== 'sort_by_duration_long'));
      },
    });

    // Suggestion 9: Sort playlist by album
    const albums = [...new Set(songs.map(song => song.album).filter(Boolean))];
    if (albums.length > 1) {
      newSuggestions.push({
        id: 'sort_by_album',
        type: 'sort_playlist',
        title: 'Sort Playlist by Album',
        description: 'Organize your playlist alphabetically by album name.',
        action: () => {
          const sortedSongs = [...songs].sort((a, b) => (a.album || '').localeCompare(b.album || ''));
          onUpdateSongs(sortedSongs);
          setSuggestions(suggestions.filter(s => s.id !== 'sort_by_album'));
        },
      });
    }

    // Suggestion 10: Create playlist for the artist with the most songs (at least 3)
    const artistCounts = songs.reduce((acc, song) => {
      acc[song.artist] = (acc[song.artist] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const prolificArtists = Object.entries(artistCounts).filter(([, count]) => count >= 3);
    if (prolificArtists.length > 0) {
      const [topArtist, topCount] = prolificArtists.sort((a, b) => b[1] - a[1])[0];
      newSuggestions.push({
        id: 'artist_playlist',
        type: 'create_playlist',
        title: `Create Playlist for ${topArtist}`,
        description: `Create a playlist with ${topCount} songs by ${topArtist} (the artist with the most songs).`,
        action: () => {
          const artistSongs = songs.filter(song => song.artist === topArtist);
          const playlist: Playlist = {
            id: Date.now().toString() + Math.random(),
            name: `${topArtist} Collection`,
            songs: artistSongs,
          };
          onCreatePlaylist(playlist);
          setSuggestions(suggestions.filter(s => s.id !== 'artist_playlist'));
        },
      });
    }

    // Suggestion 11: Sort by play count (most played first)
    const hasPlayCounts = songs.some(song => song.playCount && song.playCount > 0);
    if (hasPlayCounts) {
      newSuggestions.push({
        id: 'sort_by_play_count',
        type: 'sort_playlist',
        title: 'Sort by Most Played',
        description: 'Sort songs by how often they have been played, most played first.',
        action: () => {
          const sortedSongs = [...songs].sort((a, b) => (b.playCount || 0) - (a.playCount || 0));
          onUpdateSongs(sortedSongs);
          setSuggestions(suggestions.filter(s => s.id !== 'sort_by_play_count'));
        },
      });
    }

    // Suggestion 12: Create playlist for most played songs
    if (hasPlayCounts) {
      const mostPlayedSongs = songs.filter(song => (song.playCount || 0) > 0).sort((a, b) => (b.playCount || 0) - (a.playCount || 0)).slice(0, 10);
      if (mostPlayedSongs.length >= 5) {
        newSuggestions.push({
          id: 'most_played_playlist',
          type: 'create_playlist',
          title: 'Create Most Played Playlist',
          description: `Create a playlist with your top ${mostPlayedSongs.length} most played songs.`,
          action: () => {
            const playlist: Playlist = {
              id: Date.now().toString(),
              name: 'Most Played',
              songs: mostPlayedSongs,
            };
            onCreatePlaylist(playlist);
            setSuggestions(suggestions.filter(s => s.id !== 'most_played_playlist'));
          },
        });
      }
    }

    // Suggestion 13: Create mixed-genre playlists
    if (categories.length > 2) {
      const genrePairs = [
        ['Rock', 'Pop'],
        ['Jazz', 'Classical'],
        ['Hip-Hop', 'Funk'],
        ['Rock', 'Jazz'],
        ['Pop', 'Classical'],
        ['Hip-Hop', 'Pop'],
      ];
      const availablePairs = genrePairs.filter(([genre1, genre2]) =>
        categories.includes(genre1) && categories.includes(genre2)
      );
      if (availablePairs.length > 0) {
        newSuggestions.push({
          id: 'mixed_genre_playlists',
          type: 'create_playlist',
          title: 'Create Mixed-Genre Playlists',
          description: `Create playlists combining songs from 'paired genres' (e.g., ${availablePairs.slice(0, 2).map(([g1, g2]) => `${g1} and ${g2}`).join(' or ')}).`,
          action: () => {
            availablePairs.forEach(([genre1, genre2]) => {
              const genre1Songs = songs.filter(song => song.category === genre1);
              const genre2Songs = songs.filter(song => song.category === genre2);
              const mixedSongs = [...genre1Songs, ...genre2Songs].sort(() => Math.random() - 0.5); // Shuffle
              if (mixedSongs.length > 0) {
                const playlist: Playlist = {
                  id: Date.now().toString() + Math.random(),
                  name: `${genre1} and ${genre2} Mix`,
                  songs: mixedSongs,
                };
                onCreatePlaylist(playlist);
              }
            });
            setSuggestions(suggestions.filter(s => s.id !== 'mixed_genre_playlists'));
          },
        });
      }
    }



    setSuggestions(newSuggestions);
    setIsAnalyzing(false);
  };

  const applySuggestion = (suggestion: Suggestion) => {
    suggestion.action();
  };

  return (
    <div className="bg-gray-800 p-4 rounded-lg text-white">
      <h3 className="text-lg font-medium mb-2">Playlist Organizer Agent</h3>
      <p className="text-sm text-gray-400 mb-4">
        AI-powered suggestions to help organize your music collection.
      </p>

      <div className="mb-4">
        <label htmlFor="playlistType" className="block text-sm font-medium mb-2">
          Playlist Type (e.g., Rock, Pop, Jazz):
        </label>
        <input
          id="playlistType"
          type="text"
          value={playlistType}
          onChange={(e) => setPlaylistType(e.target.value)}
          placeholder="Enter playlist type"
          className="w-full p-2 bg-gray-700 text-white rounded border border-gray-600 focus:border-purple-500 focus:outline-none"
        />
      </div>

      <button
        onClick={analyzeAndSuggest}
        disabled={isAnalyzing}
        className="w-full p-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 rounded transition-colors mb-4"
      >
        {isAnalyzing ? 'Analyzing...' : 'Analyze & Suggest'}
      </button>

      {suggestions.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium">Suggestions:</h4>
          {suggestions.map(suggestion => (
            <div key={suggestion.id} className="bg-gray-700 p-3 rounded">
              <h5 className="font-medium">{suggestion.title}</h5>
              <p className="text-sm text-gray-400 mb-2">{suggestion.description}</p>
              <button
                onClick={() => applySuggestion(suggestion)}
                className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-sm"
              >
                Apply
              </button>
            </div>
          ))}
        </div>
      )}

      {suggestions.length === 0 && !isAnalyzing && (
        <p className="text-gray-400 text-sm">Click "Analyze & Suggest" to get organization ideas.</p>
      )}
    </div>
  );
}
