export interface Track {
  id: string;
  name: string;
  artist: string;
  albumArt?: string;
  durationMs: number;
}

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
}

export const MOCK_PLAYLISTS: Playlist[] = [
  {
    id: "p1",
    name: "Focus Flow",
    tracks: [
      { id: "t1", name: "Deep Work", artist: "Calm Sessions", durationMs: 245000 },
      { id: "t2", name: "Code Mode", artist: "Dev Beats", durationMs: 198000 },
      { id: "t3", name: "Flow State", artist: "Ambient Code", durationMs: 312000 },
    ],
  },
  {
    id: "p2",
    name: "Chill Vibes",
    tracks: [
      { id: "t4", name: "Sunset Drive", artist: "Lo-Fi Collective", durationMs: 180000 },
      { id: "t5", name: "Rainy Window", artist: "Jazz Hop", durationMs: 220000 },
      { id: "t6", name: "Midnight Coffee", artist: "Study Beats", durationMs: 265000 },
    ],
  },
  {
    id: "p3",
    name: "Workout",
    tracks: [
      { id: "t7", name: "Pump It", artist: "Energy Crew", durationMs: 210000 },
      { id: "t8", name: "Run Faster", artist: "Cardio Beats", durationMs: 195000 },
    ],
  },
];
