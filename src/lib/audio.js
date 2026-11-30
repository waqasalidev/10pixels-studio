/**
 * Silent audio stub — site audio has been disabled.
 */
const noop = () => {};

export const audio = {
  enabled: false,
  enable: async () => false,
  disable: noop,
  tryResume: noop,
  tick: noop,
  whoosh: noop,
  shutter: noop,
  glass: noop,
  blast: noop,
  intensity: noop,
  mood: noop,
  pageChime: noop,
};
