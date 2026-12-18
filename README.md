# AI-Powered Study Assistant

A beginner-friendly full-stack web application built with **React**, **Node.js (Express)**, and the **Google Gemini API**. Enter any topic, pick a study format (**Notes**, **Summary**, **Quiz**, or **Explanation**) and difficulty level (**Beginner**, **Intermediate**, or **Advanced**), and generate tailored study material you can read and copy in one click.

---

## Project Structure

```text
AI-Coding-Mentor/
├── api/
│   └── index.mjs                # Vercel serverless bridge forwarding /api/* to the backend
├── backend/
│   ├── src/
│   │   ├── app.js               # Express app configuration & error handling
│   │   ├── server.js            # Local Node.js server entrypoint
│   │   ├── routes/
│   │   │   └── studyRoutes.js   # POST /api/generate and GET /api/health
│   │   ├── services/
│   │   │   └── geminiService.js # Google Gemini API integration (@google/genai)
│   │   └── utils/
│   │       └── validateRequest.js
│   ├── tests/
│   │   └── studyApi.test.js     # Backend automated tests
│   ├── .env.example             # Template for environment variables
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── StudyForm.jsx    # Topic input, format selector, difficulty selector
│   │   │   └── ResultPanel.jsx  # Loading, error, Markdown output, Copy button
│   │   ├── services/
│   │   │   └── api.js           # Calls /api/generate on the backend
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── tests/
│   │   ├── setup.js
│   │   └── App.test.jsx         # Frontend automated tests
│   ├── index.html
│   ├── vite.config.js           # Proxies /api to backend during local development
│   └── package.json
├── .gitignore
├── vercel.json                  # Vercel build & /api rewrite config
└── README.md
```

---

## Security: How Your API Key Stays Safe

- Your `GEMINI_API_KEY` is stored only in `backend/.env` (locally) or in **Vercel Environment Variables** (in production).
- `.gitignore` excludes all `.env` files so your secret key is never committed to Git.
- The React frontend never touches the Gemini SDK or API key—it only sends requests to `/api/generate` on your own backend.

---

## Prerequisites

1. **Node.js (v20 or newer recommended)** — Download from [nodejs.org](https://nodejs.org/).
2. **A Google Gemini API Key** — Get one free from [Google AI Studio](https://aistudio.google.com/apikey).

---

## How to Run Locally (Step by Step)

### 1. Install Dependencies

Open a terminal in the project folder and install packages for both the backend and frontend:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Add Your Gemini API Key

Inside the `backend/` folder, copy `.env.example` to a new file named `.env`:

- On **Windows (PowerShell)**:
  ```powershell
  Copy-Item backend\.env.example backend\.env
  ```
- On **macOS / Linux**:
  ```bash
  cp backend/.env.example backend/.env
  ```

Open `backend/.env` and replace `your_gemini_api_key_here` with your real key from Google AI Studio:

```env
GEMINI_API_KEY=AIzaSy...your-real-key...
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

### 3. Start the Backend Server

In your first terminal window:

```bash
cd backend
npm run dev
```

You should see: `Study Assistant backend running at http://localhost:5000`.

### 4. Start the Frontend App

In a **second** terminal window:

```bash
cd frontend
npm run dev
```

Open the URL printed in the terminal (usually `http://localhost:5173`) in your browser.

---

## How to Run Tests

Run the automated tests in both folders:

```bash
# Backend tests (validation, Gemini service, HTTP routes)
cd backend
npm test

# Frontend tests (UI validation, loading/error states, copy button)
cd ../frontend
npm test
```

---

## How to Deploy on Vercel

1. **Push your project to GitHub** (make sure `backend/.env` is NOT committed—`.gitignore` already protects it).
2. Go to [vercel.com](https://vercel.com/), click **Add New → Project**, and import your GitHub repository.
3. Leave the **Root Directory** as the project root (`./`). Vercel automatically reads `vercel.json` to:
   - Install dependencies for both `backend/` and `frontend/`.
   - Build the React app into `frontend/dist`.
   - Route `/api/*` requests to `api/index.mjs` (which runs `backend/src/app.js`).
4. Before clicking **Deploy**, open **Environment Variables** in Vercel and add:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: *your Google Gemini API key*
5. Click **Deploy**. After the build finishes, visit your live Vercel URL!
