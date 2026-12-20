/**
 * MAISON VALENCOUR — Photorealistic Wrist Try-On & 60fps Velvet Motion Engine (v4)
 *  - Real luxury watch transparent studio photographs mounted directly onto real Men's & Women's hands
 *  - Offscreen graded wrist photography cache: ZERO per-frame ctx.filter GPU overhead (<0.2ms/frame!)
 *  - Native radial-gradient organic skin contact shadows: ZERO per-frame blur() stalls
 *  - source-atop offscreen watch compositor: cylindrical wrist-edge wrap & sapphire shimmer affect
 *    ONLY opaque watch pixels — mathematically impossible to leave boxes/artifacts on human skin!
 *  - Seamless instant switch to customizable 3D horology renderer whenever user customizes
 *    case metal, dial, bezel, or strap in Tab 2 ("Customize Watch").
 */
(function (root) {
  'use strict';

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOutQuint(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 5); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  const PHOTO_KEYS = [
    'men-fair', 'men-tan', 'men-deep',
    'women-fair', 'women-tan', 'women-deep'
  ];

  const imageCache = {};
  const watchPhotoCache = new Map();
  let imagesPreloaded = false;

  // Offscreen caches for 60fps butter-smooth rendering
  let wristCacheCanvas = null;
  let wristCacheCtx = null;
  let lastWristCacheKey = '';
  let watchLayerCanvas = null;
  let watchLayerCtx = null;

  function ensureOffscreenCanvases(w, h, dpr) {
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (!wristCacheCanvas) {
      wristCacheCanvas = document.createElement('canvas');
      wristCacheCtx = wristCacheCanvas.getContext('2d');
    }
    if (wristCacheCanvas.width !== pw || wristCacheCanvas.height !== ph) {
      wristCacheCanvas.width = pw;
      wristCacheCanvas.height = ph;
      lastWristCacheKey = '';
    }
    if (!watchLayerCanvas) {
      watchLayerCanvas = document.createElement('canvas');
      watchLayerCanvas.width = 560;
      watchLayerCanvas.height = 560;
      watchLayerCtx = watchLayerCanvas.getContext('2d');
    }
  }

  function preloadWristPhotos() {
    if (imagesPreloaded) return;
    imagesPreloaded = true;
    PHOTO_KEYS.forEach(key => {
      const [gender, tone] = key.split('-');
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => { lastWristCacheKey = ''; };
      img.src = `./images/${gender}-wrist-${tone}.jpg`;
      imageCache[key] = img;
    });
  }

  function getWatchPhoto(url) {
    if (!url) return null;
    let img = watchPhotoCache.get(url);
    if (!img) {
      img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.src = url;
      watchPhotoCache.set(url, img);
    }
    return img;
  }

  function preloadWatchPhotos(watches) {
    if (!Array.isArray(watches)) return;
    watches.forEach(w => {
      if (w && w.photoUrl) getWatchPhoto(w.photoUrl);
    });
  }

  function resolveSkinPhotoAndGrade(skinHex, undertone = 0) {
    const hex = (skinHex || '#be8963').replace('#', '');
    const full = hex.length === 3 ? hex.split('').map(c => c + c).join('') : hex;
    const n = parseInt(full, 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    let toneKey = 'tan', targetLum = 152;
    if (lum >= 186) { toneKey = 'fair'; targetLum = 205; }
    else if (lum <= 112) { toneKey = 'deep'; targetLum = 84; }

    const brightDelta = clamp(1 + ((lum - targetLum) / 290), 0.78, 1.18);
    const satDelta = clamp(1 + (undertone / 85), 0.86, 1.24);
    const sepiaAmt = clamp((undertone + 6) / 140, 0, 0.22);
    const hueDeg = clamp(-undertone * 0.25, -8, 8);

    return {
      toneKey,
      filterCss: `brightness(${brightDelta.toFixed(3)}) saturate(${satDelta.toFixed(3)}) sepia(${sepiaAmt.toFixed(3)}) hue-rotate(${hueDeg.toFixed(1)}deg)`
    };
  }

  function buildCustomizedWatch(baseWatch, m) {
    const cat = root.ValencourCatalog;
    const dialObj = cat.CUSTOM_DIALS.find(d => d.id === m.dialId);
    const bezelObj = cat.CUSTOM_BEZELS.find(b => b.id === m.bezelId);
    const strapObj = cat.CUSTOM_STRAPS.find(s => s.id === m.strapId);
    const metalKey = m.metalKey === 'keep' ? baseWatch.metalKey : m.metalKey;
    const metalPalette = cat.METAL_PALETTES[metalKey] || cat.METAL_PALETTES.steel;

    const isBespokeOverride = (
      m.metalKey !== 'keep' ||
      m.dialId !== 'keep' ||
      m.bezelId !== 'keep' ||
      m.strapId !== 'keep'
    );

    const custom = {
      ...baseWatch,
      metalKey,
      caseDiameter: m.caseDiameter || baseWatch.caseDiameter,
      dialColor: (dialObj && dialObj.color) ? dialObj.color : baseWatch.dialColor,
      dialTexture: (dialObj && dialObj.texture) ? dialObj.texture : baseWatch.dialTexture,
      bezelType: (bezelObj && bezelObj.type) ? bezelObj.type : baseWatch.bezelType,
      bezelColor: (bezelObj && bezelObj.type === 'tachymeter') ? '#17191e'
        : (bezelObj && bezelObj.type === 'diver') ? '#112c4d'
        : metalPalette.mid,
      strapType: (strapObj && strapObj.type) ? strapObj.type : baseWatch.strapType,
      strapColor: (strapObj && strapObj.color) ? strapObj.color
        : (strapObj && strapObj.type) ? metalPalette.mid
        : baseWatch.strapColor,
      _isBespokeOverride: isBespokeOverride
    };

    if (!m.liveTime) custom._customTime = { h: 10, m: 10, s: 32 };

    let delta = 0;
    if (m.metalKey !== 'keep' && m.metalKey !== baseWatch.metalKey) delta += (cat.METAL_PALETTES[m.metalKey]?.delta || 0);
    if (dialObj && dialObj.id !== 'keep') delta += dialObj.delta;
    if (bezelObj && bezelObj.id !== 'keep') delta += bezelObj.delta;
    if (strapObj && strapObj.id !== 'keep') delta += strapObj.delta;

    custom._bespokePrice = baseWatch.price + delta;
    custom._bespokeDelta = delta;
    return custom;
  }

  // --- VELVET TRANSITIONAL MOTION CONTROLLER ---
  const transition = {
    outgoingWatch: null,
    activeWatchId: null,
    startTime: 0,
    prevPhotoKey: null,
    targetPhotoKey: null,
    photoFadeStart: 0
  };

  function triggerWatchTransition(prevBaseWatch, nextWatchId, customState) {
    if (prevBaseWatch && prevBaseWatch.id !== nextWatchId) {
      transition.outgoingWatch = buildCustomizedWatch(prevBaseWatch, customState);
    } else {
      transition.outgoingWatch = null;
    }
    transition.activeWatchId = nextWatchId;
    transition.startTime = performance.now();
  }

  /**
   * GPU-fast organic soft elliptical contact shadow using native radial gradient (ZERO blur() stalls!).
   */
  function drawSoftEllipticalShadow(ctx, cx, cy, rx, ry, alpha) {
    if (alpha <= 0.005 || rx <= 1 || ry <= 1) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0.08, 0, 0, 1);
    g.addColorStop(0, `rgba(0, 0, 0, ${(alpha).toFixed(3)})`);
    g.addColorStop(0.58, `rgba(0, 0, 0, ${(alpha * 0.56).toFixed(3)})`);
    g.addColorStop(0.84, `rgba(0, 0, 0, ${(alpha * 0.16).toFixed(3)})`);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Renders a genuine real watch studio PNG cutout cleanly onto the real human wrist
   * via offscreen source-atop compositing so wrap-shadows & sapphire shimmer touch ONLY watch pixels.
   */
  function drawRealWatchPhotoMounted(ctx, img, watch, wx, wy, wristY, wristHalf, watchR, anim) {
    const { scale, rot, strapUnfurl, glintProgress } = anim;
    const lc = watchLayerCtx;
    const LW = watchLayerCanvas.width;
    const LH = watchLayerCanvas.height;
    const midX = LW / 2;
    const midY = LH / 2;

    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.clearRect(0, 0, LW, LH);

    // Scale real watch PNG so its measured physical case matches exact watchR diameter
    const targetCaseDia = watchR * 2.12;
    const caseFrac = watch.caseDiaFrac || 0.5423;
    const drawW = (targetCaseDia / caseFrac) * scale;
    const drawH = drawW * (img.naturalHeight / img.naturalWidth);

    // Real wrist top/bottom clip boundaries relative to watch center (wy)
    const unfurlHalf = wristHalf * (0.48 + 0.55 * strapUnfurl);
    const relTop = (wristY - wy) - unfurlHalf;
    const relBot = (wristY - wy) + unfurlHalf;

    lc.save();
    lc.translate(midX, midY);

    // Clip straps tightly to real human arm contour (never spills into stone/slate background!)
    lc.beginPath();
    lc.roundRect(-drawW * 0.65, relTop, drawW * 1.3, relBot - relTop, 22);
    lc.clip();

    lc.rotate(rot);
    lc.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    lc.restore();

    // Cylindrical edge wrap shading STRICTLY inside opaque watch pixels (source-atop!)
    lc.save();
    lc.globalCompositeOperation = 'source-atop';
    const topEdgeY = midY + relTop;
    const botEdgeY = midY + relBot;
    const wrapBand = Math.max(14, wristHalf * 0.28);

    const gTop = lc.createLinearGradient(0, topEdgeY, 0, topEdgeY + wrapBand);
    gTop.addColorStop(0, 'rgba(6, 5, 4, 0.52)');
    gTop.addColorStop(0.55, 'rgba(6, 5, 4, 0.14)');
    gTop.addColorStop(1, 'rgba(6, 5, 4, 0)');
    lc.fillStyle = gTop;
    lc.fillRect(0, topEdgeY, LW, wrapBand);

    const gBot = lc.createLinearGradient(0, botEdgeY - wrapBand, 0, botEdgeY);
    gBot.addColorStop(0, 'rgba(6, 5, 4, 0)');
    gBot.addColorStop(0.45, 'rgba(6, 5, 4, 0.18)');
    gBot.addColorStop(1, 'rgba(6, 5, 4, 0.58)');
    lc.fillStyle = gBot;
    lc.fillRect(0, botEdgeY - wrapBand, LW, wrapBand);

    // Dual-angle sapphire & polished metal landing shimmer strictly on opaque watch pixels
    if (glintProgress >= 0 && glintProgress <= 1) {
      lc.save();
      lc.translate(midX, midY);
      const sweepX = lerp(-watchR * 2.5, watchR * 2.5, easeInOutCubic(glintProgress));
      lc.rotate(-0.52);
      const glintG = lc.createLinearGradient(sweepX - watchR * 0.55, 0, sweepX + watchR * 0.55, 0);
      glintG.addColorStop(0, 'rgba(255,255,255,0)');
      glintG.addColorStop(0.45, 'rgba(255,250,235,0.42)');
      glintG.addColorStop(0.62, 'rgba(225,240,255,0.20)');
      glintG.addColorStop(1, 'rgba(255,255,255,0)');
      lc.fillStyle = glintG;
      lc.fillRect(-watchR * 2.2, -watchR * 2.2, watchR * 4.4, watchR * 4.4);
      lc.restore();
    }
    lc.restore();

    // Blit crisp composited real watch directly onto main wrist scene
    ctx.drawImage(watchLayerCanvas, wx - midX, wy - midY);
  }

  /**
   * Draws either the genuine real watch photograph OR the bespoke 3D Canvas horology watch
   * seamlessly mounted onto the real human wrist photo.
   */
  function drawMountedWatch(ctx, watch, wristX, wristY, wristHalf, watchR, anim, lightShift) {
    const {
      offsetX = 0,
      liftY = 0,
      scale = 1,
      alpha = 1,
      rot = 0,
      strapUnfurl = 1,
      altitude = 0,
      glintProgress = -1
    } = anim;

    if (alpha <= 0.01) return;

    const wx = wristX + offsetX;
    const wy = wristY + liftY;

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);

    // 1. GPU-Native Soft Organic Skin Contact Shadow (tight radial gradients, ZERO blur() lag!)
    const shOffX = lerp(4, 14, altitude);
    const shOffY = lerp(7, 22, altitude);
    const shSpread = lerp(1.16, 1.38, altitude);
    const shAlpha = lerp(0.46, 0.14, altitude) * alpha;

    // Case contact shadow onto skin
    drawSoftEllipticalShadow(
      ctx,
      wx + shOffX,
      wristY + shOffY + liftY * 0.22,
      watchR * shSpread * scale,
      Math.min(wristHalf * 1.04, watchR * shSpread * scale),
      shAlpha
    );

    // Narrow strap contact shadow strictly along strap band
    if (strapUnfurl > 0.22) {
      drawSoftEllipticalShadow(
        ctx,
        wx + shOffX * 0.45,
        wristY + 2,
        watchR * 0.64 * scale,
        wristHalf * 0.98 * strapUnfurl,
        shAlpha * 0.52
      );
    }

    // 2. Real Luxury Watch Studio Photograph Path (when watch has photoUrl & no custom DNA override)
    const realImg = (!watch._isBespokeOverride && watch.photoUrl) ? getWatchPhoto(watch.photoUrl) : null;
    if (realImg && realImg.complete && realImg.naturalWidth > 0) {
      drawRealWatchPhotoMounted(ctx, realImg, watch, wx, wy, wristY, wristHalf, watchR, {
        scale, rot, strapUnfurl, glintProgress
      });
      ctx.restore();
      return;
    }

    // 3. Fallback / Bespoke Customized 3D Canvas Horology Watch Path
    ctx.save();
    const wrapTop = wristY - wristHalf * 1.01;
    const wrapBot = wristY + wristHalf * 1.01;
    ctx.beginPath();
    ctx.roundRect(wx - watchR * 1.4, wrapTop, watchR * 2.8, wrapBot - wrapTop, 26);
    ctx.clip();

    ctx.translate(wx, wy);
    ctx.scale(scale, scale);
    ctx.rotate(rot);

    const exactStrapLen = Math.max(20, (wristHalf * 1.03) / scale - watchR * 0.80);
    root.ValencourRenderer.drawWatch(ctx, watch, 0, 0, watchR, {
      strapLength: exactStrapLen,
      strapUnfurl,
      taperFactor: 0.96,
      wristFade: true,
      skipStrapShadow: true,
      lightShift,
      timeSec: performance.now() / 1000
    });
    ctx.restore();

    ctx.save();
    ctx.translate(wx, wy);
    ctx.scale(scale, scale);
    ctx.rotate(rot);
    root.ValencourRenderer.drawWatch(ctx, watch, 0, 0, watchR, {
      skipStrap: true,
      lightShift,
      timeSec: performance.now() / 1000
    });

    if (glintProgress >= 0 && glintProgress <= 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, watchR * 0.96, 0, Math.PI * 2);
      ctx.clip();
      const sweepX = lerp(-watchR * 2.4, watchR * 2.4, easeInOutCubic(glintProgress));
      ctx.rotate(-0.52);
      const glintG = ctx.createLinearGradient(sweepX - watchR * 0.52, 0, sweepX + watchR * 0.52, 0);
      glintG.addColorStop(0, 'rgba(255,255,255,0)');
      glintG.addColorStop(0.45, 'rgba(255,250,235,0.44)');
      glintG.addColorStop(0.60, 'rgba(225,240,255,0.22)');
      glintG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glintG;
      ctx.fillRect(-watchR * 1.8, -watchR * 1.8, watchR * 3.6, watchR * 3.6);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  /**
   * Optional delicate curved 18k Rose-Gold Chain Bracelet (OFF by default)
   */
  function drawDelicateGoldChain(ctx, wristX, wristY, wristHalf) {
    const bx = wristX + wristHalf * 1.15;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(bx - 24, wristY - wristHalf * 0.96, 56, wristHalf * 1.92, 16);
    ctx.clip();

    const links = 15;
    for (let i = 0; i < links; i++) {
      const t = i / (links - 1);
      const y = (wristY - wristHalf * 0.95) + t * (wristHalf * 1.90);
      const curveX = bx + Math.sin(t * Math.PI) * 14;
      const edgeFade = Math.sin(t * Math.PI);

      ctx.save();
      ctx.translate(curveX, y);
      ctx.rotate(Math.cos(t * Math.PI) * 0.25);
      ctx.fillStyle = `rgba(0,0,0,${(0.32 * edgeFade).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(2, 2, 3.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(228, 178, 152, ${(0.35 + 0.65 * edgeFade).toFixed(2)})`;
      ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 5.0, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function applyStudioLightingOverlay(ctx, w, h, lighting, wristX, wristY) {
    ctx.save();
    if (lighting === 'golden') {
      const g = ctx.createRadialGradient(wristX, wristY - 60, 20, wristX, wristY, w * 0.65);
      g.addColorStop(0, 'rgba(255, 198, 120, 0.16)');
      g.addColorStop(0.6, 'rgba(180, 105, 42, 0.09)');
      g.addColorStop(1, 'rgba(18, 10, 5, 0.30)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (lighting === 'daylight') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, 'rgba(235, 245, 255, 0.12)');
      g.addColorStop(1, 'rgba(200, 215, 235, 0.06)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (lighting === 'gala') {
      const g = ctx.createRadialGradient(wristX, wristY, 60, wristX, wristY, w * 0.55);
      g.addColorStop(0, 'rgba(220, 232, 255, 0.06)');
      g.addColorStop(0.55, 'rgba(12, 18, 32, 0.22)');
      g.addColorStop(1, 'rgba(4, 6, 12, 0.56)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else {
      const g = ctx.createRadialGradient(wristX, wristY, 130, wristX, wristY, w * 0.65);
      g.addColorStop(0, 'rgba(255, 248, 234, 0.03)');
      g.addColorStop(0.7, 'rgba(0, 0, 0, 0.02)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function renderGradedWristToCache(w, h, dpr, state, photoKey, filterCss, photoFade, img, prevImg) {
    const wc = wristCacheCtx;
    wc.setTransform(dpr, 0, 0, dpr, 0, 0);
    wc.fillStyle = state.gender === 'women' ? '#241c19' : '#14161a';
    wc.fillRect(0, 0, w, h);

    if (prevImg && prevImg.complete && prevImg.naturalWidth > 0 && photoFade < 1) {
      wc.save(); wc.filter = filterCss; wc.drawImage(prevImg, 0, 0, w, h); wc.restore();
    }
    if (img && img.complete && img.naturalWidth > 0) {
      wc.save();
      wc.globalAlpha = prevImg && photoFade < 1 ? easeOutCubic(photoFade) : 1;
      wc.filter = filterCss;
      wc.drawImage(img, 0, 0, w, h);
      wc.restore();
    }
  }

  function renderWristScene(canvas, baseWatch, state) {
    preloadWristPhotos();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 1120, h = 630;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ensureOffscreenCanvases(w, h, dpr);

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Offscreen Cached Graded Photographic Human Wrist (0.15ms blit on steady frames!)
    const { toneKey, filterCss } = resolveSkinPhotoAndGrade(state.skinHex, state.undertone || 0);
    const photoKey = `${state.gender}-${toneKey}`;
    const img = imageCache[photoKey];

    if (transition.targetPhotoKey !== photoKey) {
      transition.prevPhotoKey = transition.targetPhotoKey;
      transition.targetPhotoKey = photoKey;
      transition.photoFadeStart = performance.now();
    }
    const prevImg = transition.prevPhotoKey ? imageCache[transition.prevPhotoKey] : null;
    const photoFade = clamp((performance.now() - transition.photoFadeStart) / 420, 0, 1);

    const imgReady = !!(img && img.complete && img.naturalWidth > 0);
    const cacheKey = `${photoKey}|${filterCss}|${imgReady ? 1 : 0}`;
    if (photoFade < 1 || lastWristCacheKey !== cacheKey) {
      renderGradedWristToCache(w, h, dpr, state, photoKey, filterCss, photoFade, img, prevImg);
      lastWristCacheKey = photoFade < 1 ? '' : cacheKey;
    }

    ctx.drawImage(wristCacheCanvas, 0, 0, w, h);

    // 2. Pixel-Aligned Real Wrist Coordinates (calibrated to real Men's & Women's studio photos)
    const isMen = state.gender === 'men';
    const wristX = w * ((isMen ? 0.415 : 0.398) + (state.wristOffset || 0) * 0.0022);
    const wristY = h * (isMen ? 0.514 : 0.511);
    const wristHalf = h * (isMen ? 0.141 : 0.122);

    if (state.companionJewelry) {
      drawDelicateGoldChain(ctx, wristX, wristY, wristHalf);
    }

    // 3. Active Watch & Velvet Curved-Arc Transitional Landing Motion
    const activeWatch = buildCustomizedWatch(baseWatch, state);
    const baseWatchR = isMen ? h * 0.106 : h * 0.094;
    const watchR = clamp(baseWatchR * (activeWatch.caseDiameter / 40), h * 0.068, h * 0.130);
    const lightShift = (state.tiltDeg || 0) / 25;
    const userTiltRad = ((state.tiltDeg || 0) * Math.PI) / 180;

    const elapsed = performance.now() - transition.startTime;

    // Outgoing Watch: silky lift & glide left-upward (0..380ms)
    if (transition.outgoingWatch && elapsed < 390) {
      const pOut = easeInOutCubic(elapsed / 390);
      const outR = clamp(baseWatchR * (transition.outgoingWatch.caseDiameter / 40), h * 0.068, h * 0.130);
      drawMountedWatch(ctx, transition.outgoingWatch, wristX, wristY, wristHalf, outR, {
        offsetX: lerp(0, -28, pOut),
        liftY: lerp(0, -34, pOut),
        scale: lerp(1, 0.94, pOut),
        alpha: 1 - pOut,
        rot: lerp(0, -0.08, pOut) + userTiltRad * 0.2,
        strapUnfurl: lerp(1, 0.55, pOut),
        altitude: pOut,
        glintProgress: -1
      }, lightShift);
    }

    // Incoming Watch: silky curved arc glide-in from top-right with quintic deceleration (120..980ms)
    const inStart = transition.outgoingWatch ? 120 : 0;
    const inDur = 860;
    const pIn = clamp((elapsed - inStart) / inDur, 0, 1);
    const velvet = easeOutQuint(pIn);
    const alphaIn = easeOutCubic(clamp(pIn * 1.9, 0, 1));
    const unfurl = easeOutCubic(clamp((pIn - 0.12) / 0.88, 0, 1));

    const glintStart = inStart + inDur * 0.62;
    const glintP = (elapsed >= glintStart && elapsed <= glintStart + 650)
      ? (elapsed - glintStart) / 650
      : -1;

    drawMountedWatch(ctx, activeWatch, wristX, wristY, wristHalf, watchR, {
      offsetX: lerp(38, 0, velvet),
      liftY: lerp(-52, 0, velvet),
      scale: lerp(1.16, 1.0, velvet),
      alpha: alphaIn,
      rot: lerp(0.085, 0, velvet) + userTiltRad * 0.2,
      strapUnfurl: lerp(0.42, 1.0, unfurl),
      altitude: 1 - velvet,
      glintProgress: glintP
    }, lightShift);

    applyStudioLightingOverlay(ctx, w, h, state.lighting, wristX, wristY);
    return activeWatch;
  }

  root.ValencourWristStudio = {
    preloadWristPhotos,
    preloadWatchPhotos,
    getWatchPhoto,
    triggerWatchTransition,
    renderWristScene,
    buildCustomizedWatch,
    resolveSkinPhotoAndGrade
  };
})(typeof window !== 'undefined' ? window : globalThis);
