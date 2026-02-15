"use client";

import { useState, useCallback, useEffect } from "react";

// Types matching API / Spotify responses
interface PlaybackState {
  device: { name: string; volume_percent: number | null };
  progress_ms: number | null;
  is_playing: boolean;
  item: {
    type: string;
    id: string;
    name: string;
    duration_ms: number;
    artists?: Array<{ name: string }>;
    show?: { name: string };
    album?: { images: Array<{ url: string }> };
    images?: Array<{ url: string }>;
  } | null;
  context: { type: string; uri: string } | null;
}

interface Playlist { id: string; name: string; uri: string }

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toString().padStart(2, "0")}`;
}

export default function SpotifyWidget() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const [playback, setPlayback] = useState<PlaybackState | null>(null);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [progressMs, setProgressMs] = useState(0);

  const fetchAuthStatus = useCallback(async () => {
    const res = await fetch("/api/auth/status");
    const data = await res.json();
    setLoggedIn(data.loggedIn === true);
  }, []);

  const fetchPlayback = useCallback(async () => {
    const res = await fetch("/api/player");
    if (res.status === 401) {
      setLoggedIn(false);
      return;
    }
    if (!res.ok) {
      setError("Could not load playback");
      return;
    }
    const data = await res.json();
    setError(null);
    setPlayback(data);
    if (data?.progress_ms != null) setProgressMs(data.progress_ms);
  }, []);

  const fetchPlaylists = useCallback(async () => {
    const res = await fetch("/api/playlists");
    if (res.status === 401) return;
    if (!res.ok) return;
    const data = await res.json();
    setPlaylists(Array.isArray(data) ? data : []);
  }, []);

  useEffect(() => {
    fetchAuthStatus();
  }, [fetchAuthStatus]);

  useEffect(() => {
    if (!loggedIn) return;
    fetchPlayback();
    fetchPlaylists();
    const interval = setInterval(fetchPlayback, 3000);
    return () => clearInterval(interval);
  }, [loggedIn, fetchPlayback, fetchPlaylists]);

  // Local progress tick when playing (mirror stays in sync on next poll)
  useEffect(() => {
    if (!playback?.is_playing || !playback?.item) return;
    const step = 1000;
    const id = setInterval(() => {
      setProgressMs((prev) => {
        const next = prev + step;
        return next >= playback.item!.duration_ms ? 0 : next;
      });
    }, step);
    return () => clearInterval(id);
  }, [playback?.is_playing, playback?.item?.duration_ms]);

  useEffect(() => {
    if (playback?.progress_ms != null && !playback?.is_playing) setProgressMs(playback.progress_ms);
  }, [playback?.progress_ms, playback?.is_playing]);

  const playPause = useCallback(async () => {
    if (!playback) return;
    const url = playback.is_playing ? "/api/player/pause" : "/api/player/play";
    const res = await fetch(url, { method: "POST" });
    if (res.ok) {
      setPlayback((p) => (p ? { ...p, is_playing: !p.is_playing } : null));
    }
  }, [playback]);

  const previous = useCallback(async () => {
    await fetch("/api/player/previous", { method: "POST" });
    await fetchPlayback();
  }, [fetchPlayback]);

  const next = useCallback(async () => {
    await fetch("/api/player/next", { method: "POST" });
    await fetchPlayback();
  }, [fetchPlayback]);

  const setVolume = useCallback(async (volumePercent: number) => {
    const res = await fetch("/api/player/volume", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ volume_percent: volumePercent }),
    });
    if (res.ok) setPlayback((p) => (p?.device ? { ...p, device: { ...p.device, volume_percent: volumePercent } } : p));
  }, []);

  const playPlaylist = useCallback(
    async (playlistUri: string) => {
      await fetch("/api/player/play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ context_uri: playlistUri }),
      });
      await fetchPlayback();
    },
    [fetchPlayback]
  );

  if (loggedIn === null) {
    return (
      <div
        className="rounded-xl border shadow-lg w-full max-w-md flex items-center justify-center py-12"
        style={{ backgroundColor: "rgb(var(--widget-surface))", borderColor: "rgb(var(--widget-border))" }}
      >
        <span style={{ color: "rgb(var(--widget-text-muted))" }}>Loading…</span>
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <div
        className="rounded-xl border shadow-lg w-full max-w-md overflow-hidden"
        style={{ backgroundColor: "rgb(var(--widget-surface))", borderColor: "rgb(var(--widget-border))" }}
      >
        <div className="px-4 py-6 text-center">
          <p className="text-sm mb-4" style={{ color: "rgb(var(--widget-text-muted))" }}>
            Connect your Spotify account to mirror and control playback from this widget. Playback stays on your desktop app.
          </p>
          <a
            href="/api/auth/login"
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-medium text-white transition hover:opacity-90"
            style={{ backgroundColor: "rgb(var(--widget-accent))" }}
          >
            Log in with Spotify
          </a>
          {error && (
            <p className="mt-3 text-sm" style={{ color: "rgb(var(--widget-text-muted))" }}>
              {error}
            </p>
          )}
        </div>
      </div>
    );
  }

  const item = playback?.item;
  const isTrack = item?.type === "track";
  const artist = isTrack
    ? item?.artists?.map((a) => a.name).join(", ")
    : item?.type === "episode"
      ? item?.show?.name
      : "";
  const durationMs = item?.duration_ms ?? 0;
  const progressPercent = durationMs > 0 ? (progressMs / durationMs) * 100 : 0;
  const volume = playback?.device?.volume_percent ?? 70;

  return (
    <div
      className="rounded-xl border shadow-lg overflow-hidden w-full max-w-md"
      style={{
        backgroundColor: "rgb(var(--widget-surface))",
        borderColor: "rgb(var(--widget-border))",
      }}
    >
      {/* Playlist selector */}
      <div className="px-4 pt-4 pb-2">
        <label htmlFor="playlist-select" className="sr-only">
          Select playlist
        </label>
        <select
          id="playlist-select"
          className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm font-medium focus:ring-2"
          style={{
            borderColor: "rgb(var(--widget-border))",
            color: "rgb(var(--widget-text))",
          }}
          value=""
          onChange={(e) => {
            const uri = e.target.value;
            if (uri) playPlaylist(uri);
          }}
        >
          <option value="">Choose a playlist to play…</option>
          {playlists.map((p) => (
            <option key={p.id} value={p.uri}>
              {p.name}
            </option>
          ))}
        </select>
        {playback?.device?.name && (
          <p className="text-xs mt-1.5 truncate" style={{ color: "rgb(var(--widget-text-muted))" }}>
            Device: {playback.device.name}
          </p>
        )}
      </div>

      {/* Current track / episode */}
      <div className="px-4 py-3">
        <p className="text-xs uppercase tracking-wider" style={{ color: "rgb(var(--widget-text-muted))" }}>
          Now playing
        </p>
        {item ? (
          <>
            <p className="font-semibold truncate mt-0.5">{item.name}</p>
            <p className="text-sm truncate" style={{ color: "rgb(var(--widget-text-muted))" }}>
              {artist || "—"}
            </p>
          </>
        ) : (
          <p className="text-sm mt-0.5" style={{ color: "rgb(var(--widget-text-muted))" }}>
            Nothing playing. Start something in the Spotify app or pick a playlist above.
          </p>
        )}
      </div>

      {/* Progress bar */}
      {item && (
        <div className="px-4 pb-2">
          <div
            className="h-1 rounded-full overflow-hidden"
            style={{ backgroundColor: "rgb(var(--widget-border))" }}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progressPercent}%`,
                backgroundColor: "rgb(var(--widget-accent))",
              }}
            />
          </div>
          <div className="flex justify-between text-xs mt-1" style={{ color: "rgb(var(--widget-text-muted))" }}>
            <span>{formatTime(progressMs)}</span>
            <span>{formatTime(durationMs)}</span>
          </div>
        </div>
      )}

      {/* Transport */}
      <div className="flex items-center justify-center gap-4 py-3">
        <button
          type="button"
          onClick={previous}
          className="rounded-full p-2 transition hover:opacity-80"
          style={{ backgroundColor: "rgb(var(--widget-border))", color: "rgb(var(--widget-text))" }}
          aria-label="Previous track"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z" />
          </svg>
        </button>
        <button
          type="button"
          onClick={playPause}
          className="rounded-full p-3 transition hover:scale-105"
          style={{ backgroundColor: "rgb(var(--widget-accent))", color: "#fff" }}
          aria-label={playback?.is_playing ? "Pause" : "Play"}
        >
          {playback?.is_playing ? (
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
          ) : (
            <svg className="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path d="M8 5v14l11-7L8 5z" />
            </svg>
          )}
        </button>
        <button
          type="button"
          onClick={next}
          className="rounded-full p-2 transition hover:opacity-80"
          style={{ backgroundColor: "rgb(var(--widget-border))", color: "rgb(var(--widget-text))" }}
          aria-label="Next track"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
          </svg>
        </button>
      </div>

      {/* Volume */}
      <div className="flex items-center gap-3 px-4 pb-4">
        <svg className="w-5 h-5 flex-shrink-0" style={{ color: "rgb(var(--widget-text-muted))" }} fill="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
        </svg>
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="flex-1 h-2 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, rgb(var(--widget-accent)) 0%, rgb(var(--widget-accent)) ${volume}%, rgb(var(--widget-border)) ${volume}%, rgb(var(--widget-border)) 100%)`,
          }}
          aria-label="Volume"
        />
        <span className="text-sm tabular-nums w-8" style={{ color: "rgb(var(--widget-text-muted))" }}>
          {volume}%
        </span>
      </div>

      {error && (
        <p className="px-4 pb-3 text-sm text-center" style={{ color: "rgb(var(--widget-text-muted))" }}>
          {error}
        </p>
      )}

      <div className="px-4 pb-3 text-center">
        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="text-xs underline hover:no-underline"
            style={{ color: "rgb(var(--widget-text-muted))" }}
          >
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}
