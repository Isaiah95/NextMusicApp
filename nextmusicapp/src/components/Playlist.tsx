'use client';

import { useState, useRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { Song } from '@/lib/types';
import SongItem from './SongItem';
import { parseBlob } from 'music-metadata-browser';

interface DirectoryInputAttributes extends InputHTMLAttributes<HTMLInputElement> {
  webkitdirectory: string;
}

const directoryInputAttributes: DirectoryInputAttributes = {
  webkitdirectory: '',
  multiple: true,
};

const AUDIO_FILE_EXTENSION = /\.(aac|aiff|alac|flac|m4a|mp3|oga|ogg|opus|wav|wma)$/i;

function fileToDataUrl(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

interface PlaylistProps {
  songs: Song[];
  currentSong: Song | null;
  onSongSelect: (song: Song) => void;
  onSongRemove: (songId: string) => void;
  onSongsAdd: (songs: Song[]) => void; // Add this prop to handle adding multiple songs
  onSongsClear: () => void;
}

export default function Playlist({ songs, currentSong, onSongSelect, onSongRemove, onSongsAdd, onSongsClear }: PlaylistProps) {
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [selectedFolderFiles, setSelectedFolderFiles] = useState<FileList | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [fileImportMessage, setFileImportMessage] = useState('');
  const [folderImportMessage, setFolderImportMessage] = useState('');
  const [isImportingFolder, setIsImportingFolder] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setSelectedFiles(files);
      setFileImportMessage('');
    }
  };

  const handleFolderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setSelectedFolderFiles(files);
      setFolderImportMessage('');
    }
  };

  const processFiles = async (files: FileList) => {
    const audioFiles = Array.from(files).filter(
      file => file.type.startsWith('audio/') || AUDIO_FILE_EXTENSION.test(file.name)
    );

    const newSongs: Song[] = [];

    for (const file of audioFiles) {
      const url = URL.createObjectURL(file);
      const audio = new Audio();
      const duration = await new Promise<number>((resolve, reject) => {
        audio.addEventListener('loadedmetadata', () => resolve(audio.duration), { once: true });
        audio.addEventListener('error', () => reject(new Error(`Could not read audio file "${file.name}".`)), { once: true });
        audio.src = url;
        audio.load();
      });

      // Parse metadata
      let title = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
      let artist = 'Unknown'; // Default artist
      let album: string | undefined;
      let coverArt: string | undefined;

      try {
        const metadata = await parseBlob(file);
        title = metadata.common.title || title;
        artist = metadata.common.artist || artist;
        album = metadata.common.album;

        // Extract cover art if available
        if (metadata.common.picture && metadata.common.picture.length > 0) {
          const picture = metadata.common.picture[0];
          const blob = new Blob([new Uint8Array(picture.data)], { type: picture.format });
          coverArt = URL.createObjectURL(blob);
        }
      } catch (error) {
        console.warn('Failed to parse metadata for', file.name, error);
      }

      const dataUrl = await fileToDataUrl(file);
      let coverArtDataUrl: string | undefined;

      if (coverArt) {
        // If coverArt is a blob URL, convert it to data URL
        const response = await fetch(coverArt);
        const blob = await response.blob();
        coverArtDataUrl = await fileToDataUrl(blob);
      }

      const newSong: Song = {
        id: Date.now().toString() + Math.random().toString(),
        title,
        artist,
        album,
        duration,
        url,
        dataUrl,
        coverArt,
        coverArtDataUrl,
      };

      newSongs.push(newSong);
    }

    return newSongs;
  };

  const addSongs = async () => {
    if (selectedFiles) {
      try {
        const newSongs = await processFiles(selectedFiles);
        // Filter out duplicates based on title, artist, and album
        const existingKeys = new Set(songs.map(song => `${song.title}-${song.artist}-${song.album || ''}`));
        const uniqueNewSongs = newSongs.filter(song => !existingKeys.has(`${song.title}-${song.artist}-${song.album || ''}`));
        onSongsAdd(uniqueNewSongs);

        setSelectedFiles(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } catch (error) {
        console.error('Failed to add selected songs:', error);
        setFileImportMessage(error instanceof Error ? error.message : 'Could not add the selected songs.');
      }
    }
  };

  const addFolderSongs = async () => {
    if (selectedFolderFiles?.length) {
      setIsImportingFolder(true);
      setFolderImportMessage('');
      try {
        const newSongs = await processFiles(selectedFolderFiles);
        if (newSongs.length === 0) {
          setFolderImportMessage('No audio files were found in the selected folder.');
          return;
        }

        // Filter out duplicates based on title, artist, and album
        const existingKeys = new Set(songs.map(song => `${song.title}-${song.artist}-${song.album || ''}`));
        const uniqueNewSongs = newSongs.filter(song => !existingKeys.has(`${song.title}-${song.artist}-${song.album || ''}`));
        onSongsAdd(uniqueNewSongs);
        setFolderImportMessage(`Added ${uniqueNewSongs.length} song${uniqueNewSongs.length === 1 ? '' : 's'}.`);

        setSelectedFolderFiles(null);
        if (folderInputRef.current) {
          folderInputRef.current.value = '';
        }
      } catch (error) {
        console.error('Failed to add songs from folder:', error);
        setFolderImportMessage(error instanceof Error ? error.message : 'Could not add songs from this folder.');
      } finally {
        setIsImportingFolder(false);
      }
    }
  };

  const filteredSongs = songs.filter(song =>
    song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    song.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="theme-panel p-4 rounded-lg">
      <h2 className="text-xl font-semibold mb-4">Playlist ({songs.length} songs)</h2>

      <input
        type="text"
        placeholder="Search songs..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full p-2 mb-4 theme-field rounded"
      />

      <div className="space-y-2 mb-4 max-h-96 overflow-y-auto playlist-scroll">
        {filteredSongs.map((song) => (
          <SongItem
            key={song.id}
            song={song}
            isCurrent={currentSong?.id === song.id}
            onSelect={onSongSelect}
            onRemove={onSongRemove}
          />
        ))}
      </div>

      <div className="border-t border-current/20 pt-4">
        <div className="mb-4">
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to clear all songs? This action cannot be undone.')) {
                onSongsClear();
              }
            }}
            className="w-full p-2 bg-red-600 hover:bg-red-700 rounded transition-colors"
          >
            Clear All Songs
          </button>
        </div>

        <h3 className="text-lg font-medium mb-2">Add Songs</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Upload Individual Files</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              multiple
              onChange={handleFilesChange}
              className="w-full p-2 theme-field rounded"
            />
            {selectedFiles && <p className="text-sm theme-muted">Selected {selectedFiles.length} files</p>}
            <button
              onClick={addSongs}
              className="w-full p-2 mt-2 theme-accent rounded transition-colors"
            >
              Add Selected Songs
            </button>
            {fileImportMessage && <p className="text-sm theme-muted mt-2" role="status">{fileImportMessage}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Upload Entire Folder</label>
            <input
              ref={folderInputRef}
              type="file"
              {...directoryInputAttributes}
              onChange={handleFolderChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => folderInputRef.current?.click()}
              className="w-full p-2 theme-field rounded"
            >
              Choose Music Folder
            </button>
            {selectedFolderFiles && <p className="text-sm theme-muted mt-2">Selected {selectedFolderFiles.length} files from folder</p>}
            <button
              onClick={addFolderSongs}
              disabled={!selectedFolderFiles?.length || isImportingFolder}
              className="w-full p-2 mt-2 theme-accent rounded transition-colors"
            >
              {isImportingFolder ? 'Adding Songs...' : 'Add All Music from Folder'}
            </button>
            {folderImportMessage && <p className="text-sm theme-muted mt-2" role="status">{folderImportMessage}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
