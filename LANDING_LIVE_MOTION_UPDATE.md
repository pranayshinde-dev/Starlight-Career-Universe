# Starlight landing page – live motion update

This update adds subtle motion to the original Starlight landing page without replacing the existing website or authentication flow.

## Effects included
- Slowly rotating orbital rings around the hero planet.
- Two small star satellites moving around the hero scene.
- A shooting star that crosses the hero periodically.
- Gentle float motion for the hero's floating information cards.
- Twinkling decorative stars and a softly drifting starfield.
- Entrance animation for the hero content.
- Scroll-triggered reveal for the major landing-page sections.
- Hover feedback for cards and calls to action.
- `prefers-reduced-motion` support to disable non-essential motion.

## Files changed
- `starlight-frontend/src/App.tsx`
- `starlight-frontend/src/styles.css`

No backend routes, database schema, authentication logic, or environment files were changed.

## Run locally
In `starlight-frontend`, run `npm install` if dependencies are not installed, then `npm run dev`.

Note: A full Vite production build could not be completed in the packaging environment because `npm ci` timed out while downloading dependencies. TSX syntax transpilation and CSS brace-balance checks passed.
