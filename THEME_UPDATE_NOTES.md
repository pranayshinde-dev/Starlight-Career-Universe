# Starlight global theme refresh

This update changes the visual palette across the entire original Starlight website, not just the Career Spotlight section.

## Palette
- Mist blue / blue-gray page surfaces
- Warm ivory and soft cream content cards
- Medium cinematic slate-blue hero and feature panels
- Champagne gold for primary actions, progress, and highlights
- Muted sage for success/progress states

## Screens covered
- Public landing page (hero, intro, how-it-works, Career Spotlight, audience/class selection, final CTA, footer)
- Login and signup
- Onboarding and class selection
- Student dashboard and journey map
- Assessment and results
- Career recommendations
- Roadmap and roadmap side panels
- Learning resources
- Profile and settings
- AI Mentor and Nova's floating speech bubble/chat drawer

## What this update does not change
- React components and navigation flow
- Registration/login API behavior
- JWT authentication
- Railway database connection
- `last_login` update logic
- Nova's existing behavior

## Apply
The updated global theme is appended to `starlight-frontend/src/styles.css` so it overrides the earlier dark palette while preserving the existing component layout and behavior.

Keep your local `.env` files private. This archive includes `.env.example` placeholders only, not live credentials.
