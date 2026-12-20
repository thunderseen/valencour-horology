/**
 * MAISON VALENCOUR GENÈVE — Full SPA Controller
 * Split Landing (Left: Women's Luxury | Center: Wrist Mockup | Right: Men's Luxury),
 * Separate Men's (36 watches) & Women's (15 watches) E-Commerce Boutiques,
 * Interactive Anatomical Wrist Mockup Customizer, AI Demand Concierge API,
 * Watch Dossier, Side-by-Side Comparator, Bag, Wishlist & Private Salon Booking.
 */
(function () {
  'use strict';

  const CAT = window.ValencourCatalog;
  const REN = window.ValencourRenderer;
  const WRIST = window.ValencourWristStudio;
  const AI = window.ValencourAI;

  // Currency rates (USD primary per user request, optional display switcher)
  const CURRENCIES = {
    USD: { symbol: '$', rate: 1, label: 'USD $' },
    BDT: { symbol: '৳', rate: 120, label: 'BDT ৳' },
    EUR: { symbol: '€', rate: 0.92, label: 'EUR €' },
    GBP: { symbol: '£', rate: 0.79, label: 'GBP £' }
  };

  // Bilingual dictionary (English + বাংলা)
  const I18N = {
    en: {
      maison: 'VALENCOUR',
      submark: 'GENÈVE • DEPUIS 1884',
      womenEyebrow: 'POUR ELLE • LEFT GALLERY',
      womenTitle: 'Women’s Haute Joaillerie',
      womenSub: 'Luminous 18k rose gold, iridescent mother-of-pearl, and VVS1 diamond timepieces crafted for luminous elegance.',
      womenCta: 'Enter Women’s Boutique',
      menEyebrow: 'POUR LUI • RIGHT GALLERY',
      menTitle: 'Men’s Haute Horlogerie',
      menSub: 'Precision chronographs, ceramic divers, octagonal icons, and hand-finished flying tourbillons from Geneva.',
      menCta: 'Enter Men’s Boutique',
      centerMockupTitle: 'Wrist Mockup',
      centerMockupSub: 'Try On & Customize',
      aiConcierge: 'AI Concierge',
      switchMen: 'Men’s (36)',
      switchWomen: 'Women’s (15)',
      splitHome: 'Split Home',
      bag: 'Bag',
      vault: 'Vault',
      tryOnWrist: 'Try on Wrist',
      addToBag: 'Add to Bag',
      inspect: 'Inspect',
      sortLowHigh: 'Price: Low to High ($)',
      sortHighLow: 'Price: High to Low ($)',
      sortDemand: 'Highest Market Demand',
      allStyles: 'All Pieces',
      heroSearchPlaceholder: 'Ask AI: "High-demand watch under $15k" or বাংলা...'
    },
    bn: {
      maison: 'VALENCOUR',
      submark: 'জেনেভা • ১৮৮৪ থেকে',
      womenEyebrow: 'মেয়েদের কালেকশন • বাম গ্যালারি',
      womenTitle: 'মেয়েদের লাক্সারি ঘড়ি',
      womenSub: '১৮ ক্যারেট রোজ গোল্ড, মাদার-অব-পার্ল এবং ভিভিএস১ ডায়মন্ড খচিত অভিজাত ১৫টি নারীদের লাক্সারি ঘড়ি।',
      womenCta: 'মেয়েদের কালেকশন দেখুন',
      menEyebrow: 'ছেলেদের কালেকশন • ডান গ্যালারি',
      menTitle: 'ছেলেদের লাক্সারি ঘড়ি',
      menSub: 'সুইস ক্রোনোগ্রাফ, ডাইভার, অক্টাগোনাল আইকন এবং বিরল ফ্লাইং ট্যুরবিলন — ৩৬টি এক্সপেন্সিভ ঘড়ির সম্ভার।',
      menCta: 'ছেলেদের কালেকশন দেখুন',
      centerMockupTitle: 'মকআপ স্টুডিও',
      centerMockupSub: 'হাতে পরে কাস্টমাইজ',
      aiConcierge: 'এআই সার্চ',
      switchMen: 'ছেলেদের (৩৬)',
      switchWomen: 'মেয়েদের (১৫)',
      splitHome: 'হোম পেইজ',
      bag: 'ব্যাগ',
      vault: 'পছন্দ',
      tryOnWrist: 'হাতে দেখুন',
      addToBag: 'ব্যাগে যোগ',
      inspect: 'বিস্তারিত',
      sortLowHigh: 'দাম: কম থেকে বেশি ($)',
      sortHighLow: 'দাম: বেশি থেকে কম ($)',
      sortDemand: 'সর্বোচ্চ ডিমান্ড',
      allStyles: 'সব ঘড়ি',
      heroSearchPlaceholder: 'AI কে বলুন: "$15,000 এর মধ্যে হাই ডিমান্ড ঘড়ি"...'
    }
  };

  function loadStorage(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (_) { return fallback; }
  }

  function saveStorage(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  }

  // --- GLOBAL APP STATE ---
  const state = {
    route: parseRoute(),
    lang: loadStorage('vl_lang', 'en'),
    currency: loadStorage('vl_currency', 'USD'),
    filters: {
      category: 'All',
      metal: 'All',
      sort: 'price_asc', // Default Low -> High USD per user request!
      search: '',
      maxPrice: 500000
    },
    bag: loadStorage('vl_bag', []),
    wishlist: loadStorage('vl_wishlist', []),
    compareIds: [],
    bagTab: 'bag', // 'bag' | 'vault'

    // Interactive Wrist Mockup Studio state
    mockupOpen: false,
    mockupTab: 'body', // 'body' | 'watch' | 'catalog'
    mockupWatchId: 'm19',
    mockup: {
      gender: 'men',
      skinHex: '#be8963',
      undertone: 4,
      wristSizeCm: 17.5,
      caseDiameter: 41,
      sleeve: 'suit',
      armHair: 'light',
      companionJewelry: false,
      lighting: 'boutique',
      tiltDeg: 0,
      liveTime: true,
      metalKey: 'keep',
      dialId: 'keep',
      bezelId: 'keep',
      strapId: 'keep'
    },

    // AI Concierge state
    aiOpen: false,
    aiShowApi: false,
    aiProvider: 'auto',
    aiApiKey: '',
    aiPrefs: {
      gender: 'any',
      budget: 'any',
      occasion: 'any',
      demandFocus: 'highest-demand',
      skinTone: 'any',
      metal: 'any'
    },
    aiHistory: [],
    aiLastRequest: null,
    aiLastResponse: null,
    aiLoading: false,

    // Dossier live animation handle
    dossierWatchId: null
  };

  let mockupRaf = null;
  let dossierRaf = null;

  function t(key) { return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key; }

  function formatPrice(usdAmount) {
    const cur = CURRENCIES[state.currency] || CURRENCIES.USD;
    const val = Math.round(usdAmount * cur.rate);
    return `${cur.symbol}${val.toLocaleString('en-US')}`;
  }

  function parseRoute() {
    const hash = (window.location.hash || '').replace(/^#\/?/, '').toLowerCase();
    if (hash === 'men' || hash === 'women') return hash;
    return 'landing';
  }

  function navigate(route) {
    state.route = route;
    state.filters.category = 'All';
    state.filters.metal = 'All';
    state.filters.search = '';
    state.filters.maxPrice = route === 'women' ? 300000 : 500000;
    state.filters.sort = 'price_asc';
    const nextHash = route === 'landing' ? '#/' : `#/${route}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    syncBodyTheme();
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function syncBodyTheme() {
    document.body.classList.toggle('theme-women', state.route === 'women');
    document.body.classList.toggle('theme-men', state.route !== 'women');
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function wristIconSvg(size = 24) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M2 10.5h6.5M19.5 10.5H26M2 17.5h6.5M19.5 17.5H26" opacity="0.65"/>
      <rect x="8.5" y="7" width="11" height="14" rx="5.5"/>
      <circle cx="14" cy="14" r="4.2"/>
      <path d="M14 11.6V14l1.8 1.1"/>
    </svg>`;
  }

  function sparkleIconSvg(size = 15) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3l2.2 6.2L20.5 12l-6.3 2.8L12 21l-2.2-6.2L3.5 12l6.3-2.8L12 3z"/>
    </svg>`;
  }

  // =========================================================================
  // RENDER: SPLIT LANDING PAGE
  // =========================================================================
  function renderLanding() {
    const bagCount = state.bag.reduce((s, x) => s + x.qty, 0);
    return `
      <main class="landing-view" id="landingView">
        <header class="landing-topbar">
          <div class="brand-crest">
            <span class="wordmark">${t('maison')}</span>
            <span class="submark">${t('submark')}</span>
          </div>
          <div class="landing-actions">
            <button id="landingAiBtn" class="glass-pill-btn" data-action="open-ai">
              ${sparkleIconSvg(14)} <span>${t('aiConcierge')}</span>
            </button>
            <button id="landingLangBtn" class="glass-pill-btn" data-action="toggle-lang">
              ${state.lang === 'en' ? 'বাংলা' : 'EN'}
            </button>
            <button id="landingBagBtn" class="glass-pill-btn" data-action="open-bag">
              ${t('bag')} (${bagCount})
            </button>
          </div>
        </header>

        <!-- LEFT HALF: WOMEN'S LUXURY WATCHES (বাম সাইডে মেয়েদের ঘড়ি) -->
        <section id="splitWomenPane" class="split-pane split-women" data-action="go-women" role="button" tabindex="0" aria-label="Enter Women's Luxury Watch Collection">
          <div class="split-bg"></div>
          <div class="split-content">
            <div class="split-eyebrow">${t('womenEyebrow')}</div>
            <h1 class="split-title">${t('womenTitle')}</h1>
            <p class="split-subtitle">${t('womenSub')}</p>
            <div class="split-metrics">
              <div>
                <span class="metric-val">15</span>
                <span class="metric-lbl">Timepieces</span>
              </div>
              <div>
                <span class="metric-val">${formatPrice(2200)} – ${formatPrice(295000)}</span>
                <span class="metric-lbl">Price Range</span>
              </div>
            </div>
            <span class="split-cta">
              <span>${t('womenCta')}</span>
              <span>→</span>
            </span>
          </div>
        </section>

        <!-- RIGHT HALF: MEN'S LUXURY WATCHES (ডান সাইডে ছেলেদের ঘড়ি) -->
        <section id="splitMenPane" class="split-pane split-men" data-action="go-men" role="button" tabindex="0" aria-label="Enter Men's Luxury Watch Collection">
          <div class="split-bg"></div>
          <div class="split-content">
            <div class="split-eyebrow">${t('menEyebrow')}</div>
            <h2 class="split-title">${t('menTitle')}</h2>
            <p class="split-subtitle">${t('menSub')}</p>
            <div class="split-metrics">
              <div>
                <span class="metric-val">36</span>
                <span class="metric-lbl">Timepieces</span>
              </div>
              <div>
                <span class="metric-val">${formatPrice(1850)} – ${formatPrice(485000)}</span>
                <span class="metric-lbl">Price Range</span>
              </div>
            </div>
            <span class="split-cta">
              <span>${t('menCta')}</span>
              <span>→</span>
            </span>
          </div>
        </section>

        <!-- EXACT CENTER WRIST MOCKUP MEDALLION -->
        <div class="landing-center-medallion">
          <button id="landingCenterMockupBtn" class="medallion-btn" data-action="open-mockup" title="Open Interactive Wrist Mockup Studio">
            ${wristIconSvg(36)}
            <span style="font-size:0.62rem;letter-spacing:0.18em;text-transform:uppercase;margin-top:4px;font-weight:600;">MOCKUP</span>
          </button>
          <span class="medallion-label">${t('centerMockupTitle')} • ${t('centerMockupSub')}</span>
        </div>
      </main>
    `;
  }

  // =========================================================================
  // RENDER: DEDICATED MEN'S OR WOMEN'S BOUTIQUE PAGE
  // =========================================================================
  function getFilteredWatches() {
    const base = state.route === 'women' ? CAT.WOMENS_WATCHES : CAT.MENS_WATCHES;
    const q = state.filters.search.trim().toLowerCase();
    let list = base.filter(w => {
      if (state.filters.category !== 'All' && w.category !== state.filters.category) return false;
      if (state.filters.metal !== 'All' && w.metalKey !== state.filters.metal) return false;
      if (w.price > state.filters.maxPrice) return false;
      if (q) {
        const hay = `${w.name} ${w.maison} ${w.category} ${w.caseMaterial} ${w.dialName} ${w.ref} ${w.caliber}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.filters.sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (state.filters.sort === 'demand_desc') list.sort((a, b) => b.demandScore - a.demandScore);
    else list.sort((a, b) => a.price - b.price);

    return list;
  }

  function renderBoutique() {
    const isWomen = state.route === 'women';
    const fullList = isWomen ? CAT.WOMENS_WATCHES : CAT.MENS_WATCHES;
    const filtered = getFilteredWatches();
    const categories = ['All', ...Array.from(new Set(fullList.map(w => w.category)))];
    const bagCount = state.bag.reduce((s, x) => s + x.qty, 0);
    const wishCount = state.wishlist.length;
    const heroImg = isWomen ? './images/women-editorial.jpg' : './images/men-editorial.jpg';
    const maxCap = isWomen ? 300000 : 500000;

    return `
      <header class="boutique-header">
        <div class="header-left">
          <button id="headerBrandBtn" class="header-brand" data-action="go-landing" title="Back to Split Landing">
            <span class="wm">${t('maison')}</span>
            <span class="sm">${t('submark')}</span>
          </button>
          <nav class="world-switcher" aria-label="Switch Men or Women Collection">
            <button id="switchWomenTab" class="world-tab ${isWomen ? 'active' : ''}" data-action="go-women">${t('switchWomen')}</button>
            <button id="switchMenTab" class="world-tab ${!isWomen ? 'active' : ''}" data-action="go-men">${t('switchMen')}</button>
          </nav>
        </div>

        <!-- EXACT CENTER ICON ON EVERY PAGE: WRIST MOCKUP STUDIO -->
        <button id="headerCenterMockupBtn" class="header-center-mockup" data-action="open-mockup" title="Open Interactive Wrist Mockup Customizer">
          <span class="mockup-orb">${wristIconSvg(20)}</span>
          <span class="mockup-meta">
            <span class="mockup-title">${t('centerMockupTitle')}</span>
            <span class="mockup-sub">${isWomen ? (state.lang === 'bn' ? 'মেয়েদের হাতে মকআপ' : 'Women’s Wrist Try-On') : (state.lang === 'bn' ? 'ছেলেদের হাতে মকআপ' : 'Men’s Wrist Try-On')}</span>
          </span>
        </button>

        <div class="header-right">
          <button id="headerAiBtn" class="nav-icon-btn ai-trigger" data-action="open-ai">
            ${sparkleIconSvg(14)} <span>${t('aiConcierge')}</span>
          </button>
          <button id="headerCurrencyBtn" class="nav-icon-btn" data-action="cycle-currency" title="Switch Display Currency">
            ${CURRENCIES[state.currency].label}
          </button>
          <button id="headerLangBtn" class="nav-icon-btn" data-action="toggle-lang">
            ${state.lang === 'en' ? 'বাংলা' : 'EN'}
          </button>
          <button id="headerVaultBtn" class="nav-icon-btn" data-action="open-vault" title="Saved Vault">
            ♥ <span class="badge-count">${wishCount}</span>
          </button>
          <button id="headerBagBtn" class="nav-icon-btn" data-action="open-bag">
            ${t('bag')} <span class="badge-count">${bagCount}</span>
          </button>
        </div>
      </header>

      <section class="boutique-hero">
        <div class="boutique-hero-inner">
          <div>
            <div class="hero-kicker">${isWomen ? t('womenEyebrow') : t('menEyebrow')}</div>
            <h1 class="hero-heading">${isWomen ? t('womenTitle') : t('menTitle')}</h1>
            <p class="hero-lead">${isWomen ? t('womenSub') : t('menSub')}</p>

            <form class="hero-ai-bar" id="heroAiSearchForm">
              ${sparkleIconSvg(16)}
              <input id="heroAiInput" type="text" placeholder="${t('heroSearchPlaceholder')}" />
              <button type="submit" class="btn-primary">${t('aiConcierge')}</button>
            </form>
          </div>

          <div class="hero-editorial-card" style="background-image:url('${heroImg}')">
            <div class="hero-editorial-caption">
              <div>
                <div class="cap-title">${isWomen ? 'Bespoke Wrist & Skin-Tone Fitting' : 'Interactive Wrist Atelier & Customizer'}</div>
                <div class="cap-sub">${isWomen ? 'Preview all 15 pieces on customizable women’s wrists' : 'Preview all 36 pieces on customizable men’s wrists'}</div>
              </div>
              <button class="btn-primary" data-action="open-mockup">${t('tryOnWrist')}</button>
            </div>
          </div>
        </div>
      </section>

      <main class="catalog-section">
        <div class="filter-toolbar">
          <div class="category-pills">
            ${categories.map(c => `
              <button class="cat-pill ${state.filters.category === c ? 'active' : ''}" data-action="set-category" data-val="${c}">
                ${c === 'All' ? t('allStyles') : c}
              </button>
            `).join('')}
          </div>

          <div class="filter-controls">
            <input id="catalogSearchInput" class="luxury-input" type="search" placeholder="${state.lang === 'bn' ? 'ঘড়ি খুঁজুন...' : 'Search model, dial...'}" value="${escapeHtml(state.filters.search)}" />

            <select id="metalFilterSelect" class="luxury-select" aria-label="Filter by case material">
              <option value="All" ${state.filters.metal === 'All' ? 'selected' : ''}>All Metals</option>
              <option value="steel" ${state.filters.metal === 'steel' ? 'selected' : ''}>Stainless Steel</option>
              <option value="rosegold" ${state.filters.metal === 'rosegold' ? 'selected' : ''}>18k Rose Gold</option>
              <option value="gold" ${state.filters.metal === 'gold' ? 'selected' : ''}>18k Yellow Gold</option>
              <option value="platinum" ${state.filters.metal === 'platinum' ? 'selected' : ''}>950 Platinum / White Gold</option>
              <option value="titanium" ${state.filters.metal === 'titanium' ? 'selected' : ''}>Grade-5 Titanium</option>
              <option value="ceramic" ${state.filters.metal === 'ceramic' ? 'selected' : ''}>Ceramic / Carbon</option>
            </select>

            <select id="sortSelect" class="luxury-select" aria-label="Sort watches">
              <option value="price_asc" ${state.filters.sort === 'price_asc' ? 'selected' : ''}>${t('sortLowHigh')}</option>
              <option value="price_desc" ${state.filters.sort === 'price_desc' ? 'selected' : ''}>${t('sortHighLow')}</option>
              <option value="demand_desc" ${state.filters.sort === 'demand_desc' ? 'selected' : ''}>${t('sortDemand')}</option>
            </select>
          </div>
        </div>

        <div class="catalog-meta-row">
          <div>
            Showing <strong>${filtered.length}</strong> of <strong>${fullList.length}</strong> ${isWomen ? 'Women’s' : 'Men’s'} Timepieces
            ${state.filters.sort === 'price_asc' ? ' • Ordered Lowest to Highest Price' : ''}
          </div>
          <label style="display:inline-flex;align-items:center;gap:10px;font-size:0.78rem;">
            <span>Max Budget: <strong class="mono">${formatPrice(state.filters.maxPrice)}</strong></span>
            <input id="maxPriceSlider" type="range" min="3000" max="${maxCap}" step="1000" value="${Math.min(state.filters.maxPrice, maxCap)}" style="accent-color:var(--accent);width:140px;" />
          </label>
        </div>

        ${filtered.length === 0 ? `
          <div style="text-align:center;padding:64px 20px;border:1px solid var(--border-subtle);background:var(--surface);">
            <p class="serif" style="font-size:1.5rem;margin:0 0 12px;">No timepieces match these exact filters.</p>
            <button class="btn-secondary" data-action="reset-filters">Reset Filters</button>
          </div>
        ` : `
          <div class="watch-grid" id="watchGrid">
            ${filtered.map(renderWatchCard).join('')}
          </div>
        `}
      </main>

      <footer class="boutique-footer">
        <div class="footer-inner">
          <div>
            <div class="serif" style="font-size:1.4rem;color:var(--ink);letter-spacing:0.18em;margin-bottom:8px;">MAISON VALENCOUR</div>
            <p style="margin:0 0 14px;">Rue du Rhône 42, 1204 Genève, Switzerland. Every timepiece includes Geneva Seal provenance certification, insured armored delivery, and lifetime movement servicing.</p>
            <button class="btn-secondary" data-action="open-salon">Book Private Salon Viewing</button>
          </div>
          <div>
            <strong style="color:var(--ink);letter-spacing:0.14em;text-transform:uppercase;font-size:0.72rem;">Boutique Experience</strong>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">
              <button class="btn-secondary" style="justify-content:flex-start;" data-action="go-women">Pour Elle — Women’s Collection (15)</button>
              <button class="btn-secondary" style="justify-content:flex-start;" data-action="go-men">Pour Lui — Men’s Collection (36)</button>
              <button class="btn-secondary" style="justify-content:flex-start;" data-action="open-mockup">Interactive Wrist Mockup Studio</button>
            </div>
          </div>
          <div>
            <strong style="color:var(--ink);letter-spacing:0.14em;text-transform:uppercase;font-size:0.72rem;">Horology AI API</strong>
            <p style="margin:10px 0 12px;">Query our live REST endpoint <code class="mono">POST /api/ai/watch-search</code> for bilingual preference profiling, skin-tone matching, and real-time luxury watch demand scores.</p>
            <button class="btn-primary" data-action="open-ai-api">Open AI Concierge & API Inspector</button>
          </div>
        </div>
      </footer>
    `;
  }

  function renderWatchCard(w) {
    const isFav = state.wishlist.includes(w.id);
    const isCmp = state.compareIds.includes(w.id);
    return `
      <article class="watch-card" data-watch-id="${w.id}">
        <div class="watch-card-top">
          <span class="demand-tag" title="Market Demand Index">★ ${w.demandScore}/100 • ${w.demandLabel}</span>
          <div class="card-icon-stack">
            <button class="card-mini-btn ${isFav ? 'active' : ''}" data-action="toggle-wish" data-id="${w.id}" title="Save to Vault" aria-label="Save ${w.name} to Wishlist">
              ${isFav ? '♥' : '♡'}
            </button>
            <button class="card-mini-btn ${isCmp ? 'active' : ''}" data-action="toggle-compare" data-id="${w.id}" title="Compare Side-by-Side" aria-label="Compare ${w.name}">
              ⇄
            </button>
          </div>
        </div>

        <div class="watch-stage" data-action="open-dossier" data-id="${w.id}">
          <canvas class="watch-card-canvas" data-render-watch="${w.id}" width="240" height="290"></canvas>
        </div>

        <div class="watch-body">
          <div class="watch-maison">${w.maison} • ${w.category}</div>
          <h3 class="watch-name" data-action="open-dossier" data-id="${w.id}">${w.name}</h3>
          <div class="watch-specs-line">${w.caseDiameter}mm • ${w.caseMaterial} • ${w.dialName}</div>

          <div class="watch-price-row">
            <span class="watch-price">${formatPrice(w.price)}</span>
            <span class="watch-trend" title="1-Year Secondary Market Trend">${w.yoyTrend} YoY • ${w.waitlist}</span>
          </div>

          <div class="watch-card-actions">
            <button class="card-btn card-btn-try" data-action="try-watch" data-id="${w.id}">
              ${wristIconSvg(14)} <span>${t('tryOnWrist')}</span>
            </button>
            <button class="card-btn card-btn-bag" data-action="add-bag" data-id="${w.id}">
              <span>+ ${t('addToBag')}</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function paintAllVisibleWatchCanvases() {
    const canvases = document.querySelectorAll('canvas[data-render-watch]');
    const byId = new Map(CAT.ALL_WATCHES.map(w => [w.id, w]));
    canvases.forEach(cv => {
      const w = byId.get(cv.dataset.renderWatch);
      if (!w) return;
      const small = cv.classList.contains('mini-ai-canvas');
      REN.renderWatchCardCanvas(cv, w, {
        width: small ? 120 : 240,
        height: small ? 144 : 290
      });
    });
  }

  // =========================================================================
  // INTERACTIVE WRIST MOCKUP STUDIO (FULL BODY COLOR + WATCH CUSTOMIZER)
  // =========================================================================
  function openMockupStudio(watchId) {
    const targetWatch = watchId
      ? CAT.ALL_WATCHES.find(w => w.id === watchId)
      : (state.route === 'women' ? CAT.WOMENS_WATCHES[5] : CAT.MENS_WATCHES[18]);

    if (targetWatch) {
      state.mockupWatchId = targetWatch.id;
      state.mockup.gender = targetWatch.gender;
      state.mockup.caseDiameter = targetWatch.caseDiameter;
      state.mockup.wristSizeCm = targetWatch.gender === 'women' ? 15.0 : 17.5;
      state.mockup.sleeve = targetWatch.gender === 'women' ? 'silk' : 'suit';
      state.mockup.companionJewelry = targetWatch.gender === 'women';
      // Reset watch overrides when opening a fresh piece
      state.mockup.metalKey = 'keep';
      state.mockup.dialId = 'keep';
      state.mockup.bezelId = 'keep';
      state.mockup.strapId = 'keep';
    }

    state.mockupOpen = true;
    renderMockupModal();
    document.getElementById('mockupModalBackdrop').classList.add('open');
    startMockupLoop();
  }

  function closeMockupStudio() {
    state.mockupOpen = false;
    document.getElementById('mockupModalBackdrop').classList.remove('open');
    if (mockupRaf) { cancelAnimationFrame(mockupRaf); mockupRaf = null; }
  }

  function startMockupLoop() {
    if (mockupRaf) cancelAnimationFrame(mockupRaf);
    const loop = () => {
      if (!state.mockupOpen) return;
      const cv = document.getElementById('wristMockupCanvas');
      const baseWatch = CAT.ALL_WATCHES.find(w => w.id === state.mockupWatchId) || CAT.MENS_WATCHES[0];
      if (cv && baseWatch) {
        const built = WRIST.renderWristScene(cv, baseWatch, state.mockup);
        const priceEl = document.getElementById('mockupLivePrice');
        if (priceEl) priceEl.textContent = formatPrice(built._bespokePrice);
      }
      mockupRaf = requestAnimationFrame(loop);
    };
    mockupRaf = requestAnimationFrame(loop);
  }

  function renderMockupModal() {
    const baseWatch = CAT.ALL_WATCHES.find(w => w.id === state.mockupWatchId) || CAT.MENS_WATCHES[0];
    const customWatch = WRIST.buildCustomizedWatch(baseWatch, state.mockup);
    const m = state.mockup;
    const isMen = m.gender === 'men';
    const pickerList = isMen ? CAT.MENS_WATCHES : CAT.WOMENS_WATCHES;

    document.getElementById('mockupModalContent').innerHTML = `
      <div class="modal-header">
        <div class="modal-title-group">
          <h2>${state.lang === 'bn' ? 'ইন্টারেক্টিভ রিস্ট মকআপ ও কাস্টমাইজার স্টুডিও' : 'Interactive Wrist Mockup & Bespoke Atelier'}</h2>
          <p>${state.lang === 'bn' ? 'বডি কালার, হাতের সাইজ, পোশাক, ঘড়ির মেটাল, ডায়াল, বেজেল ও স্ট্র্যাপ — সবকিছুই লাইভ কাস্টমাইজ করুন' : 'Customize body skin tone, wrist proportion, sleeve cuff, lighting, case metal, dial, bezel & strap live'}</p>
        </div>
        <button class="close-btn" data-action="close-mockup" aria-label="Close Mockup Studio">×</button>
      </div>

      <div class="mockup-workspace">
        <!-- LEFT: LIVE ANATOMICAL WRIST STAGE -->
        <div class="mockup-stage-col">
          <div class="mockup-canvas-wrap">
            <canvas id="wristMockupCanvas" width="820" height="560"></canvas>
          </div>
          <div class="mockup-stage-bar">
            <div class="stage-live-info">
              <strong>${baseWatch.name} <span style="color:var(--accent);font-size:0.86rem;">(${m.caseDiameter}mm)</span></strong>
              <span>${baseWatch.maison} • ${isMen ? 'Men’s Wrist' : 'Women’s Wrist'} (${m.wristSizeCm}cm) • Skin ${m.skinHex.toUpperCase()}</span>
            </div>
            <div class="stage-bar-actions">
              <button class="btn-secondary" style="color:#f3ede2;border-color:rgba(255,255,255,0.22);" data-action="mockup-toggle-time">
                ${m.liveTime ? '⏸ Pause 10:10' : '▶ Live Ticking'}
              </button>
              <button class="btn-secondary" style="color:#f3ede2;border-color:rgba(255,255,255,0.22);" data-action="mockup-download">
                ↓ Save PNG Look
              </button>
            </div>
          </div>
        </div>

        <!-- RIGHT: FULL CUSTOMIZATION CONTROLS -->
        <div class="mockup-controls-col">
          <div class="studio-tabs">
            <button class="studio-tab ${state.mockupTab === 'body' ? 'active' : ''}" data-action="mockup-tab" data-val="body">
              ${state.lang === 'bn' ? '১. বডি কালার ও হাত' : '1. Body & Wrist'}
            </button>
            <button class="studio-tab ${state.mockupTab === 'watch' ? 'active' : ''}" data-action="mockup-tab" data-val="watch">
              ${state.lang === 'bn' ? '২. ঘড়ি কাস্টমাইজ' : '2. Watch DNA'}
            </button>
            <button class="studio-tab ${state.mockupTab === 'catalog' ? 'active' : ''}" data-action="mockup-tab" data-val="catalog">
              ${state.lang === 'bn' ? '৩. ঘড়ি বদলান' : '3. Switch Watch'}
            </button>
          </div>

          <div class="studio-scroll">
            ${state.mockupTab === 'body' ? `
              <!-- GENDER / WRIST ANATOMY -->
              <div class="control-group">
                <label class="ctrl-label"><span>Model Wrist Anatomy (হাতের ধরন)</span></label>
                <div class="chip-grid">
                  <button class="choice-chip ${isMen ? 'active' : ''}" data-action="mockup-gender" data-val="men">Men’s Wrist (ছেলেদের হাত)</button>
                  <button class="choice-chip ${!isMen ? 'active' : ''}" data-action="mockup-gender" data-val="women">Women’s Wrist (মেয়েদের হাত)</button>
                </div>
              </div>

              <!-- BODY / SKIN TONE (বডি কালার) -->
              <div class="control-group">
                <label class="ctrl-label">
                  <span>Body / Skin Color (বডি কালার)</span>
                  <span class="mono">${m.skinHex.toUpperCase()}</span>
                </label>
                <div class="swatch-grid">
                  ${CAT.SKIN_TONES.map(st => `
                    <button class="skin-swatch ${m.skinHex.toLowerCase() === st.hex.toLowerCase() ? 'active' : ''}" data-action="mockup-skin" data-val="${st.hex}">
                      <span class="dot" style="background:${st.hex};"></span>
                      <span>${state.lang === 'bn' ? st.nameBn : st.shortName}</span>
                    </button>
                  `).join('')}
                </div>
                <div class="custom-color-row">
                  <input id="customSkinPicker" type="color" value="${m.skinHex}" aria-label="Pick Any Custom Body Color" />
                  <div style="flex:1;">
                    <strong style="display:block;font-size:0.75rem;">Any Custom Body Color Picker</strong>
                    <span style="font-size:0.69rem;color:var(--ink-muted);">Fine-tune exact complexion tone</span>
                  </div>
                </div>
              </div>

              <!-- UNDERTONE & WRIST GIRTH & WATCH SIZE -->
              <div class="control-group range-row">
                <label class="ctrl-label"><span>Skin Undertone (Cool ↔ Warm Golden)</span><span class="mono">${m.undertone > 0 ? '+' : ''}${m.undertone}</span></label>
                <input id="undertoneSlider" type="range" min="-20" max="20" value="${m.undertone}" />
              </div>

              <div class="control-group range-row">
                <label class="ctrl-label"><span>Wrist Circumference (হাতের সাইজ)</span><span class="mono">${m.wristSizeCm} cm</span></label>
                <input id="wristSizeSlider" type="range" min="${isMen ? 15 : 13}" max="${isMen ? 21 : 18}" step="0.5" value="${m.wristSizeCm}" />
              </div>

              <div class="control-group range-row">
                <label class="ctrl-label"><span>Watch Case Size Scale</span><span class="mono">${m.caseDiameter} mm</span></label>
                <input id="caseSizeSlider" type="range" min="28" max="46" step="1" value="${m.caseDiameter}" />
              </div>

              <div class="control-group range-row">
                <label class="ctrl-label"><span>Wrist Angle & Sapphire Glint</span><span class="mono">${m.tiltDeg}°</span></label>
                <input id="tiltSlider" type="range" min="-25" max="25" step="1" value="${m.tiltDeg}" />
              </div>

              <!-- SLEEVE / OUTFIT CUFF -->
              <div class="control-group">
                <label class="ctrl-label"><span>Outfit / Sleeve Cuff (পোশাক)</span></label>
                <div class="chip-grid">
                  ${[
                    ['bare', 'Bare Wrist'],
                    ['shirt', 'White Dress Cuff'],
                    ['suit', 'Charcoal Suit'],
                    ['silk', 'Champagne Silk'],
                    ['knit', 'Cashmere Knit'],
                    ['tuxedo', 'Evening Tuxedo']
                  ].map(([k, lbl]) => `
                    <button class="choice-chip ${m.sleeve === k ? 'active' : ''}" data-action="mockup-sleeve" data-val="${k}">${lbl}</button>
                  `).join('')}
                </div>
              </div>

              <!-- LIGHTING & DETAILS -->
              <div class="control-group">
                <label class="ctrl-label"><span>Boutique Lighting Mood</span></label>
                <div class="chip-grid">
                  ${[
                    ['boutique', 'Geneva Studio'],
                    ['golden', 'Golden Hour'],
                    ['daylight', 'Daylight Terrace'],
                    ['gala', 'Midnight Gala']
                  ].map(([k, lbl]) => `
                    <button class="choice-chip ${m.lighting === k ? 'active' : ''}" data-action="mockup-light" data-val="${k}">${lbl}</button>
                  `).join('')}
                </div>
              </div>

              <div class="control-group">
                <label class="ctrl-label"><span>${isMen ? 'Forearm Styling' : 'Companion Wrist Jewelry'}</span></label>
                <div class="chip-grid">
                  ${isMen ? `
                    <button class="choice-chip ${m.armHair === 'none' ? 'active' : ''}" data-action="mockup-hair" data-val="none">Smooth</button>
                    <button class="choice-chip ${m.armHair === 'light' ? 'active' : ''}" data-action="mockup-hair" data-val="light">Light Natural</button>
                    <button class="choice-chip ${m.armHair === 'natural' ? 'active' : ''}" data-action="mockup-hair" data-val="natural">Defined Natural</button>
                  ` : `
                    <button class="choice-chip ${!m.companionJewelry ? 'active' : ''}" data-action="mockup-jewelry" data-val="false">Solo Timepiece</button>
                    <button class="choice-chip ${m.companionJewelry ? 'active' : ''}" data-action="mockup-jewelry" data-val="true">+ Diamond Tennis Bracelet</button>
                  `}
                </div>
              </div>
            ` : state.mockupTab === 'watch' ? `
              <!-- CASE METAL -->
              <div class="control-group">
                <label class="ctrl-label"><span>Case Material & Metal Finish</span></label>
                <div class="chip-grid">
                  <button class="choice-chip ${m.metalKey === 'keep' ? 'active' : ''}" data-action="mockup-metal" data-val="keep">Original</button>
                  ${Object.entries(CAT.METAL_PALETTES).map(([k, mp]) => `
                    <button class="choice-chip ${m.metalKey === k ? 'active' : ''}" data-action="mockup-metal" data-val="${k}">${mp.name}</button>
                  `).join('')}
                </div>
              </div>

              <!-- DIAL COLOR & TEXTURE -->
              <div class="control-group">
                <label class="ctrl-label"><span>Dial Color & Craftsmanship</span></label>
                <div class="chip-grid">
                  ${CAT.CUSTOM_DIALS.map(d => `
                    <button class="choice-chip ${m.dialId === d.id ? 'active' : ''}" data-action="mockup-dial" data-val="${d.id}">${d.name}</button>
                  `).join('')}
                </div>
              </div>

              <!-- BEZEL STYLE -->
              <div class="control-group">
                <label class="ctrl-label"><span>Bezel Architecture</span></label>
                <div class="chip-grid">
                  ${CAT.CUSTOM_BEZELS.map(b => `
                    <button class="choice-chip ${m.bezelId === b.id ? 'active' : ''}" data-action="mockup-bezel" data-val="${b.id}">${b.name}</button>
                  `).join('')}
                </div>
              </div>

              <!-- STRAP / BRACELET -->
              <div class="control-group">
                <label class="ctrl-label"><span>Bracelet & Strap</span></label>
                <div class="chip-grid">
                  ${CAT.CUSTOM_STRAPS.map(s => `
                    <button class="choice-chip ${m.strapId === s.id ? 'active' : ''}" data-action="mockup-strap" data-val="${s.id}">${s.name}</button>
                  `).join('')}
                </div>
              </div>
            ` : `
              <!-- SWITCH ANY WATCH RIGHT INSIDE MOCKUP STUDIO -->
              <div class="control-group">
                <label class="ctrl-label">
                  <span>Select Any ${isMen ? 'Men’s (36)' : 'Women’s (15)'} Timepiece</span>
                  <button class="choice-chip" style="padding:3px 9px;" data-action="mockup-gender" data-val="${isMen ? 'women' : 'men'}">
                    Switch to ${isMen ? 'Women’s (15)' : 'Men’s (36)'}
                  </button>
                </label>
                <div class="mockup-watch-picker">
                  ${pickerList.map(w => `
                    <button class="mini-watch-opt ${w.id === baseWatch.id ? 'active' : ''}" data-action="mockup-pick-watch" data-id="${w.id}">
                      <span class="mw-name">${w.name}</span>
                      <span class="mw-sub"><span>${w.category}</span><span class="mono">${formatPrice(w.price)}</span></span>
                    </button>
                  `).join('')}
                </div>
              </div>
            `}
          </div>

          <div class="studio-footer">
            <div>
              <div style="font-size:0.68rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--ink-muted);">
                ${customWatch._bespokeDelta > 0 ? 'Bespoke Configured Price' : 'Boutique Price'}
              </div>
              <div id="mockupLivePrice" class="mono" style="font-size:1.25rem;font-weight:700;">${formatPrice(customWatch._bespokePrice)}</div>
            </div>
            <button class="btn-primary" data-action="mockup-add-bag">
              + Add Custom Build to Bag
            </button>
          </div>
        </div>
      </div>
    `;

    // Bind live range & color inputs without rebuilding modal
    const skinPicker = document.getElementById('customSkinPicker');
    if (skinPicker) skinPicker.addEventListener('input', e => { state.mockup.skinHex = e.target.value; });

    const undertoneSlider = document.getElementById('undertoneSlider');
    if (undertoneSlider) undertoneSlider.addEventListener('input', e => { state.mockup.undertone = Number(e.target.value); });

    const wristSlider = document.getElementById('wristSizeSlider');
    if (wristSlider) wristSlider.addEventListener('input', e => { state.mockup.wristSizeCm = Number(e.target.value); });

    const caseSlider = document.getElementById('caseSizeSlider');
    if (caseSlider) caseSlider.addEventListener('input', e => { state.mockup.caseDiameter = Number(e.target.value); });

    const tiltSlider = document.getElementById('tiltSlider');
    if (tiltSlider) tiltSlider.addEventListener('input', e => { state.mockup.tiltDeg = Number(e.target.value); });
  }

  // =========================================================================
  // AI HOROLOGY CONCIERGE & DEMAND INTELLIGENCE DRAWER
  // =========================================================================
  function openAiDrawer(initialQuery, openApiInspector = false) {
    state.aiOpen = true;
    if (openApiInspector) state.aiShowApi = true;
    if (state.route === 'men' || state.route === 'women') {
      state.aiPrefs.gender = state.route;
    }

    if (state.aiHistory.length === 0) {
      state.aiHistory.push({
        role: 'bot',
        text: state.lang === 'bn'
          ? 'স্বাগতম Maison Valencour AI Concierge-এ। আপনার পছন্দের বাজেট, স্টাইল, স্কিন টোন বা কোন ঘড়ির মার্কেট ডিমান্ড সবচেয়ে বেশি — যেকোনো প্রশ্ন করুন (বাংলা বা English-এ), আমি আপনার জন্য সেরা ঘড়ির কার্ড খুঁজে দেব!'
          : 'Welcome to the Maison Valencour AI Watch Concierge. Tell me your budget, occasion, skin tone, or ask which luxury watches have the highest market demand and collector appreciation — in English or বাংলা!'
      });
    }

    renderAiDrawer();
    document.getElementById('aiDrawerBackdrop').classList.add('open');

    if (initialQuery && initialQuery.trim()) {
      submitAiQuery(initialQuery.trim());
    }
  }

  function closeAiDrawer() {
    state.aiOpen = false;
    document.getElementById('aiDrawerBackdrop').classList.remove('open');
  }

  async function submitAiQuery(queryText) {
    const q = (queryText || '').trim();
    if (!q && state.aiLoading) return;

    state.aiHistory.push({
      role: 'user',
      text: q || `Find matching ${state.aiPrefs.gender} watches (${state.aiPrefs.demandFocus})`
    });
    state.aiLoading = true;
    renderAiDrawer();

    const payload = {
      query: q,
      preferences: { ...state.aiPrefs },
      lang: state.lang,
      provider: state.aiProvider,
      apiKey: state.aiApiKey || undefined
    };
    state.aiLastRequest = { ...payload, apiKey: payload.apiKey ? '***configured***' : undefined };

    const resp = await AI.search(payload);
    state.aiLastResponse = resp;
    state.aiLoading = false;

    if (resp.collectedProfile && (resp.collectedProfile.gender === 'men' || resp.collectedProfile.gender === 'women')) {
      state.aiPrefs.gender = resp.collectedProfile.gender;
    }

    state.aiHistory.push({
      role: 'bot',
      text: resp.reply,
      engine: resp.engine,
      collectedProfile: resp.collectedProfile,
      demandBrief: resp.demandBrief,
      recommendations: resp.recommendations || [],
      followUpPrompts: resp.followUpPrompts || []
    });

    renderAiDrawer();
    const box = document.getElementById('aiMessagesBox');
    if (box) box.scrollTop = box.scrollHeight;
  }

  function renderAiDrawer() {
    const p = state.aiPrefs;
    document.getElementById('aiDrawerContent').innerHTML = `
      <div class="modal-header">
        <div class="modal-title-group">
          <h2 style="display:flex;align-items:center;gap:8px;">${sparkleIconSvg(18)} AI Watch & Demand Concierge</h2>
          <p>Collects your taste & searches live demand rankings via <code class="mono">POST /api/ai/watch-search</code></p>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="btn-secondary" style="padding:6px 10px;font-size:0.68rem;" data-action="toggle-api-inspector">
            ${state.aiShowApi ? 'Hide API' : '{ } API'}
          </button>
          <button class="close-btn" data-action="close-ai" aria-label="Close AI Concierge">×</button>
        </div>
      </div>

      <!-- STRUCTURED PREFERENCE COLLECTOR STRIP -->
      <div class="ai-pref-strip">
        <select id="aiPrefGender" class="luxury-select" aria-label="Collection Preference">
          <option value="any" ${p.gender === 'any' ? 'selected' : ''}>Collection: Both Men & Women</option>
          <option value="men" ${p.gender === 'men' ? 'selected' : ''}>Men’s Watches (36)</option>
          <option value="women" ${p.gender === 'women' ? 'selected' : ''}>Women’s Watches (15)</option>
        </select>

        <select id="aiPrefBudget" class="luxury-select" aria-label="Budget Range">
          <option value="any" ${p.budget === 'any' ? 'selected' : ''}>Budget: All Prices ($)</option>
          <option value="under-5k" ${p.budget === 'under-5k' ? 'selected' : ''}>Under $5,000</option>
          <option value="5k-15k" ${p.budget === '5k-15k' ? 'selected' : ''}>$5,000 – $15,000</option>
          <option value="15k-50k" ${p.budget === '15k-50k' ? 'selected' : ''}>$15,000 – $50,000</option>
          <option value="over-50k" ${p.budget === 'over-50k' ? 'selected' : ''}>$50,000+ Haute Horlogerie</option>
        </select>

        <select id="aiPrefDemand" class="luxury-select" aria-label="Market Demand Priority">
          <option value="highest-demand" ${p.demandFocus === 'highest-demand' ? 'selected' : ''}>Demand: Highest & Investment</option>
          <option value="balanced" ${p.demandFocus === 'balanced' ? 'selected' : ''}>Demand: Balanced Prestige</option>
          <option value="ready-boutique" ${p.demandFocus === 'ready-boutique' ? 'selected' : ''}>Demand: Ready In Boutique</option>
        </select>

        <select id="aiPrefSkin" class="luxury-select" aria-label="Skin Tone Harmony">
          <option value="any" ${p.skinTone === 'any' ? 'selected' : ''}>Body Tone: Any Complexion</option>
          <option value="fair" ${p.skinTone === 'fair' ? 'selected' : ''}>Fair / Porcelain</option>
          <option value="olive" ${p.skinTone === 'olive' ? 'selected' : ''}>Olive / Golden Honey</option>
          <option value="brown" ${p.skinTone === 'brown' ? 'selected' : ''}>Warm Caramel / Chestnut</option>
          <option value="deep" ${p.skinTone === 'deep' ? 'selected' : ''}>Deep Espresso / Ebony</option>
        </select>
      </div>

      <!-- CHAT & WATCH CARD RECOMMENDATIONS -->
      <div class="ai-messages" id="aiMessagesBox">
        ${state.aiHistory.map(msg => {
          if (msg.role === 'user') {
            return `<div class="ai-msg user">${escapeHtml(msg.text)}</div>`;
          }
          return `
            <div class="ai-msg bot">
              <div>${escapeHtml(msg.text).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}</div>

              ${msg.collectedProfile ? `
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
                  <span class="demand-tag">Engine: ${msg.engine}</span>
                  <span class="demand-tag">Budget: ${msg.collectedProfile.budgetRange}</span>
                  <span class="demand-tag">Avg Demand: ${msg.demandBrief?.averageDemandScore}/100</span>
                </div>
              ` : ''}

              ${msg.recommendations && msg.recommendations.length ? `
                <div class="ai-watch-cards">
                  ${msg.recommendations.map(rec => {
                    const w = rec.watch;
                    return `
                      <div class="ai-watch-card">
                        <canvas class="mini-ai-canvas" data-render-watch="${w.id}" width="120" height="144"></canvas>
                        <div class="ai-card-meta">
                          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                            <span style="font-size:0.65rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--accent);font-weight:700;">${rec.matchScore}% Match • ${w.demandLabel}</span>
                            <span class="mono" style="font-weight:700;font-size:0.88rem;">${formatPrice(w.price)}</span>
                          </div>
                          <h4>${w.name}</h4>
                          <div style="font-size:0.72rem;color:var(--ink-muted);">${w.caseDiameter}mm • ${w.caseMaterial} • Demand ${w.demandScore}/100 (${w.yoyTrend})</div>
                          <div class="ai-demand-bar"><div class="ai-demand-fill" style="width:${w.demandScore}%;"></div></div>
                          <div style="font-size:0.71rem;color:var(--ink-muted);">✓ ${rec.reasons.join(' • ')}</div>
                          <div class="ai-card-btns">
                            <button class="card-btn-try" data-action="try-watch" data-id="${w.id}">Try on Wrist</button>
                            <button class="btn-secondary" style="padding:5px 9px;" data-action="open-dossier" data-id="${w.id}">Specs</button>
                            <button class="card-btn-bag" data-action="add-bag" data-id="${w.id}">+ Bag</button>
                          </div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              ` : ''}

              ${msg.followUpPrompts && msg.followUpPrompts.length ? `
                <div class="ai-quick-prompts" style="margin-top:10px;">
                  ${msg.followUpPrompts.map(fp => `
                    <button class="quick-prompt-btn" data-action="ai-quick" data-val="${escapeHtml(fp)}">${escapeHtml(fp)}</button>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}

        ${state.aiLoading ? `<div class="ai-msg bot">Analyzing horology catalog & live demand signals...</div>` : ''}
      </div>

      <!-- LIVE REST API INSPECTOR & OPTIONAL EXTERNAL LLM CONNECTOR -->
      ${state.aiShowApi ? `
        <div class="api-inspector">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <strong style="color:#e3c27d;">LIVE AI API • POST /api/ai/watch-search</strong>
            <span style="opacity:0.75;">Supports Built-In Horology AI + Gemini / OpenAI</span>
          </div>
          <div style="display:grid;grid-template-columns:130px 1fr;gap:8px;margin-bottom:8px;">
            <select id="aiProviderSelect" class="luxury-select" style="background:#141720;color:#fff;padding:6px;">
              <option value="auto" ${state.aiProvider === 'auto' ? 'selected' : ''}>Built-in AI</option>
              <option value="gemini" ${state.aiProvider === 'gemini' ? 'selected' : ''}>Gemini API</option>
              <option value="openai" ${state.aiProvider === 'openai' ? 'selected' : ''}>OpenAI API</option>
            </select>
            <input id="aiKeyInput" type="password" class="luxury-input" style="background:#141720;color:#fff;padding:6px 10px;" placeholder="Optional API Key (leave empty for built-in AI)" value="${escapeHtml(state.aiApiKey)}" />
          </div>
          <pre>${escapeHtml(JSON.stringify({
            endpoint: 'POST /api/ai/watch-search',
            lastRequest: state.aiLastRequest || { query: 'High demand rose gold watch under $20,000', preferences: state.aiPrefs },
            lastResponseSummary: state.aiLastResponse ? {
              engine: state.aiLastResponse.engine,
              collectedProfile: state.aiLastResponse.collectedProfile,
              demandBrief: state.aiLastResponse.demandBrief,
              matchedIds: (state.aiLastResponse.recommendations || []).map(r => `${r.id} (${r.matchScore}%)`)
            } : 'Send a query to inspect live JSON output'
          }, null, 2))}</pre>
        </div>
      ` : ''}

      <form class="ai-composer" id="aiChatForm">
        <div class="ai-quick-prompts">
          <button type="button" class="quick-prompt-btn" data-action="ai-quick" data-val="আমার বাজেট $15,000 এর মধ্যে সবচেয়ে হাই ডিমান্ড ছেলেদের ঘড়ি দেখাও">🇧🇩 ১৫,০০০$ হাই ডিমান্ড (ছেলে)</button>
          <button type="button" class="quick-prompt-btn" data-action="ai-quick" data-val="মেয়েদের জন্য রোজ গোল্ড ডায়মন্ড ঘড়ি $20,000 এর নিচে">🇧🇩 রোজ গোল্ড ডায়মন্ড (মেয়ে)</button>
          <button type="button" class="quick-prompt-btn" data-action="ai-quick" data-val="Highest market demand investment tourbillon or skeleton watches">Top Demand Investment</button>
          <button type="button" class="quick-prompt-btn" data-action="ai-quick" data-val="Best gold watch for deep brown skin tone under $35k">Deep Skin Match</button>
        </div>
        <div class="ai-input-row">
          <input id="aiPromptInput" type="text" placeholder="${state.lang === 'bn' ? 'আপনার পছন্দের ঘড়ি বা ডিমান্ড জানতে লিখুন...' : 'Ask about budget, style, skin tone, or watch demand...'}" />
          <button type="submit" class="btn-primary">Search</button>
        </div>
      </form>
    `;

    // Bind preference selectors
    const bindPref = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', e => { state.aiPrefs[key] = e.target.value; });
    };
    bindPref('aiPrefGender', 'gender');
    bindPref('aiPrefBudget', 'budget');
    bindPref('aiPrefDemand', 'demandFocus');
    bindPref('aiPrefSkin', 'skinTone');

    const provEl = document.getElementById('aiProviderSelect');
    if (provEl) provEl.addEventListener('change', e => { state.aiProvider = e.target.value; });
    const keyEl = document.getElementById('aiKeyInput');
    if (keyEl) keyEl.addEventListener('input', e => { state.aiApiKey = e.target.value; });

    const form = document.getElementById('aiChatForm');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const inp = document.getElementById('aiPromptInput');
        submitAiQuery(inp ? inp.value : '');
      });
    }

    paintAllVisibleWatchCanvases();
  }

  // =========================================================================
  // WATCH HOROLOGY DOSSIER MODAL (LIVE ANIMATED CLOSE-UP + FULL SPECS)
  // =========================================================================
  function openDossier(watchId) {
    const w = CAT.ALL_WATCHES.find(x => x.id === watchId);
    if (!w) return;
    state.dossierWatchId = w.id;

    document.getElementById('dossierModalContent').innerHTML = `
      <div class="modal-header">
        <div class="modal-title-group">
          <h2>${w.name}</h2>
          <p>${w.maison} • Reference ${w.ref} • ${w.gender === 'women' ? 'Pour Elle' : 'Pour Lui'}</p>
        </div>
        <button class="close-btn" data-action="close-dossier" aria-label="Close Timepiece Dossier">×</button>
      </div>
      <div class="dossier-body">
        <div class="dossier-visual">
          <canvas id="dossierLiveCanvas" width="320" height="380" style="width:300px;height:356px;"></canvas>
          <div style="margin-top:12px;font-size:0.74rem;color:var(--ink-muted);letter-spacing:0.12em;text-transform:uppercase;">
            Live Mechanical Movement Simulation
          </div>
        </div>
        <div class="dossier-info">
          <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;">
            <span class="mono" style="font-size:1.75rem;font-weight:700;">${formatPrice(w.price)}</span>
            <span class="demand-tag">★ Demand ${w.demandScore}/100 • ${w.yoyTrend} YoY</span>
          </div>
          <p style="margin:0;color:var(--ink-muted);">${state.lang === 'bn' ? w.summaryBn : w.summary}</p>

          <div class="specs-table">
            <div class="spec-cell"><span class="sk">Caliber</span><span class="sv">${w.caliber}</span></div>
            <div class="spec-cell"><span class="sk">Power Reserve</span><span class="sv">${w.powerReserve}</span></div>
            <div class="spec-cell"><span class="sk">Case Material</span><span class="sv">${w.caseMaterial}</span></div>
            <div class="spec-cell"><span class="sk">Diameter</span><span class="sv">${w.caseDiameter} mm</span></div>
            <div class="spec-cell"><span class="sk">Dial Craft</span><span class="sv">${w.dialName}</span></div>
            <div class="spec-cell"><span class="sk">Strap / Bracelet</span><span class="sv">${w.strapName}</span></div>
            <div class="spec-cell"><span class="sk">Water Resistance</span><span class="sv">${w.waterResistance}</span></div>
            <div class="spec-cell"><span class="sk">Boutique Status</span><span class="sv">${w.waitlist} (${w.demandLabel})</span></div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:auto;">
            <button class="btn-secondary" data-action="try-watch" data-id="${w.id}">${wristIconSvg(16)} ${t('tryOnWrist')}</button>
            <button class="btn-primary" data-action="add-bag" data-id="${w.id}">+ ${t('addToBag')}</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('dossierModalBackdrop').classList.add('open');
    if (dossierRaf) cancelAnimationFrame(dossierRaf);
    const animateDossier = () => {
      if (!state.dossierWatchId) return;
      const cv = document.getElementById('dossierLiveCanvas');
      if (cv) {
        REN.renderWatchCardCanvas(cv, w, { width: 320, height: 380, timeSec: performance.now() / 1000 });
      }
      dossierRaf = requestAnimationFrame(animateDossier);
    };
    dossierRaf = requestAnimationFrame(animateDossier);
  }

  function closeDossier() {
    state.dossierWatchId = null;
    document.getElementById('dossierModalBackdrop').classList.remove('open');
    if (dossierRaf) { cancelAnimationFrame(dossierRaf); dossierRaf = null; }
  }

  // =========================================================================
  // SIDE-BY-SIDE COMPARATOR, SHOPPING BAG, WISHLIST & SALON APPOINTMENT
  // =========================================================================
  function renderCompareTray() {
    const root = document.getElementById('compareTrayRoot');
    if (state.compareIds.length === 0) { root.innerHTML = ''; return; }
    const items = state.compareIds.map(id => CAT.ALL_WATCHES.find(w => w.id === id)).filter(Boolean);
    root.innerHTML = `
      <div class="compare-tray">
        <span style="font-size:0.76rem;letter-spacing:0.1em;text-transform:uppercase;">Compare (${items.length}/3):</span>
        <span style="font-size:0.8rem;font-weight:600;">${items.map(w => w.name).join('  •  ')}</span>
        <button class="btn-primary" style="padding:7px 14px;" data-action="open-compare">Compare Now</button>
        <button class="btn-secondary" style="padding:7px 10px;" data-action="clear-compare">Clear</button>
      </div>
    `;
  }

  function openCompareModal() {
    const items = state.compareIds.map(id => CAT.ALL_WATCHES.find(w => w.id === id)).filter(Boolean);
    if (items.length === 0) return;
    document.getElementById('compareModalContent').innerHTML = `
      <div class="modal-header">
        <div class="modal-title-group">
          <h2>Side-by-Side Horology Comparison</h2>
          <p>Comparing ${items.length} selected Maison Valencour timepieces</p>
        </div>
        <button class="close-btn" data-action="close-compare">×</button>
      </div>
      <div style="overflow-x:auto;padding:22px;">
        <table style="width:100%;border-collapse:collapse;font-size:0.84rem;">
          <thead>
            <tr>
              <th style="text-align:left;padding:10px;border-bottom:1px solid var(--border);color:var(--ink-muted);">Specification</th>
              ${items.map(w => `<th style="text-align:left;padding:10px;border-bottom:1px solid var(--border);font-family:var(--font-serif);font-size:1.15rem;">${w.name}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${[
              ['Price', w => `<strong class="mono">${formatPrice(w.price)}</strong>`],
              ['Market Demand', w => `${w.demandScore}/100 (${w.demandLabel})`],
              ['1Y Value Trend', w => `<span style="color:var(--success);font-weight:600;">${w.yoyTrend}</span>`],
              ['Waitlist', w => w.waitlist],
              ['Case & Size', w => `${w.caseDiameter}mm • ${w.caseMaterial}`],
              ['Dial', w => w.dialName],
              ['Caliber', w => w.caliber],
              ['Power Reserve', w => w.powerReserve],
              ['Water Resistance', w => w.waterResistance],
              ['Action', w => `<button class="btn-primary" style="padding:6px 12px;" data-action="try-watch" data-id="${w.id}">Try on Wrist</button>`]
            ].map(([label, fn]) => `
              <tr>
                <td style="padding:10px;border-bottom:1px solid var(--border-subtle);color:var(--ink-muted);">${label}</td>
                ${items.map(w => `<td style="padding:10px;border-bottom:1px solid var(--border-subtle);">${fn(w)}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('compareModalBackdrop').classList.add('open');
  }

  function addToBag(watch, customLabel = null, customPrice = null) {
    const unitPrice = customPrice != null ? customPrice : watch.price;
    const key = customLabel ? `${watch.id}::${customLabel}` : watch.id;
    const existing = state.bag.find(i => i.key === key);
    if (existing) existing.qty += 1;
    else {
      state.bag.push({
        key,
        watchId: watch.id,
        name: watch.name,
        maison: watch.maison,
        customLabel,
        price: unitPrice,
        qty: 1
      });
    }
    saveStorage('vl_bag', state.bag);
    renderApp();
    showToast(`Added ${watch.name} to your Boutique Bag`);
  }

  function openBagDrawer(tab = 'bag') {
    state.bagTab = tab;
    renderBagDrawer();
    document.getElementById('bagDrawerBackdrop').classList.add('open');
  }

  function renderBagDrawer() {
    const subtotal = state.bag.reduce((s, i) => s + i.price * i.qty, 0);
    const wishItems = state.wishlist.map(id => CAT.ALL_WATCHES.find(w => w.id === id)).filter(Boolean);

    document.getElementById('bagDrawerContent').innerHTML = `
      <div class="modal-header">
        <div class="modal-title-group">
          <h2>${state.bagTab === 'bag' ? 'Boutique Acquisition Bag' : 'Private Vault (Wishlist)'}</h2>
          <p>Insured armored courier & Geneva Seal certification included</p>
        </div>
        <button class="close-btn" data-action="close-bag">×</button>
      </div>

      <div class="studio-tabs" style="grid-template-columns:1fr 1fr;">
        <button class="studio-tab ${state.bagTab === 'bag' ? 'active' : ''}" data-action="bag-tab" data-val="bag">Bag (${state.bag.reduce((s, i) => s + i.qty, 0)})</button>
        <button class="studio-tab ${state.bagTab === 'vault' ? 'active' : ''}" data-action="bag-tab" data-val="vault">Saved Vault (${wishItems.length})</button>
      </div>

      <div class="studio-scroll">
        ${state.bagTab === 'bag' ? (
          state.bag.length === 0 ? `<p style="color:var(--ink-muted);text-align:center;padding:40px 10px;">Your Maison Valencour bag is currently empty.</p>`
          : state.bag.map(item => `
            <div class="bag-item">
              <canvas class="mini-ai-canvas" data-render-watch="${item.watchId}" width="120" height="144" style="width:60px;height:72px;"></canvas>
              <div>
                <div style="font-size:0.68rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent);">${item.maison}</div>
                <strong class="serif" style="font-size:1.1rem;">${item.name}</strong>
                ${item.customLabel ? `<div style="font-size:0.72rem;color:var(--ink-muted);">Bespoke: ${escapeHtml(item.customLabel)}</div>` : ''}
                <div class="mono" style="font-size:0.86rem;margin-top:4px;">${formatPrice(item.price)} × ${item.qty}</div>
              </div>
              <button class="close-btn" style="width:28px;height:28px;font-size:0.9rem;" data-action="remove-bag" data-key="${escapeHtml(item.key)}">×</button>
            </div>
          `).join('')
        ) : (
          wishItems.length === 0 ? `<p style="color:var(--ink-muted);text-align:center;padding:40px 10px;">Tap ♥ on any timepiece to save it to your Private Vault.</p>`
          : wishItems.map(w => `
            <div class="bag-item">
              <canvas class="mini-ai-canvas" data-render-watch="${w.id}" width="120" height="144" style="width:60px;height:72px;"></canvas>
              <div>
                <div style="font-size:0.68rem;color:var(--accent);">${w.maison}</div>
                <strong class="serif" style="font-size:1.1rem;">${w.name}</strong>
                <div class="mono" style="font-size:0.86rem;">${formatPrice(w.price)}</div>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                <button class="btn-primary" style="padding:5px 9px;font-size:0.66rem;" data-action="try-watch" data-id="${w.id}">Try</button>
                <button class="btn-secondary" style="padding:5px 9px;font-size:0.66rem;" data-action="add-bag" data-id="${w.id}">+ Bag</button>
              </div>
            </div>
          `).join('')
        )}
      </div>

      ${state.bagTab === 'bag' && state.bag.length > 0 ? `
        <div class="studio-footer" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <span style="color:var(--ink-muted);font-size:0.82rem;">Total Insured Acquisition</span>
            <strong class="mono" style="font-size:1.3rem;">${formatPrice(subtotal)}</strong>
          </div>
          <button class="btn-primary" style="width:100%;" data-action="checkout-bag">Complete Concierge Reservation</button>
        </div>
      ` : ''}
    `;
    paintAllVisibleWatchCanvases();
  }

  function openSalonModal() {
    document.getElementById('salonModalContent').innerHTML = `
      <div class="modal-header">
        <div class="modal-title-group">
          <h2>Private Salon Viewing</h2>
          <p>Reserve a private horologist consultation in Geneva, Dubai, Paris, or Dhaka</p>
        </div>
        <button class="close-btn" data-action="close-salon">×</button>
      </div>
      <form id="salonBookingForm" style="padding:22px;display:flex;flex-direction:column;gap:14px;">
        <input required name="clientName" class="luxury-input" placeholder="Full Name" />
        <input required name="email" type="email" class="luxury-input" placeholder="Private Email Address" />
        <select name="salon" class="luxury-select">
          <option>Geneva Flagship — Rue du Rhône</option>
          <option>Dhaka Private VIP Lounge — Gulshan</option>
          <option>Dubai DIFC Horology Salon</option>
          <option>Paris Place Vendôme Atelier</option>
        </select>
        <input required name="date" type="date" class="luxury-input" />
        <button type="submit" class="btn-primary">Confirm Private Invitation</button>
      </form>
    `;
    document.getElementById('salonModalBackdrop').classList.add('open');
    document.getElementById('salonBookingForm').addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = Object.fromEntries(fd.entries());
      let code = 'VL-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      try {
        const res = await fetch('/api/concierge/book', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        if (res.ok) { const d = await res.json(); code = d.booking.confirmationCode; }
      } catch (_) {}
      document.getElementById('salonModalBackdrop').classList.remove('open');
      showToast(`Private Salon Confirmed • Code ${code}`);
    });
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // =========================================================================
  // MAIN RENDER & EVENT DELEGATION
  // =========================================================================
  function renderApp() {
    syncBodyTheme();
    const root = document.getElementById('appRoot');
    root.innerHTML = state.route === 'landing' ? renderLanding() : renderBoutique();

    if (state.route !== 'landing') {
      paintAllVisibleWatchCanvases();
      bindBoutiqueInputs();
    }
    renderCompareTray();
  }

  function bindBoutiqueInputs() {
    const searchEl = document.getElementById('catalogSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', e => {
        state.filters.search = e.target.value;
        const grid = document.getElementById('watchGrid');
        if (grid) {
          const list = getFilteredWatches();
          grid.innerHTML = list.map(renderWatchCard).join('');
          paintAllVisibleWatchCanvases();
        } else {
          renderApp();
        }
      });
    }

    const metalEl = document.getElementById('metalFilterSelect');
    if (metalEl) metalEl.addEventListener('change', e => { state.filters.metal = e.target.value; renderApp(); });

    const sortEl = document.getElementById('sortSelect');
    if (sortEl) sortEl.addEventListener('change', e => { state.filters.sort = e.target.value; renderApp(); });

    const maxPriceEl = document.getElementById('maxPriceSlider');
    if (maxPriceEl) maxPriceEl.addEventListener('change', e => { state.filters.maxPrice = Number(e.target.value); renderApp(); });

    const heroAiForm = document.getElementById('heroAiSearchForm');
    if (heroAiForm) {
      heroAiForm.addEventListener('submit', e => {
        e.preventDefault();
        const v = document.getElementById('heroAiInput')?.value || '';
        openAiDrawer(v);
      });
    }
  }

  // Global delegated click handler
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) {
      // Close backdrops when clicking outside modal panels
      if (e.target.id === 'mockupModalBackdrop') closeMockupStudio();
      if (e.target.id === 'dossierModalBackdrop') closeDossier();
      if (e.target.id === 'compareModalBackdrop') document.getElementById('compareModalBackdrop').classList.remove('open');
      if (e.target.id === 'salonModalBackdrop') document.getElementById('salonModalBackdrop').classList.remove('open');
      if (e.target.id === 'aiDrawerBackdrop') closeAiDrawer();
      if (e.target.id === 'bagDrawerBackdrop') document.getElementById('bagDrawerBackdrop').classList.remove('open');
      return;
    }

    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const val = btn.dataset.val;

    switch (action) {
      case 'go-landing': navigate('landing'); break;
      case 'go-women': navigate('women'); break;
      case 'go-men': navigate('men'); break;

      case 'toggle-lang':
        state.lang = state.lang === 'en' ? 'bn' : 'en';
        saveStorage('vl_lang', state.lang);
        renderApp();
        if (state.mockupOpen) renderMockupModal();
        if (state.aiOpen) renderAiDrawer();
        break;

      case 'cycle-currency': {
        const order = ['USD', 'BDT', 'EUR', 'GBP'];
        state.currency = order[(order.indexOf(state.currency) + 1) % order.length];
        saveStorage('vl_currency', state.currency);
        renderApp();
        showToast(`Currency set to ${CURRENCIES[state.currency].label}`);
        break;
      }

      case 'set-category':
        state.filters.category = val;
        renderApp();
        break;

      case 'reset-filters':
        state.filters.category = 'All';
        state.filters.metal = 'All';
        state.filters.search = '';
        state.filters.maxPrice = state.route === 'women' ? 300000 : 500000;
        renderApp();
        break;

      case 'open-mockup': openMockupStudio(); break;
      case 'try-watch':
        closeDossier();
        closeAiDrawer();
        document.getElementById('bagDrawerBackdrop').classList.remove('open');
        document.getElementById('compareModalBackdrop').classList.remove('open');
        openMockupStudio(id);
        break;
      case 'close-mockup': closeMockupStudio(); break;

      case 'mockup-tab': state.mockupTab = val; renderMockupModal(); break;
      case 'mockup-gender': {
        state.mockup.gender = val;
        const first = val === 'women' ? CAT.WOMENS_WATCHES[5] : CAT.MENS_WATCHES[18];
        state.mockupWatchId = first.id;
        state.mockup.caseDiameter = first.caseDiameter;
        state.mockup.wristSizeCm = val === 'women' ? 15.0 : 17.5;
        state.mockup.sleeve = val === 'women' ? 'silk' : 'suit';
        state.mockup.companionJewelry = val === 'women';
        renderMockupModal();
        break;
      }
      case 'mockup-skin': state.mockup.skinHex = val; renderMockupModal(); break;
      case 'mockup-sleeve': state.mockup.sleeve = val; renderMockupModal(); break;
      case 'mockup-light': state.mockup.lighting = val; renderMockupModal(); break;
      case 'mockup-hair': state.mockup.armHair = val; renderMockupModal(); break;
      case 'mockup-jewelry': state.mockup.companionJewelry = (val === 'true'); renderMockupModal(); break;
      case 'mockup-metal': state.mockup.metalKey = val; renderMockupModal(); break;
      case 'mockup-dial': state.mockup.dialId = val; renderMockupModal(); break;
      case 'mockup-bezel': state.mockup.bezelId = val; renderMockupModal(); break;
      case 'mockup-strap': state.mockup.strapId = val; renderMockupModal(); break;
      case 'mockup-toggle-time': state.mockup.liveTime = !state.mockup.liveTime; renderMockupModal(); break;

      case 'mockup-pick-watch': {
        const w = CAT.ALL_WATCHES.find(x => x.id === id);
        if (w) {
          state.mockupWatchId = w.id;
          state.mockup.caseDiameter = w.caseDiameter;
          state.mockup.metalKey = 'keep';
          state.mockup.dialId = 'keep';
          state.mockup.bezelId = 'keep';
          state.mockup.strapId = 'keep';
          renderMockupModal();
        }
        break;
      }

      case 'mockup-download': {
        const cv = document.getElementById('wristMockupCanvas');
        if (cv) {
          const link = document.createElement('a');
          link.download = `valencour-wrist-mockup-${state.mockupWatchId}.png`;
          link.href = cv.toDataURL('image/png');
          link.click();
          showToast('Saved Wrist Mockup PNG Snapshot');
        }
        break;
      }

      case 'mockup-add-bag': {
        const base = CAT.ALL_WATCHES.find(w => w.id === state.mockupWatchId);
        if (base) {
          const built = WRIST.buildCustomizedWatch(base, state.mockup);
          const desc = `${state.mockup.caseDiameter}mm • ${built.metalKey} • ${built.dialTexture} • ${built.strapType}`;
          addToBag(base, desc, built._bespokePrice);
          closeMockupStudio();
          openBagDrawer('bag');
        }
        break;
      }

      case 'open-dossier': openDossier(id); break;
      case 'close-dossier': closeDossier(); break;

      case 'open-ai': openAiDrawer(); break;
      case 'open-ai-api': openAiDrawer('', true); break;
      case 'close-ai': closeAiDrawer(); break;
      case 'toggle-api-inspector': state.aiShowApi = !state.aiShowApi; renderAiDrawer(); break;
      case 'ai-quick': submitAiQuery(val); break;

      case 'add-bag': {
        const w = CAT.ALL_WATCHES.find(x => x.id === id);
        if (w) addToBag(w);
        break;
      }
      case 'open-bag': openBagDrawer('bag'); break;
      case 'open-vault': openBagDrawer('vault'); break;
      case 'close-bag': document.getElementById('bagDrawerBackdrop').classList.remove('open'); break;
      case 'bag-tab': state.bagTab = val; renderBagDrawer(); break;
      case 'remove-bag':
        state.bag = state.bag.filter(i => i.key !== btn.dataset.key);
        saveStorage('vl_bag', state.bag);
        renderBagDrawer();
        renderApp();
        break;
      case 'checkout-bag':
        state.bag = [];
        saveStorage('vl_bag', state.bag);
        document.getElementById('bagDrawerBackdrop').classList.remove('open');
        renderApp();
        showToast('Concierge Order Reserved! Geneva Private Advisor will contact you shortly.');
        break;

      case 'toggle-wish': {
        if (state.wishlist.includes(id)) {
          state.wishlist = state.wishlist.filter(x => x !== id);
          showToast('Removed from Private Vault');
        } else {
          state.wishlist.push(id);
          showToast('Saved to Private Vault ♥');
        }
        saveStorage('vl_wishlist', state.wishlist);
        renderApp();
        break;
      }

      case 'toggle-compare': {
        if (state.compareIds.includes(id)) {
          state.compareIds = state.compareIds.filter(x => x !== id);
        } else if (state.compareIds.length < 3) {
          state.compareIds.push(id);
        } else {
          showToast('Compare supports up to 3 watches at once');
        }
        renderApp();
        break;
      }
      case 'open-compare': openCompareModal(); break;
      case 'close-compare': document.getElementById('compareModalBackdrop').classList.remove('open'); break;
      case 'clear-compare': state.compareIds = []; renderApp(); break;

      case 'open-salon': openSalonModal(); break;
      case 'close-salon': document.getElementById('salonModalBackdrop').classList.remove('open'); break;
    }
  });

  // Keyboard accessibility (Escape closes modals)
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeMockupStudio();
      closeDossier();
      closeAiDrawer();
      document.getElementById('bagDrawerBackdrop').classList.remove('open');
      document.getElementById('compareModalBackdrop').classList.remove('open');
      document.getElementById('salonModalBackdrop').classList.remove('open');
    }
  });

  window.addEventListener('hashchange', () => {
    const next = parseRoute();
    if (next !== state.route) {
      state.route = next;
      renderApp();
    }
  });

  // Boot app
  renderApp();
})();
