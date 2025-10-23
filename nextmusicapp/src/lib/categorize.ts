import { Song } from './types';

// Predefined categories for simple categorization
const predefinedCategories: { [key: string]: string[] } = {
  Rock: ['rock', 'metal', 'punk', 'alternative'],
  Pop: ['pop', 'dance', 'electronic'],
  Jazz: ['jazz', 'blues', 'swing'],
  Classical: ['classical', 'orchestral', 'symphony'],
  HipHop: ['hip hop', 'rap', 'r&b'],
  Country: ['country', 'folk', 'bluegrass'],
  Other: [],
};

// Mood-based keywords for mood categorization
const moodKeywords: { [key: string]: string[] } = {
  Energetic: ['energetic', 'upbeat', 'dance', 'party', 'high energy', 'fast', 'rock', 'electronic'],
  Relaxed: ['relaxed', 'chill', 'calm', 'soft', 'acoustic', 'ambient', 'jazz', 'classical'],
  Sad: ['sad', 'melancholy', 'emotional', 'heartbreak', 'blue', 'depressed', 'slow'],
  Happy: ['happy', 'joyful', 'cheerful', 'fun', 'positive', 'uplifting', 'pop'],
  Angry: ['angry', 'aggressive', 'intense', 'heavy', 'metal', 'punk', 'rage'],
  Romantic: ['romantic', 'love', 'sweet', 'tender', 'ballad', 'slow'],
};

// Function to categorize a song based on artist, album, or title keywords
export function categorizeSong(song: Song): string {
  const text = `${song.title} ${song.artist} ${song.album || ''}`.toLowerCase();

  for (const [category, keywords] of Object.entries(predefinedCategories)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      return category;
    }
  }

  return 'Other';
}

// Function to get all unique categories from a list of songs
export function getCategories(songs: Song[]): string[] {
  const categories = new Set<string>();
  songs.forEach(song => {
    if (song.category) {
      categories.add(song.category);
    }
  });
  return Array.from(categories).sort();
}

// Function to filter songs by category
export function filterSongsByCategory(songs: Song[], category: string): Song[] {
  return songs.filter(song => song.category === category);
}

// Function to categorize a song by mood based on keywords
export function categorizeSongByMood(song: Song): string {
  const text = `${song.title} ${song.artist} ${song.album || ''}`.toLowerCase();

  for (const [mood, keywords] of Object.entries(moodKeywords)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      return mood;
    }
  }

  return 'Neutral';
}

// Function to get all unique moods from a list of songs
export function getMoods(songs: Song[]): string[] {
  const moods = new Set<string>();
  songs.forEach(song => {
    const mood = categorizeSongByMood(song);
    moods.add(mood);
  });
  return Array.from(moods).sort();
}

// Function to filter songs by mood
export function filterSongsByMood(songs: Song[], mood: string): Song[] {
  return songs.filter(song => categorizeSongByMood(song) === mood);
}
