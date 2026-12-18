/**
 * The game's four faces (design rule 7), bundled with the site instead of fetched from Google
 * Fonts, so no visitor's address goes to a third party just to draw a letter. Each weight is its
 * own stylesheet with `font-display: swap`, so a face that fails to load falls back on its own
 * without holding up the others. Imported by every page's entry.
 */
import "@fontsource/big-shoulders-stencil-display/800";
import "@fontsource/big-shoulders-stencil-display/900";
import "@fontsource/big-shoulders-display/700";
import "@fontsource/big-shoulders-display/800";
import "@fontsource/courier-prime/400";
import "@fontsource/courier-prime/700";
import "@fontsource/ibm-plex-mono/600";
