# TODO: Implement Folder Upload Feature for All Music

## Steps to Complete

- [x] Add folder upload section to Playlist.tsx UI (include label and button for folder selection).
- [x] Implement folder selection logic using `webkitdirectory` attribute in the input.
- [x] Process selected folder files: filter for audio files, parse metadata, convert to data URLs, and prepare Song objects.
- [x] Integrate folder-uploaded songs into the existing `onSongsAdd` handler.
- [ ] Test the folder upload functionality to ensure all audio files are processed and added correctly, and verify metadata extraction and storage.

# TODO: Add Option to Remove All Songs

## Steps to Complete

- [x] Update page.tsx to add handleSongsClear function that clears the songs array and resets currentSong to null, and pass onSongsClear prop to Playlist component.
- [x] Update Playlist.tsx to accept onSongsClear prop and add a "Clear All Songs" button in the UI near the add songs section.
- [ ] Test the clear all songs functionality to ensure all songs are removed and the current song is reset.
