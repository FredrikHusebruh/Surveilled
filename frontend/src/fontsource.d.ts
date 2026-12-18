/**
 * Fontsource stylesheets, imported for their side effect only (`fonts.ts`). They're imported
 * without `.css` because the Big Shoulders packages' export maps add the extension themselves
 * (`./*` → `./*.css`), so `800.css` would resolve to `800.css.css`. This tells TypeScript they exist.
 */
declare module "@fontsource/*";
