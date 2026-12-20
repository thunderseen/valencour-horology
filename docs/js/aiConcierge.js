/**
 * SEEN HOROLOGY (BY JAYED JAMAN SEEN) — Client AI Horology Concierge & Demand API Adapter
 * Calls POST /api/ai/watch-search when connected to the Node server,
 * and seamlessly runs identical built-in Bilingual Horology AI + optional
 * live Gemini/OpenAI API connection when used offline / in standalone mode.
 */
(function (root) {
  'use strict';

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

  function searchLocal(payload) {
    const catalog = root.ValencourCatalog;
    const query = String(payload.query || '').trim();
    const q = query.toLowerCase();
    const prefs = payload.preferences || {};
    const isBangla = /[\u0980-\u09FF]/.test(query) || payload.lang === 'bn';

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
    if (/(cheap|affordable|entry|low price|কম দাম|বাজেট)/i.test(q) && !maxPrice) maxPrice = 6500;
    if (/(most expensive|ultra|grail|billionaire|সবচেয়ে দামি|এক্সপেন্সিভ)/i.test(q) && !minPrice) minPrice = 50000;

    let demandFocus = prefs.demandFocus || 'balanced';
    if (/(demand|investment|resell|appreciation|waitlist|rare|collect|ডিমান্ড|চাহিদা|ইনভেস্টমেন্ট|বিরল)/i.test(q)) {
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
      /(office|business|executive|অফিস)/i.test(q) ? 'office' :
      /(party|gala|evening|পার্টি|গালা)/i.test(q) ? 'gala' :
      /(sport|dive|swim|স্পোর্ট|ডাইভ)/i.test(q) ? 'sport' :
      /(travel|gmt|flight|ভ্রমণ)/i.test(q) ? 'travel' :
      /(invest|collector|ইনভেস্ট)/i.test(q) ? 'investment' : null
    );

    const wantDiamond = /(diamond|jewelry|pave|baguette|ডায়মন্ড|জুয়েলারি)/i.test(q);
    const wantTourbillon = /(tourbillon|ট্যুরবিলন)/i.test(q);
    const wantChrono = /(chrono|racing|panda|ক্রোনো)/i.test(q);
    const wantSkeleton = /(skeleton|openwork|rm|স্কেলিটন)/i.test(q);
    const wantMoon = /(moon|astro|star|মুনফেজ)/i.test(q);
    const wantEmerald = /(emerald|green|সবুজ|এমেরাল্ড)/i.test(q);
    const wantBlue = /(blue|navy|ice|নীল)/i.test(q);
    const wantBlack = /(black|obsidian|stealth|কালো)/i.test(q);
    const wantPearl = /(pearl|mop|white|সাদা|পার্ল)/i.test(q);

    const pool = catalog.ALL_WATCHES.filter(w => !gender || w.gender === gender);
    const scored = pool.map(w => {
      let score = 50;
      const reasons = [];

      if (maxPrice !== null) {
        if (w.price <= maxPrice) {
          score += 22;
          reasons.push(isBangla ? `$${maxPrice.toLocaleString()} বাজেটের মধ্যে` : `Within $${maxPrice.toLocaleString()} budget`);
        } else if (w.price <= maxPrice * 1.18) score += 4;
        else score -= 35;
      }
      if (minPrice !== null) {
        if (w.price >= minPrice) score += 16;
        else score -= 28;
      }

      if (demandFocus === 'highest-demand') {
        score += (w.demandScore - 75) * 1.45;
        if (w.demandScore >= 94) {
          reasons.push(isBangla ? `সর্বোচ্চ ডিমান্ড (${w.demandScore}/100 • ${w.yoyTrend})` : `Top Demand (${w.demandScore}/100 • ${w.yoyTrend})`);
        }
      } else if (demandFocus === 'ready-boutique' && w.waitlist === 'In Boutique') {
        score += 20;
        reasons.push(isBangla ? 'বুটিকে তাৎক্ষণিক অ্যাভেইলেবল' : 'Immediate Boutique Stock');
      } else {
        score += (w.demandScore - 80) * 0.5;
      }

      if (metal) {
        if (w.metalKey === metal || (metal === 'gold' && w.metalKey === 'twotone')) {
          score += 20;
          reasons.push(isBangla ? `${w.caseMaterial} ফিনিশ` : `${w.caseMaterial} match`);
        } else score -= 6;
      }

      if (occasion && w.occasions.includes(occasion)) {
        score += 15;
        reasons.push(isBangla ? `${occasion} ইভেন্টের জন্য সেরা` : `Curated for ${occasion}`);
      }

      if (skinTone) {
        const warmMetals = ['gold', 'rosegold', 'twotone'].includes(w.metalKey);
        const richDials = /(emerald|champagne|salmon|bordeaux|olive|gold)/i.test(w.dialName);
        if ((skinTone === 'deep' || skinTone === 'brown') && (warmMetals || richDials)) {
          score += 14;
          reasons.push(isBangla ? 'আপনার বডি কালারে দারুণ কন্ট্রাস্ট দেবে' : 'Elevates warm & deep skin tones');
        } else if (w.skinMatch.includes(skinTone)) {
          score += 8;
        }
      }

      if (wantDiamond && (w.bezelType === 'diamond' || w.indexStyle === 'diamond' || w.category === 'High Jewelry')) { score += 22; reasons.push(isBangla ? 'ভিভিএস১ ডায়মন্ড সেটিং' : 'VVS1 Diamonds'); }
      if (wantTourbillon && w.complications.includes('tourbillon')) { score += 26; reasons.push(isBangla ? 'ফ্লাইং ট্যুরবিলন' : 'Flying Tourbillon'); }
      if (wantChrono && w.complications.includes('chronograph')) { score += 22; reasons.push(isBangla ? 'ক্রোনোগ্রাফ ক্যালিবার' : 'Chronograph'); }
      if (wantSkeleton && w.dialTexture === 'skeleton') { score += 26; reasons.push(isBangla ? 'ওপেনওয়ার্কড স্কেলিটন' : 'Openworked Skeleton'); }
      if (wantMoon && w.complications.includes('moonphase')) { score += 22; reasons.push(isBangla ? 'অ্যাস্ট্রোনমিক্যাল মুনফেজ' : 'Astronomical Moonphase'); }
      if (wantEmerald && /(emerald|green|olive)/i.test(w.dialName)) { score += 20; reasons.push(isBangla ? 'এমেরাল্ড গ্রিন ডায়াল' : 'Emerald Green Dial'); }
      if (wantBlue && /(blue|navy|ice|indigo|ocean)/i.test(w.dialName)) { score += 18; reasons.push(isBangla ? 'ব্লু / আইস ডায়াল' : 'Blue / Glacier Dial'); }
      if (wantBlack && /(black|obsidian|noir)/i.test(w.dialName)) { score += 16; reasons.push(isBangla ? 'অবসিডিয়ান ব্ল্যাক' : 'Obsidian Black'); }
      if (wantPearl && /(pearl|ivory|white|opaline)/i.test(w.dialName)) { score += 18; reasons.push(isBangla ? 'মাদার-অব-পার্ল / আইভরি' : 'Mother-of-Pearl / Ivory'); }

      if (query.length >= 2) {
        const hay = `${w.name} ${w.maison} ${w.category} ${w.dialName} ${w.caseMaterial} ${w.ref}`.toLowerCase();
        for (const token of q.split(/\s+/).filter(t => t.length > 2)) {
          if (hay.includes(token)) score += 10;
        }
      }

      if (reasons.length === 0) {
        reasons.push(isBangla ? `${w.demandLabel} • ${w.yoyTrend} গ্রোথ` : `${w.demandLabel} • ${w.yoyTrend} YoY`);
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

    return {
      ok: true,
      engine: 'seen-horology-ai-v3',
      timestamp: new Date().toISOString(),
      collectedProfile: {
        gender: gender || 'Both Men & Women',
        budgetRange: maxPrice ? `Up to $${maxPrice.toLocaleString()}` : minPrice ? `$${minPrice.toLocaleString()}+` : 'All Tiers ($1,850 – $485,000)',
        demandPriority: demandFocus === 'highest-demand' ? 'Highest Demand & Investment' : demandFocus === 'ready-boutique' ? 'Immediate Boutique Stock' : 'Balanced Luxury & Value',
        occasion: occasion || 'Versatile',
        metal: metal || 'All Precious Metals',
        skinTone: skinTone || 'Universal'
      },
      demandBrief: {
        averageDemandScore: avgDemand,
        topAppreciation: highestItem?.yoyTrend || '+14.0%',
        waitlistInsight: highestItem?.waitlist || 'In Boutique'
      },
      reply: isBangla
        ? `আপনার পছন্দ ও মার্কেট ডিমান্ড বিশ্লেষণ করে সেরা ${top.length}টি লাক্সারি ঘড়ি বাছাই করেছি। গড় ডিমান্ড স্কোর ${avgDemand}/100, এবং শীর্ষ বাছাই ${highestItem?.name} (${highestItem?.demandLabel}, ${highestItem?.yoyTrend})। যেকোনো কার্ডে "Try on Wrist" ক্লিক করে আপনার বডি কালারে পরে দেখুন!`
        : `Based on your preferences and market demand analytics, here are ${top.length} curated SEEN Horology timepieces. Average Demand Index is ${avgDemand}/100, led by the ${highestItem?.name} (${highestItem?.demandLabel}, ${highestItem?.yoyTrend} YoY). Click "Try on Wrist" on any card to preview on your customized skin tone.`,
      followUpPrompts: isBangla
        ? ['রোজ গোল্ড ও ডায়মন্ড ঘড়ি দেখাও', '$15,000 এর নিচে হাই ডিমান্ড ঘড়ি', 'শ্যামলা/গাঢ় স্কিন টোনের সেরা ঘড়ি']
        : ['Highest-demand collector icons', 'Rose gold watches for deep skin tones', 'Luxury Swiss watches under $12,000'],
      recommendations: top.map(r => ({
        id: r.watch.id,
        matchScore: r.matchScore,
        reasons: r.reasons,
        watch: r.watch
      }))
    };
  }

  async function callDirectLLM(payload, baseline) {
    const key = (payload.apiKey || '').trim();
    if (!key) return baseline;
    const cat = root.ValencourCatalog;
    const catalogCompact = cat.ALL_WATCHES.map(w =>
      `${w.id}|${w.gender}|${w.name}|$${w.price}|${w.category}|${w.caseMaterial}|${w.dialName}|demand:${w.demandScore}|trend:${w.yoyTrend}`
    ).join('\n');
    const sys = `You are SEEN Horology by Jayed Jaman Seen AI Watch Concierge. Reply in STRICT JSON: {"reply":"warm advisor note in user language","ids":["id1","id2","id3","id4"],"reasonsById":{"id1":["reason"]}}. Choose up to 4 IDs strictly from:\n${catalogCompact}`;

    try {
      let parsed = null, engine = baseline.engine;
      if (payload.provider === 'gemini') {
        const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${sys}\n\nQuery: ${payload.query}\nPreferences: ${JSON.stringify(payload.preferences || {})}` }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.3 }
          })
        });
        if (resp.ok) {
          const d = await resp.json();
          parsed = JSON.parse(d?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
          engine = 'gemini-2.0-flash';
        }
      } else if (payload.provider === 'openai') {
        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
          body: JSON.stringify({
            model: 'gpt-4o-mini', response_format: { type: 'json_object' },
            messages: [{ role: 'system', content: sys }, { role: 'user', content: `Query: ${payload.query}\nPreferences: ${JSON.stringify(payload.preferences || {})}` }]
          })
        });
        if (resp.ok) {
          const d = await resp.json();
          parsed = JSON.parse(d?.choices?.[0]?.message?.content || '{}');
          engine = 'gpt-4o-mini';
        }
      }
      if (parsed && Array.isArray(parsed.ids) && parsed.ids.length) {
        const byId = new Map(cat.ALL_WATCHES.map(w => [w.id, w]));
        const recs = parsed.ids.map((id, i) => {
          const w = byId.get(id);
          return w ? { id: w.id, matchScore: 98 - i * 2, reasons: parsed.reasonsById?.[id] || [`${w.demandLabel} (${w.demandScore}/100)`], watch: w } : null;
        }).filter(Boolean);
        if (recs.length) return { ...baseline, engine, reply: parsed.reply || baseline.reply, recommendations: recs };
      }
    } catch (_) {}
    return baseline;
  }

  /**
   * Primary API call: calls live Node backend on localhost/custom server,
   * and uses built-in bilingual Horology AI + optional direct Gemini/OpenAI API on GitHub Pages.
   */
  async function search(payload) {
    const isStaticPages = typeof window !== 'undefined' && window.location &&
      (window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:');

    if (!isStaticPages && typeof window !== 'undefined' && window.location && window.location.protocol.startsWith('http')) {
      try {
        const res = await fetch('./api/ai/watch-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) return await res.json();
      } catch (_) {}
    }
    const baseline = searchLocal(payload);
    return await callDirectLLM(payload, baseline);
  }

  root.ValencourAI = { search, searchLocal };
})(typeof window !== 'undefined' ? window : globalThis);
