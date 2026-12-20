# Maison Valencour Genève — Luxury Horology Store, Wrist Mockup Studio & AI Demand API

**Live Demo:** https://thunderseen.github.io/valencour-horology/

A full-stack luxury watch showcase and e-commerce web application built with Vanilla HTML/CSS/JS, High-DPI HTML5 Canvas horological rendering, and a zero-dependency Node.js REST AI API server.

## Key Features
- **Split-Screen Luxury Landing (`#/`)**:
  - **Left Side**: Women's Haute Joaillerie (`Pour Elle`) in warm champagne silk, travertine ivory, and 18k rose gold.
  - **Right Side**: Men's Haute Horlogerie (`Pour Lui`) in deep obsidian, smoked slate, and antique champagne gold.
  - **Center Medallion**: Persistent circular **Wrist Mockup Studio** emblem directly between the two worlds and centered in the header on every page.
- **Dedicated E-Commerce Boutiques**:
  - **Men's Store (`#/men`)**: 36 distinct luxury watches sorted low-to-high in USD (`$1,850` – `$485,000`).
  - **Women's Store (`#/women`)**: 15 distinct luxury watches sorted low-to-high in USD (`$2,200` – `$295,000`).
- **Interactive Anatomical Wrist Mockup & Bespoke Customizer**:
  - Separate Men's and Women's wrist anatomy, 8 curated skin tones + continuous custom body-color picker + undertone slider, wrist circumference & mm case scaling, 6 sleeve/cuff outfits, companion diamond bracelet / forearm styling, 4 studio lighting moods, live watch DNA customization (metal, dial, bezel, strap), live ticking movement, and PNG snapshot export.
- **AI Watch Concierge & Demand Intelligence API (`POST /api/ai/watch-search`)**:
  - Collects user preferences (gender, budget, occasion, skin tone, market demand priority) in **English or বাংলা**, returns rich interactive watch cards with market demand scores, YoY appreciation trends, and waitlist info.
  - Works out-of-the-box with the built-in `valencour-horology-ai-v2` engine, and optionally upgrades to **Gemini** (`GEMINI_API_KEY`) or **OpenAI** (`OPENAI_API_KEY`).

## Running Locally

```bash
npm start
# Serves frontend + REST API on http://localhost:4173
```

### Optional Live LLM Integration
```bash
GEMINI_API_KEY=your_key npm start
# or
OPENAI_API_KEY=your_key npm start
```

### REST API Endpoints
- `GET /api/watches?gender=men&sort=price_asc`
- `GET /api/market-demand`
- `POST /api/ai/watch-search`
- `POST /api/concierge/book`
