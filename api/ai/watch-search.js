const catalog = require('../docs/js/catalog.js');
const aiClient = require('../docs/js/aiConcierge.js');

// Attach catalog for shared bilingual AI search logic in serverless runtime
globalThis.ValencourCatalog = catalog;

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Use POST' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const baseline = globalThis.ValencourAI
    ? globalThis.ValencourAI.searchLocal(body)
    : { ok: true, engine: 'seen-horology-ai-v3', recommendations: catalog.ALL_WATCHES.slice(0, 4).map(w => ({ id: w.id, matchScore: 92, reasons: [w.demandLabel], watch: w })) };

  // Optional live Gemini/OpenAI enrichment when server env key or request key is present
  const geminiKey = (body.provider === 'gemini' && body.apiKey) || process.env.GEMINI_API_KEY;
  const openaiKey = (body.provider === 'openai' && body.apiKey) || process.env.OPENAI_API_KEY;

  if (geminiKey || openaiKey) {
    try {
      const compact = catalog.ALL_WATCHES.map(w => `${w.id}|${w.gender}|${w.name}|$${w.price}|${w.category}|demand:${w.demandScore}|trend:${w.yoyTrend}`).join('\n');
      const sys = `You are SEEN Horology by Jayed Jaman Seen AI Watch Concierge. Reply STRICT JSON: {"reply":"short warm advisor message in user language","ids":["id1","id2","id3","id4"],"reasonsById":{"id1":["reason"]}}. Choose up to 4 IDs from:\n${compact}`;
      let parsed = null, engine = baseline.engine;
      if (geminiKey) {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: `${sys}\n\nQuery: ${body.query}\nPrefs: ${JSON.stringify(body.preferences || {})}` }] }], generationConfig: { responseMimeType: 'application/json' } })
        });
        if (r.ok) { const d = await r.json(); parsed = JSON.parse(d?.candidates?.[0]?.content?.parts?.[0]?.text || '{}'); engine = 'gemini-2.0-flash'; }
      } else if (openaiKey) {
        const r = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` },
          body: JSON.stringify({ model: 'gpt-4o-mini', response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: `Query: ${body.query}\nPrefs: ${JSON.stringify(body.preferences || {})}` }] })
        });
        if (r.ok) { const d = await r.json(); parsed = JSON.parse(d?.choices?.[0]?.message?.content || '{}'); engine = 'gpt-4o-mini'; }
      }
      if (parsed && Array.isArray(parsed.ids) && parsed.ids.length) {
        const byId = new Map(catalog.ALL_WATCHES.map(w => [w.id, w]));
        const recs = parsed.ids.map((id, i) => {
          const w = byId.get(id);
          return w ? { id: w.id, matchScore: 98 - i * 2, reasons: parsed.reasonsById?.[id] || [w.demandLabel], watch: w } : null;
        }).filter(Boolean);
        if (recs.length) return res.status(200).json({ ...baseline, engine, reply: parsed.reply || baseline.reply, recommendations: recs });
      }
    } catch (_) {}
  }

  return res.status(200).json(baseline);
};
