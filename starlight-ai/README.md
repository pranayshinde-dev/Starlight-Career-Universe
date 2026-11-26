# Starlight Nova — RAG AI Service

Nova is Starlight's AI career guide. This service retrieves relevant career and education material from the local Markdown knowledge base, then uses an OpenAI-compatible language model to prepare an answer with source links.

## Architecture

1. The React client sends a message to the authenticated Node API at `POST /api/mentor/chat`.
2. Node verifies the student's JWT, fetches only that student's current standard and active career-workflow context from MySQL, and forwards a limited context payload.
3. This FastAPI service authenticates the internal request using `AI_SERVICE_TOKEN`.
4. Chroma retrieves relevant chunks from `knowledge_base/` using the built-in sentence embedding model.
5. The configured LLM answers using the retrieved material and returns source links.

Interest scores, aptitude scores and career-knowledge scores are calculated by the structured Starlight workflow. Nova may explain those results, but the LLM must not calculate or overwrite them.

## Requirements

- Python 3.11 recommended.
- A supported OpenAI-compatible LLM provider account and API key.
- Node backend running with access to the same MySQL database as Starlight.
- The workflow migration installed for student context and learning progress.

## Local setup

From the project root:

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

Install dependencies and create the environment file:

```bash
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and fill in:

- `AI_SERVICE_TOKEN`: a long random value.
- `LLM_API_KEY`: the private key from your LLM provider.
- `LLM_BASE_URL`: the provider's OpenAI-compatible API base URL.
- `LLM_MODEL`: an exact model identifier currently supported by that provider.

Use exactly the same `AI_SERVICE_TOKEN` value in `starlight-backend/.env` as `AI_SERVICE_TOKEN` in `starlight-ai/.env`. Do not put either secret in the frontend `.env` file and never commit `.env` files.

Start Nova:

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Health check:

```text
http://127.0.0.1:8000/health
```

The first startup creates the Chroma collection and indexes the Markdown files. The default embedding model may need to download on first startup, so allow network access. On subsequent starts the service upserts the knowledge base so edited documents are refreshed and removed documents are cleaned up.

## Backend configuration

Copy `starlight-backend/.env.example` to `starlight-backend/.env`. In addition to the existing database and JWT values, set:

```env
AI_SERVICE_URL=http://localhost:8000
AI_SERVICE_TOKEN=THE_SAME_LONG_RANDOM_TOKEN
```

Start the Node API in a separate terminal:

```bash
cd starlight-backend
npm install
npm run dev
```

Start the frontend in another terminal:

```bash
cd starlight-frontend
npm install
npm run dev
```

The frontend only calls the Node API. It never receives the LLM key or internal service token.

## Knowledge base maintenance

Add or edit Markdown files under `knowledge_base/`. Use this header format:

```markdown
# Document title
Category: career-or-education-topic
Source URL: https://official-source.example/page

Your source-grounded notes go here...
```

Restart the AI service to re-index. Prefer official institution, government and examination-authority sources for admission rules and other time-sensitive requirements. Add the date checked to the document for facts that may change. Never add a claim that has not been checked against its cited source.

## Production deployment

Deploy this directory as a separate Python web service using the included `Dockerfile` or a Python 3.11 runtime. Set `AI_SERVICE_URL` in the Node backend to the private/internal URL of this service where possible. Configure a persistent disk for `CHROMA_PERSIST_DIR` if the host has ephemeral storage; otherwise the index will be rebuilt from Markdown on restart. Keep `AI_SERVICE_TOKEN` and `LLM_API_KEY` in the host's secret environment settings.

## Privacy and safety

- The vector store contains the curated knowledge base, not student conversations.
- The Node API derives student identity from the verified JWT; clients cannot submit another student's ID.
- Student context is limited to the authenticated student's current workflow summary.
- Nova gives educational career guidance, not admissions guarantees, medical care, psychological diagnosis or treatment.
- Verify current admissions, eligibility, fees and deadlines through official sources.
