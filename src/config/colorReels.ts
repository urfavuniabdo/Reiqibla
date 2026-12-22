/**
 * Product colour reels taken from the previous iQibla Egypt site.
 * The film lives in /public/reel/rings (303 stills, f001..f303).
 * Each page uses only its own part of the film:
 *   - frames 1..198   : Zikr Ring Jood Lite (4 colours)
 *   - frames 199..303 : Qwatch S6 Lite (3 colours)
 * Ring stops are all in the same 3/4 pose as the camel ring on the first frame.
 * The watch stops are the last frame of each watch turn in the film.
 */
export interface ColorReelConfig {
  count: number;
  from: number;
  to: number;
  stops: Record<string, number>;
}

export const COLOR_REELS: Record<string, ColorReelConfig> = {
  'zikr-ring-jood-lite': {
    count: 303,
    from: 1,
    to: 189, // the frames after this already show the watch
    stops: {
      camel: 1, // first frame of the film
      obsidian: 63, // same pose as camel frame 1
      olive: 121, // same pose as camel frame 1
      burgundy: 180, // same pose as camel frame 1
    },
  },
  'qwatch-s6-lite': {
    count: 303,
    from: 199,
    to: 303,
    stops: {
      obsidian: 264, // 3/4 pose, same angle as the pink watch
      pink: 303, // 3/4 pose, same angle as the black watch
      // grey has no frame: its colour button does nothing
    },
  },
};
