/**
 * Loads `@callstack/liquid-glass` if the app has it installed.
 *
 * Keep this file to this one `require` and nothing else. Older Metro (0.81,
 * shipped with React Native 0.76) drops a missing optional module from the
 * file's dependency map without renumbering it, so any later `require` in
 * the same file would load the wrong module. Alone here, a missing package
 * just makes this `require` throw, and the catch turns that into
 * "no glass".
 */
let loaded: unknown;
try {
  loaded = require('@callstack/liquid-glass');
} catch {
  // Not installed (it needs React Native 0.80+).
}

export const liquidGlassModule = loaded;
