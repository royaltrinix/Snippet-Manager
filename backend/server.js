import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const ANTHROPIC_API_KEY = process.env.VITE_ANTHROPIC_API_KEY;

console.log('🔑 API Key loaded:', ANTHROPIC_API_KEY ? 'Yes' : 'No');

// Explain Code endpoint
app.post('/api/explain', async (req, res) => {
  try {
    const { code, language, level } = req.body;

    console.log('Received request:', { language, level, codeLength: code?.length });

    const prompts = {
      beginner: `Explain this ${language} code in simple terms. Be VERY brief.

Code:
\`\`\`${language}
${code}
\`\`\`

Response format (keep under 100 words):
**Overview:** One sentence summary.

**What it does:**
- 3-4 bullet points max
- Simple explanations
- No technical jargon`,

      interview: `Explain this ${language} code for a technical interview. Be concise.

Code:
\`\`\`${language}
${code}
\`\`\`

Response format (keep under 120 words):
**Purpose:** One sentence.

**Key Points:**
- 3-5 bullet points max
- Technical but brief
- Complexity if relevant (one line)`,

      production: `Production-level code explanation. Be very concise.

Code:
\`\`\`${language}
${code}
\`\`\`

Response format (keep under 120 words):
**Functionality:** One sentence.

**Key Details:**
- 3-5 bullet points max
- Focus on architecture/patterns
- Mention critical issues only`
    };

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 400,
        messages: [{ role: 'user', content: prompts[level] }]
      })
    });

    const data = await response.json();
    console.log('Anthropic API response status:', response.status);

    if (!response.ok) {
      console.error('Anthropic API error:', data);
      return res.status(500).json({ error: 'Anthropic API error', details: data });
    }

    res.json({ result: data.content[0].text });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to explain code', message: error.message });
  }
});

// Review Code endpoint
app.post('/api/review', async (req, res) => {
  try {
    const { code, language } = req.body;

    const prompt = `Review this ${language} code. Be concise and use bullet points.

Code:
\`\`\`${language}
${code}
\`\`\`

Provide a brief review with:
- **Quality Rating:** X/10
- **Potential Bugs:** (bullet points, only if found)
- **Security Concerns:** (bullet points, only if found)
- **Performance:** (brief notes, only if issues exist)
- **Best Practices:** (2-3 key suggestions)

Keep each section short and focused.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Anthropic API error:', data);
      return res.status(500).json({ error: 'Anthropic API error', details: data });
    }

    res.json({ result: data.content[0].text });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to review code', message: error.message });
  }
});

// Generate Examples endpoint
app.post('/api/examples', async (req, res) => {
  try {
    const { code, language } = req.body;

    const prompt = `Based on this ${language} code, generate 2-3 similar examples:\n\n${code}`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Anthropic API error:', data);
      return res.status(500).json({ error: 'Anthropic API error', details: data });
    }

    res.json({ result: data.content[0].text });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to generate examples', message: error.message });
  }
});

// AI Search endpoint
app.post('/api/search', async (req, res) => {
  try {
    const { query, snippets } = req.body;
    if (!query || !snippets?.length) {
      return res.json({ results: [] });
    }

    // Build a compact text representation — no code, just metadata
    const snippetList = snippets
      .slice(0, 300) // cap at 300 to keep tokens manageable
      .map(s =>
        `ID: ${s.id}\nTitle: ${s.title}\nDescription: ${s.description || '(none)'}\nLanguage: ${s.language}\nTags: ${(s.tags || []).join(', ') || '(none)'}`
      )
      .join('\n---\n');

    const prompt = `You are a semantic search engine for a code snippet manager.

A developer typed this search query: "${query}"

Below are their saved snippets. Return the top 5 most relevant snippet IDs based on semantic meaning — even if the wording is vague or approximate. Consider title, description, language, and tags.

Snippets:
${snippetList}

Respond with ONLY valid JSON. No explanation, no markdown, no code block. Just JSON:
[
  { "id": "...", "reason": "one sentence why this matches" },
  ...
]

Return at most 5 items. Return [] if nothing is relevant.`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 512,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Anthropic API error:', data);
      return res.status(500).json({ error: 'Anthropic API error', details: data });
    }

    let raw = data.content[0].text.trim();
    console.log('Claude search response:', raw);
    // Strip markdown code fences if Claude added them
    raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const results = JSON.parse(raw);
    res.json({ results });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search', message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});