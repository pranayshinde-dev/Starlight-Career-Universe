# Starlight Cosmic Palette Update

This update changes the visual palette to match the supplied Astro Academy reference:

- Midnight navy and near-black space backgrounds
- Cinematic steel/space blue gradients
- Warm champagne/launch gold for primary actions and highlights
- Soft ivory typography
- Muted blue-gray supporting text and details

The update preserves the current Starlight layout, Nova mascot, landing-page motion, authentication flow, onboarding, dashboard, and backend files. It is a color/theme pass, not a functional-flow rewrite.

## Apply

Use the full ZIP and retain your private `.env` files separately. The ZIP contains `.env.example` files with placeholders only.

## Verification

The CSS overrides are appended at the end of `starlight-frontend/src/styles.css` so they take precedence over earlier theme rules. Responsive layout and `prefers-reduced-motion` support are retained.
