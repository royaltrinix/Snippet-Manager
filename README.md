# Snippet Manager

A web app for saving, organizing, and analyzing code snippets with AI-powered features.

## Features

- Save code snippets with title, language, description, and tags
- Syntax highlighting for all major languages
- Mark snippets as public or private, and share them
- Favorites and version history per snippet
- AI-powered code explanation (beginner, interview, and production levels)
- AI code review with bug detection, security analysis, and performance tips
- AI example generation and semantic search

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, React Router
- **Backend**: Express.js (Node.js)
- **Database & Auth**: Supabase (PostgreSQL)
- **AI**: Anthropic Claude API

## Getting Started

### Prerequisites

- Node.js
- A [Supabase](https://supabase.com) project
- An [Anthropic](https://console.anthropic.com) API key

### Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_ANTHROPIC_API_KEY=your_anthropic_api_key
   ```

3. Start the frontend:
   ```bash
   npm run dev
   ```

4. In a separate terminal, start the backend (required for AI features):
   ```bash
   npm run server
   ```

The frontend runs at `http://localhost:5173` and the backend at `http://localhost:3001`.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run server` | Start Express backend |
| `npm run lint` | Run ESLint |
