# Nova automatic visual learning

Nova now asks the configured language model whether the latest educational question genuinely benefits from a visual. Greetings and short definitions remain text-only. When a visual is useful, the Python service calls an OpenAI Images-compatible image endpoint, saves the returned PNG, and returns its URL with the normal reply and sources. Image failures do not discard the text answer.

## Image provider configuration

In `starlight-ai/.env`, set:

```env
IMAGE_API_KEY=your_image_provider_key
IMAGE_BASE_URL=https://api.openai.com/v1
IMAGE_MODEL=gpt-image-1
IMAGE_TIMEOUT_SECONDS=120
AI_PUBLIC_BASE_URL=http://localhost:8000
IMAGE_PUBLIC_BASE_URL=
IMAGE_OUTPUT_DIR=./generated_images
```

The default image provider configuration targets OpenAI's Images API. `IMAGE_API_KEY` is separate from `LLM_API_KEY`; do not put either key in frontend variables. The configured provider must implement the OpenAI-compatible `images.generate` API and return base64 PNG data. If using another provider, set its compatible base URL and model.

For deployment, set `AI_PUBLIC_BASE_URL` to the publicly reachable origin of the Python AI service (for example, your deployed service URL). The generated image endpoint is served at `/generated/<filename>`. Attach a persistent disk and point `IMAGE_OUTPUT_DIR` to it if generated visuals must survive service restarts/redeployments. Restrict access or add retention cleanup if generated student content needs private storage; the current generated image URLs are unguessable but publicly retrievable by anyone who has the URL.

## Windows PowerShell setup

Open three PowerShell terminals from the `Starlight` project folder.

### 1. Python Nova AI service

```powershell
cd .\starlight-ai
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env and set AI_SERVICE_TOKEN, LLM_API_KEY, LLM_MODEL,
# IMAGE_API_KEY, and AI_PUBLIC_BASE_URL.
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 2. Express backend

```powershell
cd .\starlight-backend
npm install
Copy-Item .env.example .env
# Set MySQL values and AI_SERVICE_URL=http://localhost:8000.
# Set AI_SERVICE_TOKEN to exactly the same value as the Python service.
npm run dev
```

### 3. React frontend

```powershell
cd .\starlight-frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## Validation checklist

- `python -m py_compile app/main.py` validates Python syntax.
- `node --check src/controllers/mentor.controller.js` validates the changed Express controller.
- `npm run build` in the frontend validates TypeScript and the production bundle.
- Test the live end-to-end flow with a configured LLM key, image key, MySQL database, and all three services running. A greeting should stay text-only; a roadmap/process question should produce `image_url` when image generation is configured. If the image provider is unavailable, Nova should still return its text answer and a friendly `image_error`.

The uploaded archive contained local `.env` files, dependency folders, and a local Chroma database. The updated source ZIP intentionally excludes these machine-specific/private artifacts. Rebuild the local Chroma index automatically by starting the Python service; its lifespan ingests the Markdown knowledge base.
