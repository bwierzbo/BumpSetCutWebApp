/**
 * The demo game used across the home page. Nothing here is invented: the
 * video was processed by BumpSetCut in the iOS simulator, and `rallies` are
 * the start/end times it wrote for that video (5 rallies, 0:41 cut, 37%).
 * Screens and clips in /public/app are captures of that same run.
 */
export const demoGame = {
  title: "Beach Doubles",
  duration: 111.87,
  rallies: [
    { start: 0, end: 6.87 },
    { start: 13.57, end: 41.7 },
    { start: 44.73, end: 56.33 },
    { start: 63.03, end: 78.27 },
    { start: 103.27, end: 111.87 },
  ],
  strip: "/app/tape.jpg",
  backdrop: "/app/court.jpg",
  heroVideo: "/app/hero.mp4",
  heroPoster: "/app/hero.jpg",
  // One screen per story beat before the swipe: upload, analysing, result.
  screens: ["/app/whole-game.jpg", "/app/processing.jpg", "/app/done.jpg"],
  feedShots: ["/app/rally-1.jpg", "/app/rally-2.jpg", "/app/rally-3.jpg"],
};

export const demoClips = demoGame.rallies.map((rally, i) => ({
  ...rally,
  src: `/app/clip-${i + 1}.mp4`,
  poster: `/app/clip-${i + 1}.jpg`,
}));

/** m:ss, rounded down the way the app shows durations. */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds + 0.001));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
