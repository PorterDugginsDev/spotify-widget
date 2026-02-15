# Vision: Spotify Widget

## Project Goals

- **Clean widget**: A minimal, focused desktop widget that displays and controls Spotify without clutter. UI should be simple, readable, and easy to scan.
- **Playlist switching**: Users can switch between their playlists directly from the widget (e.g. list or dropdown) and start playback from a chosen playlist.
- **Standard multimedia controls**: Play/pause, previous track, next track, and volume (and optionally seek/progress) — familiar and predictable behavior.
- **Desktop-first, theme-aware**: The widget is designed for desktop use and respects the system/desktop theme: **light mode** and **dark mode** with appropriate contrast and colors.

## Key Constraints & Non-Negotiables

- Respect system light/dark preference; avoid forcing a single theme.
- Keep the widget lightweight and fast; no heavy dependencies or bloat.
- Controls and playlist switching must work reliably with the Spotify API or integration in use.

## Architectural Direction

- Prefer a single, small surface area (e.g. compact bar or floating panel) over a full-window app unless the product later evolves.
- Theme styling should be driven by CSS variables or a theme layer that maps to light/dark tokens (backgrounds, text, borders, focus states).

## User Experience Principles

- **Clarity**: Current track and playlist are obvious at a glance.
- **Familiarity**: Controls behave like standard media players (play/pause, skip, volume).
- **Consistency**: Visual style and interactions stay consistent in both light and dark mode.

## Success Criteria

- User can switch playlists from the widget and hear playback from the selected playlist.
- User can play, pause, skip, and adjust volume from the widget.
- Widget looks correct and readable in both light and dark desktop themes.
