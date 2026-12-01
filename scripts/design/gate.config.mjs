// Thresholds for `npm run design:gate`. Keep in sync with DESIGN.md
// ("Do's and Don'ts" + "The floor"). Tighten as DESIGN.md locks decisions.
export default {
  // Widths checked for horizontal overflow (360 → 1920, per the research floor).
  overflowWidths: [360, 390, 430, 768, 1024, 1280, 1440, 1920],
  // Widths that get the full rule set (a11y, type, targets, focus).
  auditWidths: [1440, 390],
  // Pages to audit (relative to the site root).
  paths: ['/', '/photography'],
  // At most this many distinct rendered font sizes per page.
  maxFontSizes: 8,
  // At most this many distinct font families (display + body + mono).
  maxFontFamilies: 3,
  // Families that must never be the rendered face of a heading (display slop).
  bannedDisplayFonts: [
    'Inter', 'Roboto', 'Open Sans', 'Arial', 'Helvetica', 'Space Grotesk', 'Poppins',
    'Montserrat', 'DM Sans', 'Plus Jakarta Sans', 'Outfit', 'Geist', 'system-ui',
  ],
  // Families banned anywhere on the page unless DESIGN.md names them with a reason.
  bannedFonts: ['Inter', 'Space Grotesk', 'Roboto', 'Open Sans'],
  // Tap targets below this (px, either side) fail; below `warnTap` warn.
  // Inline links inside running text are exempt (WCAG 2.5.8 inline exception).
  minTap: 24,
  warnTap: 44,
  // axe-core tags to run.
  axeTags: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
  // axe rule ids downgraded to warnings (document why in DESIGN.md if used).
  axeWarnOnly: [],
};
