/**
 * Product colour reels taken from the previous iQibla Egypt site.
 * The film lives in /public/reel/rings (303 stills, f001..f303).
 * Each page uses only its own part of the film:
 *   - frames 1..198   : Zikr Ring Jood Lite (4 colours)
 *   - frames 199..303 : Qwatch S6 Lite (black then pink)
 * Ring stops are all in the same 3/4 pose as the camel ring on the first frame.
 * The watch stops are the last frame of each watch turn in the film.
 */
export interface ColorReelConfig {
  count: number;
  from: number;
  to: number;
  stops: Record<string, number>;
  /** Colours that have no frames in the film. They show a still image instead of scrubbing. */
  stills?: Record<string, string>;
  /** Optional colour order for the buttons. The first colour opens the page. */
  order?: string[];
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
    },
    stills: {
      // Grey has no frame in the film: it shows this still in the same 3/4 pose.
      grey: '/src/assets/images/qwatch_grey_still_1797935636000.jpg',
    },
    // Grey first, then black, then pink.
    order: ['grey', 'obsidian', 'pink'],
  },
};
