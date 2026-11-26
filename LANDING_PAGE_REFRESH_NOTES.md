# Starlight landing page refresh

This update refreshes only the original Starlight landing page. It preserves the existing authentication flow, onboarding, dashboard, Nova companion, backend, and current navigation structure.

## Files changed
- `starlight-frontend/src/App.tsx`
- `starlight-frontend/src/styles.css`

## What changed
- Updated hero headline and supporting copy to make the value proposition clearer.
- Added concise benefit chips below the hero message.
- Reused the same Nova star mark in the main hero visual.
- Added orbit labels to make the visual feel like a career-discovery universe.
- Added a three-part value strip below the hero.
- Refined section backgrounds, cards, hover states, spacing, and typography.
- Added responsive rules for tablet and mobile layouts.

No backend or environment files need to be replaced. Keep your local `.env` files unchanged.

## Apply
Copy the updated `starlight-frontend/src/App.tsx` and `starlight-frontend/src/styles.css` into the same paths in your existing project. Save and refresh the Vite page.

## Verification
CSS brace balance and TSX transpilation syntax were checked. A full Vite build was not run because React/Vite dependencies are not installed in this packaging environment. Run `npm run build` locally after applying the files to check the project with its installed dependencies.
