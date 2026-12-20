/**
 * SEEN HOROLOGY (By Jayed Jaman Seen) — Upgraded Luxury Horology SPA Controller
 *  - Split Landing (#/): Women's Left | Center Mockup Medallion | Men's Right + Maison Details Page 2
 *  - Men's Boutique (#/men): 36+ luxury watches ($ USD, Low -> High)
 *  - Women's Boutique (#/women): 15+ luxury watches ($ USD, Low -> High)
 *  - Dedicated Full-Page Mockup (#/mockup):
 *      TOP: Photorealistic Human Hand + 60fps Automatic Transitional Watch Landing + Pointer-Parallax Glint
 *      BOTTOM: Complete Watch List — tap any watch to smoothly transition it onto the realistic hand!
 *  - Founder Admin Panel (#/admin):
 *      AI Auto-Scan Watch Uploader, Live Real-Hand Wrist Fit Calibrator, Brand/Logo Studio & Live Orders
 *  - AI Watch Concierge & Demand API (English + বাংলা)
 */
(function () {
  'use strict';

  const CAT = window.ValencourCatalog;
  const REN = window.ValencourRenderer;
  const WRIST = window.ValencourWristStudio;
  const AI = window.ValencourAI;
  const ADMIN_ENG = window.SeenAdminEngine;
  const ADMIN_UI = window.SeenAdminPanel;

  // Preload realistic studio wrist photos right away
  WRIST.preloadWristPhotos();

  function getBrand() {
    return (ADMIN_ENG && ADMIN_ENG.brand) || {
      brandName: 'SEEN HOROLOGY',
      dialWordmark: 'SEEN',
      dialSub: 'HOROLOGY',
      submark: 'BY JAYED JAMAN SEEN • DHAKA & GENÈVE',
      founder: 'Jayed Jaman Seen',
      handle: 'thunderseen',
      email: 'thunderseen@gmail.com'
    };
  }

  function renderBrandLogo(size = 38) {
    return (ADMIN_ENG && ADMIN_ENG.renderBrandLogoHtml)
      ? ADMIN_ENG.renderBrandLogoHtml(size)
      : '';
  }

  const I18N = {
    en: {
      womenEyebrow: 'POUR ELLE • LEFT GALLERY',
      womenTitle: 'Women’s Haute Joaillerie',
      womenSub: 'Luminous 18k rose gold, iridescent mother-of-pearl, and VVS1 diamond timepieces curated by Jayed Jaman Seen.',
      womenCta: 'Enter Women’s Boutique',
      menEyebrow: 'POUR LUI • RIGHT GALLERY',
      menTitle: 'Men’s Haute Horlogerie',
      menSub: 'Precision chronographs, ceramic divers, octagonal icons, and hand-finished flying tourbillons in USD.',
      menCta: 'Enter Men’s Boutique',
      centerMockupTitle: 'Wrist Mockup',
      centerMockupSub: 'Realistic Hand Try-On',
      aiConcierge: 'AI Watch API',
      adminStudio: 'Admin',
      bag: 'Bag',
      tryOnWrist: 'Try on Hand',
      addToBag: 'Add to Bag',
      sortLowHigh: 'Price: Low to High ($)',
      sortHighLow: 'Price: High to Low ($)',
      sortDemand: 'Highest Market Demand',
      allStyles: 'All Pieces',
      heroSearchPlaceholder: 'Ask AI: "High-demand watch under $15k" or বাংলা...'
    },
    bn: {
      womenEyebrow: 'মেয়েদের কালেকশন • বাম গ্যালারি',
      womenTitle: 'মেয়েদের লাক্সারি ঘড়ি',
      womenSub: '১৮ ক্যারেট রোজ গোল্ড, মাদার-অব-পার্ল এবং ভিভিএস১ ডায়মন্ড খচিত অভিজাত নারীদের লাক্সারি ঘড়ির সম্ভার।',
      womenCta: 'মেয়েদের কালেকশন দেখুন',
      menEyebrow: 'ছেলেদের কালেকশন • ডান গ্যালারি',
      menTitle: 'ছেলেদের লাক্সারি ঘড়ি',
      menSub: 'সুইস ক্রোনোগ্রাফ, ডাইভার, অক্টাগোনাল আইকন এবং বিরল ফ্লাইং ট্যুরবিলন — এক্সক্লুসিভ লাক্সারি ঘড়ির কালেকশন।',
      menCta: 'ছেলেদের কালেকশন দেখুন',
      centerMockupTitle: 'মকআপ স্টুডিও',
      centerMockupSub: 'রিয়েলিস্টিক হাতে দেখুন',
      aiConcierge: 'এআই সার্চ API',
      adminStudio: 'অ্যাডমিন',
      bag: 'ব্যাগ',
      tryOnWrist: 'হাতে বসান',
      addToBag: 'ব্যাগে যোগ',
      sortLowHigh: 'দাম: কম → বেশি ($)',
      sortHighLow: 'দাম: বেশি → কম ($)',
      sortDemand: 'সর্বোচ্চ ডিমান্ড',
      allStyles: 'সব ঘড়ি',
      heroSearchPlaceholder: 'AI কে বলুন: "$15,000 এর মধ্যে হাই ডিমান্ড ঘড়ি"...'
    }
  };

  function loadStorage(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (_) { return fallback; }
  }
  function saveStorage(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  const state = {
    route: parseRoute(),
    lang: loadStorage('vl_lang', 'en'),
    filters: { category: 'All', metal: 'All', sort: 'price_asc', search: '', maxPrice: 500000 },
    bag: loadStorage('vl_bag', []),
    wishlist: loadStorage('vl_wishlist', []),
    compareIds: [],
    bagTab: 'bag',
    bagCheckoutMode: false,
    lastOrderCert: null,

    // Dedicated Full-Page Realistic Mockup State
    landingGalleryFilter: 'all', // 'all' | 'men' | 'women'
    mockupTab: 'body', // 'body' | 'watch'
    mockupListScope: 'men', // 'men' | 'women' | 'all'
    mockupWatchId: 'm28',
    autoPlay: true,
    autoIntervalMs: 4400,
    autoLastSwitch: performance.now(),
    mockup: {
      gender: 'men',
      skinHex: '#be8963', // Default warm realistic skin
      undertone: 2,
      caseDiameter: 41,
      wristOffset: 0,
      companionJewelry: false,
      lighting: 'boutique',
      tiltDeg: 0,
      pointerLightX: 0,
      liveTime: true,
      metalKey: 'keep',
      dialId: 'keep',
      bezelId: 'keep',
      strapId: 'keep'
    },

    // AI Concierge State
    aiOpen: false,
    aiShowApi: false,
    aiProvider: 'auto',
    aiApiKey: '',
    aiPrefs: { gender: 'any', budget: 'any', occasion: 'any', demandFocus: 'highest-demand', skinTone: 'any', metal: 'any' },
    aiHistory: [],
    aiLastRequest: null,
    aiLastResponse: null,
    aiLoading: false,

    dossierWatchId: null,
    dossierShowLiveCanvas: false,
    dossierEngraving: '',
    pulseTickerIdx: 0
  };

  let mockupRaf = null;
  let dossierRaf = null;
  let mockupStageVisible = true;
  let stageObserver = null;
  let canvasObserver = null;
  let revealObserver = null;
  let liveClockTimer = null;
  const renderedCanvasCache = new Map();

  function renderWatchVisualHtml(w, variant = 'card') {
    if (w && w.photoUrl) {
      if (variant === 'mini') {
        return `<img class="mini-ai-photo" src="${w.photoUrl}" alt="${escapeHtml(w.name)}" decoding="async" />`;
      }
      const badge = w.isCustomAdmin
        ? `<span class="real-photo-pill" style="background:rgba(202,164,91,0.22);border-color:rgba(202,164,91,0.7);">✦ ${escapeHtml(getBrand().dialWordmark)} Upload</span>`
        : `<span class="real-photo-pill">Real Photo</span>`;
      return `<img class="watch-real-photo" src="${w.photoUrl}" alt="${escapeHtml(w.name)}" decoding="async" />${badge}`;
    }
    const isMini = variant === 'mini';
    return `<canvas class="${isMini ? 'mini-ai-canvas' : 'watch-card-canvas'}" data-render-watch="${w.id}" width="${isMini ? 120 : 240}" height="${isMini ? 144 : 290}"></canvas>`;
  }

  function t(k) {
    const b = getBrand();
    if (k === 'maison') return b.brandName;
    if (k === 'submark') return b.submark;
    if (k === 'switchMen') return state.lang === 'bn' ? `ছেলেদের (${CAT.MENS_WATCHES.length})` : `Men’s (${CAT.MENS_WATCHES.length})`;
    if (k === 'switchWomen') return state.lang === 'bn' ? `মেয়েদের (${CAT.WOMENS_WATCHES.length})` : `Women’s (${CAT.WOMENS_WATCHES.length})`;
    return (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k;
  }

  // All prices strictly in USD ($) as requested
  function formatUSD(amount) {
    return '$' + Math.round(Number(amount) || 0).toLocaleString('en-US');
  }

  function getPriceBounds(list) {
    if (!list || !list.length) return { min: 1850, max: 485000 };
    let min = Infinity, max = 0;
    for (const w of list) {
      const p = Number(w.price) || 0;
      if (p < min) min = p;
      if (p > max) max = p;
    }
    return { min: min === Infinity ? 1850 : min, max: max || 485000 };
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function parseRoute() {
    const h = (window.location.hash || '').replace(/^#\/?/, '').toLowerCase();
    if (h === 'men' || h === 'women' || h === 'mockup' || h === 'admin') return h;
    return 'landing';
  }

  function syncBodyTheme() {
    const isWomenTheme = state.route === 'women' || (state.route === 'mockup' && state.mockup.gender === 'women');
    document.body.classList.toggle('theme-women', isWomenTheme);
    document.body.classList.toggle('theme-men', !isWomenTheme);
  }

  function navigate(route, opts = {}) {
    if (mockupRaf && route !== 'mockup') { cancelAnimationFrame(mockupRaf); mockupRaf = null; }
    if (stageObserver) { stageObserver.disconnect(); stageObserver = null; }
    state.route = route;
    state.filters.category = 'All';
    state.filters.metal = 'All';
    state.filters.search = '';
    state.filters.sort = 'price_asc';
    const maxFound = getPriceBounds(route === 'women' ? CAT.WOMENS_WATCHES : CAT.ALL_WATCHES).max;
    state.filters.maxPrice = Math.max(route === 'women' ? 300000 : 500000, maxFound);

    if (route === 'mockup') {
      const defaultMen = CAT.MENS_WATCHES[27] || CAT.MENS_WATCHES[0] || CAT.ALL_WATCHES[0];
      const defaultWomen = CAT.WOMENS_WATCHES[6] || CAT.WOMENS_WATCHES[0] || CAT.ALL_WATCHES[0];
      const targetWatch = opts.watchId
        ? CAT.ALL_WATCHES.find(w => w.id === opts.watchId)
        : (opts.gender === 'women' ? defaultWomen : opts.gender === 'men' ? defaultMen : CAT.ALL_WATCHES.find(w => w.id === state.mockupWatchId) || defaultMen);

      const prevWatch = CAT.ALL_WATCHES.find(w => w.id === state.mockupWatchId);
      if (targetWatch) {
        state.mockupWatchId = targetWatch.id;
        state.mockup.gender = targetWatch.gender;
        state.mockupListScope = targetWatch.gender;
        state.mockup.caseDiameter = targetWatch.caseDiameter;
        state.mockup.companionJewelry = false;
        state.mockup.pointerLightX = 0;
        state.mockup.metalKey = 'keep';
        state.mockup.dialId = 'keep';
        state.mockup.bezelId = 'keep';
        state.mockup.strapId = 'keep';
        WRIST.preloadWatchPhotos(targetWatch.gender === 'women' ? CAT.WOMENS_WATCHES : CAT.MENS_WATCHES);
        WRIST.triggerWatchTransition(opts.watchId ? prevWatch : null, targetWatch.id, state.mockup);
      }
      state.autoPlay = opts.autoPlay !== undefined ? opts.autoPlay : !opts.watchId;
      state.autoLastSwitch = performance.now();
    }

    const nextHash = route === 'landing' ? '#/' : `#/${route}`;
    if (window.location.hash !== nextHash) window.location.hash = nextHash;

    syncBodyTheme();
    renderApp();
    if (route === 'mockup') {
      mockupStageVisible = true;
      observeMockupStageVisibility();
      startMockupLoop();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selectWatchOnMockup(watchId, { fromAuto = false, scrollToStage = false } = {}) {
    const next = CAT.ALL_WATCHES.find(w => w.id === watchId);
    if (!next) return;
    const prev = CAT.ALL_WATCHES.find(w => w.id === state.mockupWatchId);

    const genderChanged = state.mockup.gender !== next.gender;
    state.mockupWatchId = next.id;
    state.mockup.gender = next.gender;
    state.mockup.caseDiameter = next.caseDiameter;
    if (genderChanged) state.mockup.companionJewelry = false;
    state.mockup.metalKey = 'keep';
    state.mockup.dialId = 'keep';
    state.mockup.bezelId = 'keep';
    state.mockup.strapId = 'keep';
    state.autoLastSwitch = performance.now();

    if (!fromAuto) state.autoPlay = false;

    if (next.photoUrl) WRIST.getWatchPhoto(next.photoUrl);
    WRIST.triggerWatchTransition(prev, next.id, state.mockup);
    if (genderChanged) {
      syncBodyTheme();
      updateMockupCustomizerPanel();
      updateMockupGenderButtons();
    }
    updateMockupHudAndHighlights();

    if (scrollToStage) {
      mockupStageVisible = true;
      startMockupLoop();
      const stageEl = document.getElementById('mockupStageSection');
      if (stageEl) stageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function stepMockupWatch(dir = 1, fromAuto = false) {
    const list = getMockupWatchList();
    if (!list.length) return;
    const idx = list.findIndex(w => w.id === state.mockupWatchId);
    const nextIdx = idx < 0 ? 0 : (idx + dir + list.length) % list.length;
    // Preload next-after-next real watch photo ahead of time for zero-hitch transitions
    const peek = list[(nextIdx + 1) % list.length];
    if (peek && peek.photoUrl) WRIST.getWatchPhoto(peek.photoUrl);
    selectWatchOnMockup(list[nextIdx].id, { fromAuto, scrollToStage: false });
  }

  function observeMockupStageVisibility() {
    if (stageObserver) stageObserver.disconnect();
    const el = document.getElementById('mockupStageSection');
    if (!el || typeof IntersectionObserver === 'undefined') { mockupStageVisible = true; return; }
    stageObserver = new IntersectionObserver(entries => {
      const visible = entries.some(e => e.isIntersecting);
      mockupStageVisible = visible;
      if (visible && state.route === 'mockup') {
        state.autoLastSwitch = performance.now();
        if (!mockupRaf) startMockupLoop();
      } else if (!visible && mockupRaf) {
        cancelAnimationFrame(mockupRaf);
        mockupRaf = null;
      }
    }, { threshold: 0.02 });
    stageObserver.observe(el);
  }

  function startMockupLoop() {
    if (mockupRaf) cancelAnimationFrame(mockupRaf);
    let lastPriceText = '';
    const loop = () => {
      if (state.route !== 'mockup' || !mockupStageVisible) {
        mockupRaf = null;
        return;
      }
      const cv = document.getElementById('wristMockupCanvas');
      const baseWatch = CAT.ALL_WATCHES.find(w => w.id === state.mockupWatchId) || CAT.MENS_WATCHES[27];

      if (state.autoPlay) {
        const elapsed = performance.now() - state.autoLastSwitch;
        const pct = Math.min(100, (elapsed / state.autoIntervalMs) * 100);
        const bar = document.getElementById('autoProgressFill');
        if (bar) bar.style.width = `${pct.toFixed(1)}%`;
        if (elapsed >= state.autoIntervalMs) stepMockupWatch(1, true);
      } else {
        const bar = document.getElementById('autoProgressFill');
        if (bar && bar.style.width !== '0%') bar.style.width = '0%';
      }

      if (cv && baseWatch) {
        const built = WRIST.renderWristScene(cv, baseWatch, state.mockup);
        const pTxt = formatUSD(built._bespokePrice);
        if (pTxt !== lastPriceText) {
          lastPriceText = pTxt;
          const priceEl = document.getElementById('hudLivePrice');
          if (priceEl) priceEl.textContent = pTxt;
          const custPriceEl = document.getElementById('customizerLivePrice');
          if (custPriceEl) custPriceEl.textContent = pTxt;
        }
      }
      mockupRaf = requestAnimationFrame(loop);
    };
    mockupRaf = requestAnimationFrame(loop);
  }

  function updateMockupHudAndHighlights() {
    const w = CAT.ALL_WATCHES.find(x => x.id === state.mockupWatchId);
    if (!w) return;
    const built = WRIST.buildCustomizedWatch(w, state.mockup);

    const kicker = document.getElementById('hudKicker');
    const title = document.getElementById('hudWatchTitle');
    const meta = document.getElementById('hudWatchMeta');
    const price = document.getElementById('hudLivePrice');
    const autoBtn = document.getElementById('autoPlayToggleBtn');
    const inspectBtn = document.getElementById('hudInspectBtn');
    const addBtn = document.getElementById('hudAddBagBtn');
    const caseSlider = document.getElementById('caseSizeSlider');
    const caseReadout = document.getElementById('caseSizeReadout');

    if (kicker) kicker.textContent = `${w.maison} • ${w.ref} • DEMAND ${w.demandScore}/100 (${w.yoyTrend})`;
    if (title) {
      title.textContent = w.name;
      title.classList.remove('hud-swap-anim');
      void title.offsetWidth;
      title.classList.add('hud-swap-anim');
    }
    if (meta) meta.textContent = `${state.mockup.caseDiameter}mm • ${w.caseMaterial} • ${w.dialName} • ${w.caliber}`;
    if (price) {
      price.textContent = formatUSD(built._bespokePrice);
      price.classList.remove('hud-swap-anim');
      void price.offsetWidth;
      price.classList.add('hud-swap-anim');
    }
    if (inspectBtn) inspectBtn.dataset.id = w.id;
    if (addBtn) addBtn.dataset.id = w.id;
    if (caseSlider) caseSlider.value = String(state.mockup.caseDiameter);
    if (caseReadout) caseReadout.textContent = `${state.mockup.caseDiameter} mm`;

    if (autoBtn) {
      autoBtn.classList.toggle('active', state.autoPlay);
      autoBtn.textContent = state.autoPlay
        ? (state.lang === 'bn' ? '⏸ অটো ট্রানজিশন: চালু' : '⏸ Auto Transition: ON')
        : (state.lang === 'bn' ? '▶ অটো ট্রানজিশন শুরু' : '▶ Auto Transition');
    }

    // Highlight active worn watch card in the list below WITHOUT re-rendering entire grid!
    document.querySelectorAll('#mockupWatchGrid .watch-card').forEach(card => {
      const isCurrent = card.dataset.watchId === w.id;
      card.classList.toggle('on-wrist-active', isCurrent);
      const pill = card.querySelector('.card-status-slot');
      if (pill) {
        pill.innerHTML = isCurrent
          ? `<span class="on-wrist-pill">● ${state.lang === 'bn' ? 'এখন হাতে আছে' : 'ON WRIST NOW'}</span>`
          : `<span class="demand-tag">★ ${card.dataset.demand}/100 • ${card.dataset.dlabel}</span>`;
      }
    });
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
  // ACTIVE LIVE HOROLOGY PULSE BAR (LIVE DHAKA & GENEVA CLOCKS + DEMAND TICKER)
  // =========================================================================
  function formatCityTime(timeZone) {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(new Date());
    } catch (_) {
      return new Date().toTimeString().slice(0, 8);
    }
  }

  function getPulseWatches() {
    const custom = CAT.ALL_WATCHES.filter(w => w.isCustomAdmin);
    const highDemand = CAT.ALL_WATCHES
      .filter(w => !w.isCustomAdmin && w.photoUrl)
      .sort((a, b) => b.demandScore - a.demandScore)
      .slice(0, 10);
    const list = [...custom, ...highDemand];
    return list.length ? list : CAT.ALL_WATCHES.slice(0, 8);
  }

  function getPulseTickerText(w) {
    if (!w) return '';
    const tag = w.isCustomAdmin ? 'NEW ADMIN DROP' : `DEMAND ${w.demandScore}/100`;
    return `${tag} • ${w.name} (${formatUSD(w.price)}, ${w.yoyTrend}) — Tap to Try on Hand →`;
  }

  function renderLivePulseBar() {
    const pulseList = getPulseWatches();
    const w = pulseList[state.pulseTickerIdx % pulseList.length] || CAT.ALL_WATCHES[0];
    return `
      <div class="live-pulse-bar" role="region" aria-label="Live Horology Pulse">
        <div class="live-pulse-group">
          <span><span class="live-dot"></span>DHAKA <strong id="liveClockDhaka" class="mono">${formatCityTime('Asia/Dhaka')}</strong></span>
          <span>GENÈVE <strong id="liveClockGeneva" class="mono">${formatCityTime('Europe/Zurich')}</strong></span>
        </div>
        ${w ? `
          <button id="livePulseTicker" class="live-ticker-btn" data-action="try-watch" data-id="${w.id}" title="Click to preview on Realistic Hand">
            <span style="color:var(--accent);">✦ LIVE:</span>
            <span id="livePulseText">${escapeHtml(getPulseTickerText(w))}</span>
          </button>
        ` : ''}
      </div>
    `;
  }

  function startLiveClocksAndPulse() {
    if (liveClockTimer) return;
    let tickCount = 0;
    liveClockTimer = setInterval(() => {
      tickCount += 1;
      const dhaka = formatCityTime('Asia/Dhaka');
      const geneva = formatCityTime('Europe/Zurich');

      const dEl = document.getElementById('liveClockDhaka');
      if (dEl) dEl.textContent = dhaka;
      const gEl = document.getElementById('liveClockGeneva');
      if (gEl) gEl.textContent = geneva;
      const lEl = document.getElementById('landingClockBadge');
      if (lEl) lEl.textContent = `DHK ${dhaka} • GVA ${geneva}`;

      if (tickCount % 5 === 0) {
        const pulseList = getPulseWatches();
        if (pulseList.length) {
          state.pulseTickerIdx = (state.pulseTickerIdx + 1) % pulseList.length;
          const w = pulseList[state.pulseTickerIdx];
          const tickerBtn = document.getElementById('livePulseTicker');
          const tickerTxt = document.getElementById('livePulseText');
          if (tickerBtn && w) tickerBtn.dataset.id = w.id;
          if (tickerTxt && w) tickerTxt.textContent = getPulseTickerText(w);
        }
      }
    }, 1000);
  }

  // =========================================================================
  // SHARED STICKY BOUTIQUE HEADER (CENTER ICON = MOCKUP ON EVERY PAGE)
  // =========================================================================
  function renderSharedHeader() {
    const isWomen = state.route === 'women';
    const isMen = state.route === 'men';
    const isMockup = state.route === 'mockup';
    const isAdmin = state.route === 'admin';
    const bagCount = state.bag.reduce((s, x) => s + x.qty, 0);
    const wishCount = state.wishlist.length;

    return `
      ${renderLivePulseBar()}
      <header class="boutique-header">
        <div class="header-left">
          <button id="headerBrandBtn" class="header-brand" data-action="go-landing" title="Back to Split Landing">
            <span class="header-brand-row">
              ${renderBrandLogo(34)}
              <span class="header-brand-text">
                <span class="wm">${escapeHtml(t('maison'))}</span>
                <span class="sm">${escapeHtml(t('submark'))}</span>
              </span>
            </span>
          </button>
          <nav class="world-switcher" aria-label="Switch Men or Women Collection">
            <button id="switchWomenTab" class="world-tab ${isWomen ? 'active' : ''}" data-action="go-women">${t('switchWomen')}</button>
            <button id="switchMenTab" class="world-tab ${isMen ? 'active' : ''}" data-action="go-men">${t('switchMen')}</button>
          </nav>
        </div>

        <!-- EXACT CENTER ICON ON EVERY PAGE: FULL-PAGE REALISTIC WRIST MOCKUP -->
        <button id="headerCenterMockupBtn" class="header-center-mockup" style="${isMockup ? 'background:var(--accent);color:var(--accent-ink);' : ''}" data-action="open-mockup" title="Open Full-Page Realistic Wrist Mockup">
          <span class="mockup-orb" style="${isMockup ? 'background:var(--accent-ink);color:var(--accent);' : ''}">${wristIconSvg(20)}</span>
          <span class="mockup-meta">
            <span class="mockup-title">${t('centerMockupTitle')}</span>
            <span class="mockup-sub">${t('centerMockupSub')}</span>
          </span>
        </button>

        <div class="header-right">
          <button id="headerAdminBtn" class="nav-icon-btn admin-trigger ${isAdmin ? 'active' : ''}" data-action="go-admin" title="Open Auto-Scan Admin Panel">
            ✦ <span>${t('adminStudio')}</span>
          </button>
          <button id="headerAiBtn" class="nav-icon-btn ai-trigger" data-action="open-ai">
            ${sparkleIconSvg(14)} <span>${t('aiConcierge')}</span>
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
    `;
  }

  function getLandingSignatureWatches() {
    const customUploads = CAT.ALL_WATCHES.filter(w => w.isCustomAdmin);
    const signatureIds = ['m28', 'w01', 'm25', 'w07', 'm31', 'w08', 'm30', 'w12', 'm33', 'w13', 'm36', 'w15'];
    const baseSigs = signatureIds
      .map(id => CAT.ALL_WATCHES.find(w => w.id === id))
      .filter(Boolean);
    const seen = new Set();
    const merged = [];
    for (const w of [...customUploads, ...baseSigs]) {
      if (!seen.has(w.id)) {
        seen.add(w.id);
        merged.push(w);
      }
    }
    return merged.slice(0, 12);
  }

  // =========================================================================
  // VIEW 1: DUAL-PAGE LANDING (PAGE 1: SPLIT SCREEN  |  PAGE 2: SEEN DETAILS & STYLISH GALLERY)
  // =========================================================================
  function renderLanding() {
    const bagCount = state.bag.reduce((s, x) => s + x.qty, 0);
    const bn = state.lang === 'bn';
    const b = getBrand();

    const menBounds = getPriceBounds(CAT.MENS_WATCHES);
    const womenBounds = getPriceBounds(CAT.WOMENS_WATCHES);
    const allBounds = getPriceBounds(CAT.ALL_WATCHES);
    const realPhotoTotal = CAT.ALL_WATCHES.filter(w => !!w.photoUrl).length;

    const allSigs = getLandingSignatureWatches();
    const menSigCount = allSigs.filter(w => w.gender === 'men').length;
    const womenSigCount = allSigs.filter(w => w.gender === 'women').length;
    const visibleSigs = state.landingGalleryFilter === 'all'
      ? allSigs
      : allSigs.filter(w => w.gender === state.landingGalleryFilter);

    return `
      <!-- LANDING PAGE 1: ICONIC 50/50 SPLIT SCREEN -->
      <main class="landing-view" id="landingView">
        <header class="landing-topbar">
          <div class="brand-crest">
            <div class="brand-crest-row">
              ${renderBrandLogo(42)}
              <div class="brand-crest-text">
                <span class="wordmark">${escapeHtml(b.brandName)}</span>
                <span class="submark">${escapeHtml(b.submark)}</span>
              </div>
            </div>
          </div>
          <div class="landing-actions">
            <span class="glass-pill-btn mono" style="cursor:default;pointer-events:none;font-size:0.66rem;letter-spacing:0.08em;">
              <span class="live-dot"></span><span id="landingClockBadge">DHK ${formatCityTime('Asia/Dhaka')} • GVA ${formatCityTime('Europe/Zurich')}</span>
            </span>
            <button id="landingAdminBtn" class="glass-pill-btn" data-action="go-admin" style="border-color:rgba(227,194,125,0.65);color:#f0d28c;">
              ✦ <span>${t('adminStudio')}</span>
            </button>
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

        <!-- LEFT HALF: WOMEN'S LUXURY WATCHES -->
        <section id="splitWomenPane" class="split-pane split-women" data-action="go-women" role="button" tabindex="0">
          <div class="split-bg"></div>
          <div class="split-content">
            <div class="split-eyebrow">${t('womenEyebrow')}</div>
            <h1 class="split-title">${t('womenTitle')}</h1>
            <p class="split-subtitle">${t('womenSub')}</p>
            <div class="split-metrics">
              <div><span class="metric-val">${CAT.WOMENS_WATCHES.length}</span><span class="metric-lbl">Timepieces</span></div>
              <div><span class="metric-val">${formatUSD(womenBounds.min)} – ${formatUSD(womenBounds.max)}</span><span class="metric-lbl">USD Range</span></div>
            </div>
            <span class="split-cta"><span>${t('womenCta')}</span><span>→</span></span>
          </div>
        </section>

        <!-- RIGHT HALF: MEN'S LUXURY WATCHES -->
        <section id="splitMenPane" class="split-pane split-men" data-action="go-men" role="button" tabindex="0">
          <div class="split-bg"></div>
          <div class="split-content">
            <div class="split-eyebrow">${t('menEyebrow')}</div>
            <h2 class="split-title">${t('menTitle')}</h2>
            <p class="split-subtitle">${t('menSub')}</p>
            <div class="split-metrics">
              <div><span class="metric-val">${CAT.MENS_WATCHES.length}</span><span class="metric-lbl">Timepieces</span></div>
              <div><span class="metric-val">${formatUSD(menBounds.min)} – ${formatUSD(menBounds.max)}</span><span class="metric-lbl">USD Range</span></div>
            </div>
            <span class="split-cta"><span>${t('menCta')}</span><span>→</span></span>
          </div>
        </section>

        <!-- EXACT CENTER WRIST MOCKUP MEDALLION -->
        <div class="landing-center-medallion">
          <button id="landingCenterMockupBtn" class="medallion-btn" data-action="open-mockup" title="Open Realistic Wrist Mockup Studio">
            ${wristIconSvg(36)}
            <span style="font-size:0.62rem;letter-spacing:0.18em;text-transform:uppercase;margin-top:4px;font-weight:600;">MOCKUP</span>
          </button>
          <span class="medallion-label">${t('centerMockupTitle')} • ${t('centerMockupSub')}</span>
        </div>

        <!-- SCROLL DOWN CUE TO LANDING PAGE 2 (BRAND DETAILS & STYLISH GALLERY) -->
        <button id="landingScrollCueBtn" class="landing-scroll-cue" data-action="scroll-landing-details">
          <span>${bn ? `নিচে ${b.brandName} ও ঘড়ির গ্যালারি দেখুন` : `Explore ${b.brandName} & Watch Gallery`}</span>
          <span>↓</span>
        </button>
      </main>

      <!-- LANDING PAGE 2: SEEN HOROLOGY DETAILS, MACRO PHOTO GALLERY & STYLISH SIGNATURE SHOWCASE -->
      <div id="landingDetailsPage" class="landing-details-page">
        <!-- PART 2A: PERSONAL BRAND HERITAGE & HOROLOGY DETAILS -->
        <section class="landing-section-wrap scroll-reveal">
          <div class="maison-details-grid">
            <div>
              <div class="hero-kicker">${bn ? `${escapeHtml(b.brandName)} • ফাউন্ডার: ${escapeHtml(b.founder)}` : `${escapeHtml(b.brandName)} • FOUNDED BY ${escapeHtml(b.founder).toUpperCase()}`}</div>
              <h2 class="maison-details-title">${bn ? `${escapeHtml(b.founder)}-এর দুটি অভিজাত ঘড়ির দুনিয়া` : 'Two Distinct Worlds. One Bespoke Horology Vision.'}</h2>
              <p class="maison-details-copy">
                ${bn
                  ? `${escapeHtml(b.founder)}-এর নিজস্ব লাক্সারি ঘড়ির ব্র্যান্ড ${escapeHtml(b.brandName)}-এ স্বাগতম। বাম গ্যালারিতে নারীদের জন্য রয়েছে ১৮ ক্যারেট রোজ গোল্ড, মাদার-অব-পার্ল ও ভিভিএস১ ডায়মন্ড খচিত ${CAT.WOMENS_WATCHES.length}টি হাই-জুয়েলারি ঘড়ি; আর ডান গ্যালারিতে পুরুষদের জন্য রয়েছে ক্রোনোগ্রাফ, ডাইভার, অক্টাগোনাল স্পোর্টস ও ফ্লাইং ট্যুরবিলনসহ ${CAT.MENS_WATCHES.length}টি লাক্সারি ঘড়ি। সাথে থাকছে রিয়েল মানুষের হাতে ট্রানজিশনাল মকআপ, AI অটো-স্ক্যান অ্যাডমিন প্যানেল এবং বাংলা-ইংরেজি ডিমান্ড কনসিয়ার্জ।`
                  : `Curated under the signature crest of ${escapeHtml(b.founder)}, ${escapeHtml(b.brandName)} unites luminous Haute Joaillerie for Women with architectural Haute Horlogerie for Men. Every piece is priced transparently in USD ($), tracked with live collector demand, fitted live on photorealistic hands, and expandable anytime via our AI Auto-Scan Admin Studio.`}
              </p>
              <div style="display:flex;flex-wrap:wrap;gap:12px;">
                <button class="btn-primary" data-action="open-mockup">${wristIconSvg(16)} ${bn ? 'রিয়েল হাতে ট্রানজিশন মকআপ' : 'Launch Real-Hand Mockup'}</button>
                <button class="btn-secondary" data-action="go-admin" style="border-color:var(--accent);color:var(--accent);">✦ ${bn ? 'অ্যাডমিন অটো-স্ক্যান প্যানেল' : 'Admin Auto-Scan Panel'}</button>
                <button class="btn-secondary" data-action="go-men">${t('switchMen')}</button>
                <button class="btn-secondary" data-action="go-women">${t('switchWomen')}</button>
              </div>
            </div>

            <div class="maison-stats-grid">
              <div class="maison-stat-box">
                <span class="stat-num">${CAT.ALL_WATCHES.length}</span>
                <span class="stat-lbl">${bn ? 'এক্সক্লুসিভ লাক্সারি ঘড়ি' : 'Curated Luxury Pieces'}</span>
              </div>
              <div class="maison-stat-box">
                <span class="stat-num">${realPhotoTotal}</span>
                <span class="stat-lbl">${bn ? 'রিয়েল স্টুডিও ফটো ঘড়ি' : 'Real Studio Photo Watches'}</span>
              </div>
              <div class="maison-stat-box">
                <span class="stat-num">$${Math.round(allBounds.min / 100) / 10}k–$${Math.round(allBounds.max / 1000)}k</span>
                <span class="stat-lbl">${bn ? 'ডলারে প্রাইস রেঞ্জ' : 'Full USD Spectrum'}</span>
              </div>
              <div class="maison-stat-box">
                <span class="stat-num">100%</span>
                <span class="stat-lbl">${bn ? 'অটো-স্ক্যান ও রিয়েল হ্যান্ড ফিট' : 'Auto-Scan & Real-Hand Fit'}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- PART 2B: PHOTOREALISTIC EDITORIAL MACRO GALLERY -->
        <section class="landing-section-wrap scroll-reveal">
          <div class="signature-header-row">
            <div>
              <div class="hero-kicker">${bn ? 'স্টুডিও ফটোগ্রাফি গ্যালারি' : `${escapeHtml(b.dialWordmark)} ATELIER MACRO PHOTOGRAPHY`}</div>
              <h2 class="maison-details-title" style="margin:6px 0 0;">${bn ? 'লাক্সারি ঘড়ির ক্লোজ-আপ ক্রাফটসম্যানশিপ' : 'Studio Photography & Micro-Engineering'}</h2>
            </div>
            <button class="btn-secondary" data-action="open-mockup">${bn ? 'হাতে পরে দেখুন →' : 'Try Any Watch on Real Hand →'}</button>
          </div>

          <div class="editorial-mosaic">
            <article class="mosaic-card span-6" data-action="try-watch" data-id="m28">
              <img src="./images/men-editorial.jpg" alt="Openworked Titanium Skeleton Chronograph on Obsidian Slate" decoding="async" />
              <div class="mosaic-caption">
                <span class="mc-tag">POUR LUI • TITANIUM & ANTIQUE GOLD</span>
                <h3>Squelette Openworked Architecture</h3>
                <p>Hand-chamfered anthracite bridges, golden escapement gears & alligator leather • $56,000 USD</p>
              </div>
            </article>

            <article class="mosaic-card span-6" data-action="try-watch" data-id="w07">
              <img src="./images/women-editorial.jpg" alt="18k Rose Gold Mother-of-Pearl Diamond Watch on Champagne Silk" decoding="async" />
              <div class="mosaic-caption">
                <span class="mc-tag">POUR ELLE • 18K ROSE GOLD & VVS1 DIAMONDS</span>
                <h3>Haute Joaillerie Mother-of-Pearl</h3>
                <p>Iridescent natural pearl dial framed by 60 brilliant-cut bezel diamonds on travertine & silk • $11,800 USD</p>
              </div>
            </article>

            <article class="mosaic-card span-3" data-action="try-watch" data-id="m36">
              <img src="./images/gallery-skeleton-macro.jpg" alt="Skeleton Mechanical Movement Macro" decoding="async" />
              <div class="mosaic-caption">
                <span class="mc-tag">CALIBER MACRO</span>
                <h3>Exposed Gear Train</h3>
                <p>Hand-beveled bridges & ruby chatons</p>
              </div>
            </article>

            <article class="mosaic-card span-3" data-action="try-watch" data-id="w15">
              <img src="./images/gallery-diamond-macro.jpg" alt="Diamond Set Bezel Macro" decoding="async" />
              <div class="mosaic-caption">
                <span class="mc-tag">GEM-SETTING</span>
                <h3>VVS1 Diamond Halo</h3>
                <p>Micro-pavé precision in 18k gold</p>
              </div>
            </article>

            <article class="mosaic-card span-3" data-action="try-watch" data-id="m30">
              <img src="./images/gallery-titanium-macro.jpg" alt="Brushed Titanium Case and Alligator Strap" decoding="async" />
              <div class="mosaic-caption">
                <span class="mc-tag">CASEWORK</span>
                <h3>Satin Titanium & Leather</h3>
                <p>Beveled lugs & saddle-stitched alligator</p>
              </div>
            </article>

            <article class="mosaic-card span-3" data-action="try-watch" data-id="w08">
              <img src="./images/gallery-rosegold-macro.jpg" alt="18k Rose Gold Jewelry Bracelet" decoding="async" />
              <div class="mosaic-caption">
                <span class="mc-tag">BRACELET CRAFT</span>
                <h3>Fluid Rose Gold Links</h3>
                <p>Mirror-polished multi-link articulation</p>
              </div>
            </article>
          </div>
        </section>

        <!-- PART 2C: STYLISH SIGNATURE WATCH PEDESTAL GALLERY (REAL-PHOTO & ADMIN-UPLOADED MASTERPIECES) -->
        <section class="landing-section-wrap scroll-reveal">
          <div class="signature-header-row">
            <div>
              <div class="hero-kicker">${bn ? 'সিগনেচার কালেকশন শোকেস' : `${escapeHtml(b.brandName)} SIGNATURE MASTERPIECES`}</div>
              <h2 class="maison-details-title" style="margin:6px 0 0;">${bn ? 'সবচেয়ে জনপ্রিয় ও হাই-ডিমান্ড লাক্সারি ঘড়ি' : 'Iconic Men’s & Women’s Editions in USD'}</h2>
            </div>
            <div class="world-switcher">
              <button class="world-tab ${state.landingGalleryFilter === 'all' ? 'active' : ''}" data-action="landing-sig-filter" data-val="all">${bn ? `সব (${allSigs.length})` : `All (${allSigs.length})`}</button>
              <button class="world-tab ${state.landingGalleryFilter === 'men' ? 'active' : ''}" data-action="landing-sig-filter" data-val="men">${bn ? `ছেলেদের (${menSigCount})` : `Pour Lui (${menSigCount})`}</button>
              <button class="world-tab ${state.landingGalleryFilter === 'women' ? 'active' : ''}" data-action="landing-sig-filter" data-val="women">${bn ? `মেয়েদের (${womenSigCount})` : `Pour Elle (${womenSigCount})`}</button>
            </div>
          </div>

          <div class="signature-grid" id="landingSignatureGrid">
            ${visibleSigs.map(w => `
              <article class="pedestal-card ${w.gender === 'women' ? 'is-women-pedestal' : ''}">
                <div class="watch-card-top">
                  <span class="demand-tag">★ ${w.demandScore}/100 • ${w.demandLabel}</span>
                  <span class="demand-tag" style="color:var(--success);border-color:rgba(69,168,122,0.3);">${w.yoyTrend}</span>
                </div>
                <div class="pedestal-stage" data-action="try-watch" data-id="${w.id}">
                  ${renderWatchVisualHtml(w, 'card')}
                </div>
                <div class="watch-body">
                  <div class="watch-maison">${w.maison} • ${w.gender === 'women' ? 'Pour Elle' : 'Pour Lui'}</div>
                  <h3 class="watch-name" data-action="open-dossier" data-id="${w.id}">${w.name}</h3>
                  <div class="watch-specs-line">${w.caseDiameter}mm • ${w.caseMaterial} • ${w.dialName}</div>
                  <div class="watch-price-row">
                    <span class="watch-price">${formatUSD(w.price)}</span>
                    <span class="watch-trend">${w.waitlist}</span>
                  </div>
                  <div class="watch-card-actions">
                    <button class="card-btn card-btn-try" data-action="try-watch" data-id="${w.id}">${wristIconSvg(14)} <span>${t('tryOnWrist')}</span></button>
                    <button class="card-btn card-btn-bag" data-action="open-dossier" data-id="${w.id}"><span>Specs</span></button>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>

          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:14px;margin-top:34px;">
            <button class="btn-primary" data-action="go-men">${bn ? `ছেলেদের সম্পূর্ণ ${CAT.MENS_WATCHES.length}টি ঘড়ি দেখুন →` : `View All ${CAT.MENS_WATCHES.length} Men’s Watches →`}</button>
            <button class="btn-secondary" data-action="go-women">${bn ? `মেয়েদের সম্পূর্ণ ${CAT.WOMENS_WATCHES.length}টি ঘড়ি দেখুন →` : `View All ${CAT.WOMENS_WATCHES.length} Women’s Watches →`}</button>
          </div>
        </section>

        <!-- PART 2D: REAL-HAND MOCKUP, ADMIN AUTO-SCAN & LIVE AI WATCH CONCIERGE SPOTLIGHT -->
        <section class="landing-section-wrap scroll-reveal" style="padding-bottom:76px;">
          <div class="experience-duo-grid">
            <div class="experience-box">
              <div>
                <div class="hero-kicker">${bn ? 'রিয়েল হ্যান্ড মকআপ ও অটো-স্ক্যান অ্যাডমিন' : 'REAL-HAND MOCKUP & AUTO-SCAN ADMIN'}</div>
                <h3 class="serif" style="font-size:1.85rem;margin:6px 0 8px;line-height:1.12;">${bn ? 'হাতে অটো ট্রানজিশন + যেকোনো ঘড়ি আপলোড করুন' : 'Live Transitional Fitting & Instant Photo Scanner'}</h3>
                <p style="color:#a6a097;font-size:0.88rem;margin:0 0 16px;">${bn ? 'যেকোনো বডি কালারে আসল ছেলে ও মেয়ের হাতে ঘড়িগুলো অটোমেটিক বসতে দেখুন — অথবা অ্যাডমিন প্যানেলে নতুন ঘড়ির ছবি দিয়ে অটো-স্ক্যান করে সরাসরি শপে যোগ করুন।' : `Preview all ${CAT.ALL_WATCHES.length} watches landing seamlessly onto real Men’s & Women’s hands — or open your Founder Admin Studio to auto-scan and publish new watch photos in seconds.`}</p>
              </div>
              <img class="experience-thumb" src="./images/men-wrist-tan.jpg" alt="Photorealistic Human Wrist Studio" />
              <div style="display:flex;flex-wrap:wrap;gap:10px;">
                <button class="btn-primary" data-action="open-mockup">${wristIconSvg(16)} ${bn ? 'মকআপ স্টুডিও চালু করুন →' : 'Open Realistic Wrist Mockup →'}</button>
                <button class="btn-secondary" data-action="go-admin">✦ ${bn ? 'অ্যাডমিন প্যানেল' : 'Open Admin Panel'}</button>
              </div>
            </div>

            <div class="experience-box">
              <div>
                <div class="hero-kicker">${bn ? 'এআই ওয়াচ ও ডিমান্ড এপিআই' : 'AI HOROLOGY CONCIERGE API'}</div>
                <h3 class="serif" style="font-size:1.85rem;margin:6px 0 8px;line-height:1.12;">${bn ? 'পছন্দ ও মার্কেট ডিমান্ড অনুযায়ী স্মার্ট সার্চ' : 'Discover High-Demand Pieces Instantly'}</h3>
                <p style="color:#a6a097;font-size:0.88rem;margin:0 0 18px;">${bn ? 'আপনার বাজেট ($), উপলক্ষ বা কোন ঘড়ির মার্কেট ডিমান্ড সবচেয়ে বেশি — বাংলা বা English-এ লিখে সার্চ করুন। আমাদের AI API সাথে সাথে ম্যাচিং ঘড়ির কার্ড খুঁজে দেবে।' : 'Ask in English or বাংলা about USD budgets, skin-tone contrast, collector waitlists, or YoY appreciation. Powered by our live REST AI endpoint POST /api/ai/watch-search.'}</p>
              </div>

              <form class="hero-ai-bar" id="landingAiForm" style="max-width:none;">
                ${sparkleIconSvg(16)}
                <input id="landingAiInput" type="text" placeholder="${t('heroSearchPlaceholder')}" />
                <button type="submit" class="btn-primary">${bn ? 'সার্চ' : 'Search'}</button>
              </form>

              <div class="ai-quick-prompts">
                <button type="button" class="quick-prompt-btn" data-action="landing-ai-quick" data-val="আমার বাজেট $15,000 এর মধ্যে সবচেয়ে হাই ডিমান্ড ছেলেদের ঘড়ি দেখাও">🇧🇩 $15k হাই ডিমান্ড (ছেলে)</button>
                <button type="button" class="quick-prompt-btn" data-action="landing-ai-quick" data-val="মেয়েদের জন্য রোজ গোল্ড ডায়মন্ড ঘড়ি $20,000 এর নিচে">🇧🇩 রোজ গোল্ড ডায়মন্ড (মেয়ে)</button>
                <button type="button" class="quick-prompt-btn" data-action="landing-ai-quick" data-val="Highest market demand investment tourbillon watches">Top Investment Grails</button>
              </div>
            </div>
          </div>
        </section>

        ${renderFooter()}
      </div>
    `;
  }

  // =========================================================================
  // VIEW 2 & 3: MEN'S OR WOMEN'S DEDICATED BOUTIQUE PAGE
  // =========================================================================
  function getFilteredWatches(baseList) {
    const q = state.filters.search.trim().toLowerCase();
    const list = baseList.filter(w => {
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
    const filtered = getFilteredWatches(fullList);
    const categories = ['All', ...Array.from(new Set(fullList.map(w => w.category)))];
    const heroImg = isWomen ? './images/women-editorial.jpg' : './images/men-editorial.jpg';
    const maxCap = Math.max(isWomen ? 300000 : 500000, getPriceBounds(fullList).max);

    return `
      ${renderSharedHeader()}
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
                <div class="cap-title">${isWomen ? 'Realistic Women’s Wrist Try-On' : 'Realistic Men’s Wrist Try-On'}</div>
                <div class="cap-sub">Watch all ${fullList.length} pieces transition automatically onto a real ${isWomen ? 'woman’s' : 'man’s'} wrist</div>
              </div>
              <button class="btn-primary" data-action="open-mockup">${t('tryOnWrist')}</button>
            </div>
          </div>
        </div>
      </section>

      <main class="catalog-section">
        <div id="catalogToolbarSlot">
          ${renderFilterBar(categories, filtered.length, fullList.length, maxCap, isWomen ? 'Women’s' : 'Men’s')}
        </div>
        <div class="watch-grid" id="watchGrid">
          ${filtered.map(w => renderWatchCard(w, false)).join('')}
        </div>
      </main>
      ${renderFooter()}
    `;
  }

  // =========================================================================
  // VIEW 4: DEDICATED FULL-PAGE REALISTIC WRIST MOCKUP + COMPLETE WATCH LIST BELOW
  // =========================================================================
  function getMockupWatchList() {
    const base = state.mockupListScope === 'women'
      ? CAT.WOMENS_WATCHES
      : state.mockupListScope === 'all'
        ? CAT.ALL_WATCHES
        : CAT.MENS_WATCHES;
    return getFilteredWatches(base);
  }

  function renderMockupCustomizerInner(baseWatch, customWatch) {
    const m = state.mockup;
    const isMen = m.gender === 'men';
    const bn = state.lang === 'bn';
    return `
      <div class="studio-tabs" style="grid-template-columns:1fr 1fr;">
        <button class="studio-tab ${state.mockupTab === 'body' ? 'active' : ''}" data-action="mockup-tab" data-val="body">
          ${bn ? '১. বডি কালার ও ফিট' : '1. Body Tone & Fit'}
        </button>
        <button class="studio-tab ${state.mockupTab === 'watch' ? 'active' : ''}" data-action="mockup-tab" data-val="watch">
          ${bn ? '২. ঘড়ি কাস্টমাইজ' : '2. Customize Watch'}
        </button>
      </div>

      <div class="studio-scroll">
        ${state.mockupTab === 'body' ? `
          <div class="control-group">
            <label class="ctrl-label">
              <span>${bn ? 'বডি / স্কিন কালার (রিয়েল ফটো)' : 'Body / Skin Tone (Real Photo)'}</span>
              <span id="skinHexReadout" class="mono">${m.skinHex.toUpperCase()}</span>
            </label>
            <div class="swatch-grid">
              ${CAT.SKIN_TONES.map(st => `
                <button class="skin-swatch ${m.skinHex.toLowerCase() === st.hex.toLowerCase() ? 'active' : ''}" data-action="mockup-skin" data-val="${st.hex}">
                  <span class="dot" style="background:${st.hex};"></span>
                  <span>${bn ? st.nameBn : st.shortName}</span>
                </button>
              `).join('')}
            </div>
            <div class="custom-color-row">
              <input id="customSkinPicker" type="color" value="${m.skinHex}" aria-label="Custom Body Color Picker" />
              <div style="flex:1;">
                <strong style="display:block;font-size:0.74rem;">${bn ? 'যেকোনো বডি কালার বেছে নিন' : 'Custom Body Color Tuner'}</strong>
                <span style="font-size:0.68rem;color:var(--ink-muted);">${bn ? 'রিয়েল হাতের টেক্সচার ঠিক রেখে রঙ বদলাবে' : 'Grades real human skin photography live'}</span>
              </div>
            </div>
          </div>

          <div class="control-group range-row">
            <label class="ctrl-label"><span>${bn ? 'স্কিন ওয়ার্মথ / আন্ডারটোন' : 'Skin Warmth / Undertone'}</span><span id="undertoneReadout" class="mono">${m.undertone > 0 ? '+' : ''}${m.undertone}</span></label>
            <input id="undertoneSlider" type="range" min="-20" max="20" value="${m.undertone}" />
          </div>

          <div class="control-group range-row">
            <label class="ctrl-label"><span>${bn ? 'ঘড়ির কেস সাইজ (mm)' : 'Watch Diameter Scale'}</span><span id="caseSizeReadout" class="mono">${m.caseDiameter} mm</span></label>
            <input id="caseSizeSlider" type="range" min="28" max="46" step="1" value="${m.caseDiameter}" />
          </div>

          <div class="control-group range-row">
            <label class="ctrl-label"><span>${bn ? 'হাতের পজিশন (বাম ↔ ডান)' : 'Wrist Placement (Left ↔ Right)'}</span><span id="offsetReadout" class="mono">${m.wristOffset}</span></label>
            <input id="wristOffsetSlider" type="range" min="-22" max="22" step="1" value="${m.wristOffset}" />
          </div>

          <div class="control-group range-row">
            <label class="ctrl-label"><span>${bn ? 'অ্যাঙ্গেল ও স্যাফায়ার লাইট' : 'Watch Angle & Glint'}</span><span id="tiltReadout" class="mono">${m.tiltDeg}°</span></label>
            <input id="tiltSlider" type="range" min="-25" max="25" step="1" value="${m.tiltDeg}" />
          </div>

          <div class="control-group">
            <label class="ctrl-label"><span>${bn ? 'স্টুডিও লাইটিং মুড' : 'Studio Lighting Mood'}</span></label>
            <div class="chip-grid">
              ${[['boutique','Geneva Studio'],['golden','Golden Hour'],['daylight','Daylight'],['gala','Midnight Gala']].map(([k,lbl]) => `
                <button class="choice-chip ${m.lighting === k ? 'active' : ''}" data-action="mockup-light" data-val="${k}">${lbl}</button>
              `).join('')}
            </div>
          </div>

          ${!isMen ? `
            <div class="control-group">
              <label class="ctrl-label"><span>Companion Jewelry</span></label>
              <div class="chip-grid">
                <button class="choice-chip ${!m.companionJewelry ? 'active' : ''}" data-action="mockup-jewelry" data-val="false">Solo Watch</button>
                <button class="choice-chip ${m.companionJewelry ? 'active' : ''}" data-action="mockup-jewelry" data-val="true">+ Rose Gold Chain</button>
              </div>
            </div>
          ` : ''}
        ` : `
          <div class="control-group">
            <label class="ctrl-label"><span>Case Metal Finish</span></label>
            <div class="chip-grid">
              <button class="choice-chip ${m.metalKey === 'keep' ? 'active' : ''}" data-action="mockup-metal" data-val="keep">Original</button>
              ${Object.entries(CAT.METAL_PALETTES).map(([k, mp]) => `
                <button class="choice-chip ${m.metalKey === k ? 'active' : ''}" data-action="mockup-metal" data-val="${k}">${mp.name}</button>
              `).join('')}
            </div>
          </div>

          <div class="control-group">
            <label class="ctrl-label"><span>Dial Craft & Color</span></label>
            <div class="chip-grid">
              ${CAT.CUSTOM_DIALS.map(d => `
                <button class="choice-chip ${m.dialId === d.id ? 'active' : ''}" data-action="mockup-dial" data-val="${d.id}">${d.name}</button>
              `).join('')}
            </div>
          </div>

          <div class="control-group">
            <label class="ctrl-label"><span>Bezel Architecture</span></label>
            <div class="chip-grid">
              ${CAT.CUSTOM_BEZELS.map(b => `
                <button class="choice-chip ${m.bezelId === b.id ? 'active' : ''}" data-action="mockup-bezel" data-val="${b.id}">${b.name}</button>
              `).join('')}
            </div>
          </div>

          <div class="control-group">
            <label class="ctrl-label"><span>Bracelet / Strap</span></label>
            <div class="chip-grid">
              ${CAT.CUSTOM_STRAPS.map(s => `
                <button class="choice-chip ${m.strapId === s.id ? 'active' : ''}" data-action="mockup-strap" data-val="${s.id}">${s.name}</button>
              `).join('')}
            </div>
          </div>

          <div class="control-group">
            <label class="ctrl-label"><span>Movement Hands</span></label>
            <div class="chip-grid">
              <button class="choice-chip ${m.liveTime ? 'active' : ''}" data-action="mockup-toggle-time">▶ Live Sweeping</button>
              <button class="choice-chip ${!m.liveTime ? 'active' : ''}" data-action="mockup-toggle-time">⏸ 10:10 Showroom Pose</button>
            </div>
          </div>
        `}
      </div>

      <div class="studio-footer">
        <div>
          <div style="font-size:0.66rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--ink-muted);">Configured USD</div>
          <div id="customizerLivePrice" class="mono" style="font-size:1.18rem;font-weight:700;">${formatUSD(customWatch._bespokePrice)}</div>
        </div>
        <button class="btn-primary" data-action="mockup-add-bag">+ Add Build</button>
      </div>
    `;
  }

  function updateMockupCustomizerPanel() {
    const panel = document.getElementById('mockupCustomizerCard');
    if (!panel) return;
    const baseWatch = CAT.ALL_WATCHES.find(w => w.id === state.mockupWatchId) || CAT.MENS_WATCHES[27] || CAT.ALL_WATCHES[0];
    const customWatch = WRIST.buildCustomizedWatch(baseWatch, state.mockup);
    const prevScroll = panel.querySelector('.studio-scroll')?.scrollTop || 0;
    panel.innerHTML = renderMockupCustomizerInner(baseWatch, customWatch);
    const nextScroll = panel.querySelector('.studio-scroll');
    if (nextScroll) nextScroll.scrollTop = prevScroll;
    bindMockupLiveSliders();
  }

  function updateMockupGenderButtons() {
    const isMen = state.mockup.gender === 'men';
    document.getElementById('mockupMenWristBtn')?.classList.toggle('active', isMen);
    document.getElementById('mockupWomenWristBtn')?.classList.toggle('active', !isMen);
  }

  function updateCatalogGridOnly() {
    const isMock = state.route === 'mockup';
    const scopeFull = isMock
      ? (state.mockupListScope === 'women' ? CAT.WOMENS_WATCHES : state.mockupListScope === 'all' ? CAT.ALL_WATCHES : CAT.MENS_WATCHES)
      : (state.route === 'women' ? CAT.WOMENS_WATCHES : CAT.MENS_WATCHES);
    const filteredList = getFilteredWatches(scopeFull);
    const categories = ['All', ...Array.from(new Set(scopeFull.map(w => w.category)))];
    const maxCap = Math.max((!isMock && state.route === 'women') ? 300000 : 500000, getPriceBounds(scopeFull).max);
    const labelName = isMock
      ? (state.mockupListScope === 'all' ? 'All' : (state.mockupListScope === 'women' ? 'Women’s' : 'Men’s'))
      : (state.route === 'women' ? 'Women’s' : 'Men’s');

    const toolbarSlot = document.getElementById('catalogToolbarSlot');
    if (toolbarSlot) {
      toolbarSlot.innerHTML = renderFilterBar(categories, filteredList.length, scopeFull.length, maxCap, labelName);
      bindSharedInputs();
    }
    const grid = document.getElementById('mockupWatchGrid') || document.getElementById('watchGrid');
    if (grid) {
      grid.innerHTML = filteredList.map(w => renderWatchCard(w, isMock)).join('');
      paintAllVisibleWatchCanvases();
    }
    // Sync mockup scope tabs if present
    document.querySelectorAll('[data-action="mockup-scope"]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.val === state.mockupListScope);
    });
  }

  function updateHeaderCountersOnly() {
    const bagCount = state.bag.reduce((s, x) => s + x.qty, 0);
    const wishCount = state.wishlist.length;
    const bagBadge = document.querySelector('#headerBagBtn .badge-count');
    if (bagBadge) bagBadge.textContent = String(bagCount);
    const wishBadge = document.querySelector('#headerVaultBtn .badge-count');
    if (wishBadge) wishBadge.textContent = String(wishCount);
    const landingBag = document.getElementById('landingBagBtn');
    if (landingBag) landingBag.textContent = `${t('bag')} (${bagCount})`;
  }

  function renderMockupPage() {
    const baseWatch = CAT.ALL_WATCHES.find(w => w.id === state.mockupWatchId) || CAT.MENS_WATCHES[27] || CAT.ALL_WATCHES[0];
    const customWatch = WRIST.buildCustomizedWatch(baseWatch, state.mockup);
    const m = state.mockup;
    const isMen = m.gender === 'men';
    const bn = state.lang === 'bn';
    const tickOn = Boolean(ADMIN_ENG && ADMIN_ENG.tickAudio && ADMIN_ENG.tickAudio.enabled);

    const scopeFull = state.mockupListScope === 'women'
      ? CAT.WOMENS_WATCHES
      : state.mockupListScope === 'all'
        ? CAT.ALL_WATCHES
        : CAT.MENS_WATCHES;
    const filteredList = getFilteredWatches(scopeFull);
    const categories = ['All', ...Array.from(new Set(scopeFull.map(w => w.category)))];
    const maxCap = Math.max(500000, getPriceBounds(scopeFull).max);

    return `
      ${renderSharedHeader()}

      <!-- TOP SECTION: PHOTOREALISTIC HUMAN HAND STAGE + LIVE TRANSITIONAL WATCH LANDING -->
      <section class="mockup-page-stage-section" id="mockupStageSection">
        <div class="mockup-page-grid">
          <!-- REALISTIC WRIST CINEMA VIEWPORT -->
          <div class="wrist-cinema-card">
            <div class="wrist-cinema-topbar">
              <div class="cinema-pill-group">
                <button id="mockupMenWristBtn" class="cinema-btn ${isMen ? 'active' : ''}" data-action="mockup-gender" data-val="men">
                  ${bn ? `ছেলেদের রিয়েল হাত (${CAT.MENS_WATCHES.length})` : `Men’s Real Wrist (${CAT.MENS_WATCHES.length})`}
                </button>
                <button id="mockupWomenWristBtn" class="cinema-btn ${!isMen ? 'active' : ''}" data-action="mockup-gender" data-val="women">
                  ${bn ? `মেয়েদের রিয়েল হাত (${CAT.WOMENS_WATCHES.length})` : `Women’s Real Wrist (${CAT.WOMENS_WATCHES.length})`}
                </button>
              </div>

              <div class="cinema-pill-group">
                <button id="prevWatchBtn" class="cinema-btn" data-action="mockup-step" data-val="-1" title="Previous Watch">‹ ${bn ? 'আগের' : 'Prev'}</button>
                <button id="autoPlayToggleBtn" class="cinema-btn ${state.autoPlay ? 'active' : ''}" data-action="mockup-toggle-auto">
                  ${state.autoPlay ? (bn ? '⏸ অটো ট্রানজিশন: চালু' : '⏸ Auto Transition: ON') : (bn ? '▶ অটো ট্রানজিশন শুরু' : '▶ Auto Transition')}
                </button>
                <button id="nextWatchBtn" class="cinema-btn" data-action="mockup-step" data-val="1" title="Next Watch">${bn ? 'পরের' : 'Next'} ›</button>
                <button id="tickAudioBtn" class="cinema-btn ${tickOn ? 'active' : ''}" data-action="toggle-tick-audio" title="Toggle Live 4Hz Swiss Mechanical Escapement Tick">
                  ${tickOn ? '🔊 Beat ON' : '🔇 Swiss Beat'}
                </button>
                <button id="downloadWristBtn" class="cinema-btn" data-action="mockup-download" title="Download PNG">↓ PNG</button>
              </div>
            </div>

            <div class="wrist-stage-viewport">
              <canvas id="wristMockupCanvas" width="1120" height="630" title="Move pointer across wrist for live sapphire & bezel reflection"></canvas>
              <div class="auto-progress-track">
                <div id="autoProgressFill" class="auto-progress-fill"></div>
              </div>
            </div>

            <div class="wrist-cinema-hud">
              <div class="wrist-hud-left">
                <div id="hudKicker" class="hud-kicker">${baseWatch.maison} • ${baseWatch.ref} • DEMAND ${baseWatch.demandScore}/100 (${baseWatch.yoyTrend})</div>
                <h1 id="hudWatchTitle">${baseWatch.name}</h1>
                <div id="hudWatchMeta" class="hud-meta">${m.caseDiameter}mm • ${baseWatch.caseMaterial} • ${baseWatch.dialName} • ${baseWatch.caliber}</div>
              </div>
              <div class="wrist-hud-right">
                <span id="hudLivePrice" class="wrist-hud-price">${formatUSD(customWatch._bespokePrice)}</span>
                <button id="hudInspectBtn" class="btn-secondary" style="color:#f3ede2;border-color:rgba(255,255,255,0.24);" data-action="open-dossier" data-id="${baseWatch.id}">Specs</button>
                <button id="hudAddBagBtn" class="btn-primary" data-action="mockup-add-bag" data-id="${baseWatch.id}">+ ${t('addToBag')}</button>
              </div>
            </div>
          </div>

          <!-- RIGHT PANEL: BODY COLOR + WATCH DNA CUSTOMIZER -->
          <aside class="mockup-customizer-card" id="mockupCustomizerCard">
            ${renderMockupCustomizerInner(baseWatch, customWatch)}
          </aside>
        </div>
      </section>

      <!-- BOTTOM SECTION DIRECTLY BELOW MOCKUP: COMPLETE LUXURY WATCH LIST (ALL WATCHES) -->
      <main class="catalog-section" id="mockupCatalogSection">
        <div class="mockup-list-header">
          <div>
            <div class="hero-kicker">${bn ? 'মকআপের নিচে সম্পূর্ণ ঘড়ির কালেকশন' : 'COMPLETE COLLECTION BELOW MOCKUP'}</div>
            <h2>${bn ? 'যেকোনো ঘড়িতে ক্লিক করলেই ট্রানজিশন হয়ে হাতে বসে যাবে' : 'Select Any Watch to Transition Onto the Real Hand'}</h2>
          </div>
          <div class="world-switcher">
            <button class="world-tab ${state.mockupListScope === 'men' ? 'active' : ''}" data-action="mockup-scope" data-val="men">${bn ? `ছেলেদের (${CAT.MENS_WATCHES.length})` : `Men’s (${CAT.MENS_WATCHES.length})`}</button>
            <button class="world-tab ${state.mockupListScope === 'women' ? 'active' : ''}" data-action="mockup-scope" data-val="women">${bn ? `মেয়েদের (${CAT.WOMENS_WATCHES.length})` : `Women’s (${CAT.WOMENS_WATCHES.length})`}</button>
            <button class="world-tab ${state.mockupListScope === 'all' ? 'active' : ''}" data-action="mockup-scope" data-val="all">${bn ? `সব ঘড়ি (${CAT.ALL_WATCHES.length})` : `All (${CAT.ALL_WATCHES.length})`}</button>
          </div>
        </div>

        <div id="catalogToolbarSlot">
          ${renderFilterBar(categories, filteredList.length, scopeFull.length, maxCap, state.mockupListScope === 'all' ? 'All' : (state.mockupListScope === 'women' ? 'Women’s' : 'Men’s'))}
        </div>

        <div class="watch-grid" id="mockupWatchGrid">
          ${filteredList.map(w => renderWatchCard(w, true)).join('')}
        </div>
      </main>
      ${renderFooter()}
    `;
  }

  function renderFilterBar(categories, shownCount, totalCount, maxCap, labelName) {
    return `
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
            <option value="platinum" ${state.filters.metal === 'platinum' ? 'selected' : ''}>950 Platinum / WG</option>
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
          Showing <strong>${shownCount}</strong> of <strong>${totalCount}</strong> ${labelName} Timepieces (USD $)
        </div>
        <label style="display:inline-flex;align-items:center;gap:10px;font-size:0.78rem;">
          <span>Max Budget: <strong class="mono">${formatUSD(state.filters.maxPrice)}</strong></span>
          <input id="maxPriceSlider" type="range" min="3000" max="${maxCap}" step="1000" value="${Math.min(state.filters.maxPrice, maxCap)}" style="accent-color:var(--accent);width:140px;" />
        </label>
      </div>
    `;
  }

  function renderWatchCard(w, inMockupList = false) {
    const isFav = state.wishlist.includes(w.id);
    const isCmp = state.compareIds.includes(w.id);
    const isOnWrist = inMockupList && state.mockupWatchId === w.id;
    const primaryClickAction = inMockupList ? 'mockup-wear-watch' : 'open-dossier';

    return `
      <article class="watch-card ${isOnWrist ? 'on-wrist-active' : ''}" data-watch-id="${w.id}" data-demand="${w.demandScore}" data-dlabel="${escapeHtml(w.demandLabel)}">
        <div class="watch-card-top">
          <div class="card-status-slot">
            ${isOnWrist
              ? `<span class="on-wrist-pill">● ${state.lang === 'bn' ? 'এখন হাতে আছে' : 'ON WRIST NOW'}</span>`
              : `<span class="demand-tag">★ ${w.demandScore}/100 • ${w.demandLabel}</span>`}
          </div>
          <div class="card-icon-stack">
            <button class="card-mini-btn ${isFav ? 'active' : ''}" data-action="toggle-wish" data-id="${w.id}" title="Save to Vault">${isFav ? '♥' : '♡'}</button>
            <button class="card-mini-btn ${isCmp ? 'active' : ''}" data-action="toggle-compare" data-id="${w.id}" title="Compare">⇄</button>
          </div>
        </div>

        <div class="watch-stage" data-action="${primaryClickAction}" data-id="${w.id}">
          ${renderWatchVisualHtml(w, 'card')}
        </div>

        <div class="watch-body">
          <div class="watch-maison">${w.maison} • ${w.category}</div>
          <h3 class="watch-name" data-action="${primaryClickAction}" data-id="${w.id}">${w.name}</h3>
          <div class="watch-specs-line">${w.caseDiameter}mm • ${w.caseMaterial} • ${w.dialName}</div>

          <div class="watch-price-row">
            <span class="watch-price">${formatUSD(w.price)}</span>
            <span class="watch-trend">${w.yoyTrend} YoY • ${w.waitlist}</span>
          </div>

          <div class="watch-card-actions">
            <button class="card-btn card-btn-try" data-action="${inMockupList ? 'mockup-wear-watch' : 'try-watch'}" data-id="${w.id}">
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

  function renderFooter() {
    const b = getBrand();
    return `
      <footer class="boutique-footer">
        <div class="footer-inner">
          <div>
            <div class="header-brand-row" style="margin-bottom:10px;">
              ${renderBrandLogo(36)}
              <div class="header-brand-text">
                <div class="serif" style="font-size:1.35rem;color:var(--ink);letter-spacing:0.18em;line-height:1;">${escapeHtml(b.brandName)}</div>
                <span style="font-size:0.62rem;letter-spacing:0.2em;color:var(--accent);text-transform:uppercase;margin-top:3px;">${escapeHtml(b.submark)}</span>
              </div>
            </div>
            <p style="margin:0 0 14px;">Founded by <strong>${escapeHtml(b.founder)}</strong> (${escapeHtml(b.email)}). Dhaka Gulshan VIP Lounge & Geneva Atelier. Every timepiece is priced in USD ($) with provenance certificate & insured courier.</p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button class="btn-secondary" data-action="open-salon">Book Private Salon</button>
              <button class="btn-secondary" style="border-color:var(--accent);color:var(--accent);" data-action="go-admin">✦ Admin Auto-Scan Studio</button>
            </div>
          </div>
          <div>
            <strong style="color:var(--ink);letter-spacing:0.14em;text-transform:uppercase;font-size:0.72rem;">Collections</strong>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">
              <button class="btn-secondary" style="justify-content:flex-start;" data-action="go-women">Pour Elle — Women’s Collection (${CAT.WOMENS_WATCHES.length})</button>
              <button class="btn-secondary" style="justify-content:flex-start;" data-action="go-men">Pour Lui — Men’s Collection (${CAT.MENS_WATCHES.length})</button>
              <button class="btn-secondary" style="justify-content:flex-start;" data-action="open-mockup">Realistic Wrist Mockup & Full List</button>
            </div>
          </div>
          <div>
            <strong style="color:var(--ink);letter-spacing:0.14em;text-transform:uppercase;font-size:0.72rem;">AI Watch & Demand API</strong>
            <p style="margin:10px 0 12px;">Query <code class="mono">POST /api/ai/watch-search</code> for bilingual watch recommendations, body-tone matching, and live market demand intelligence.</p>
            <button class="btn-primary" data-action="open-ai-api">Open AI Concierge & API Inspector</button>
          </div>
        </div>
      </footer>
    `;
  }

  function paintSingleWatchCanvas(cv, byId) {
    if (!cv || cv.dataset.painted === '1') return;
    const w = byId.get(cv.dataset.renderWatch);
    if (!w) return;
    const small = cv.classList.contains('mini-ai-canvas');
    const tw = small ? 120 : 240;
    const th = small ? 144 : 290;
    const cacheKey = `${w.id}::${tw}x${th}`;

    let cached = renderedCanvasCache.get(cacheKey);
    if (!cached) {
      cached = document.createElement('canvas');
      REN.renderWatchCardCanvas(cached, w, { width: tw, height: th });
      renderedCanvasCache.set(cacheKey, cached);
    }

    if (cv.width !== cached.width || cv.height !== cached.height) {
      cv.width = cached.width;
      cv.height = cached.height;
    }
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(cached, 0, 0);
    cv.dataset.painted = '1';
  }

  function paintAllVisibleWatchCanvases() {
    const byId = new Map(CAT.ALL_WATCHES.map(w => [w.id, w]));
    if (canvasObserver) { canvasObserver.disconnect(); canvasObserver = null; }
    const canvases = Array.from(document.querySelectorAll('canvas[data-render-watch]'));
    if (!canvases.length) return;

    if (typeof IntersectionObserver === 'undefined') {
      canvases.forEach(cv => paintSingleWatchCanvas(cv, byId));
      return;
    }

    canvasObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          paintSingleWatchCanvas(entry.target, byId);
          canvasObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '460px 0px' });

    canvases.forEach(cv => {
      // Paint mini drawer canvases immediately; lazy-observe catalog cards for zero-lag scroll!
      if (cv.classList.contains('mini-ai-canvas')) {
        paintSingleWatchCanvas(cv, byId);
      } else {
        canvasObserver.observe(cv);
      }
    });
  }

  function setupScrollReveals() {
    if (revealObserver) { revealObserver.disconnect(); revealObserver = null; }
    const els = document.querySelectorAll('.scroll-reveal');
    if (!els.length) return;
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach(el => el.classList.add('is-visible'));
      return;
    }
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
    els.forEach(el => revealObserver.observe(el));
  }

  // =========================================================================
  // AI HOROLOGY CONCIERGE & DEMAND API DRAWER
  // =========================================================================
  function openAiDrawer(initialQuery, openApiInspector = false) {
    state.aiOpen = true;
    if (openApiInspector) state.aiShowApi = true;
    if (state.route === 'men' || state.route === 'women') state.aiPrefs.gender = state.route;

    if (state.aiHistory.length === 0) {
      const b = getBrand();
      state.aiHistory.push({
        role: 'bot',
        text: state.lang === 'bn'
          ? `স্বাগতম ${b.brandName} AI Concierge-এ। আপনার বাজেট ($), স্টাইল, বডি কালার বা কোন ঘড়ির মার্কেট ডিমান্ড সবচেয়ে বেশি জানতে লিখুন — আমি সেরা ঘড়ির কার্ড খুঁজে দেব এবং এক ক্লিকে রিয়েলিস্টিক হাতে বসিয়ে দেখাব!`
          : `Welcome to the ${b.brandName} AI Watch Concierge (by ${b.founder}). Tell me your USD budget, occasion, body tone, or demand goals (English or বাংলা) — tap any recommended watch card to land it directly on the realistic wrist!`
      });
    }
    renderAiDrawer();
    document.getElementById('aiDrawerBackdrop').classList.add('open');
    if (initialQuery && initialQuery.trim()) submitAiQuery(initialQuery.trim());
  }

  function closeAiDrawer() {
    state.aiOpen = false;
    document.getElementById('aiDrawerBackdrop').classList.remove('open');
  }

  async function submitAiQuery(queryText) {
    const q = (queryText || '').trim();
    if (!q && state.aiLoading) return;
    state.aiHistory.push({ role: 'user', text: q || `Find matching ${state.aiPrefs.gender} watches` });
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
          <h2 style="display:flex;align-items:center;gap:8px;">${sparkleIconSvg(18)} ${escapeHtml(getBrand().dialWordmark)} AI Watch & Demand Concierge</h2>
          <p>Collects preferences & searches USD demand rankings via <code class="mono">POST /api/ai/watch-search</code></p>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="btn-secondary" style="padding:6px 10px;font-size:0.68rem;" data-action="toggle-api-inspector">
            ${state.aiShowApi ? 'Hide API' : '{ } API'}
          </button>
          <button class="close-btn" data-action="close-ai">×</button>
        </div>
      </div>

      <div class="ai-pref-strip">
        <select id="aiPrefGender" class="luxury-select">
          <option value="any" ${p.gender === 'any' ? 'selected' : ''}>Collection: Men & Women (${CAT.ALL_WATCHES.length})</option>
          <option value="men" ${p.gender === 'men' ? 'selected' : ''}>Men’s Watches (${CAT.MENS_WATCHES.length})</option>
          <option value="women" ${p.gender === 'women' ? 'selected' : ''}>Women’s Watches (${CAT.WOMENS_WATCHES.length})</option>
        </select>
        <select id="aiPrefBudget" class="luxury-select">
          <option value="any" ${p.budget === 'any' ? 'selected' : ''}>Budget: All Prices ($)</option>
          <option value="under-5k" ${p.budget === 'under-5k' ? 'selected' : ''}>Under $5,000</option>
          <option value="5k-15k" ${p.budget === '5k-15k' ? 'selected' : ''}>$5,000 – $15,000</option>
          <option value="15k-50k" ${p.budget === '15k-50k' ? 'selected' : ''}>$15,000 – $50,000</option>
          <option value="over-50k" ${p.budget === 'over-50k' ? 'selected' : ''}>$50,000+ Haute Horlogerie</option>
        </select>
        <select id="aiPrefDemand" class="luxury-select">
          <option value="highest-demand" ${p.demandFocus === 'highest-demand' ? 'selected' : ''}>Demand: Highest & Investment</option>
          <option value="balanced" ${p.demandFocus === 'balanced' ? 'selected' : ''}>Demand: Balanced Prestige</option>
          <option value="ready-boutique" ${p.demandFocus === 'ready-boutique' ? 'selected' : ''}>Demand: Ready In Boutique</option>
        </select>
        <select id="aiPrefSkin" class="luxury-select">
          <option value="any" ${p.skinTone === 'any' ? 'selected' : ''}>Body Tone: Any</option>
          <option value="fair" ${p.skinTone === 'fair' ? 'selected' : ''}>Fair / Porcelain</option>
          <option value="olive" ${p.skinTone === 'olive' ? 'selected' : ''}>Olive / Golden Tan</option>
          <option value="brown" ${p.skinTone === 'brown' ? 'selected' : ''}>Caramel / Chestnut</option>
          <option value="deep" ${p.skinTone === 'deep' ? 'selected' : ''}>Deep Espresso / Ebony</option>
        </select>
      </div>

      <div class="ai-messages" id="aiMessagesBox">
        ${state.aiHistory.map(msg => msg.role === 'user' ? `<div class="ai-msg user">${escapeHtml(msg.text)}</div>` : `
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
                      ${renderWatchVisualHtml(w, 'mini')}
                      <div class="ai-card-meta">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                          <span style="font-size:0.65rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--accent);font-weight:700;">${rec.matchScore}% Match • ${w.demandLabel}</span>
                          <span class="mono" style="font-weight:700;font-size:0.88rem;">${formatUSD(w.price)}</span>
                        </div>
                        <h4>${w.name}</h4>
                        <div style="font-size:0.72rem;color:var(--ink-muted);">${w.caseDiameter}mm • ${w.caseMaterial} • Demand ${w.demandScore}/100 (${w.yoyTrend})</div>
                        <div class="ai-demand-bar"><div class="ai-demand-fill" style="width:${w.demandScore}%;"></div></div>
                        <div style="font-size:0.71rem;color:var(--ink-muted);">✓ ${rec.reasons.join(' • ')}</div>
                        <div class="ai-card-btns">
                          <button class="card-btn-try" data-action="try-watch" data-id="${w.id}">Try on Real Hand</button>
                          <button class="btn-secondary" style="padding:5px 9px;" data-action="open-dossier" data-id="${w.id}">Specs</button>
                          <button class="card-btn-bag" data-action="add-bag" data-id="${w.id}">+ Bag</button>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : ''}
          </div>
        `).join('')}
        ${state.aiLoading ? `<div class="ai-msg bot">Analyzing horology catalog & live demand signals...</div>` : ''}
      </div>

      ${state.aiShowApi ? `
        <div class="api-inspector">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <strong style="color:#e3c27d;">LIVE AI API • POST /api/ai/watch-search</strong>
            <span style="opacity:0.75;">Built-in AI + Gemini / OpenAI</span>
          </div>
          <div style="display:grid;grid-template-columns:130px 1fr;gap:8px;margin-bottom:8px;">
            <select id="aiProviderSelect" class="luxury-select" style="background:#141720;color:#fff;padding:6px;">
              <option value="auto" ${state.aiProvider === 'auto' ? 'selected' : ''}>Built-in AI</option>
              <option value="gemini" ${state.aiProvider === 'gemini' ? 'selected' : ''}>Gemini API</option>
              <option value="openai" ${state.aiProvider === 'openai' ? 'selected' : ''}>OpenAI API</option>
            </select>
            <input id="aiKeyInput" type="password" class="luxury-input" style="background:#141720;color:#fff;padding:6px 10px;" placeholder="Optional Gemini / OpenAI API Key" value="${escapeHtml(state.aiApiKey)}" />
          </div>
          <pre>${escapeHtml(JSON.stringify({
            endpoint: 'POST /api/ai/watch-search',
            lastRequest: state.aiLastRequest || { query: 'High demand rose gold watch under $20,000', preferences: state.aiPrefs },
            lastResponseSummary: state.aiLastResponse ? {
              engine: state.aiLastResponse.engine,
              collectedProfile: state.aiLastResponse.collectedProfile,
              demandBrief: state.aiLastResponse.demandBrief,
              matchedIds: (state.aiLastResponse.recommendations || []).map(r => `${r.id} (${r.matchScore}%)`)
            } : 'Send a query to inspect JSON'
          }, null, 2))}</pre>
        </div>
      ` : ''}

      <form class="ai-composer" id="aiChatForm">
        <div class="ai-quick-prompts">
          <button type="button" class="quick-prompt-btn" data-action="ai-quick" data-val="আমার বাজেট $15,000 এর মধ্যে সবচেয়ে হাই ডিমান্ড ছেলেদের ঘড়ি দেখাও">🇧🇩 $15k হাই ডিমান্ড (ছেলে)</button>
          <button type="button" class="quick-prompt-btn" data-action="ai-quick" data-val="মেয়েদের জন্য রোজ গোল্ড ডায়মন্ড ঘড়ি $20,000 এর নিচে">🇧🇩 রোজ গোল্ড ডায়মন্ড (মেয়ে)</button>
          <button type="button" class="quick-prompt-btn" data-action="ai-quick" data-val="Highest market demand investment tourbillon or skeleton watches">Top Demand Investment</button>
          <button type="button" class="quick-prompt-btn" data-action="ai-quick" data-val="Best gold watch for deep brown skin tone under $35k">Deep Skin Match</button>
        </div>
        <div class="ai-input-row">
          <input id="aiPromptInput" type="text" placeholder="${state.lang === 'bn' ? 'আপনার পছন্দের ঘড়ি বা ডিমান্ড জানতে লিখুন...' : 'Ask about USD budget, style, skin tone, or demand...'}" />
          <button type="submit" class="btn-primary">Search</button>
        </div>
      </form>
    `;

    [['aiPrefGender','gender'],['aiPrefBudget','budget'],['aiPrefDemand','demandFocus'],['aiPrefSkin','skinTone']].forEach(([id, k]) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', e => { state.aiPrefs[k] = e.target.value; });
    });
    document.getElementById('aiProviderSelect')?.addEventListener('change', e => { state.aiProvider = e.target.value; });
    document.getElementById('aiKeyInput')?.addEventListener('input', e => { state.aiApiKey = e.target.value; });
    document.getElementById('aiChatForm')?.addEventListener('submit', e => {
      e.preventDefault();
      submitAiQuery(document.getElementById('aiPromptInput')?.value || '');
    });
    paintAllVisibleWatchCanvases();
  }

  // =========================================================================
  // WATCH DOSSIER (WITH LIVE BESPOKE CASEBACK ENGRAVING STUDIO), COMPARATOR, BAG & SALON
  // =========================================================================
  function openDossier(watchId, showLiveCanvas = false) {
    const w = CAT.ALL_WATCHES.find(x => x.id === watchId);
    if (!w) return;
    if (state.dossierWatchId !== w.id) state.dossierEngraving = '';
    state.dossierWatchId = w.id;
    state.dossierShowLiveCanvas = showLiveCanvas || !w.photoUrl;
    const usePhoto = Boolean(w.photoUrl && !state.dossierShowLiveCanvas);
    const b = getBrand();

    document.getElementById('dossierModalContent').innerHTML = `
      <div class="modal-header">
        <div class="modal-title-group">
          <h2>${w.name}</h2>
          <p>${w.maison} • Reference ${w.ref} • ${w.gender === 'women' ? 'Pour Elle' : 'Pour Lui'}</p>
        </div>
        <button class="close-btn" data-action="close-dossier">×</button>
      </div>
      <div class="dossier-body">
        <div class="dossier-visual">
          ${usePhoto
            ? `<img class="dossier-real-photo" src="${w.photoUrl}" alt="${escapeHtml(w.name)}" />`
            : `<canvas id="dossierLiveCanvas" width="320" height="380" style="width:300px;height:356px;"></canvas>`}
          <div style="margin-top:14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;">
            <span style="font-size:0.72rem;color:var(--ink-muted);letter-spacing:0.12em;text-transform:uppercase;">
              ${usePhoto ? 'Genuine Studio Photograph' : 'Live Mechanical Movement'}
            </span>
            ${w.photoUrl ? `
              <button class="btn-secondary" style="padding:5px 10px;font-size:0.65rem;" data-action="toggle-dossier-view" data-id="${w.id}">
                ${usePhoto ? '▶ Live Hands View' : '📷 Real Studio Photo'}
              </button>
            ` : ''}
          </div>
        </div>
        <div class="dossier-info">
          <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;">
            <span class="mono" style="font-size:1.75rem;font-weight:700;">${formatUSD(w.price)}</span>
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

          <!-- ACTIVE INTERACTIVE BESPOKE CASEBACK ENGRAVING STUDIO -->
          <div class="engraving-studio-box">
            <div class="caseback-medallion" aria-label="Live Caseback Engraving Preview">
              <span class="cb-brand">${escapeHtml(b.dialWordmark)}</span>
              <span id="dossierEngravingPreview" class="cb-text">${escapeHtml(state.dossierEngraving || 'J. J. SEEN')}</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              <label for="dossierEngravingInput" style="font-size:0.68rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent);font-weight:700;">
                ✦ Complimentary Caseback Engraving (Live)
              </label>
              <input id="dossierEngravingInput" type="text" maxlength="18" class="luxury-input" placeholder="Your initials or date (e.g. SEEN 2026)" value="${escapeHtml(state.dossierEngraving)}" />
              <span style="font-size:0.7rem;color:var(--ink-muted);">Hand-engraved onto the caseback & printed on your official ${escapeHtml(b.brandName)} certificate.</span>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:auto;">
            <button class="btn-secondary" data-action="try-watch" data-id="${w.id}">${wristIconSvg(16)} ${t('tryOnWrist')}</button>
            <button class="btn-primary" data-action="dossier-add-bag" data-id="${w.id}">+ ${t('addToBag')}</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('dossierModalBackdrop').classList.add('open');

    document.getElementById('dossierEngravingInput')?.addEventListener('input', e => {
      state.dossierEngraving = e.target.value;
      const prev = document.getElementById('dossierEngravingPreview');
      if (prev) prev.textContent = e.target.value.trim() || 'J. J. SEEN';
    });

    if (dossierRaf) { cancelAnimationFrame(dossierRaf); dossierRaf = null; }
    if (!usePhoto) {
      const animateDossier = () => {
        if (!state.dossierWatchId || !state.dossierShowLiveCanvas) return;
        const cv = document.getElementById('dossierLiveCanvas');
        if (cv) REN.renderWatchCardCanvas(cv, w, { width: 320, height: 380, timeSec: performance.now() / 1000 });
        dossierRaf = requestAnimationFrame(animateDossier);
      };
      dossierRaf = requestAnimationFrame(animateDossier);
    }
  }

  function closeDossier() {
    state.dossierWatchId = null;
    document.getElementById('dossierModalBackdrop').classList.remove('open');
    if (dossierRaf) { cancelAnimationFrame(dossierRaf); dossierRaf = null; }
  }

  function renderCompareTray() {
    const root = document.getElementById('compareTrayRoot');
    if (!state.compareIds.length) { root.innerHTML = ''; return; }
    const items = state.compareIds.map(id => CAT.ALL_WATCHES.find(w => w.id === id)).filter(Boolean);
    root.innerHTML = `
      <div class="compare-tray">
        <span style="font-size:0.76rem;letter-spacing:0.1em;text-transform:uppercase;">Compare (${items.length}/3):</span>
        <span style="font-size:0.8rem;font-weight:600;">${items.map(w => w.name).join(' • ')}</span>
        <button class="btn-primary" style="padding:7px 14px;" data-action="open-compare">Compare Now</button>
        <button class="btn-secondary" style="padding:7px 10px;" data-action="clear-compare">Clear</button>
      </div>
    `;
  }

  function openCompareModal() {
    const items = state.compareIds.map(id => CAT.ALL_WATCHES.find(w => w.id === id)).filter(Boolean);
    if (!items.length) return;
    document.getElementById('compareModalContent').innerHTML = `
      <div class="modal-header">
        <div class="modal-title-group"><h2>Side-by-Side Horology Comparison</h2><p>Comparing ${items.length} timepieces (USD)</p></div>
        <button class="close-btn" data-action="close-compare">×</button>
      </div>
      <div style="overflow-x:auto;padding:22px;">
        <table style="width:100%;border-collapse:collapse;font-size:0.84rem;">
          <thead><tr><th style="text-align:left;padding:10px;border-bottom:1px solid var(--border);color:var(--ink-muted);">Specification</th>${items.map(w => `<th style="text-align:left;padding:10px;border-bottom:1px solid var(--border);font-family:var(--font-serif);font-size:1.15rem;">${w.name}</th>`).join('')}</tr></thead>
          <tbody>
            ${[
              ['Price (USD)', w => `<strong class="mono">${formatUSD(w.price)}</strong>`],
              ['Market Demand', w => `${w.demandScore}/100 (${w.demandLabel})`],
              ['1Y Value Trend', w => `<span style="color:var(--success);font-weight:600;">${w.yoyTrend}</span>`],
              ['Waitlist', w => w.waitlist],
              ['Case & Size', w => `${w.caseDiameter}mm • ${w.caseMaterial}`],
              ['Dial', w => w.dialName],
              ['Caliber', w => w.caliber],
              ['Action', w => `<button class="btn-primary" style="padding:6px 12px;" data-action="try-watch" data-id="${w.id}">Try on Hand</button>`]
            ].map(([label, fn]) => `<tr><td style="padding:10px;border-bottom:1px solid var(--border-subtle);color:var(--ink-muted);">${label}</td>${items.map(w => `<td style="padding:10px;border-bottom:1px solid var(--border-subtle);">${fn(w)}</td>`).join('')}</tr>`).join('')}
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
    else state.bag.push({ key, watchId: watch.id, name: watch.name, maison: watch.maison, customLabel, price: unitPrice, qty: 1 });
    state.lastOrderCert = null;
    saveStorage('vl_bag', state.bag);
    updateHeaderCountersOnly();
    showToast(`Added ${watch.name} (${formatUSD(unitPrice)}) to Bag`);
  }

  function openBagDrawer(tab = 'bag') {
    state.bagTab = tab;
    if (tab !== 'bag') state.bagCheckoutMode = false;
    renderBagDrawer();
    document.getElementById('bagDrawerBackdrop').classList.add('open');
  }

  function renderBagDrawer() {
    const subtotal = state.bag.reduce((s, i) => s + i.price * i.qty, 0);
    const wishItems = state.wishlist.map(id => CAT.ALL_WATCHES.find(w => w.id === id)).filter(Boolean);
    const byId = new Map(CAT.ALL_WATCHES.map(w => [w.id, w]));
    const b = getBrand();

    let bagBodyHtml = '';
    if (state.bagTab === 'bag') {
      if (state.lastOrderCert) {
        const c = state.lastOrderCert;
        bagBodyHtml = `
          <div class="certificate-card">
            <div style="display:flex;justify-content:center;color:var(--accent);margin-bottom:8px;">
              ${renderBrandLogo(44)}
            </div>
            <div class="hero-kicker" style="margin-bottom:4px;">OFFICIAL CERTIFICATE OF ALLOCATION</div>
            <h3 class="serif" style="font-size:1.5rem;margin:0 0 6px;">${escapeHtml(b.brandName)}</h3>
            <div class="mono" style="font-size:0.86rem;color:var(--accent);font-weight:700;margin-bottom:14px;">${escapeHtml(c.id)}</div>
            <div style="text-align:left;font-size:0.82rem;border-top:1px solid var(--border-subtle);border-bottom:1px solid var(--border-subtle);padding:12px 0;margin-bottom:14px;display:flex;flex-direction:column;gap:6px;">
              <div><span style="color:var(--ink-muted);">Allocated Client:</span> <strong>${escapeHtml(c.clientName)}</strong> (${escapeHtml(c.email)})</div>
              <div><span style="color:var(--ink-muted);">Delivery Salon / City:</span> <strong>${escapeHtml(c.city)}</strong></div>
              <div><span style="color:var(--ink-muted);">Timepieces:</span> ${(c.items || []).map(i => `<strong>${escapeHtml(i.name)}</strong>${i.customLabel ? ` [${escapeHtml(i.customLabel)}]` : ''} ×${i.qty}`).join(', ')}</div>
              <div><span style="color:var(--ink-muted);">Total Allocated (USD):</span> <strong class="mono" style="color:var(--accent);">${formatUSD(c.total)}</strong></div>
            </div>
            <div style="font-size:0.74rem;color:var(--ink-muted);margin-bottom:14px;">
              Authenticated & Signed by <strong style="color:var(--ink);">${escapeHtml(b.founder)}</strong> • Logged Live in Admin Orders
            </div>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
              <button class="btn-primary" data-action="go-admin-orders">View in Admin Orders</button>
              <button class="btn-secondary" data-action="close-cert">Done</button>
            </div>
          </div>
        `;
      } else if (state.bagCheckoutMode && state.bag.length > 0) {
        bagBodyHtml = `
          <form id="vipCheckoutForm" style="display:flex;flex-direction:column;gap:12px;">
            <div class="hero-kicker">VIP CONCIERGE ALLOCATION</div>
            <p style="margin:0;font-size:0.82rem;color:var(--ink-muted);">Enter your client details to issue your official <strong>${escapeHtml(b.brandName)}</strong> Allocation Certificate and log your order live.</p>
            <input required name="clientName" class="luxury-input" placeholder="Client Full Name" />
            <input required name="email" type="email" class="luxury-input" placeholder="Email Address (for provenance dossier)" />
            <select name="city" class="luxury-select">
              <option>Dhaka — Gulshan VIP Courier</option>
              <option>Geneva — Rue du Rhône Boutique</option>
              <option>Dubai — DIFC Private Vault</option>
              <option>London — Mayfair Salon</option>
              <option>New York — Fifth Avenue</option>
            </select>
            <div style="padding:12px;background:var(--surface);border:1px solid var(--border-subtle);border-radius:3px;font-size:0.8rem;">
              ${state.bag.map(i => `<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;"><span>${escapeHtml(i.name)} ×${i.qty}</span><strong class="mono">${formatUSD(i.price * i.qty)}</strong></div>`).join('')}
              <div style="display:flex;justify-content:space-between;border-top:1px solid var(--border-subtle);padding-top:8px;margin-top:6px;">
                <span>Total Allocation (USD)</span><strong class="mono" style="color:var(--accent);">${formatUSD(subtotal)}</strong>
              </div>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn-secondary" data-action="cancel-checkout">← Back</button>
              <button type="submit" class="btn-primary" style="flex:1;">✦ Issue Allocation Certificate</button>
            </div>
          </form>
        `;
      } else if (state.bag.length === 0) {
        bagBodyHtml = `<p style="color:var(--ink-muted);text-align:center;padding:40px 10px;">Your bag is currently empty.</p>`;
      } else {
        bagBodyHtml = state.bag.map(item => {
          const wObj = byId.get(item.watchId);
          return `
            <div class="bag-item">
              ${wObj ? renderWatchVisualHtml(wObj, 'mini') : `<canvas class="mini-ai-canvas" data-render-watch="${item.watchId}" width="120" height="144" style="width:60px;height:72px;"></canvas>`}
              <div>
                <div style="font-size:0.68rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent);">${item.maison}</div>
                <strong class="serif" style="font-size:1.1rem;">${item.name}</strong>
                ${item.customLabel ? `<div style="font-size:0.72rem;color:var(--ink-muted);">Bespoke: ${escapeHtml(item.customLabel)}</div>` : ''}
                <div class="mono" style="font-size:0.86rem;margin-top:4px;">${formatUSD(item.price)} × ${item.qty}</div>
              </div>
              <button class="close-btn" style="width:28px;height:28px;font-size:0.9rem;" data-action="remove-bag" data-key="${escapeHtml(item.key)}">×</button>
            </div>
          `;
        }).join('');
      }
    } else {
      bagBodyHtml = wishItems.length === 0
        ? `<p style="color:var(--ink-muted);text-align:center;padding:40px 10px;">Tap ♥ on any timepiece to save it here.</p>`
        : wishItems.map(w => `
            <div class="bag-item">
              ${renderWatchVisualHtml(w, 'mini')}
              <div>
                <div style="font-size:0.68rem;color:var(--accent);">${w.maison}</div>
                <strong class="serif" style="font-size:1.1rem;">${w.name}</strong>
                <div class="mono" style="font-size:0.86rem;">${formatUSD(w.price)}</div>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                <button class="btn-primary" style="padding:5px 9px;font-size:0.66rem;" data-action="try-watch" data-id="${w.id}">Try</button>
                <button class="btn-secondary" style="padding:5px 9px;font-size:0.66rem;" data-action="add-bag" data-id="${w.id}">+ Bag</button>
              </div>
            </div>
          `).join('');
    }

    document.getElementById('bagDrawerContent').innerHTML = `
      <div class="modal-header">
        <div class="modal-title-group">
          <h2>${state.bagTab === 'bag' ? `${escapeHtml(b.dialWordmark)} Acquisition Bag (USD)` : 'Private Vault (Wishlist)'}</h2>
          <p>Insured armored courier & ${escapeHtml(b.brandName)} provenance certificate</p>
        </div>
        <button class="close-btn" data-action="close-bag">×</button>
      </div>
      <div class="studio-tabs" style="grid-template-columns:1fr 1fr;">
        <button class="studio-tab ${state.bagTab === 'bag' ? 'active' : ''}" data-action="bag-tab" data-val="bag">Bag (${state.bag.reduce((s, i) => s + i.qty, 0)})</button>
        <button class="studio-tab ${state.bagTab === 'vault' ? 'active' : ''}" data-action="bag-tab" data-val="vault">Saved Vault (${wishItems.length})</button>
      </div>
      <div class="studio-scroll">${bagBodyHtml}</div>
      ${state.bagTab === 'bag' && state.bag.length > 0 && !state.bagCheckoutMode && !state.lastOrderCert ? `
        <div class="studio-footer" style="flex-direction:column;align-items:stretch;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <span style="color:var(--ink-muted);font-size:0.82rem;">Total Acquisition (USD)</span>
            <strong class="mono" style="font-size:1.3rem;">${formatUSD(subtotal)}</strong>
          </div>
          <button class="btn-primary" style="width:100%;" data-action="start-checkout">Proceed to VIP Allocation →</button>
        </div>
      ` : ''}
    `;

    document.getElementById('vipCheckoutForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const orderPayload = {
        clientName: String(fd.get('clientName') || 'VIP Client').trim(),
        email: String(fd.get('email') || '').trim(),
        city: String(fd.get('city') || 'Dhaka').trim(),
        items: state.bag.map(x => ({ ...x })),
        total: subtotal
      };
      const savedOrder = ADMIN_ENG && ADMIN_ENG.recordOrder
        ? await ADMIN_ENG.recordOrder(orderPayload)
        : { id: 'SEEN-' + Math.random().toString(36).slice(2, 7).toUpperCase(), ...orderPayload };
      state.bag = [];
      state.bagCheckoutMode = false;
      state.lastOrderCert = savedOrder;
      saveStorage('vl_bag', state.bag);
      updateHeaderCountersOnly();
      renderBagDrawer();
      if (state.route === 'admin') renderApp();
      showToast(`Allocation Certificate ${savedOrder.id} Issued!`);
    });

    paintAllVisibleWatchCanvases();
  }

  function openSalonModal() {
    const b = getBrand();
    document.getElementById('salonModalContent').innerHTML = `
      <div class="modal-header">
        <div class="modal-title-group"><h2>${escapeHtml(b.brandName)} Private Salon</h2><p>Dhaka VIP Lounge, Geneva, Dubai, or London</p></div>
        <button class="close-btn" data-action="close-salon">×</button>
      </div>
      <form id="salonBookingForm" style="padding:22px;display:flex;flex-direction:column;gap:14px;">
        <input required name="clientName" class="luxury-input" placeholder="Full Name" />
        <input required name="email" type="email" class="luxury-input" placeholder="Private Email Address" />
        <select name="salon" class="luxury-select">
          <option>Dhaka Private VIP Lounge — Gulshan</option>
          <option>Geneva Flagship — Rue du Rhône</option>
          <option>Dubai DIFC Horology Salon</option>
          <option>London Mayfair Private Atelier</option>
        </select>
        <input required name="date" type="date" class="luxury-input" />
        <button type="submit" class="btn-primary">Confirm Private Invitation</button>
      </form>
    `;
    document.getElementById('salonModalBackdrop').classList.add('open');
    document.getElementById('salonBookingForm').addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const bookingPayload = {
        clientName: String(fd.get('clientName') || 'VIP Guest').trim(),
        email: String(fd.get('email') || '').trim(),
        salon: String(fd.get('salon') || 'Dhaka VIP Lounge').trim(),
        date: String(fd.get('date') || '').trim()
      };
      const saved = ADMIN_ENG && ADMIN_ENG.recordBooking
        ? await ADMIN_ENG.recordBooking(bookingPayload)
        : { id: 'SN-' + Math.random().toString(36).slice(2, 7).toUpperCase() };
      document.getElementById('salonModalBackdrop').classList.remove('open');
      if (state.route === 'admin') renderApp();
      showToast(`Private Salon Confirmed • Code ${saved.id}`);
    });
  }

  // =========================================================================
  // FLOATING QUICK-SCROLL BUTTON (PASSIVE, rAF-THROTTLED, ZERO SCROLL JANK)
  // =========================================================================
  let floatingScrollBtn = null;
  function ensureFloatingScrollBtn() {
    if (!floatingScrollBtn) {
      floatingScrollBtn = document.createElement('button');
      floatingScrollBtn.id = 'floatingScrollTopBtn';
      floatingScrollBtn.className = 'floating-scroll-top';
      floatingScrollBtn.dataset.action = 'scroll-top-smart';
      document.body.appendChild(floatingScrollBtn);

      let ticking = false;
      window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          if (!floatingScrollBtn) return;
          const show = window.scrollY > 440;
          floatingScrollBtn.classList.toggle('visible', show);
        });
      }, { passive: true });
    }
    floatingScrollBtn.textContent = state.route === 'mockup'
      ? (state.lang === 'bn' ? '↑ রিয়েল হাতে ফিরুন' : '↑ Back to Real Wrist')
      : (state.lang === 'bn' ? '↑ উপরে যান' : '↑ Back to Top');
    floatingScrollBtn.classList.toggle('visible', window.scrollY > 440);
  }

  // =========================================================================
  // ADMIN PANEL BRIDGE HELPERS
  // =========================================================================
  function getAdminHelpers() {
    return {
      lang: state.lang,
      renderSharedHeader,
      renderFooter,
      renderWatchVisualHtml,
      refreshAdmin: () => {
        if (state.route !== 'admin') return;
        const root = document.getElementById('appRoot');
        root.innerHTML = ADMIN_UI.render(getAdminHelpers());
        paintAllVisibleWatchCanvases();
        ADMIN_UI.bind(getAdminHelpers());
      },
      refreshApp: () => renderApp(),
      showToast,
      clearCanvasCache: () => renderedCanvasCache.clear()
    };
  }

  // =========================================================================
  // MAIN RENDER & INPUT BINDINGS
  // =========================================================================
  function renderApp() {
    syncBodyTheme();
    const b = getBrand();
    document.title = `${b.brandName} — By ${b.founder} | Luxury Watches & Wrist Mockup`;
    const root = document.getElementById('appRoot');
    if (state.route === 'landing') root.innerHTML = renderLanding();
    else if (state.route === 'mockup') root.innerHTML = renderMockupPage();
    else if (state.route === 'admin' && ADMIN_UI) root.innerHTML = ADMIN_UI.render(getAdminHelpers());
    else root.innerHTML = renderBoutique();

    paintAllVisibleWatchCanvases();
    setupScrollReveals();
    ensureFloatingScrollBtn();

    if (state.route === 'landing') {
      document.getElementById('landingAiForm')?.addEventListener('submit', e => {
        e.preventDefault();
        openAiDrawer(document.getElementById('landingAiInput')?.value || '');
      });
    } else if (state.route === 'admin' && ADMIN_UI) {
      ADMIN_UI.bind(getAdminHelpers());
    } else {
      bindSharedInputs();
    }
    if (state.route === 'mockup') {
      bindMockupLiveSliders();
    }
    renderCompareTray();
  }

  function bindSharedInputs() {
    const searchEl = document.getElementById('catalogSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', e => {
        state.filters.search = e.target.value;
        const grid = document.getElementById('mockupWatchGrid') || document.getElementById('watchGrid');
        if (grid) {
          const isMock = state.route === 'mockup';
          const list = isMock ? getMockupWatchList() : getFilteredWatches(state.route === 'women' ? CAT.WOMENS_WATCHES : CAT.MENS_WATCHES);
          grid.innerHTML = list.map(w => renderWatchCard(w, isMock)).join('');
          paintAllVisibleWatchCanvases();
        }
      });
    }
    document.getElementById('metalFilterSelect')?.addEventListener('change', e => { state.filters.metal = e.target.value; updateCatalogGridOnly(); });
    document.getElementById('sortSelect')?.addEventListener('change', e => { state.filters.sort = e.target.value; updateCatalogGridOnly(); });
    document.getElementById('maxPriceSlider')?.addEventListener('change', e => { state.filters.maxPrice = Number(e.target.value); updateCatalogGridOnly(); });
    document.getElementById('heroAiSearchForm')?.addEventListener('submit', e => {
      e.preventDefault();
      openAiDrawer(document.getElementById('heroAiInput')?.value || '');
    });
  }

  function bindMockupLiveSliders() {
    document.getElementById('customSkinPicker')?.addEventListener('input', e => {
      state.mockup.skinHex = e.target.value;
      const r = document.getElementById('skinHexReadout');
      if (r) r.textContent = e.target.value.toUpperCase();
    });
    document.getElementById('undertoneSlider')?.addEventListener('input', e => {
      state.mockup.undertone = Number(e.target.value);
      const r = document.getElementById('undertoneReadout');
      if (r) r.textContent = (state.mockup.undertone > 0 ? '+' : '') + state.mockup.undertone;
    });
    document.getElementById('caseSizeSlider')?.addEventListener('input', e => {
      state.mockup.caseDiameter = Number(e.target.value);
      const r = document.getElementById('caseSizeReadout');
      if (r) r.textContent = `${state.mockup.caseDiameter} mm`;
    });
    document.getElementById('wristOffsetSlider')?.addEventListener('input', e => {
      state.mockup.wristOffset = Number(e.target.value);
      const r = document.getElementById('offsetReadout');
      if (r) r.textContent = String(state.mockup.wristOffset);
    });
    document.getElementById('tiltSlider')?.addEventListener('input', e => {
      state.mockup.tiltDeg = Number(e.target.value);
      const r = document.getElementById('tiltReadout');
      if (r) r.textContent = `${state.mockup.tiltDeg}°`;
    });

    // Active Live Studio Reflection Parallax on Real Wrist Canvas
    const cv = document.getElementById('wristMockupCanvas');
    if (cv && !cv.dataset.parallaxBound) {
      cv.dataset.parallaxBound = '1';
      cv.addEventListener('pointermove', e => {
        const rect = cv.getBoundingClientRect();
        if (rect.width > 0) {
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          state.mockup.pointerLightX = Math.max(-1, Math.min(1, nx));
        }
      }, { passive: true });
      cv.addEventListener('pointerleave', () => {
        state.mockup.pointerLightX = 0;
      }, { passive: true });
    }
  }

  // Global Delegated Event Handler (zero-flicker partial updates wherever possible!)
  document.addEventListener('click', e => {
    // 1. Admin Panel Delegated Controls
    const adminBtn = e.target.closest('[data-admin-action]');
    if (adminBtn && ADMIN_UI) {
      ADMIN_UI.handleClick(adminBtn.dataset.adminAction, adminBtn, getAdminHelpers());
      return;
    }

    // 2. Main Boutique & Mockup Delegated Controls
    const btn = e.target.closest('[data-action]');
    if (!btn) {
      if (e.target.id === 'dossierModalBackdrop') closeDossier();
      if (e.target.id === 'compareModalBackdrop') e.target.classList.remove('open');
      if (e.target.id === 'salonModalBackdrop') e.target.classList.remove('open');
      if (e.target.id === 'aiDrawerBackdrop') closeAiDrawer();
      if (e.target.id === 'bagDrawerBackdrop') e.target.classList.remove('open');
      return;
    }

    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const val = btn.dataset.val;

    switch (action) {
      case 'go-landing': navigate('landing'); break;
      case 'go-women': navigate('women'); break;
      case 'go-men': navigate('men'); break;
      case 'go-admin': navigate('admin'); break;
      case 'go-admin-orders':
        document.getElementById('bagDrawerBackdrop').classList.remove('open');
        if (ADMIN_UI && ADMIN_UI.ui) ADMIN_UI.ui.tab = 'orders';
        navigate('admin');
        break;

      case 'scroll-landing-details': {
        const el = document.getElementById('landingDetailsPage');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      }

      case 'scroll-top-smart': {
        if (state.route === 'mockup') {
          const st = document.getElementById('mockupStageSection');
          if (st) st.scrollIntoView({ behavior: 'smooth', block: 'start' });
          else window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        break;
      }

      case 'landing-sig-filter': {
        state.landingGalleryFilter = val;
        const allSigs = getLandingSignatureWatches();
        const visibleSigs = val === 'all' ? allSigs : allSigs.filter(w => w.gender === val);
        const grid = document.getElementById('landingSignatureGrid');
        if (grid) {
          grid.innerHTML = visibleSigs.map(w => `
            <article class="pedestal-card ${w.gender === 'women' ? 'is-women-pedestal' : ''}">
              <div class="watch-card-top">
                <span class="demand-tag">★ ${w.demandScore}/100 • ${w.demandLabel}</span>
                <span class="demand-tag" style="color:var(--success);border-color:rgba(69,168,122,0.3);">${w.yoyTrend}</span>
              </div>
              <div class="pedestal-stage" data-action="try-watch" data-id="${w.id}">
                ${renderWatchVisualHtml(w, 'card')}
              </div>
              <div class="watch-body">
                <div class="watch-maison">${w.maison} • ${w.gender === 'women' ? 'Pour Elle' : 'Pour Lui'}</div>
                <h3 class="watch-name" data-action="open-dossier" data-id="${w.id}">${w.name}</h3>
                <div class="watch-specs-line">${w.caseDiameter}mm • ${w.caseMaterial} • ${w.dialName}</div>
                <div class="watch-price-row">
                  <span class="watch-price">${formatUSD(w.price)}</span>
                  <span class="watch-trend">${w.waitlist}</span>
                </div>
                <div class="watch-card-actions">
                  <button class="card-btn card-btn-try" data-action="try-watch" data-id="${w.id}">${wristIconSvg(14)} <span>${t('tryOnWrist')}</span></button>
                  <button class="card-btn card-btn-bag" data-action="open-dossier" data-id="${w.id}"><span>Specs</span></button>
                </div>
              </div>
            </article>
          `).join('');
          document.querySelectorAll('[data-action="landing-sig-filter"]').forEach(b => b.classList.toggle('active', b.dataset.val === val));
          paintAllVisibleWatchCanvases();
        } else {
          renderApp();
        }
        break;
      }

      case 'landing-ai-quick':
        openAiDrawer(val);
        break;

      case 'open-mockup': {
        const preferredGender = state.route === 'women' ? 'women' : 'men';
        navigate('mockup', { gender: preferredGender, autoPlay: true });
        break;
      }

      case 'try-watch': {
        closeDossier();
        closeAiDrawer();
        document.getElementById('bagDrawerBackdrop').classList.remove('open');
        document.getElementById('compareModalBackdrop').classList.remove('open');
        navigate('mockup', { watchId: id, autoPlay: false });
        break;
      }

      case 'mockup-wear-watch':
        selectWatchOnMockup(id, { fromAuto: false, scrollToStage: true });
        break;

      case 'mockup-step':
        stepMockupWatch(Number(val) || 1, false);
        break;

      case 'mockup-toggle-auto':
        state.autoPlay = !state.autoPlay;
        state.autoLastSwitch = performance.now();
        updateMockupHudAndHighlights();
        if (state.autoPlay) showToast('Auto-Transition Showcase Started');
        break;

      case 'toggle-tick-audio': {
        if (ADMIN_ENG && ADMIN_ENG.tickAudio) {
          const enabled = ADMIN_ENG.tickAudio.toggle();
          const tb = document.getElementById('tickAudioBtn');
          if (tb) {
            tb.classList.toggle('active', enabled);
            tb.textContent = enabled ? '🔊 Beat ON' : '🔇 Swiss Beat';
          }
          showToast(enabled ? '4Hz Swiss Mechanical Escapement Tick ON' : 'Mechanical Tick Muted');
        }
        break;
      }

      case 'mockup-gender': {
        const g = val === 'women' ? 'women' : 'men';
        state.mockup.gender = g;
        state.mockupListScope = g;
        state.filters.category = 'All';
        const first = g === 'women'
          ? (CAT.WOMENS_WATCHES[6] || CAT.WOMENS_WATCHES[0] || CAT.ALL_WATCHES[0])
          : (CAT.MENS_WATCHES[27] || CAT.MENS_WATCHES[0] || CAT.ALL_WATCHES[0]);
        if (!first) break;
        const prev = CAT.ALL_WATCHES.find(w => w.id === state.mockupWatchId);
        state.mockupWatchId = first.id;
        state.mockup.caseDiameter = first.caseDiameter;
        state.mockup.companionJewelry = false;
        state.mockup.metalKey = 'keep'; state.mockup.dialId = 'keep'; state.mockup.bezelId = 'keep'; state.mockup.strapId = 'keep';
        WRIST.preloadWatchPhotos(g === 'women' ? CAT.WOMENS_WATCHES : CAT.MENS_WATCHES);
        WRIST.triggerWatchTransition(prev, first.id, state.mockup);
        syncBodyTheme();
        updateMockupGenderButtons();
        updateMockupCustomizerPanel();
        updateCatalogGridOnly();
        updateMockupHudAndHighlights();
        break;
      }

      case 'mockup-scope':
        state.mockupListScope = val;
        state.filters.category = 'All';
        updateCatalogGridOnly();
        break;

      // ZERO-FLICKER IN-PLACE MOCKUP CUSTOMIZER CONTROLS (never rebuilds page or resets canvas!)
      case 'mockup-tab': state.mockupTab = val; updateMockupCustomizerPanel(); break;
      case 'mockup-skin': state.mockup.skinHex = val; updateMockupCustomizerPanel(); break;
      case 'mockup-light': state.mockup.lighting = val; updateMockupCustomizerPanel(); break;
      case 'mockup-jewelry': state.mockup.companionJewelry = (val === 'true'); updateMockupCustomizerPanel(); break;
      case 'mockup-metal': state.mockup.metalKey = val; updateMockupCustomizerPanel(); break;
      case 'mockup-dial': state.mockup.dialId = val; updateMockupCustomizerPanel(); break;
      case 'mockup-bezel': state.mockup.bezelId = val; updateMockupCustomizerPanel(); break;
      case 'mockup-strap': state.mockup.strapId = val; updateMockupCustomizerPanel(); break;
      case 'mockup-toggle-time': state.mockup.liveTime = !state.mockup.liveTime; updateMockupCustomizerPanel(); break;

      case 'mockup-download': {
        const cv = document.getElementById('wristMockupCanvas');
        if (cv) {
          const slug = (getBrand().dialWordmark || 'seen').toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const link = document.createElement('a');
          link.download = `${slug}-horology-wrist-${state.mockupWatchId}.png`;
          link.href = cv.toDataURL('image/png');
          link.click();
          showToast('Saved Realistic Wrist Try-On PNG');
        }
        break;
      }

      case 'mockup-add-bag': {
        const base = CAT.ALL_WATCHES.find(w => w.id === state.mockupWatchId);
        if (base) {
          const built = WRIST.buildCustomizedWatch(base, state.mockup);
          const desc = built._bespokeDelta > 0 ? `${state.mockup.caseDiameter}mm • ${built.metalKey} • ${built.dialTexture} • ${built.strapType}` : null;
          addToBag(base, desc, built._bespokePrice);
          openBagDrawer('bag');
        }
        break;
      }

      case 'toggle-lang':
        state.lang = state.lang === 'en' ? 'bn' : 'en';
        saveStorage('vl_lang', state.lang);
        renderApp();
        if (state.route === 'mockup') { observeMockupStageVisibility(); startMockupLoop(); }
        if (state.aiOpen) renderAiDrawer();
        break;

      case 'set-category':
        state.filters.category = val;
        updateCatalogGridOnly();
        break;

      case 'open-dossier': openDossier(id, false); break;
      case 'toggle-dossier-view': openDossier(id, !state.dossierShowLiveCanvas); break;
      case 'close-dossier': closeDossier(); break;
      case 'dossier-add-bag': {
        const w = CAT.ALL_WATCHES.find(x => x.id === id);
        if (w) {
          const eng = (state.dossierEngraving || '').trim();
          addToBag(w, eng ? `Engraved: "${eng}"` : null);
          closeDossier();
          openBagDrawer('bag');
        }
        break;
      }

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
      case 'bag-tab': state.bagTab = val; state.bagCheckoutMode = false; renderBagDrawer(); break;
      case 'remove-bag':
        state.bag = state.bag.filter(i => i.key !== btn.dataset.key);
        saveStorage('vl_bag', state.bag);
        renderBagDrawer();
        updateHeaderCountersOnly();
        break;
      case 'start-checkout':
        state.bagCheckoutMode = true;
        state.lastOrderCert = null;
        renderBagDrawer();
        break;
      case 'cancel-checkout':
        state.bagCheckoutMode = false;
        renderBagDrawer();
        break;
      case 'close-cert':
        state.lastOrderCert = null;
        document.getElementById('bagDrawerBackdrop').classList.remove('open');
        break;

      case 'toggle-wish': {
        const added = !state.wishlist.includes(id);
        state.wishlist = added ? [...state.wishlist, id] : state.wishlist.filter(x => x !== id);
        saveStorage('vl_wishlist', state.wishlist);
        btn.classList.toggle('active', added);
        btn.textContent = added ? '♥' : '♡';
        updateHeaderCountersOnly();
        break;
      }

      case 'toggle-compare': {
        let nowCmp = false;
        if (state.compareIds.includes(id)) {
          state.compareIds = state.compareIds.filter(x => x !== id);
        } else if (state.compareIds.length < 3) {
          state.compareIds.push(id);
          nowCmp = true;
        } else {
          showToast('Compare supports up to 3 watches');
          break;
        }
        btn.classList.toggle('active', nowCmp);
        renderCompareTray();
        break;
      }
      case 'open-compare': openCompareModal(); break;
      case 'close-compare': document.getElementById('compareModalBackdrop').classList.remove('open'); break;
      case 'clear-compare':
        state.compareIds = [];
        document.querySelectorAll('[data-action="toggle-compare"].active').forEach(b => b.classList.remove('active'));
        renderCompareTray();
        break;

      case 'open-salon': openSalonModal(); break;
      case 'close-salon': document.getElementById('salonModalBackdrop').classList.remove('open'); break;
    }
  });

  document.addEventListener('keydown', e => {
    const tag = document.activeElement?.tagName;
    if (e.key === 'Escape') {
      closeDossier();
      closeAiDrawer();
      document.getElementById('bagDrawerBackdrop').classList.remove('open');
      document.getElementById('compareModalBackdrop').classList.remove('open');
      document.getElementById('salonModalBackdrop').classList.remove('open');
    } else if (state.route === 'mockup' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
      if (e.key === 'ArrowRight') stepMockupWatch(1, false);
      else if (e.key === 'ArrowLeft') stepMockupWatch(-1, false);
    }
  });

  window.addEventListener('hashchange', () => {
    const next = parseRoute();
    if (next !== state.route) navigate(next);
  });

  // Boot app + hydrate persisted Admin watches, wrist calibrations, orders & salon bookings from IndexedDB
  startLiveClocksAndPulse();
  renderApp();
  if (state.route === 'mockup') {
    WRIST.preloadWatchPhotos(state.mockup.gender === 'women' ? CAT.WOMENS_WATCHES : CAT.MENS_WATCHES);
    WRIST.triggerWatchTransition(null, state.mockupWatchId, state.mockup);
    observeMockupStageVisibility();
    startMockupLoop();
  }
  if (ADMIN_ENG && ADMIN_ENG.initAdminStore) {
    ADMIN_ENG.initAdminStore().then(() => {
      renderedCanvasCache.clear();
      renderApp();
      if (state.route === 'mockup') {
        WRIST.preloadWatchPhotos(state.mockup.gender === 'women' ? CAT.WOMENS_WATCHES : CAT.MENS_WATCHES);
        observeMockupStageVisibility();
        startMockupLoop();
      }
    }).catch(() => {});
  }
})();
