# Starlight — Frontend

A React + Vite + TypeScript frontend for the Starlight career discovery platform.

## Requirements
- Node.js 18+
- npm

## Run locally
```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Project structure
```text
src/
  components/       Reusable UI components
  App.tsx           Landing page and screen flow
  Auth.tsx          Login and signup UI with mandatory standard selection
  Dashboard.tsx     Gamified dashboard prototype
  main.tsx          React entry point
  styles.css        Responsive design system and page styles
```

## Current scope
Completed in the current frontend milestone: landing page, navigation, career exploration sections, mobile navigation, and login/signup screens. Signup includes mandatory selection of Class 10th, 11th, or 12th and password confirmation validation. The dashboard remains a prototype. Authentication is currently UI-only: no account is created, no credentials are stored, and no student data is persisted. Quiz scoring, career recommendations, roadmap data, RAG and backend API integration are not connected yet.

## Data-separation requirement
Every student profile must have a unique student ID and a current standard. Assessment attempts, recommendations, roadmaps and progress must be scoped to that student and the applicable standard. If a student advances from Class 10 to Class 11, preserve Class 10 history and create a new Class 11 context; never overwrite prior records or expose another student’s records. Enforce this in backend authorization and database queries, not only in frontend visibility.

## Next integration
Set `VITE_API_BASE_URL` in `.env` when the Flask backend is available. Keep API keys and secrets on the backend; never put LLM provider keys in frontend environment variables.


## Frontend milestone: authentication-to-dashboard preview

- Login and signup forms now navigate into the existing dashboard after browser-side required-field and password-match checks.
- Signup's selected class (10th/11th/12th) is passed into the dashboard class selector.
- The dashboard displays a clear preview-mode notice.
- This is navigation-only frontend behavior: it does **not** create accounts, authenticate users, save student data, or connect to MySQL. Those require the backend authentication APIs and integration milestone.

## Frontend Milestone 2 — Student onboarding

Added a three-step onboarding experience after the signup preview:
- Select areas of interest (at least one required)
- Choose a preferred learning style; Classes 11th and 12th can optionally select a stream
- Choose a current career-exploration goal and review a small setup summary

The onboarding selections currently live only in React component state. They are not saved to MySQL or an API yet. Signup/login remain preview-only until backend authentication is implemented. Completing onboarding opens the existing dashboard preview.

To run locally:

```bash
npm install
npm run dev
```

Build verification was not completed in the authoring environment because `npm install` timed out; please run `npm run build` locally and share any error output for troubleshooting.

## Frontend milestone 3
- Added distinct Class 10, 11 and 12 dashboard overview content.
- Dashboard landing tab now opens first after onboarding.
- Standard-specific guidance cards and next-milestone actions are UI demo content only.
- No student profile, assessment, progress, or recommendation data is persisted yet.

## Frontend milestone 4
- Added an interactive five-question career-discovery reflection check-in.
- Includes answer selection, back/next navigation, progress indicator, completion summary and retake.
- Questions are exploratory prompts, not a validated psychometric assessment.
- Summary is a frontend demo only; deterministic scoring, recommendations, persistence and API integration are not implemented.


## Milestone 8 — Profile and Settings UI
- Added an editable student profile preview: display name, email, class, interests and current goal.
- Added settings sections for learning preferences, notification toggles, and privacy/account information.
- Added local preview feedback when profile details are saved.
- Profile and settings values are React session state only. They are not persisted to MySQL or a backend yet.
- Authentication, password management, notification delivery and real privacy controls remain pending backend integration.


## Milestone 9 — AI Mentor Interface Refinement
- Reworked the AI Mentor page into a dedicated landing space with topic-based prompt cards.
- Added prompt-to-chat actions, a class context indicator, and a new-chat reset control.
- Improved the chat drawer with clearer quick prompts and preview disclosures.
- Replies remain sample frontend text. No live LLM, RAG retrieval, source citations, chat persistence or backend API is connected yet.
- Next technical milestone: build the Node.js + Express backend and connect the MySQL database before integrating the RAG + LLM service.


## Milestone 10 — Backend foundation
A separate `starlight-backend` folder has been added beside `starlight-frontend`.

### Backend setup
1. Install Node.js 20 or newer.
2. Open a terminal in `starlight-backend`.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and enter your own MySQL credentials. Keep `.env` private.
5. Start the API with `npm run dev`.

The API provides:
- `GET http://localhost:5000/api/health` — confirms the Express server is running.
- `GET http://localhost:5000/api/health/db` — checks the configured MySQL connection.

### Existing database
This milestone does not create, drop, or alter your existing `starlight` database or its seven tables. It only establishes a connection pool and a safe health-check endpoint. Before implementing student signup/login and data queries, we must inspect the exact columns and keys of your existing tables so that API queries match your schema.

### Security baseline
- MySQL credentials stay in backend `.env`, never in Vite `VITE_` variables.
- Helmet security headers, CORS origin restriction, JSON body limit and API rate limiting are enabled.
- No authentication endpoints or student-data endpoints are exposed yet.
- Password hashing, JWT/session authentication, student ownership checks and per-standard history handling are required in the next backend milestones.
