/**
 * MAISON VALENCOUR — Photorealistic Wrist Try-On & Velvet Transitional Motion Engine (v3)
 *  - ZERO rectangular overlay artifacts or blocky boxes on human skin
 *  - Ultra-smooth 1.05s curved-arc Haute Horlogerie watch transition:
 *      Outgoing watch lifts & glides smoothly left-upward while shadow dissolves;
 *      Incoming watch arcs smoothly down from top-right with quintic velvet deceleration,
 *      straps smoothly unfurl around the real wrist contour, contact shadow tightens
 *      naturally onto skin, and dual-angle sapphire crystal shimmer sweeps across the dial!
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
  let imagesPreloaded = false;

  function preloadWristPhotos() {
    if (imagesPreloaded) return;
    imagesPreloaded = true;
    PHOTO_KEYS.forEach(key => {
      const [gender, tone] = key.split('-');
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = `./images/${gender}-wrist-${tone}.jpg`;
      imageCache[key] = img;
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
        : baseWatch.strapColor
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
   * Draws a watch seamlessly mounted onto the real human wrist photo.
   * ZERO dark overlay boxes on skin — soft organic contact shadow only beneath case & strap!
   */
  function drawMountedWatch(ctx, watch, wristX, wristY, wristHalf, watchR, anim, lightShift) {
    const {
      offsetX = 0,
      liftY = 0,
      scale = 1,
      alpha = 1,
      rot = 0,
      strapUnfurl = 1,
      altitude = 0, // 0 = seated cleanly on skin, 1 = lifted in air
      glintProgress = -1
    } = anim;

    if (alpha <= 0.01) return;

    const wx = wristX + offsetX;
    const wy = wristY + liftY;

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);

    // 1. Organic Real-Skin Contact Shadow (tight, elliptical, strictly beneath watch & strap — ZERO blocky borders!)
    ctx.save();
    const shBlur = lerp(10, 26, altitude);
    const shOffX = lerp(5, 14, altitude);
    const shOffY = lerp(8, 22, altitude);
    const shAlpha = lerp(0.50, 0.16, altitude) * alpha;

    // Subtle soft elliptical shadow under watch case directly onto skin
    ctx.fillStyle = `rgba(0, 0, 0, ${shAlpha.toFixed(3)})`;
    ctx.filter = `blur(${Math.round(shBlur)}px)`;
    ctx.beginPath();
    ctx.ellipse(
      wx + shOffX,
      wristY + shOffY + liftY * 0.25,
      watchR * 0.98 * scale,
      Math.min(wristHalf * 0.96, watchR * 0.98 * scale),
      0, 0, Math.PI * 2
    );
    ctx.fill();

    // Narrow soft shadow strictly beneath strap width (matches real strap width 0.56*R, never wider!)
    if (strapUnfurl > 0.2) {
      ctx.fillStyle = `rgba(0, 0, 0, ${(shAlpha * 0.62).toFixed(3)})`;
      ctx.filter = `blur(${Math.round(shBlur * 0.65)}px)`;
      const strHalfH = wristHalf * 0.94 * strapUnfurl;
      ctx.beginPath();
      ctx.ellipse(wx + shOffX * 0.45, wristY + 3, watchR * 0.56 * scale, strHalfH, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Curved Strap Wrap Layer (strictly clipped to real wrist top & bottom edges!)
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

    // 3. Watch Head cleanly on top (for larger cases 42-46mm so bezel never clips)
    ctx.save();
    ctx.translate(wx, wy);
    ctx.scale(scale, scale);
    ctx.rotate(rot);
    root.ValencourRenderer.drawWatch(ctx, watch, 0, 0, watchR, {
      skipStrap: true,
      lightShift,
      timeSec: performance.now() / 1000
    });

    // 4. Dual-Angle Sapphire Crystal & Bezel Landing Shimmer!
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
   * Optional delicate curved 18k Rose-Gold Chain Bracelet (OFF by default — organic curved links when user enables it!)
   */
  function drawDelicateGoldChain(ctx, wristX, wristY, wristHalf) {
    const bx = wristX + wristHalf * 1.15;
    ctx.save();
    // Clip cleanly to real wrist contour
    ctx.beginPath();
    ctx.roundRect(bx - 24, wristY - wristHalf * 0.96, 56, wristHalf * 1.92, 16);
    ctx.clip();

    const links = 15;
    for (let i = 0; i < links; i++) {
      const t = i / (links - 1);
      const y = (wristY - wristHalf * 0.95) + t * (wristHalf * 1.90);
      const curveX = bx + Math.sin(t * Math.PI) * 14;
      const edgeFade = Math.sin(t * Math.PI); // darkens naturally at top & bottom wrist wrap

      ctx.save();
      ctx.translate(curveX, y);
      ctx.rotate(Math.cos(t * Math.PI) * 0.25);
      // Soft skin shadow under link
      ctx.fillStyle = `rgba(0,0,0,${(0.32 * edgeFade).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(2, 2, 3.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();
      // Delicate rose gold oval link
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
      g.addColorStop(0, 'rgba(255, 198, 120, 0.18)');
      g.addColorStop(0.6, 'rgba(180, 105, 42, 0.10)');
      g.addColorStop(1, 'rgba(18, 10, 5, 0.34)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (lighting === 'daylight') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, 'rgba(235, 245, 255, 0.13)');
      g.addColorStop(1, 'rgba(200, 215, 235, 0.07)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (lighting === 'gala') {
      const g = ctx.createRadialGradient(wristX, wristY, 60, wristX, wristY, w * 0.55);
      g.addColorStop(0, 'rgba(220, 232, 255, 0.07)');
      g.addColorStop(0.55, 'rgba(12, 18, 32, 0.24)');
      g.addColorStop(1, 'rgba(4, 6, 12, 0.60)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else {
      const g = ctx.createRadialGradient(wristX, wristY, 130, wristX, wristY, w * 0.65);
      g.addColorStop(0, 'rgba(255, 248, 234, 0.04)');
      g.addColorStop(0.7, 'rgba(0, 0, 0, 0.03)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0.34)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  function renderWristScene(canvas, baseWatch, state) {
    preloadWristPhotos();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 1120, h = 630;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Real Photographic Human Wrist with Smooth Tone & Gender Crossfade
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

    ctx.fillStyle = state.gender === 'women' ? '#241c19' : '#14161a';
    ctx.fillRect(0, 0, w, h);

    if (prevImg && prevImg.complete && prevImg.naturalWidth > 0 && photoFade < 1) {
      ctx.save(); ctx.filter = filterCss; ctx.drawImage(prevImg, 0, 0, w, h); ctx.restore();
    }
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = prevImg && photoFade < 1 ? easeOutCubic(photoFade) : 1;
      ctx.filter = filterCss;
      ctx.drawImage(img, 0, 0, w, h);
      ctx.restore();
    }

    // 2. Pixel-Aligned Real Wrist Coordinates (calibrated to exact real Men's & Women's studio photos)
    const isMen = state.gender === 'men';
    const wristX = w * ((isMen ? 0.415 : 0.398) + (state.wristOffset || 0) * 0.0022);
    const wristY = h * (isMen ? 0.514 : 0.511);
    const wristHalf = h * (isMen ? 0.141 : 0.122);

    if (state.companionJewelry) {
      drawDelicateGoldChain(ctx, wristX, wristY, wristHalf);
    }

    // 3. Active Watch & Velvet Curved-Arc Transitional Landing Motion
    const activeWatch = buildCustomizedWatch(baseWatch, state);
    const baseWatchR = isMen ? h * 0.104 : h * 0.092;
    const watchR = clamp(baseWatchR * (activeWatch.caseDiameter / 40), h * 0.068, h * 0.128);
    const lightShift = (state.tiltDeg || 0) / 25;
    const userTiltRad = ((state.tiltDeg || 0) * Math.PI) / 180;

    const elapsed = performance.now() - transition.startTime;

    // Outgoing Watch: silky float up-and-left & fade out (0..380ms)
    if (transition.outgoingWatch && elapsed < 390) {
      const pOut = easeInOutCubic(elapsed / 390);
      const outR = clamp(baseWatchR * (transition.outgoingWatch.caseDiameter / 40), h * 0.068, h * 0.128);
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

    // Incoming Watch: silky curved arc glide-in from top-right with velvet quintic deceleration (120..980ms)
    const inStart = transition.outgoingWatch ? 130 : 0;
    const inDur = 860;
    const pIn = clamp((elapsed - inStart) / inDur, 0, 1);
    const velvet = easeOutQuint(pIn);
    const alphaIn = easeOutCubic(clamp(pIn * 1.9, 0, 1));
    const unfurl = easeOutCubic(clamp((pIn - 0.12) / 0.88, 0, 1));

    // Dual-angle sapphire shimmer sweeps across dial right as watch locks onto wrist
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
    triggerWatchTransition,
    renderWristScene,
    buildCustomizedWatch,
    resolveSkinPhotoAndGrade
  };
})(typeof window !== 'undefined' ? window : globalThis);
