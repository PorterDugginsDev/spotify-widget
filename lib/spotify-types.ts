/** Minimal types for Spotify Web API responses we use. */

export interface SpotifyPlaybackState {
  device: {
    id: string | null;
    name: string;
    type: string;
    volume_percent: number | null;
    is_active: boolean;
  };
  progress_ms: number | null;
  is_playing: boolean;
  item: SpotifyTrack | SpotifyEpisode | null;
  context: { type: string; uri: string } | null;
}

export interface SpotifyTrack {
  type: "track";
  id: string;
  name: string;
  duration_ms: number;
  artists: Array<{ name: string }>;
  album: { name: string; images: Array<{ url: string; width: number; height: number }> };
}

export interface SpotifyEpisode {
  type: "episode";
  id: string;
  name: string;
  duration_ms: number;
  show: { name: string };
  images: Array<{ url: string }>;
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  uri: string;
}

export interface SpotifyPlaylistsResponse {
  items: Array<SpotifyPlaylist & { tracks?: { total: number } }>;
}
