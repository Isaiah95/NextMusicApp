import { Song } from './types';
import { enrichSongsWithMetadata } from './metadataFetcher';

// Function to get enriched sample songs with fetched metadata
export async function getEnrichedSampleSongs(): Promise<Song[]> {
  const enrichedSongs = await enrichSongsWithMetadata(sampleSongs);
  return enrichedSongs;
}

export const sampleSongs: Song[] = [
  {
    id: '1',
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    album: 'A Night at the Opera',
    category: 'Rock',
    duration: 355, // 5:55 minutes
    url: 'https://example.com/bohemian-rhapsody.mp3',
    dataUrl: 'https://example.com/bohemian-rhapsody.mp3',
  },
  {
    id: '2',
    title: 'Shape of You',
    artist: 'Ed Sheeran',
    album: '÷ (Divide)',
    category: 'Pop',
    duration: 233, // 3:53 minutes
    url: 'https://example.com/shape-of-you.mp3',
    dataUrl: 'https://example.com/shape-of-you.mp3',
  },
  {
    id: '3',
    title: 'Take Five',
    artist: 'Dave Brubeck',
    album: 'Time Out',
    category: 'Jazz',
    duration: 324, // 5:24 minutes
    url: 'https://example.com/take-five.mp3',
    dataUrl: 'https://example.com/take-five.mp3',
  },
  {
    id: '4',
    title: 'Lose Yourself',
    artist: 'Eminem',
    album: '8 Mile Soundtrack',
    category: 'Hip-Hop',
    duration: 326, // 5:26 minutes
    url: 'https://example.com/lose-yourself.mp3',
    dataUrl: 'https://example.com/lose-yourself.mp3',
  },
  {
    id: '5',
    title: 'Moonlight Sonata',
    artist: 'Ludwig van Beethoven',
    album: 'Piano Sonatas',
    category: 'Classical',
    duration: 420, // 7:00 minutes
    url: 'https://example.com/moonlight-sonata.mp3',
    dataUrl: 'https://example.com/moonlight-sonata.mp3',
  },
  {
    id: '6',
    title: 'Billie Jean',
    artist: 'Michael Jackson',
    album: 'Thriller',
    category: 'Pop',
    duration: 294, // 4:54 minutes
    url: 'https://example.com/billie-jean.mp3',
    dataUrl: 'https://example.com/billie-jean.mp3',
  },
  {
    id: '7',
    title: 'Stairway to Heaven',
    artist: 'Led Zeppelin',
    album: 'Led Zeppelin IV',
    category: 'Rock',
    duration: 482, // 8:02 minutes
    url: 'https://example.com/stairway-to-heaven.mp3',
    dataUrl: 'https://example.com/stairway-to-heaven.mp3',
  },
  {
    id: '8',
    title: 'What a Wonderful World',
    artist: 'Louis Armstrong',
    album: 'What a Wonderful World',
    category: 'Jazz',
    duration: 139, // 2:19 minutes
    url: 'https://example.com/what-a-wonderful-world.mp3',
    dataUrl: 'https://example.com/what-a-wonderful-world.mp3',
  },
  {
    id: '9',
    title: 'Uptown Funk',
    artist: 'Mark Ronson ft. Bruno Mars',
    album: 'Uptown Special',
    category: 'Funk',
    duration: 270, // 4:30 minutes
    url: 'https://example.com/uptown-funk.mp3',
    dataUrl: 'https://example.com/uptown-funk.mp3',
  },
  {
    id: '10',
    title: 'The Message',
    artist: 'Grandmaster Flash and the Furious Five',
    album: 'The Message',
    category: 'Hip-Hop',
    duration: 434, // 7:14 minutes
    url: 'https://example.com/the-message.mp3',
    dataUrl: 'https://example.com/the-message.mp3',
  },
  {
    id: '11',
    title: 'Für Elise',
    artist: 'Ludwig van Beethoven',
    album: 'Piano Pieces',
    category: 'Classical',
    duration: 153, // 2:33 minutes
    url: 'https://example.com/fur-elise.mp3',
    dataUrl: 'https://example.com/fur-elise.mp3',
  },
  {
    id: '12',
    title: 'Hotel California',
    artist: 'Eagles',
    album: 'Hotel California',
    category: 'Rock',
    duration: 391, // 6:31 minutes
    url: 'https://example.com/hotel-california.mp3',
    dataUrl: 'https://example.com/hotel-california.mp3',
  },
];
