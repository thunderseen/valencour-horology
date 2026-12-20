/**
 * SEEN HOROLOGY (By Jayed Jaman Seen) — Full-Featured Luxury Admin Panel (#/admin)
 *  - Tab 1: AI Auto-Scan & Add Watch (drag-drop upload -> automatic transparent cutout ->
 *           automatic metal/dial/strap/price detection -> LIVE real-hand Wrist Fit Calibrator -> 1-click Publish!)
 *  - Tab 2: Manage All Inventory & Calibrate Wrist Fit for all 51+ watches
 *  - Tab 3: Personal Brand, Bespoke SEEN (س) Logo & Custom Logo Uploader
 *  - Tab 4: Live Orders, Private Salon Bookings & Catalog Backup Export/Import
 */
(function (root) {
  'use strict';

  const adminUI = {
    tab: 'scan', // 'scan' | 'inventory' | 'brand' | 'orders'
    unlocked: false,
    scanning: false,
    editingWatchId: null, // null when adding new watch, or existing ID when editing/calibrating
    rawSourceDataUrl: null,
    rawFileName: '',
    scanOpts: { bgMode: 'auto', sensitivity: 36, rotDeg: 0 },
    scanConfidence: null,
    scanDetectedBg: null,
    previewTone: 'tan', // 'fair' | 'tan' | 'deep'
    draft: null, // live editable watch object being scanned/calibrated
    invFilter: 'all', // 'all' | 'custom' | 'men' | 'women'
    invSearch: ''
  };

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function usd(n) {
    return '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
  }

  function makeEmptyDraft(gender = 'men') {
    const eng = root.SeenAdminEngine;
    const wWord = (eng && eng.brand && eng.brand.dialWordmark) || 'SEEN';
    return {
      gender,
      ref: `SN-${Math.floor(1000 + Math.random() * 8999)}-${gender === 'women' ? 'W' : 'M'}`,
      maison: `${wWord} ${gender === 'women' ? 'Pour Elle' : 'Atelier'}`,
      name: '',
      category: gender === 'women' ? 'Couture Dress' : 'Dress',
      price: gender === 'women' ? 12500 : 18500,
      caseDiameter: gender === 'women' ? 32 : 41,
      caseMaterial: gender === 'women' ? '18k 5N Rose Gold' : 'Brushed 904L Steel',
      metalKey: gender === 'women' ? 'rosegold' : 'steel',
      dialName: 'Obsidian Sunray',
      dialColor: '#14171f',
      dialTexture: 'sunburst',
      caseShape: 'round',
      bezelType: gender === 'women' ? 'diamond' : 'smooth',
      bezelColor: '#cfd5de',
      strapType: gender === 'women' ? 'alligator' : 'oyster',
      strapColor: '#191a1e',
      strapName: 'Signature Bracelet',
      handStyle: 'dauphine',
      indexStyle: gender === 'women' ? 'diamond' : 'baton',
      complications: ['date'],
      caliber: `Cal. ${wWord}-3255 Automatic`,
      powerReserve: '70 Hours',
      waterResistance: '50m',
      demandScore: 93,
      demandLabel: 'Collector Pick',
      yoyTrend: '+14.5%',
      waitlist: 'In Boutique',
      occasions: ['gala', 'office', 'everyday', 'investment'],
      skinMatch: ['fair', 'ivory', 'olive', 'tan', 'brown', 'deep'],
      summary: `Curated exclusive luxury timepiece from ${eng?.brand?.brandName || 'SEEN HOROLOGY'} by ${eng?.brand?.founder || 'Jayed Jaman Seen'}.`,
      summaryBn: `${eng?.brand?.founder || 'Jayed Jaman Seen'}-এর এক্সক্লুসিভ লাক্সারি ঘড়ি।`,
      photoUrl: '',
      caseDiaFrac: 0.5423,
      wristScale: 1.0,
      wristOffsetX: 0,
      wristOffsetY: 0,
      wristRot: 0
    };
  }

  function renderAdminPage(ctxHelpers) {
    const CAT = root.ValencourCatalog;
    const ENG = root.SeenAdminEngine;
    const brand = ENG.brand;
    const store = ENG.store;
    const bn = ctxHelpers.lang === 'bn';

    // Optional PIN lock gate if owner configured a PIN
    if (brand.adminPin && !adminUI.unlocked) {
      return `
        ${ctxHelpers.renderSharedHeader()}
        <main class="admin-shell" style="max-width:460px;padding-top:76px;">
          <div class="admin-card" style="text-align:center;">
            <div style="display:flex;justify-content:center;color:var(--accent);margin-bottom:12px;">
              ${ENG.renderBrandLogoHtml(56)}
            </div>
            <div class="hero-kicker">PRIVATE ADMIN ACCESS</div>
            <h2>${esc(brand.brandName)} Studio</h2>
            <p style="color:var(--ink-muted);font-size:0.84rem;margin:0 0 18px;">Enter your Admin PIN to open the Watch Auto-Scanner & Brand Dashboard.</p>
            <form id="adminPinUnlockForm" style="display:flex;flex-direction:column;gap:12px;">
              <input id="adminPinInput" type="password" inputmode="numeric" maxlength="8" class="luxury-input" placeholder="Enter Admin PIN" style="text-align:center;font-size:1.1rem;letter-spacing:0.3em;" required />
              <button type="submit" class="btn-primary">Unlock Admin Panel</button>
            </form>
          </div>
        </main>
      `;
    }

    const totalWatches = CAT.ALL_WATCHES.length;
    const realPhotoCount = CAT.ALL_WATCHES.filter(w => !!w.photoUrl).length;
    const customCount = store.customWatches.length;
    const totalRevenue = store.orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
    const catalogValue = CAT.ALL_WATCHES.reduce((s, w) => s + (Number(w.price) || 0), 0);

    return `
      ${ctxHelpers.renderSharedHeader()}
      <main class="admin-shell" id="adminPanelRoot">
        <!-- ADMIN HEADER BANNER -->
        <section class="admin-hero-bar">
          <div style="display:flex;align-items:center;gap:16px;">
            <div style="color:var(--accent);">${ENG.renderBrandLogoHtml(52)}</div>
            <div>
              <div class="hero-kicker">${esc(brand.brandName)} • FOUNDER ADMIN CONSOLE</div>
              <h1>${bn ? `${esc(brand.founder)} — অ্যাডমিন ও অটো-স্ক্যান স্টুডিও` : `${esc(brand.founder)} — Admin & Auto-Scan Studio`}</h1>
              <div style="font-size:0.82rem;color:var(--ink-muted);">
                ${bn ? 'যেকোনো ঘড়ির ছবি আপলোড করলেই অটো-স্ক্যান করে ব্যাকগ্রাউন্ড কেটে রিয়েল হাতে ফিট করে শপে অ্যাড করে দেবে।' : 'Upload any watch photo — Auto-Scan isolates transparent cutouts, calibrates exact wrist alignment, and publishes straight to your shop & real-hand mockup.'}
              </div>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button class="btn-secondary" data-admin-action="export-backup">↓ Export Backup</button>
            <label class="btn-secondary" style="cursor:pointer;">
              ↑ Import Backup
              <input id="adminImportBackupInput" type="file" accept=".json,application/json" style="display:none;" />
            </label>
            <button class="btn-primary" data-action="open-mockup">Preview Live Mockup →</button>
          </div>
        </section>

        <!-- LIVE ANALYTICS KPIs -->
        <section class="admin-kpi-grid">
          <div class="admin-kpi-card">
            <span class="kpi-lbl">Live Shop Inventory</span>
            <span class="kpi-val">${totalWatches}</span>
            <div class="kpi-sub">${realPhotoCount} Real Studio Photos • ${customCount} Admin Uploads</div>
          </div>
          <div class="admin-kpi-card">
            <span class="kpi-lbl">Catalog Portfolio (USD)</span>
            <span class="kpi-val">${usd(catalogValue)}</span>
            <div class="kpi-sub">${CAT.MENS_WATCHES.length} Men’s • ${CAT.WOMENS_WATCHES.length} Women’s</div>
          </div>
          <div class="admin-kpi-card">
            <span class="kpi-lbl">Live Orders & Revenue</span>
            <span class="kpi-val">${usd(totalRevenue)}</span>
            <div class="kpi-sub">${store.orders.length} Confirmed Reservations</div>
          </div>
          <div class="admin-kpi-card">
            <span class="kpi-lbl">Salon Bookings & Brand</span>
            <span class="kpi-val">${store.bookings.length}</span>
            <div class="kpi-sub">Active Brand: ${esc(brand.brandName)}</div>
          </div>
        </section>

        <!-- ADMIN NAVIGATION TABS -->
        <nav class="admin-tabs-bar">
          <button class="admin-tab-btn ${adminUI.tab === 'scan' ? 'active' : ''}" data-admin-action="set-tab" data-val="scan">
            ⚡ ${adminUI.editingWatchId ? 'Calibrating Watch' : 'Auto-Scan & Add Watch'}
          </button>
          <button class="admin-tab-btn ${adminUI.tab === 'inventory' ? 'active' : ''}" data-admin-action="set-tab" data-val="inventory">
            ⌚ Manage Inventory & Wrist Fit (${totalWatches})
          </button>
          <button class="admin-tab-btn ${adminUI.tab === 'brand' ? 'active' : ''}" data-admin-action="set-tab" data-val="brand">
            ✦ My Brand & Logo Studio
          </button>
          <button class="admin-tab-btn ${adminUI.tab === 'orders' ? 'active' : ''}" data-admin-action="set-tab" data-val="orders">
            📊 Orders (${store.orders.length}) & Salon (${store.bookings.length})
          </button>
        </nav>

        <!-- TAB CONTENT -->
        <div id="adminTabContent">
          ${adminUI.tab === 'scan' ? renderScanTab(bn) : ''}
          ${adminUI.tab === 'inventory' ? renderInventoryTab(ctxHelpers) : ''}
          ${adminUI.tab === 'brand' ? renderBrandTab() : ''}
          ${adminUI.tab === 'orders' ? renderOrdersTab() : ''}
        </div>
      </main>
      ${ctxHelpers.renderFooter()}
    `;
  }

  function renderScanTab(bn) {
    const d = adminUI.draft || makeEmptyDraft('men');
    const hasPhoto = Boolean(d.photoUrl);
    const isEdit = Boolean(adminUI.editingWatchId);

    return `
      <div class="admin-scan-grid">
        <!-- LEFT COLUMN: UPLOAD DROPZONE + AUTO-SCAN CUTOUT + LIVE REAL-HAND WRIST CALIBRATOR -->
        <div class="admin-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
            <div>
              <h2>${isEdit ? 'Calibrate Wrist Fit & Photo' : (bn ? '১. ঘড়ির ছবি দিন — অটো স্ক্যান হবে' : '1. Upload Watch Photo — Auto-Scan Vision')}</h2>
              <p style="margin:0;font-size:0.78rem;color:var(--ink-muted);">
                ${bn ? 'ছবি আপলোড করলেই ব্যাকগ্রাউন্ড রিমুভ, মেটাল/ডায়াল শনাক্ত ও হাতের মাপ অটো সেট হবে।' : 'Drop any watch photo to auto-remove backdrop, detect metal/dial/price, and verify live fit on a real hand.'}
              </p>
            </div>
            ${isEdit ? `<button class="btn-secondary" style="padding:6px 10px;font-size:0.68rem;" data-admin-action="reset-draft">+ New Watch</button>` : ''}
          </div>

          <!-- DROPZONE -->
          <div id="adminScanDropzone" class="scan-dropzone">
            ${adminUI.scanning ? '<div class="scan-laser-line"></div>' : ''}
            <input id="adminWatchFileInput" type="file" accept="image/*" aria-label="Upload watch image for auto-scan" />
            <div style="font-size:1.7rem;color:var(--accent);margin-bottom:6px;">⌚</div>
            <strong style="display:block;font-size:0.92rem;">
              ${adminUI.scanning ? 'Scanning Watch Geometry, Metal & Dial...' : (bn ? 'ঘড়ির ছবি ক্লিক বা ড্র্যাগ করে আপলোড করুন' : 'Click or Drag & Drop Any Watch Photo Here')}
            </strong>
            <span style="display:block;font-size:0.74rem;color:var(--ink-muted);margin-top:4px;">
              Supports JPG, PNG, WebP (white, dark, or studio backgrounds) • Auto-calibrated 520×660 transparent PNG
            </span>
          </div>

          <!-- INSTANT DEMO SAMPLE BUTTONS -->
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;">
            <span style="font-size:0.68rem;text-transform:uppercase;letter-spacing:0.12em;color:var(--ink-muted);">Quick Test Auto-Scan:</span>
            <button type="button" class="quick-prompt-btn" data-admin-action="demo-scan" data-val="./images/watches/m31-gold-tourb.png">Gold Tourbillon</button>
            <button type="button" class="quick-prompt-btn" data-admin-action="demo-scan" data-val="./images/watches/w01-tank-rosegold.png">Rose Gold Tank</button>
            <button type="button" class="quick-prompt-btn" data-admin-action="demo-scan" data-val="./images/watches/m28-royaloak-skel.png">Skeleton Royal Oak</button>
          </div>

          ${adminUI.scanConfidence ? `
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;">
              <span class="demand-tag">✓ Auto-Scan ${adminUI.scanConfidence}% Confidence</span>
              <span class="demand-tag">Backdrop: ${esc(adminUI.scanDetectedBg)}</span>
              <span class="demand-tag">Case Ratio: ${d.caseDiaFrac}</span>
            </div>
          ` : ''}

          <!-- SIDE-BY-SIDE CUTOUT + LIVE REAL WRIST CALIBRATOR -->
          <div class="scan-preview-duo">
            <div>
              <div style="font-size:0.67rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--ink-muted);margin-bottom:6px;">
                Transparent Cutout Preview
              </div>
              <div class="cutout-checker-box">
                ${adminUI.scanning ? '<div class="scan-laser-line"></div>' : ''}
                ${hasPhoto
                  ? `<img id="adminCutoutPreviewImg" src="${d.photoUrl}" alt="Scanned Watch Cutout" />`
                  : `<span style="font-size:0.74rem;color:#8e949f;text-align:center;">Upload a watch photo to preview transparent cutout</span>`}
              </div>
            </div>

            <div>
              <div style="font-size:0.67rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--ink-muted);margin-bottom:6px;">
                Live Realistic Hand Fit Check (Guaranteed Mockup Accuracy)
              </div>
              <div class="admin-wrist-preview-box">
                <div class="admin-wrist-bar">
                  <div class="cinema-pill-group">
                    <button type="button" class="cinema-btn ${d.gender === 'men' ? 'active' : ''}" style="padding:4px 8px;font-size:0.64rem;" data-admin-action="draft-gender" data-val="men">Men’s Hand</button>
                    <button type="button" class="cinema-btn ${d.gender === 'women' ? 'active' : ''}" style="padding:4px 8px;font-size:0.64rem;" data-admin-action="draft-gender" data-val="women">Women’s Hand</button>
                  </div>
                  <div class="cinema-pill-group">
                    ${['fair', 'tan', 'deep'].map(tk => `
                      <button type="button" class="cinema-btn ${adminUI.previewTone === tk ? 'active' : ''}" style="padding:4px 7px;font-size:0.62rem;" data-admin-action="preview-tone" data-val="${tk}">${tk}</button>
                    `).join('')}
                  </div>
                </div>
                <canvas id="adminWristPreviewCanvas" width="720" height="405"></canvas>
              </div>
            </div>
          </div>

          <!-- CUTOUT + WRIST FIT FINE-TUNE SLIDERS -->
          <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border-subtle);display:grid;grid-template-columns:1fr 1fr;gap:14px;">
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div style="font-size:0.68rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent);font-weight:700;">Auto-Scan Cutout Tuning</div>
              <div class="admin-field">
                <label>Backdrop Removal Mode</label>
                <select id="scanBgModeSelect" class="luxury-select">
                  <option value="auto" ${adminUI.scanOpts.bgMode === 'auto' ? 'selected' : ''}>Auto-Detect Backdrop</option>
                  <option value="white" ${adminUI.scanOpts.bgMode === 'white' ? 'selected' : ''}>White / Light Studio</option>
                  <option value="dark" ${adminUI.scanOpts.bgMode === 'dark' ? 'selected' : ''}>Black / Dark Studio</option>
                  <option value="studio" ${adminUI.scanOpts.bgMode === 'studio' ? 'selected' : ''}>Colored / Textured Backdrop</option>
                  <option value="keep" ${adminUI.scanOpts.bgMode === 'keep' ? 'selected' : ''}>Keep Original (Already PNG)</option>
                </select>
              </div>
              <div class="control-group range-row">
                <label class="ctrl-label"><span>Cutout Sensitivity</span><span id="scanSensVal" class="mono">${adminUI.scanOpts.sensitivity}</span></label>
                <input id="scanSensSlider" type="range" min="12" max="80" step="2" value="${adminUI.scanOpts.sensitivity}" />
              </div>
              <div class="control-group range-row">
                <label class="ctrl-label"><span>Straighten Photo</span><span id="scanRotVal" class="mono">${adminUI.scanOpts.rotDeg}°</span></label>
                <input id="scanRotSlider" type="range" min="-45" max="45" step="1" value="${adminUI.scanOpts.rotDeg}" />
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:10px;">
              <div style="font-size:0.68rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent);font-weight:700;">Wrist Fit Calibrator</div>
              <div class="control-group range-row">
                <label class="ctrl-label"><span>Wrist Scale</span><span id="calScaleVal" class="mono">${Number(d.wristScale || 1).toFixed(2)}×</span></label>
                <input id="calScaleSlider" type="range" min="0.70" max="1.40" step="0.02" value="${d.wristScale || 1}" />
              </div>
              <div class="control-group range-row">
                <label class="ctrl-label"><span>Shift Left ↔ Right</span><span id="calXVal" class="mono">${d.wristOffsetX || 0}px</span></label>
                <input id="calXSlider" type="range" min="-36" max="36" step="1" value="${d.wristOffsetX || 0}" />
              </div>
              <div class="control-group range-row">
                <label class="ctrl-label"><span>Shift Up ↕ Down</span><span id="calYVal" class="mono">${d.wristOffsetY || 0}px</span></label>
                <input id="calYSlider" type="range" min="-36" max="36" step="1" value="${d.wristOffsetY || 0}" />
              </div>
              <div class="control-group range-row">
                <label class="ctrl-label"><span>Wrist Tilt</span><span id="calRotVal" class="mono">${d.wristRot || 0}°</span></label>
                <input id="calRotSlider" type="range" min="-20" max="20" step="1" value="${d.wristRot || 0}" />
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT COLUMN: AUTO-DETECTED WATCH SPECIFICATIONS & 1-CLICK PUBLISH -->
        <form id="adminPublishWatchForm" class="admin-card">
          <h2>${isEdit ? '2. Update Details & Save Fit' : (bn ? '২. অটো-স্ক্যান তথ্য দেখে শপে পাবলিশ করুন' : '2. Review Auto-Scanned Specs & Publish to Shop')}</h2>
          <p style="margin:0 0 16px;font-size:0.78rem;color:var(--ink-muted);">
            Every field below is auto-populated by the vision scanner — edit anything you like and publish directly into your store & live mockup.
          </p>

          <div class="admin-form-grid">
            <div class="admin-field">
              <label>Target Boutique</label>
              <select id="admGender" class="luxury-select">
                <option value="men" ${d.gender === 'men' ? 'selected' : ''}>Men’s Boutique (Pour Lui)</option>
                <option value="women" ${d.gender === 'women' ? 'selected' : ''}>Women’s Boutique (Pour Elle)</option>
              </select>
            </div>
            <div class="admin-field">
              <label>Category</label>
              <select id="admCategory" class="luxury-select">
                ${['Dress', 'Diver', 'Chronograph', 'GMT', 'Integrated Sport', 'Moonphase', 'Skeleton', 'Tourbillon', 'Couture Dress', 'Automatic', 'Octagonal', 'High Jewelry'].map(c =>
                  `<option value="${c}" ${d.category === c ? 'selected' : ''}>${c}</option>`
                ).join('')}
              </select>
            </div>

            <div class="admin-field full">
              <label>Watch Model Name *</label>
              <input id="admName" class="luxury-input" required placeholder="e.g. SEEN Royal Tourbillon 41" value="${esc(d.name)}" />
            </div>

            <div class="admin-field">
              <label>Price (USD $) *</label>
              <input id="admPrice" type="number" min="100" max="5000000" step="50" class="luxury-input mono" required value="${d.price || 15000}" />
            </div>
            <div class="admin-field">
              <label>Case Diameter (mm)</label>
              <input id="admDia" type="number" min="24" max="50" class="luxury-input mono" value="${d.caseDiameter || 40}" />
            </div>

            <div class="admin-field">
              <label>House / Line</label>
              <input id="admMaison" class="luxury-input" value="${esc(d.maison)}" />
            </div>
            <div class="admin-field">
              <label>Reference Code</label>
              <input id="admRef" class="luxury-input mono" value="${esc(d.ref)}" />
            </div>

            <div class="admin-field">
              <label>Case Metal (Auto-Detected)</label>
              <select id="admMetal" class="luxury-select">
                <option value="steel" ${d.metalKey === 'steel' ? 'selected' : ''}>Stainless Steel</option>
                <option value="rosegold" ${d.metalKey === 'rosegold' ? 'selected' : ''}>18k Rose Gold</option>
                <option value="gold" ${d.metalKey === 'gold' ? 'selected' : ''}>18k Yellow Gold</option>
                <option value="platinum" ${d.metalKey === 'platinum' ? 'selected' : ''}>950 Platinum / White Gold</option>
                <option value="titanium" ${d.metalKey === 'titanium' ? 'selected' : ''}>Grade-5 Titanium</option>
                <option value="ceramic" ${d.metalKey === 'ceramic' ? 'selected' : ''}>Matte Black Ceramic</option>
                <option value="twotone" ${d.metalKey === 'twotone' ? 'selected' : ''}>Two-Tone Gold & Steel</option>
              </select>
            </div>
            <div class="admin-field">
              <label>Dial Craft Name (Auto-Detected)</label>
              <input id="admDialName" class="luxury-input" value="${esc(d.dialName)}" />
            </div>

            <div class="admin-field">
              <label>Strap Style (For Wrist Bridge)</label>
              <select id="admStrapType" class="luxury-select">
                <option value="oyster" ${d.strapType === 'oyster' ? 'selected' : ''}>Metal Oyster Bracelet</option>
                <option value="jubilee" ${d.strapType === 'jubilee' ? 'selected' : ''}>5-Link Jubilee / Gold Links</option>
                <option value="integrated" ${d.strapType === 'integrated' ? 'selected' : ''}>Integrated Tapered Links</option>
                <option value="alligator" ${d.strapType === 'alligator' ? 'selected' : ''}>Alligator Leather</option>
                <option value="leather" ${d.strapType === 'leather' ? 'selected' : ''}>Calfskin Leather</option>
                <option value="rubber" ${d.strapType === 'rubber' ? 'selected' : ''}>Vulcanized FKM Rubber</option>
                <option value="satin" ${d.strapType === 'satin' ? 'selected' : ''}>Couture Silk Satin</option>
                <option value="jewelry" ${d.strapType === 'jewelry' ? 'selected' : ''}>Diamond Jewelry Bracelet</option>
              </select>
            </div>
            <div class="admin-field">
              <label>Market Demand Score (1–99)</label>
              <input id="admDemand" type="number" min="50" max="99" class="luxury-input mono" value="${d.demandScore || 93}" />
            </div>

            <div class="admin-field full">
              <label>Caliber / Movement</label>
              <input id="admCaliber" class="luxury-input" value="${esc(d.caliber)}" />
            </div>

            <div class="admin-field full">
              <label>Luxury Description</label>
              <textarea id="admSummary" class="luxury-input" rows="2" style="resize:vertical;">${esc(d.summary)}</textarea>
            </div>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:18px;">
            <button type="submit" class="btn-primary" style="flex:1;padding:14px 20px;">
              ✦ ${isEdit ? 'Save Watch & Wrist Calibration' : 'Publish Watch to Shop & Wrist Mockup'}
            </button>
            <button type="button" class="btn-secondary" data-admin-action="reset-draft">Clear</button>
          </div>
        </form>
      </div>
    `;
  }

  function renderInventoryTab(ctxHelpers) {
    const CAT = root.ValencourCatalog;
    const q = adminUI.invSearch.trim().toLowerCase();
    const list = CAT.ALL_WATCHES.filter(w => {
      if (adminUI.invFilter === 'custom' && !w.isCustomAdmin) return false;
      if (adminUI.invFilter === 'men' && w.gender !== 'men') return false;
      if (adminUI.invFilter === 'women' && w.gender !== 'women') return false;
      if (q && !`${w.name} ${w.maison} ${w.ref} ${w.category}`.toLowerCase().includes(q)) return false;
      return true;
    });

    return `
      <div class="admin-card">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px;">
          <div class="cinema-pill-group">
            ${[['all', `All (${CAT.ALL_WATCHES.length})`], ['custom', `Uploaded (${root.SeenAdminEngine.store.customWatches.length})`], ['men', `Men’s (${CAT.MENS_WATCHES.length})`], ['women', `Women’s (${CAT.WOMENS_WATCHES.length})`]].map(([k, lbl]) => `
              <button class="cat-pill ${adminUI.invFilter === k ? 'active' : ''}" data-admin-action="inv-filter" data-val="${k}">${lbl}</button>
            `).join('')}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="adminInvSearch" class="luxury-input" type="search" placeholder="Search inventory..." value="${esc(adminUI.invSearch)}" />
            <button class="btn-secondary" data-admin-action="restore-defaults">Restore Defaults</button>
          </div>
        </div>

        <div class="admin-inv-grid">
          ${list.map(w => `
            <div class="admin-inv-card ${w.isCustomAdmin ? 'is-custom' : ''}">
              <div style="display:flex;align-items:center;justify-content:center;background:var(--bg-elevated);border-radius:3px;height:94px;padding:4px;">
                ${ctxHelpers.renderWatchVisualHtml(w, 'mini')}
              </div>
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-size:0.62rem;letter-spacing:0.12em;text-transform:uppercase;color:var(--accent);font-weight:700;">
                    ${w.isCustomAdmin ? '✦ ADMIN UPLOAD' : (w.photoUrl ? 'REAL PHOTO' : '3D ATELIER')} • ${w.gender.toUpperCase()}
                  </span>
                  <span class="mono" style="font-size:0.84rem;font-weight:700;">${usd(w.price)}</span>
                </div>
                <strong class="serif" style="display:block;font-size:1.05rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(w.name)}</strong>
                <div style="font-size:0.71rem;color:var(--ink-muted);margin-bottom:8px;">
                  ${w.caseDiameter}mm • Scale ${Number(w.wristScale || 1).toFixed(2)}× • Fit (${w.wristOffsetX || 0}, ${w.wristOffsetY || 0})
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <button class="btn-primary" style="padding:5px 9px;font-size:0.64rem;" data-admin-action="edit-watch" data-id="${w.id}">Calibrate / Edit</button>
                  <button class="btn-secondary" style="padding:5px 9px;font-size:0.64rem;" data-action="try-watch" data-id="${w.id}">Try on Hand</button>
                  <button class="btn-secondary" style="padding:5px 8px;font-size:0.64rem;color:#d66b6b;" data-admin-action="delete-watch" data-id="${w.id}">✕</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderBrandTab() {
    const ENG = root.SeenAdminEngine;
    const b = ENG.brand;

    const previewSvg = (styleKey) => {
      const saved = b.logoStyle;
      b.logoStyle = styleKey;
      const html = ENG.renderBrandLogoHtml(42);
      b.logoStyle = saved;
      return html;
    };

    return `
      <div class="admin-scan-grid">
        <form id="adminBrandForm" class="admin-card">
          <h2>Personal Brand Identity & Monogram</h2>
          <p style="margin:0 0 16px;font-size:0.8rem;color:var(--ink-muted);">
            Your branding updates instantly across the Landing Page, Header, 3D Watch Dials, Dossier Certificates, Footer, and AI Concierge.
          </p>

          <div class="admin-form-grid">
            <div class="admin-field full">
              <label>Brand / Store Name</label>
              <input id="brandNameInput" class="luxury-input" value="${esc(b.brandName)}" required />
            </div>
            <div class="admin-field">
              <label>Watch Dial Wordmark</label>
              <input id="brandDialWordInput" class="luxury-input" value="${esc(b.dialWordmark)}" required />
            </div>
            <div class="admin-field">
              <label>Watch Dial Sub-Text</label>
              <input id="brandDialSubInput" class="luxury-input" value="${esc(b.dialSub)}" />
            </div>
            <div class="admin-field full">
              <label>Header / Landing Submark</label>
              <input id="brandSubmarkInput" class="luxury-input" value="${esc(b.submark)}" />
            </div>
            <div class="admin-field">
              <label>Founder / Owner Name</label>
              <input id="brandFounderInput" class="luxury-input" value="${esc(b.founder)}" />
            </div>
            <div class="admin-field">
              <label>Official Contact Email</label>
              <input id="brandEmailInput" class="luxury-input" value="${esc(b.email)}" />
            </div>
            <div class="admin-field full">
              <label>Optional Admin PIN Lock (leave blank for instant access)</label>
              <input id="brandPinInput" type="password" maxlength="8" class="luxury-input" placeholder="Optional 4-digit PIN" value="${esc(b.adminPin)}" />
            </div>
          </div>

          <div style="margin-top:16px;">
            <label style="font-size:0.68rem;font-weight:600;letter-spacing:0.13em;text-transform:uppercase;color:var(--ink-muted);">Select Bespoke Logo Crest</label>
            <div class="admin-logo-presets">
              <button type="button" class="logo-preset-btn ${b.logoStyle === 'seen-crest' ? 'active' : ''}" data-admin-action="set-logo-style" data-val="seen-crest">
                ${previewSvg('seen-crest')}
                <span>SEEN (س) Crest</span>
              </button>
              <button type="button" class="logo-preset-btn ${b.logoStyle === 'minimal-s' ? 'active' : ''}" data-admin-action="set-logo-style" data-val="minimal-s">
                ${previewSvg('minimal-s')}
                <span>Minimalist S</span>
              </button>
              <button type="button" class="logo-preset-btn ${b.logoStyle === 'crown-seal' ? 'active' : ''}" data-admin-action="set-logo-style" data-val="crown-seal">
                ${previewSvg('crown-seal')}
                <span>Royal Crown</span>
              </button>
            </div>
          </div>

          <div style="margin-top:16px;padding:14px;border:1px dashed var(--border);border-radius:3px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <strong style="display:block;font-size:0.82rem;">Or Upload Your Own Custom Logo (PNG / SVG)</strong>
              <span style="font-size:0.72rem;color:var(--ink-muted);">Transparent PNG or SVG works best on both dark & light themes</span>
            </div>
            <label class="btn-secondary" style="cursor:pointer;">
              Upload Custom Logo
              <input id="adminCustomLogoInput" type="file" accept="image/*" style="display:none;" />
            </label>
          </div>

          <div style="display:flex;gap:10px;margin-top:18px;">
            <button type="submit" class="btn-primary" style="flex:1;">✦ Save Brand & Apply Everywhere</button>
            <button type="button" class="btn-secondary" data-admin-action="reset-brand">Reset to SEEN</button>
          </div>
        </form>

        <div class="admin-card">
          <h2>Live Brand Lockup Preview</h2>
          <p style="margin:0 0 16px;font-size:0.8rem;color:var(--ink-muted);">Preview how your personal logo and name appear across Men’s Obsidian & Women’s Alabaster boutiques.</p>

          <div style="display:flex;flex-direction:column;gap:14px;">
            <div style="padding:24px;border-radius:4px;background:#090b0f;border:1px solid rgba(202,164,91,0.35);color:#f3ede2;">
              <div style="font-size:0.62rem;letter-spacing:0.2em;color:#9b978f;margin-bottom:10px;">POUR LUI • DARK OBSIDIAN HEADER</div>
              <div class="brand-crest-row">
                ${ENG.renderBrandLogoHtml(46)}
                <div class="brand-crest-text">
                  <span class="serif" style="font-size:1.35rem;font-weight:600;letter-spacing:0.24em;">${esc(b.brandName)}</span>
                  <span style="font-size:0.62rem;letter-spacing:0.24em;color:#d6b676;">${esc(b.submark)}</span>
                </div>
              </div>
            </div>

            <div style="padding:24px;border-radius:4px;background:#faf5ef;border:1px solid rgba(179,111,98,0.35);color:#261b18;">
              <div style="font-size:0.62rem;letter-spacing:0.2em;color:#766057;margin-bottom:10px;">POUR ELLE • WARM ALABASTER HEADER</div>
              <div style="display:inline-flex;align-items:center;gap:12px;color:#b36f62;">
                ${ENG.renderBrandLogoHtml(46)}
                <div style="display:flex;flex-direction:column;color:#261b18;">
                  <span class="serif" style="font-size:1.35rem;font-weight:600;letter-spacing:0.24em;">${esc(b.brandName)}</span>
                  <span style="font-size:0.62rem;letter-spacing:0.24em;color:#b36f62;">${esc(b.submark)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderOrdersTab() {
    const store = root.SeenAdminEngine.store;
    return `
      <div style="display:flex;flex-direction:column;gap:22px;">
        <div class="admin-card">
          <h2>Live Boutique Orders & Reservations (${store.orders.length})</h2>
          ${store.orders.length === 0 ? `<p style="color:var(--ink-muted);font-size:0.86rem;">No customer reservations placed yet. Add any watch to Bag and complete checkout to see live orders appear here immediately.</p>` : `
            <div style="overflow-x:auto;">
              <table class="admin-table">
                <thead><tr><th>Order ID</th><th>Client</th><th>City</th><th>Timepieces</th><th>Total (USD)</th><th>Status</th></tr></thead>
                <tbody>
                  ${store.orders.map(o => `
                    <tr>
                      <td class="mono" style="color:var(--accent);font-weight:600;">${esc(o.id)}</td>
                      <td><strong>${esc(o.clientName || 'VIP Client')}</strong><br><span style="font-size:0.72rem;color:var(--ink-muted);">${esc(o.email || '')}</span></td>
                      <td>${esc(o.city || 'Dhaka')}</td>
                      <td>${(o.items || []).map(i => `${esc(i.name)}${i.customLabel ? ` <em style="color:var(--accent);">(${esc(i.customLabel)})</em>` : ''} ×${i.qty}`).join('<br>')}</td>
                      <td class="mono" style="font-weight:700;">${usd(o.total)}</td>
                      <td><span class="demand-tag">${esc(o.status || 'Confirmed')}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>

        <div class="admin-card">
          <h2>Private Salon Viewing Appointments (${store.bookings.length})</h2>
          ${store.bookings.length === 0 ? `<p style="color:var(--ink-muted);font-size:0.86rem;">No salon viewings scheduled yet. Bookings submitted from the Private Salon modal appear here live.</p>` : `
            <div style="overflow-x:auto;">
              <table class="admin-table">
                <thead><tr><th>Booking Code</th><th>Client</th><th>Salon Location</th><th>Date</th><th>Status</th></tr></thead>
                <tbody>
                  ${store.bookings.map(b => `
                    <tr>
                      <td class="mono" style="color:var(--accent);font-weight:600;">${esc(b.id)}</td>
                      <td><strong>${esc(b.clientName)}</strong><br><span style="font-size:0.72rem;color:var(--ink-muted);">${esc(b.email)}</span></td>
                      <td>${esc(b.salon)}</td>
                      <td class="mono">${esc(b.date)}</td>
                      <td><span class="demand-tag">${esc(b.status)}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    `;
  }

  function paintAdminWristPreview() {
    const cv = document.getElementById('adminWristPreviewCanvas');
    if (!cv || !root.ValencourWristStudio) return;
    const d = adminUI.draft || makeEmptyDraft('men');
    // Preload uploaded/selected photo and redraw once decoded
    if (d.photoUrl) {
      const img = root.ValencourWristStudio.getWatchPhoto(d.photoUrl);
      if (img && !img.complete) {
        img.onload = () => root.ValencourWristStudio.renderAdminPreviewWrist(cv, d, d.gender || 'men', adminUI.previewTone);
      }
    }
    root.ValencourWristStudio.renderAdminPreviewWrist(cv, d, d.gender || 'men', adminUI.previewTone);
  }

  async function runAutoScanFromSource(srcOrFile, preserveUserFields = false, helpers) {
    const ENG = root.SeenAdminEngine;
    adminUI.scanning = true;
    if (helpers) helpers.refreshAdmin();

    try {
      // Cache raw data URL so sensitivity/rotation sliders can re-scan live instantaneously!
      if (srcOrFile instanceof File || srcOrFile instanceof Blob) {
        adminUI.rawFileName = srcOrFile.name || 'watch-upload.png';
        adminUI.rawSourceDataUrl = await new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(r.result);
          r.onerror = rej;
          r.readAsDataURL(srcOrFile);
        });
      } else if (typeof srcOrFile === 'string') {
        adminUI.rawSourceDataUrl = srcOrFile;
      }

      const scanSource = adminUI.rawSourceDataUrl || srcOrFile;
      const result = await ENG.autoScanWatchImage(scanSource, adminUI.scanOpts);
      adminUI.scanConfidence = result.confidence;
      adminUI.scanDetectedBg = result.detectedBg;

      if (preserveUserFields && adminUI.draft) {
        adminUI.draft = {
          ...adminUI.draft,
          photoUrl: result.photoUrl,
          caseDiaFrac: result.caseDiaFrac
        };
      } else {
        const keepEdit = adminUI.editingWatchId ? adminUI.draft : null;
        adminUI.draft = keepEdit
          ? { ...keepEdit, photoUrl: result.photoUrl, caseDiaFrac: result.caseDiaFrac }
          : { ...result.suggestedWatch };
      }

      // Immediately preload the new cutout into wristMockup cache
      root.ValencourWristStudio.getWatchPhoto(result.photoUrl);
      adminUI.scanning = false;
      if (helpers) {
        helpers.refreshAdmin();
        helpers.showToast(`Auto-Scan Complete (${result.confidence}% match) — Live Wrist Fit Ready!`);
      }
    } catch (err) {
      adminUI.scanning = false;
      if (helpers) {
        helpers.refreshAdmin();
        helpers.showToast('Scan error: ' + (err.message || 'Please try a clear watch image'));
      }
    }
  }

  function bindAdminEvents(helpers) {
    const ENG = root.SeenAdminEngine;

    // PIN Unlock
    document.getElementById('adminPinUnlockForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const entered = (document.getElementById('adminPinInput')?.value || '').trim();
      if (entered === ENG.brand.adminPin) {
        adminUI.unlocked = true;
        helpers.refreshAdmin();
        helpers.showToast('Admin Studio Unlocked');
      } else {
        helpers.showToast('Incorrect PIN');
      }
    });

    // Import Backup JSON
    document.getElementById('adminImportBackupInput')?.addEventListener('change', async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const txt = await f.text();
        await ENG.importAdminBackupJson(txt);
        helpers.refreshApp();
        helpers.showToast('Backup Imported & Restored Successfully!');
      } catch (_) {
        helpers.showToast('Invalid Backup JSON File');
      }
    });

    // Drag & Drop + File Upload Auto-Scan
    const dropzone = document.getElementById('adminScanDropzone');
    const fileInput = document.getElementById('adminWatchFileInput');
    if (dropzone) {
      dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('drag-over'); });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-over'));
      dropzone.addEventListener('drop', e => {
        e.preventDefault();
        dropzone.classList.remove('drag-over');
        const f = e.dataTransfer?.files?.[0];
        if (f && f.type.startsWith('image/')) runAutoScanFromSource(f, false, helpers);
      });
    }
    if (fileInput) {
      fileInput.addEventListener('change', e => {
        const f = e.target.files?.[0];
        if (f) runAutoScanFromSource(f, false, helpers);
      });
    }

    // Re-Scan Cutout Controls (BG Mode, Sensitivity, Straighten Rotation)
    const triggerRescan = () => {
      if (!adminUI.rawSourceDataUrl) return;
      runAutoScanFromSource(adminUI.rawSourceDataUrl, true, helpers);
    };
    document.getElementById('scanBgModeSelect')?.addEventListener('change', e => {
      adminUI.scanOpts.bgMode = e.target.value;
      triggerRescan();
    });
    document.getElementById('scanSensSlider')?.addEventListener('input', e => {
      adminUI.scanOpts.sensitivity = Number(e.target.value);
      const r = document.getElementById('scanSensVal');
      if (r) r.textContent = String(adminUI.scanOpts.sensitivity);
    });
    document.getElementById('scanSensSlider')?.addEventListener('change', triggerRescan);
    document.getElementById('scanRotSlider')?.addEventListener('input', e => {
      adminUI.scanOpts.rotDeg = Number(e.target.value);
      const r = document.getElementById('scanRotVal');
      if (r) r.textContent = `${adminUI.scanOpts.rotDeg}°`;
    });
    document.getElementById('scanRotSlider')?.addEventListener('change', triggerRescan);

    // Live 60fps Wrist Fit Calibrator Sliders
    if (!adminUI.draft) adminUI.draft = makeEmptyDraft('men');
    const bindCalSlider = (id, key, readoutId, fmt) => {
      document.getElementById(id)?.addEventListener('input', e => {
        adminUI.draft[key] = Number(e.target.value);
        const r = document.getElementById(readoutId);
        if (r) r.textContent = fmt(adminUI.draft[key]);
        paintAdminWristPreview();
      });
    };
    bindCalSlider('calScaleSlider', 'wristScale', 'calScaleVal', v => `${v.toFixed(2)}×`);
    bindCalSlider('calXSlider', 'wristOffsetX', 'calXVal', v => `${v}px`);
    bindCalSlider('calYSlider', 'wristOffsetY', 'calYVal', v => `${v}px`);
    bindCalSlider('calRotSlider', 'wristRot', 'calRotVal', v => `${v}°`);

    // Sync Gender & Case Diameter live to Admin Wrist Preview!
    document.getElementById('admGender')?.addEventListener('change', e => {
      adminUI.draft.gender = e.target.value;
      adminUI.draft.caseDiameter = e.target.value === 'women' ? 32 : 41;
      const diaEl = document.getElementById('admDia');
      if (diaEl) diaEl.value = String(adminUI.draft.caseDiameter);
      helpers.refreshAdmin();
    });
    document.getElementById('admDia')?.addEventListener('input', e => {
      adminUI.draft.caseDiameter = Number(e.target.value) || 40;
      paintAdminWristPreview();
    });
    document.getElementById('admStrapType')?.addEventListener('change', e => {
      adminUI.draft.strapType = e.target.value;
      paintAdminWristPreview();
    });
    document.getElementById('admMetal')?.addEventListener('change', e => {
      adminUI.draft.metalKey = e.target.value;
      paintAdminWristPreview();
    });

    // Publish / Save Watch Form
    document.getElementById('adminPublishWatchForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      const d = adminUI.draft || makeEmptyDraft('men');
      const metalKey = document.getElementById('admMetal')?.value || d.metalKey;
      const metalName = root.ValencourCatalog.METAL_PALETTES[metalKey]?.name || d.caseMaterial;
      const updated = {
        ...d,
        gender: document.getElementById('admGender')?.value || d.gender,
        category: document.getElementById('admCategory')?.value || d.category,
        name: (document.getElementById('admName')?.value || '').trim() || 'SEEN Bespoke Edition',
        price: Math.max(100, Number(document.getElementById('admPrice')?.value) || 12000),
        caseDiameter: Math.max(24, Math.min(50, Number(document.getElementById('admDia')?.value) || 40)),
        maison: (document.getElementById('admMaison')?.value || '').trim() || `${ENG.brand.dialWordmark} Atelier`,
        ref: (document.getElementById('admRef')?.value || '').trim() || d.ref,
        metalKey,
        caseMaterial: metalName,
        dialName: (document.getElementById('admDialName')?.value || '').trim() || d.dialName,
        strapType: document.getElementById('admStrapType')?.value || d.strapType,
        demandScore: Math.max(50, Math.min(99, Number(document.getElementById('admDemand')?.value) || 93)),
        caliber: (document.getElementById('admCaliber')?.value || '').trim() || d.caliber,
        summary: (document.getElementById('admSummary')?.value || '').trim() || d.summary
      };

      let savedId = adminUI.editingWatchId;
      if (adminUI.editingWatchId) {
        await ENG.updateWatchOverride(adminUI.editingWatchId, updated);
        helpers.showToast(`Updated "${updated.name}" & Wrist Calibration Saved!`);
      } else {
        const added = await ENG.addCustomWatch(updated);
        savedId = added.id;
        helpers.showToast(`Published "${added.name}" to ${added.gender === 'women' ? 'Women’s' : 'Men’s'} Shop & Real-Hand Mockup!`);
      }

      adminUI.editingWatchId = null;
      adminUI.rawSourceDataUrl = null;
      adminUI.scanConfidence = null;
      adminUI.draft = makeEmptyDraft(updated.gender);
      helpers.clearCanvasCache();
      helpers.refreshAdmin();

      // Offer instant try-on on the main live mockup if user wants
      if (savedId && updated.photoUrl) {
        root.ValencourWristStudio.getWatchPhoto(updated.photoUrl);
      }
    });

    // Inventory live search
    document.getElementById('adminInvSearch')?.addEventListener('input', e => {
      adminUI.invSearch = e.target.value;
      helpers.refreshAdmin();
      const el = document.getElementById('adminInvSearch');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    });

    // Brand Form Save
    document.getElementById('adminBrandForm')?.addEventListener('submit', e => {
      e.preventDefault();
      ENG.saveBrand({
        brandName: (document.getElementById('brandNameInput')?.value || 'SEEN HOROLOGY').trim(),
        dialWordmark: (document.getElementById('brandDialWordInput')?.value || 'SEEN').trim(),
        dialSub: (document.getElementById('brandDialSubInput')?.value || 'HOROLOGY').trim(),
        submark: (document.getElementById('brandSubmarkInput')?.value || 'BY JAYED JAMAN SEEN').trim(),
        founder: (document.getElementById('brandFounderInput')?.value || 'Jayed Jaman Seen').trim(),
        email: (document.getElementById('brandEmailInput')?.value || 'thunderseen@gmail.com').trim(),
        adminPin: (document.getElementById('brandPinInput')?.value || '').trim()
      });
      adminUI.unlocked = true;
      helpers.clearCanvasCache();
      helpers.refreshApp();
      helpers.showToast(`Brand Updated to "${ENG.brand.brandName}" Everywhere!`);
    });

    // Custom Logo Image Upload
    document.getElementById('adminCustomLogoInput')?.addEventListener('change', e => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        ENG.saveBrand({ logoStyle: 'custom-img', customLogoDataUrl: reader.result });
        helpers.refreshApp();
        helpers.showToast('Custom Brand Logo Applied Live!');
      };
      reader.readAsDataURL(f);
    });

    // Initial live wrist preview paint when on Scan tab
    if (adminUI.tab === 'scan') {
      paintAdminWristPreview();
      // Ensure hand photos trigger paint once loaded
      setTimeout(paintAdminWristPreview, 320);
    }
  }

  async function handleAdminClick(action, btn, helpers) {
    const ENG = root.SeenAdminEngine;
    const val = btn.dataset.val;
    const id = btn.dataset.id;

    switch (action) {
      case 'set-tab':
        adminUI.tab = val;
        helpers.refreshAdmin();
        return true;

      case 'demo-scan':
        adminUI.scanOpts = { bgMode: 'keep', sensitivity: 32, rotDeg: 0 };
        await runAutoScanFromSource(val, false, helpers);
        return true;

      case 'draft-gender':
        if (!adminUI.draft) adminUI.draft = makeEmptyDraft(val);
        adminUI.draft.gender = val;
        adminUI.draft.caseDiameter = val === 'women' ? 32 : 41;
        helpers.refreshAdmin();
        return true;

      case 'preview-tone':
        adminUI.previewTone = val;
        paintAdminWristPreview();
        document.querySelectorAll('[data-admin-action="preview-tone"]').forEach(b => b.classList.toggle('active', b.dataset.val === val));
        return true;

      case 'reset-draft':
        adminUI.editingWatchId = null;
        adminUI.rawSourceDataUrl = null;
        adminUI.scanConfidence = null;
        adminUI.scanOpts = { bgMode: 'auto', sensitivity: 36, rotDeg: 0 };
        adminUI.draft = makeEmptyDraft('men');
        helpers.refreshAdmin();
        return true;

      case 'inv-filter':
        adminUI.invFilter = val;
        helpers.refreshAdmin();
        return true;

      case 'edit-watch': {
        const w = root.ValencourCatalog.ALL_WATCHES.find(x => x.id === id);
        if (!w) return true;
        adminUI.editingWatchId = w.id;
        adminUI.rawSourceDataUrl = w.photoUrl || null;
        adminUI.scanConfidence = null;
        adminUI.draft = {
          wristScale: 1.0, wristOffsetX: 0, wristOffsetY: 0, wristRot: 0,
          ...w
        };
        adminUI.tab = 'scan';
        helpers.refreshAdmin();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return true;
      }

      case 'delete-watch':
        await ENG.deleteOrHideWatch(id);
        helpers.clearCanvasCache();
        helpers.refreshAdmin();
        helpers.showToast('Watch removed from shop');
        return true;

      case 'restore-defaults':
        await ENG.restoreAllBuiltInWatches();
        helpers.clearCanvasCache();
        helpers.refreshAdmin();
        helpers.showToast('All 51 built-in watches restored');
        return true;

      case 'set-logo-style':
        ENG.saveBrand({ logoStyle: val });
        helpers.refreshApp();
        helpers.showToast('Brand Logo Crest Updated!');
        return true;

      case 'reset-brand':
        ENG.saveBrand({ ...ENG.DEFAULT_BRAND });
        helpers.clearCanvasCache();
        helpers.refreshApp();
        helpers.showToast('Restored SEEN HOROLOGY by Jayed Jaman Seen');
        return true;

      case 'export-backup': {
        const txt = await ENG.exportAdminBackupJson();
        const blob = new Blob([txt], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `seen-horology-admin-backup-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        helpers.showToast('Admin Catalog & Brand Backup Exported!');
        return true;
      }
    }
    return false;
  }

  root.SeenAdminPanel = {
    ui: adminUI,
    render: renderAdminPage,
    bind: bindAdminEvents,
    handleClick: handleAdminClick,
    paintPreview: paintAdminWristPreview
  };
})(typeof window !== 'undefined' ? window : globalThis);
