# Personal AI Digital Twin Website

A responsive, dark-themed personal portfolio and AI Digital Twin website built with vanilla **HTML5**, **CSS3**, **JavaScript**, and **JSON**. All displayed identity details and AI Digital Twin responses are dynamically loaded from `data/profile.json`.

## Project Structure

- `index.html` — Semantic page layout containing all 8 required sections (Hero, About Me, Skills, Professional Experience & Education, Projects, Services, Contact, and Floating AI Chat Assistant).
- `style.css` — Dark-theme design system, CSS grid/flexbox layouts, smooth animations, and responsive breakpoints for mobile, tablet, and desktop.
- `script.js` — Fetches `data/profile.json`, renders sections dynamically, manages interactive UI controls (mobile navigation, skill filters, project modal, copy-to-clipboard, contact form), and runs the grounded AI Digital Twin assistant.
- `data/profile.json` — Single source of truth for personal, academic, skill, and contact data.
- `AGENTS.md` — Project specifications and rules.

## Running Locally

Because `script.js` loads `data/profile.json` using `fetch()`, serve the folder over a local HTTP server instead of opening `index.html` via `file://`:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Future AI Chatbot Integration

`script.js` separates chat generation behind a provider pattern:

- **`LocalKnowledgeProvider` (Active):** Answers questions purely from `data/profile.json` and declines to fabricate unlisted details.
- **`ApiChatProvider` (Future Phase):** Ready to connect to a secure server-side proxy endpoint (e.g., `/api/chat`) where API keys remain in server environment variables rather than client-side code.
