# Spotify Widget

A minimal desktop widget that mirrors and controls Spotify playback (playback stays on the Spotify app; the widget is a remote).

## One-time setup (developer only)

End users only click **Log in with Spotify**—they never need the Dashboard.

1. Create an app at [Spotify Dashboard](https://developer.spotify.com/dashboard).
2. In the app settings, add **Redirect URI**: `http://localhost:3000/api/auth/callback` (use an HTTPS URI in production).
3. Copy `.env.local.example` to `.env.local` and set:
   - `SPOTIFY_CLIENT_ID`
   - `SPOTIFY_CLIENT_SECRET`
   - `SPOTIFY_REDIRECT_URI` (must match the URI added in the Dashboard)

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000 and use **Log in with Spotify** to connect. The widget will mirror and control the active Spotify device (e.g. desktop app).
