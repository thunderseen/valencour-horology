/**
 * SEEN HOROLOGY — BY JAYED JAMAN SEEN — Full-Stack Server & AI Watch Demand API
 * Zero-dependency Node.js HTTP server serving static assets + REST API:
 *   GET  /api/watches
 *   GET  /api/market-demand
 *   POST /api/ai/watch-search  (Gemini / OpenAI optional live LLM + Built-in Bilingual Horology AI)
 *   POST /api/concierge/book
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const catalog = require('./docs/js/catalog.js');

const PORT = Number(process.env.PORT || 4173);
const PUBLIC_DIR = path.join(__dirname, 'docs');
const APPOINTMENTS = [];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

// --- Bilingual (English + Bangla) Semantic Horology & Market Demand AI Engine ---
function parseNumericBudget(text) {
  const normalized = text
    .replace(/[০-৯]/g, d => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .replace(/,/g, '');

  const kMatch = normalized.match(/\$?\s*(\d+(?:\.\d+)?)\s*k\b/i);
  if (kMatch) return Math.round(parseFloat(kMatch[1]) * 1000);

  const bnThousand = normalized.match(/(\d+(?:\.\d+)?)\s*(?:হাজার|hazar|hajar)/i);
  if (bnThousand) return Math.round(parseFloat(bnThousand[1]) * 1000);

  const usdMatch = normalized.match(/\$\s*(\d{3,6})/);
  if (usdMatch) return parseInt(usdMatch[1], 10);

  const plainNum = normalized.match(/\b(\d{4,6})\b/);
  if (plainNum) return parseInt(plainNum[1], 10);

  return null;
}

function runLocalHorologyAI(payload) {
  const query = String(payload.query || '').trim();
  const q = query.toLowerCase();
  const prefs = payload.preferences || {};
  const isBangla = /[\u0980-\u09FF]/.test(query) || payload.lang === 'bn';

  // 1. Collect & infer preferences from both structured selectors and free-text query
  let gender = prefs.gender && prefs.gender !== 'any' ? prefs.gender : null;
  if (/(women|woman|lady|ladies|wife|girlfriend|female|pour elle|মেয়ে|নারী|মহিলা|স্ত্রী)/i.test(q)) gender = 'women';
  else if (/(men|man|male|boy|husband|gentleman|pour lui|ছেলে|পুরুষ)/i.test(q)) gender = 'men';

  let maxPrice = null;
  let minPrice = null;
  if (prefs.budget === 'under-5k') maxPrice = 5000;
  else if (prefs.budget === '5k-15k') { minPrice = 5000; maxPrice = 15000; }
  else if (prefs.budget === '15k-50k') { minPrice = 15000; maxPrice = 50000; }
  else if (prefs.budget === 'over-50k') minPrice = 50000;

  const parsedBudget = parseNumericBudget(q);
  if (parsedBudget) {
    if (/(above|over|min|minimum|beshi|বেশি|উপরে)/i.test(q)) minPrice = parsedBudget;
    else maxPrice = parsedBudget;
  }
  if (/(cheap|affordable|entry|low price|কম দাম|বাজেট ফ্রেন্ডলি)/i.test(q) && !maxPrice) maxPrice = 6500;
  if (/(most expensive|ultra|grail|billionaire|সবচেয়ে দামি|এক্সপেন্সিভ|হাই এন্ড)/i.test(q) && !minPrice) minPrice = 50000;

  let demandFocus = prefs.demandFocus || 'balanced';
  if (/(demand|investment|resell|appreciation|waitlist|rare|collect|ডিমান্ড|চাহিদা|ইনভেস্টমেন্ট|বিরল|রিসেল)/i.test(q)) {
    demandFocus = 'highest-demand';
  } else if (/(available|in stock|no wait|এখনই|স্টকে)/i.test(q)) {
    demandFocus = 'ready-boutique';
  }

  let skinTone = prefs.skinTone && prefs.skinTone !== 'any' ? prefs.skinTone : null;
  if (/(deep|dark|ebony|espresso|কালো|গাঢ়)/i.test(q)) skinTone = 'deep';
  else if (/(brown|caramel|chestnut|বাদামি|শ্যামলা)/i.test(q)) skinTone = 'brown';
  else if (/(olive|tan|honey|তামাটে)/i.test(q)) skinTone = 'olive';
  else if (/(fair|porcelain|ivory|ফর্সা)/i.test(q)) skinTone = 'fair';

  let metal = prefs.metal && prefs.metal !== 'any' ? prefs.metal : null;
  if (/(rose gold|everose|রোজ গোল্ড)/i.test(q)) metal = 'rosegold';
  else if (/(yellow gold|gold|সোনা|গোল্ড)/i.test(q)) metal = 'gold';
  else if (/(platinum|white gold|প্ল্যাটিনাম)/i.test(q)) metal = 'platinum';
  else if (/(titanium|টাইটেনিয়াম)/i.test(q)) metal = 'titanium';
  else if (/(ceramic|carbon|সিরামিক|কার্বন)/i.test(q)) metal = 'ceramic';
  else if (/(steel|স্টিল)/i.test(q)) metal = 'steel';

  const occasion = prefs.occasion && prefs.occasion !== 'any' ? prefs.occasion : (
    /(wedding|bridal|বিয়ে|ওয়েডিং)/i.test(q) ? 'wedding' :
    /(office|business|executive|অফিস|কর্পোরেট)/i.test(q) ? 'office' :
    /(party|gala|evening|পার্টি|গালা)/i.test(q) ? 'gala' :
    /(sport|dive|swim|স্পোর্ট|ডাইভ)/i.test(q) ? 'sport' :
    /(travel|gmt|flight|ভ্রমণ)/i.test(q) ? 'travel' :
    /(invest|collector|ইনভেস্ট)/i.test(q) ? 'investment' : null
  );

  // Keyword intent boosters
  const wantDiamond = /(diamond|jewelry|pave|baguette|ডায়মন্ড|জুয়েলারি)/i.test(q);
  const wantTourbillon = /(tourbillon|ট্যুরবিলন)/i.test(q);
  const wantChrono = /(chrono|racing|panda|ক্রোনো)/i.test(q);
  const wantSkeleton = /(skeleton|openwork|rm|স্কেলিটন)/i.test(q);
  const wantMoon = /(moon|astro|star|মুনফেজ)/i.test(q);
  const wantEmerald = /(emerald|green|সবুজ|এমেরাল্ড)/i.test(q);
  const wantBlue = /(blue|navy|ice|নীল)/i.test(q);
  const wantBlack = /(black|obsidian|stealth|কালো)/i.test(q);
  const wantPearl = /(pearl|mop|white|সাদা|পার্ল)/i.test(q);

  // 2. Score all 51 watches
  const pool = catalog.ALL_WATCHES.filter(w => !gender || w.gender === gender);
  const scored = pool.map(w => {
    let score = 50;
    const reasons = [];

    // Price fit
    if (maxPrice !== null) {
      if (w.price <= maxPrice) {
        score += 22;
        reasons.push(isBangla ? `$${maxPrice.toLocaleString()} বাজেটের মধ্যে` : `Within $${maxPrice.toLocaleString()} budget`);
      } else if (w.price <= maxPrice * 1.18) {
        score += 4;
      } else {
        score -= 35;
      }
    }
    if (minPrice !== null) {
      if (w.price >= minPrice) score += 16;
      else score -= 28;
    }

    // Demand priority
    if (demandFocus === 'highest-demand') {
      score += (w.demandScore - 75) * 1.45;
      if (w.demandScore >= 94) {
        reasons.push(isBangla
          ? `সর্বোচ্চ ডিমান্ড (${w.demandScore}/100 • ${w.yoyTrend})`
          : `Top Market Demand (${w.demandScore}/100 • ${w.yoyTrend})`);
      }
    } else if (demandFocus === 'ready-boutique') {
      if (w.waitlist === 'In Boutique') {
        score += 20;
        reasons.push(isBangla ? 'বুটিকে তাৎক্ষণিক অ্যাভেইলেবল' : 'Immediate Boutique Availability');
      }
    } else {
      score += (w.demandScore - 80) * 0.5;
    }

    // Metal match
    if (metal) {
      if (w.metalKey === metal || (metal === 'gold' && w.metalKey === 'twotone')) {
        score += 20;
        reasons.push(isBangla ? `${w.caseMaterial} ফিনিশ ম্যাচ` : `${w.caseMaterial} preference match`);
      } else {
        score -= 6;
      }
    }

    // Occasion match
    if (occasion && w.occasions.includes(occasion)) {
      score += 15;
      reasons.push(isBangla ? `${occasion} স্টাইলের জন্য আদর্শ` : `Ideal for ${occasion} wear`);
    }

    // Skin tone harmony
    if (skinTone) {
      const warmMetals = ['gold', 'rosegold', 'twotone'].includes(w.metalKey);
      const richDials = /(emerald|champagne|salmon|bordeaux|olive|gold)/i.test(w.dialName);
      if ((skinTone === 'deep' || skinTone === 'brown') && (warmMetals || richDials)) {
        score += 14;
        reasons.push(isBangla ? 'আপনার স্কিন টোনে অসাধারণ কন্ট্রাস্ট দেবে' : 'Elevates warm/deep complexions');
      } else if (w.skinMatch.includes(skinTone)) {
        score += 8;
        reasons.push(isBangla ? 'স্কিন টোনের সাথে দারুণ মানানসই' : 'Balanced contrast for skin tone');
      }
    }

    // Complication & color matches
    if (wantDiamond && (w.bezelType === 'diamond' || w.indexStyle === 'diamond' || w.category === 'High Jewelry')) {
      score += 22; reasons.push(isBangla ? 'ভিভিএস১ ডায়মন্ড সেটিং' : 'VVS1 Diamond setting');
    }
    if (wantTourbillon && w.complications.includes('tourbillon')) {
      score += 26; reasons.push(isBangla ? 'ফ্লাইং ট্যুরবিলন কমপ্লিকেশন' : 'Flying Tourbillon complication');
    }
    if (wantChrono && w.complications.includes('chronograph')) {
      score += 22; reasons.push(isBangla ? 'ক্রোনোগ্রাফ ক্যালিবার' : 'Precision Chronograph');
    }
    if (wantSkeleton && w.dialTexture === 'skeleton') {
      score += 26; reasons.push(isBangla ? 'ওপেনওয়ার্কড স্কেলিটন ডায়াল' : 'Openworked Skeleton architecture');
    }
    if (wantMoon && w.complications.includes('moonphase')) {
      score += 22; reasons.push(isBangla ? 'অ্যাস্ট্রোনমিক্যাল মুনফেজ' : 'Astronomical Moonphase');
    }
    if (wantEmerald && /(emerald|green|olive)/i.test(w.dialName)) {
      score += 20; reasons.push(isBangla ? 'এমেরাল্ড/গ্রিন ডায়াল ম্যাচ' : 'Emerald/Green dial match');
    }
    if (wantBlue && /(blue|navy|ice|indigo|ocean)/i.test(w.dialName)) {
      score += 18; reasons.push(isBangla ? 'ব্লু/আইস ডায়াল ম্যাচ' : 'Blue/Ice dial match');
    }
    if (wantBlack && /(black|obsidian|noir)/i.test(w.dialName)) {
      score += 16; reasons.push(isBangla ? 'অবসিডিয়ান ব্ল্যাক ডায়াল' : 'Obsidian Black aesthetic');
    }
    if (wantPearl && /(pearl|ivory|white|opaline)/i.test(w.dialName)) {
      score += 18; reasons.push(isBangla ? 'মাদার-অব-পার্ল / আইভরি ডায়াল' : 'Mother-of-Pearl / Ivory finish');
    }

    // Direct text overlap on name/category/maison
    if (query.length >= 2) {
      const hay = `${w.name} ${w.maison} ${w.category} ${w.dialName} ${w.caseMaterial} ${w.ref}`.toLowerCase();
      for (const token of q.split(/\s+/).filter(t => t.length > 2)) {
        if (hay.includes(token)) score += 10;
      }
    }

    if (reasons.length === 0) {
      reasons.push(isBangla
        ? `${w.demandLabel} • ${w.yoyTrend} মার্কেট গ্রোথ`
        : `${w.demandLabel} • ${w.yoyTrend} annual appreciation`);
    }

    return {
      watch: w,
      rawScore: score,
      matchScore: Math.max(76, Math.min(99, Math.round(62 + score * 0.36))),
      reasons: reasons.slice(0, 3)
    };
  });

  scored.sort((a, b) => b.rawScore - a.rawScore || b.watch.demandScore - a.watch.demandScore);
  const top = scored.slice(0, 4);

  const avgDemand = Math.round(top.reduce((s, r) => s + r.watch.demandScore, 0) / Math.max(1, top.length));
  const highestItem = top[0]?.watch;

  const collectedProfile = {
    gender: gender || 'Both Men & Women',
    budgetRange: maxPrice ? `Up to $${maxPrice.toLocaleString()}` : minPrice ? `$${minPrice.toLocaleString()}+` : 'All Tiers ($1,850 – $485,000)',
    demandPriority: demandFocus === 'highest-demand' ? 'Highest Demand & Investment' : demandFocus === 'ready-boutique' ? 'Immediate Boutique Stock' : 'Balanced Luxury & Value',
    occasion: occasion || 'Versatile',
    metal: metal || 'All Precious Metals',
    skinTone: skinTone || 'Universal'
  };

  const reply = isBangla
    ? `আপনার পছন্দ ও মার্কেট ডিমান্ড বিশ্লেষণ করে সেরা ${top.length}টি লাক্সারি ঘড়ি বাছাই করেছি। এই কালেকশনের গড় মার্কেট ডিমান্ড স্কোর **${avgDemand}/100**, এবং শীর্ষ বাছাই **${highestItem?.name}** (${highestItem?.demandLabel}, ${highestItem?.yoyTrend} ভ্যালু গ্রোথ)। নিচের যেকোনো কার্ড থেকে সরাসরি আপনার হাতে (Wrist Mockup) পরে দেখতে পারবেন!`
    : `Based on your taste profile and live secondary-market demand analytics, I curated the top ${top.length} SEEN Horology timepieces. Average Demand Index is **${avgDemand}/100**, led by the **${highestItem?.name}** (${highestItem?.demandLabel}, ${highestItem?.yoyTrend} YoY appreciation). Tap any card below to try it on your wrist in our Mockup Studio.`;

  const followUpPrompts = isBangla
    ? [
        'রোজ গোল্ড এবং ডায়মন্ড ঘড়ি দেখাও',
        '$10,000 এর নিচে সবচেয়ে হাই ডিমান্ড ঘড়ি',
        'গাঢ় বা শ্যামলা স্কিন টোনের জন্য সেরা ঘড়ি'
      ]
    : [
        'Show highest-demand investment pieces',
        'Rose gold watches for warm/deep skin tones',
        'Best Swiss watches under $12,000'
      ];

  return {
    ok: true,
    engine: 'seen-horology-ai-v3',
    timestamp: new Date().toISOString(),
    collectedProfile,
    demandBrief: {
      averageDemandScore: avgDemand,
      topAppreciation: highestItem?.yoyTrend || '+14.0%',
      waitlistInsight: highestItem?.waitlist || 'In Boutique'
    },
    reply,
    followUpPrompts,
    recommendations: top.map(r => ({
      id: r.watch.id,
      matchScore: r.matchScore,
      reasons: r.reasons,
      watch: r.watch
    }))
  };
}

// Optional live external LLM enrichment (Gemini / OpenAI) when user supplies API key or env var
async function callExternalLLMIfConfigured(payload, baseline) {
  const provider = payload.provider || 'auto';
  const geminiKey = payload.apiKey && provider === 'gemini' ? payload.apiKey : (provider !== 'openai' ? process.env.GEMINI_API_KEY : '');
  const openaiKey = payload.apiKey && provider === 'openai' ? payload.apiKey : (provider !== 'gemini' ? process.env.OPENAI_API_KEY : '');

  const catalogCompact = catalog.ALL_WATCHES.map(w =>
    `${w.id}|${w.gender}|${w.name}|$${w.price}|${w.category}|${w.caseMaterial}|${w.dialName}|demand:${w.demandScore}|trend:${w.yoyTrend}|wait:${w.waitlist}`
  ).join('\n');

  const systemPrompt = `You are the Master Horologist & Market Demand AI Concierge for SEEN Horology by Jayed Jaman Seen.
Analyze the user's preferences (may be in Bengali or English) and return STRICT JSON ONLY:
{"reply": "concise warm luxury advisor answer in same language as user", "ids": ["id1","id2","id3","id4"], "reasonsById": {"id1": ["reason1","reason2"]}}
Choose up to 4 watch IDs strictly from this catalog:\n${catalogCompact}`;

  try {
    if (geminiKey) {
      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nUser query: ${payload.query}\nSelected preferences: ${JSON.stringify(payload.preferences || {})}` }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.3 }
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        const txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const parsed = JSON.parse(txt);
        return mergeLLMOutput(parsed, baseline, 'gemini-2.0-flash');
      }
    } else if (openaiKey) {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Query: ${payload.query}\nPreferences: ${JSON.stringify(payload.preferences || {})}` }
          ]
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        const parsed = JSON.parse(data?.choices?.[0]?.message?.content || '{}');
        return mergeLLMOutput(parsed, baseline, 'gpt-4o-mini');
      }
    }
  } catch (err) {
    baseline.llmFallbackNote = `External API fallback used (${err.message})`;
  }
  return baseline;
}

function mergeLLMOutput(parsed, baseline, engineName) {
  if (!parsed || !Array.isArray(parsed.ids) || parsed.ids.length === 0) return baseline;
  const byId = new Map(catalog.ALL_WATCHES.map(w => [w.id, w]));
  const recs = parsed.ids
    .map((id, idx) => {
      const w = byId.get(id);
      if (!w) return null;
      return {
        id: w.id,
        matchScore: 98 - idx * 2,
        reasons: (parsed.reasonsById && parsed.reasonsById[id]) || [`${w.demandLabel} (${w.demandScore}/100)`],
        watch: w
      };
    })
    .filter(Boolean);

  if (recs.length === 0) return baseline;
  return {
    ...baseline,
    engine: engineName,
    reply: parsed.reply || baseline.reply,
    recommendations: recs
  };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 200_000) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch (e) { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, obj) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(obj, null, 2));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname;

  // --- REST API ENDPOINTS ---
  if (pathname === '/api/watches' && req.method === 'GET') {
    const gender = parsedUrl.searchParams.get('gender');
    const category = parsedUrl.searchParams.get('category');
    const minPrice = Number(parsedUrl.searchParams.get('minPrice') || 0);
    const maxPrice = Number(parsedUrl.searchParams.get('maxPrice') || Infinity);
    const sort = parsedUrl.searchParams.get('sort') || 'price_asc';

    let items = catalog.ALL_WATCHES.filter(w => {
      if (gender && w.gender !== gender) return false;
      if (category && category !== 'All' && w.category !== category) return false;
      if (w.price < minPrice || w.price > maxPrice) return false;
      return true;
    });

    if (sort === 'price_desc') items.sort((a, b) => b.price - a.price);
    else if (sort === 'demand_desc') items.sort((a, b) => b.demandScore - a.demandScore);
    else items.sort((a, b) => a.price - b.price);

    return sendJson(res, 200, {
      total: items.length,
      currency: 'USD',
      mensCount: catalog.MENS_WATCHES.length,
      womensCount: catalog.WOMENS_WATCHES.length,
      watches: items
    });
  }

  if (pathname === '/api/market-demand' && req.method === 'GET') {
    const topMen = [...catalog.MENS_WATCHES].sort((a, b) => b.demandScore - a.demandScore).slice(0, 5);
    const topWomen = [...catalog.WOMENS_WATCHES].sort((a, b) => b.demandScore - a.demandScore).slice(0, 5);
    return sendJson(res, 200, {
      updatedAt: new Date().toISOString(),
      marketSentiment: 'Bullish on Rare Steel Icons, Rose Gold Dress, & Haute Joaillerie',
      topDemandMen: topMen.map(w => ({ id: w.id, name: w.name, price: w.price, demandScore: w.demandScore, yoyTrend: w.yoyTrend, waitlist: w.waitlist })),
      topDemandWomen: topWomen.map(w => ({ id: w.id, name: w.name, price: w.price, demandScore: w.demandScore, yoyTrend: w.yoyTrend, waitlist: w.waitlist }))
    });
  }

  if (pathname === '/api/ai/watch-search' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const baseline = runLocalHorologyAI(body);
      const finalResult = await callExternalLLMIfConfigured(body, baseline);
      return sendJson(res, 200, finalResult);
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (pathname === '/api/concierge/book' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const booking = {
        confirmationCode: 'VL-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
        createdAt: new Date().toISOString(),
        ...body
      };
      APPOINTMENTS.push(booking);
      return sendJson(res, 201, { ok: true, booking });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // --- STATIC FILE SERVING ---
  const safePath = pathname === '/' ? '/index.html' : pathname;
  let filePath = path.join(PUBLIC_DIR, path.normalize(safePath).replace(/^(\.\.[/\\])+/, ''));
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(PUBLIC_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`SEEN Horology by Jayed Jaman Seen — Luxury Watch Store & AI API running on http://localhost:${PORT}`);
});
