# Starlight Career Workflow — Setup Guide

This project keeps the original Starlight website, login/registration, theme, Nova companion and Railway MySQL connection. It adds the supplied end-to-end career discovery and learning workflow plus a separate Nova RAG service.

## What is implemented

1. Existing registration/login, JWT authentication and MySQL connection; successful logins update `students.last_login`.
2. Student standard context for Class 10, 11 or 12.
3. Seven-question interest questionnaire with transparent deterministic category scoring.
4. Career suggestions from the student's recorded interest signals.
5. Profession exploration and a class-specific roadmap preview for each career.
6. Eight-question general aptitude practice test.
7. Four-question, profession-specific knowledge check for each of the 13 listed professions.
8. Separate interest, aptitude and career-knowledge results; a low score identifies learning needs, not career unsuitability.
9. Career Reality Check before generating a learning path.
10. Class 10, 11 or 12-specific pathway steps.
11. Learning dashboard with lessons, real external learning links, lesson/resource completion and module checkpoints.
12. Module quizzes that are specific to the career and learning stage. Students must complete the lesson and review the resource before the checkpoint unlocks.
13. A score below 70% sends the student to revision and retry. A score of 70% or above unlocks the next module. Later modules remain locked until the previous checkpoint is passed.
14. Workflow and module activity persistence through authenticated Node API endpoints.
15. Nova chat routed through the authenticated Node API to a separate FastAPI + Chroma RAG service. Nova receives only the authenticated student's limited active workflow context and returns source links with answers.

The interest and aptitude questions are educational starter tools, not validated psychometric instruments. They must not be described as scientifically validated aptitude tests. Interest, aptitude practice and career knowledge are separate signals.

## 1. Back up and extract

Extract the ZIP into a new folder and keep your current working folder as a backup. Real `.env` files, API keys and database credentials are intentionally excluded.

## 2. Install Node dependencies

Backend terminal:

```bash
cd starlight-backend
npm install
```

Frontend terminal:

```bash
cd starlight-frontend
npm install
```

Use Node.js 20 or newer.

## 3. Configure the backend

Copy `starlight-backend/.env.example` to `starlight-backend/.env` and fill your existing Railway MySQL credentials and JWT secret. Keep the database values private.

The backend example also contains:

```env
AI_SERVICE_URL=http://localhost:8000
AI_SERVICE_TOKEN=GENERATE_A_LONG_RANDOM_SHARED_TOKEN
```

Keep the token value for the Python service setup in the next section.

## 4. Run the workflow database migration once

Open Railway → MySQL → Database → Query. Open:

`starlight-backend/migrations_001_career_workflow.sql`

Run both `CREATE TABLE IF NOT EXISTS` statements. They create:

- `student_career_workflows`
- `student_workflow_activities`

They reference the existing `students.student_id` and do not drop or replace existing tables. The migration is safe to re-run. Existing account, registration and login tables remain intact.

## 5. Configure the frontend

Create `starlight-frontend/.env` in the frontend root:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Do not put database credentials, JWT secrets, `AI_SERVICE_TOKEN` or LLM API keys in frontend variables.

## 6. Configure Nova's RAG service

Python 3.11 is recommended. Open a terminal:

```bash
cd starlight-ai
python -m venv .venv
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

macOS/Linux:

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Copy `starlight-ai/.env.example` to `starlight-ai/.env` and configure:

- `AI_SERVICE_TOKEN`: exactly the same random token as in the backend `.env`.
- `LLM_API_KEY`: your private provider key.
- `LLM_BASE_URL`: the provider's OpenAI-compatible API base URL.
- `LLM_MODEL`: an exact model identifier currently supported by your provider.

The sample base URL is for Groq's OpenAI-compatible API; you may use another compatible provider. Do not copy an old model name without checking that the provider still supports it.

Start Nova:

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Check `http://127.0.0.1:8000/health`. On first startup, Chroma creates its collection and indexes the Markdown knowledge base. The built-in embedding model may need to download on first start. The vector store contains career knowledge documents, not student conversations. On future starts, the service upserts changed documents and removes stale chunks.

## 7. Start the application

Terminal 1 — Backend:

```bash
cd starlight-backend
npm run dev
```

Terminal 2 — Frontend:

```bash
cd starlight-frontend
npm run dev
```

Terminal 3 — Nova RAG service (if not already running):

```bash
cd starlight-ai
# activate the virtual environment first
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Open the Vite URL, usually `http://localhost:5173`.

## 8. Test the student workflow

1. Log in with a registered student account.
2. Open Dashboard → Journey.
3. Complete the seven-question interest questionnaire.
4. Review the suggested interest areas and career options.
5. Open a profession and preview its Class 10, 11 or 12 roadmap.
6. Select a career goal.
7. Complete the eight-question aptitude practice test.
8. Complete the four-question knowledge check for the selected profession.
9. Review the separate interest, aptitude and knowledge results.
10. Review the Career Reality Check and generate the personalized learning path.
11. Open the learning dashboard. For each module, read the lesson, open/review the recommended resource and mark the lesson complete before taking its three-question module checkpoint.
12. Below 70%: revise and retry. At least 70%: the next module unlocks.
13. Refresh or sign in again to confirm the journey and module progress are saved to the authenticated student's database record.
14. Ask Nova a career question. A working reply with knowledge-source links requires the Python service and provider configuration.

## RAG and recommendation boundaries

- Career suggestions and match order are calculated by transparent, deterministic code from the interest answers. RAG does not secretly change those scores.
- Nova uses Chroma retrieval over curated career/education Markdown documents and an LLM to explain careers, answer questions and guide the student's next steps.
- The student's current class, active career and limited workflow summary come from the authenticated Node API. The client cannot choose another student's ID.
- Current eligibility, entrance requirements, fees, cutoffs and dates can change. Nova must direct students to the latest official institution or examination-authority notice rather than guessing.
- The built-in knowledge base is a starter corpus, not a complete or independently audited catalogue. Add current, verified sources to `starlight-ai/knowledge_base/` over time and restart the service to re-index.
- The aptitude and profession-specific questions are introductory learning checks, not validated psychometric assessments. Low scores indicate where to practise; they do not rule out a career.
- Profile preference settings are still stored in browser local storage. Authentication and Career Journey state are stored in MySQL.

## Production deployment

Deploy the frontend, Node backend and Python RAG service as separate services. Set the Node `AI_SERVICE_URL` to the private/internal URL of the Python service where possible. Store `AI_SERVICE_TOKEN`, `JWT_SECRET`, Railway credentials and the LLM API key only in server-side secret settings. Give Chroma a persistent disk if your host has ephemeral storage, or allow the knowledge index to rebuild from the Markdown corpus at startup. Restrict service-to-service network access and configure CORS for the deployed frontend origin.
