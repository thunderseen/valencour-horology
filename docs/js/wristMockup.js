/**
 * MAISON VALENCOUR — Photorealistic Wrist Try-On & Transitional Motion Engine
 * Composites high-DPI 3D-shaded luxury watches directly onto real studio-lit
 * human wrist photographs (Men's & Women's across Fair, Tan & Deep real skin
 * photography + smooth tone grading), with physics-driven transitional
 * lift-off, drop-in landing, dynamic contact shadow tightening, wrist-contour
 * strap wrapping, and sapphire crystal light-sweep reflections.
 */
(function (root) {
  'use strict';

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // Smooth spring-like deceleration for luxury mechanical landing
  function easeOutCubic(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }
  function easeInCubic(t) { return Math.pow(clamp(t, 0, 1), 3); }
  function easeOutBackSoft(t) {
    const c1 = 1.15;
    const c3 = c1 + 1;
    const x = clamp(t, 0, 1);
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  // Real studio wrist photograph registry (pixel-aligned 1408x792 bare wrists)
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

  /**
   * Maps any selected body/skin hex color to the closest real photographic
   * skin base (fair, tan, deep) plus subtle photographic luminance/warmth grade.
   */
  function resolveSkinPhotoAndGrade(skinHex, undertone = 0) {
    const hex = (skinHex || '#be8963').replace('#', '');
    const full = hex.length === 3 ? hex.split('').map(c => c + c).join('') : hex;
    const n = parseInt(full, 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    let toneKey = 'tan';
    let targetLum = 152;
    if (lum >= 186) { toneKey = 'fair'; targetLum = 205; }
    else if (lum <= 112) { toneKey = 'deep'; targetLum = 84; }

    // Fine-grained photographic brightness/warmth adjustment around the real photo base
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
    if (m.metalKey !== 'keep' && m.metalKey !== baseWatch.metalKey) {
      delta += (cat.METAL_PALETTES[m.metalKey]?.delta || 0);
    }
    if (dialObj && dialObj.id !== 'keep') delta += dialObj.delta;
    if (bezelObj && bezelObj.id !== 'keep') delta += bezelObj.delta;
    if (strapObj && strapObj.id !== 'keep') delta += strapObj.delta;

    custom._bespokePrice = baseWatch.price + delta;
    custom._bespokeDelta = delta;
    return custom;
  }

  // --- TRANSITIONAL MOTION CONTROLLER ---
  const transition = {
    outgoingWatch: null,
    activeWatchId: null,
    startTime: 0,
    durationMs: 920,
    glintDurationMs: 1350,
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
   * Draws a watch strapped realistically onto the photographic wrist with:
   *  - Curved wrist-edge clipping so strap wraps tightly around the real forearm
   *  - Realistic high-to-contact dynamic cast shadow onto the human skin
   *  - 3D lift/scale/tilt during transitional drop-in landing
   *  - Post-landing sapphire crystal light-sweep glint
   */
  function drawMountedWatch(ctx, watch, wristX, wristY, wristHalf, watchR, anim, lightShift) {
    const {
      liftY = 0,
      scale = 1,
      alpha = 1,
      rot = 0,
      shadowSpread = 1,
      glintProgress = -1
    } = anim;

    if (alpha <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);

    // 1. Dynamic Real Skin Contact Shadow (tightens & darkens as watch lands on skin!)
    ctx.save();
    const shBlur = lerp(11, 28, clamp(shadowSpread - 1, 0, 1));
    const shOffX = lerp(7, 16, clamp(shadowSpread - 1, 0, 1));
    const shOffY = lerp(10, 26, clamp(shadowSpread - 1, 0, 1));
    const shAlpha = lerp(0.56, 0.22, clamp(shadowSpread - 1, 0, 1)) * alpha;

    // Strap shadow hugging wrist vertically
    ctx.fillStyle = `rgba(0, 0, 0, ${(shAlpha * 0.85).toFixed(3)})`;
    ctx.filter = `blur(${Math.round(shBlur * 0.7)}px)`;
    ctx.beginPath();
    ctx.roundRect(
      wristX - watchR * 0.62 * scale + shOffX * 0.5,
      wristY - wristHalf * 0.96,
      watchR * 1.24 * scale,
      wristHalf * 1.92,
      16
    );
    ctx.fill();

    // Case contact shadow directly under watch head
    ctx.fillStyle = `rgba(0, 0, 0, ${shAlpha.toFixed(3)})`;
    ctx.filter = `blur(${Math.round(shBlur)}px)`;
    ctx.beginPath();
    ctx.ellipse(
      wristX + shOffX,
      wristY + shOffY + liftY * 0.25,
      watchR * 1.05 * scale,
      Math.min(wristHalf * 1.02, watchR * 1.04 * scale),
      0, 0, Math.PI * 2
    );
    ctx.fill();
    ctx.restore();

    // 2. Curved Strap Wrap Layer (clipped strictly to top & bottom boundaries of the real wrist!)
    ctx.save();
    const wrapTop = wristY - wristHalf * 1.03;
    const wrapBot = wristY + wristHalf * 1.03;
    ctx.beginPath();
    // Rounded pill mask matching the cylindrical real wrist edges so strap wraps around skin naturally!
    ctx.roundRect(wristX - watchR * 1.5, wrapTop, watchR * 3.0, wrapBot - wrapTop, 28);
    ctx.clip();

    ctx.translate(wristX, wristY + liftY);
    ctx.scale(scale, scale);
    ctx.rotate(rot);

    // Draw watch head + strap wrapping cleanly to the real wrist borders
    const exactStrapLen = Math.max(22, (wristHalf * 1.05) / scale - watchR * 0.82);
    root.ValencourRenderer.drawWatch(ctx, watch, 0, 0, watchR, {
      strapLength: exactStrapLen,
      taperFactor: 0.96,
      wristFade: true,
      lightShift,
      timeSec: performance.now() / 1000
    });
    ctx.restore();

    // 3. Re-draw Watch Head cleanly OVER the clip boundary in case large case diameter (44–46mm) slightly overlaps wrist silhouette!
    ctx.save();
    ctx.translate(wristX, wristY + liftY);
    ctx.scale(scale, scale);
    ctx.rotate(rot);
    root.ValencourRenderer.drawWatch(ctx, watch, 0, 0, watchR, {
      skipStrap: true,
      lightShift,
      timeSec: performance.now() / 1000
    });

    // 4. Cylindrical Wrist-Edge Wrap Shadow Overlay on top/bottom strap curves
    if (liftY > -6) {
      const wrapShadeTop = ctx.createLinearGradient(0, -wristHalf, 0, -wristHalf + 26);
      wrapShadeTop.addColorStop(0, 'rgba(0,0,0,0.48)');
      wrapShadeTop.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wrapShadeTop;
      ctx.fillRect(-watchR * 0.72, -wristHalf, watchR * 1.44, 26);

      const wrapShadeBot = ctx.createLinearGradient(0, wristHalf - 26, 0, wristHalf);
      wrapShadeBot.addColorStop(0, 'rgba(0,0,0,0)');
      wrapShadeBot.addColorStop(1, 'rgba(0,0,0,0.52)');
      ctx.fillStyle = wrapShadeBot;
      ctx.fillRect(-watchR * 0.72, wristHalf - 26, watchR * 1.44, 26);
    }

    // 5. Post-Landing Sapphire Crystal Light Sweep Glint!
    if (glintProgress >= 0 && glintProgress <= 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, watchR * 0.94, 0, Math.PI * 2);
      ctx.clip();
      const sweepX = lerp(-watchR * 2.2, watchR * 2.2, glintProgress);
      ctx.rotate(-0.55);
      const glintG = ctx.createLinearGradient(sweepX - watchR * 0.45, 0, sweepX + watchR * 0.45, 0);
      glintG.addColorStop(0, 'rgba(255,255,255,0)');
      glintG.addColorStop(0.5, 'rgba(255,250,235,0.46)');
      glintG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glintG;
      ctx.fillRect(-watchR * 1.6, -watchR * 1.6, watchR * 3.2, watchR * 3.2);
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  function drawCompanionTennisBracelet(ctx, wristX, wristY, wristHalf, gender) {
    const bx = wristX + wristHalf * 1.12;
    ctx.save();
    // Soft shadow onto real skin
    ctx.strokeStyle = 'rgba(0,0,0,0.38)';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(bx + 3, wristY - wristHalf * 0.94);
    ctx.quadraticCurveTo(bx + 15, wristY, bx + 3, wristY + wristHalf * 0.94);
    ctx.stroke();

    // 18k Rose Gold & VVS1 Diamond Tennis Bracelet
    ctx.strokeStyle = gender === 'women' ? '#e7baa2' : '#d8b664';
    ctx.lineWidth = 5.8;
    ctx.beginPath();
    ctx.moveTo(bx, wristY - wristHalf * 0.94);
    ctx.quadraticCurveTo(bx + 12, wristY, bx, wristY + wristHalf * 0.94);
    ctx.stroke();

    const stones = 13;
    for (let i = 1; i < stones; i++) {
      const t = i / stones;
      const y = (wristY - wristHalf * 0.92) + t * (wristHalf * 1.84);
      const cx = bx + Math.sin(t * Math.PI) * 6;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, y, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function applyStudioLightingOverlay(ctx, w, h, lighting, wristX, wristY) {
    ctx.save();
    if (lighting === 'golden') {
      const g = ctx.createRadialGradient(wristX, wristY - 60, 20, wristX, wristY, w * 0.65);
      g.addColorStop(0, 'rgba(255, 198, 120, 0.20)');
      g.addColorStop(0.6, 'rgba(180, 105, 42, 0.12)');
      g.addColorStop(1, 'rgba(18, 10, 5, 0.36)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (lighting === 'daylight') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, 'rgba(235, 245, 255, 0.14)');
      g.addColorStop(1, 'rgba(200, 215, 235, 0.08)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (lighting === 'gala') {
      const g = ctx.createRadialGradient(wristX, wristY, 60, wristX, wristY, w * 0.55);
      g.addColorStop(0, 'rgba(220, 232, 255, 0.08)');
      g.addColorStop(0.55, 'rgba(12, 18, 32, 0.25)');
      g.addColorStop(1, 'rgba(4, 6, 12, 0.62)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else {
      // Subtle luxury studio spotlight vignette focusing eyes straight onto wrist & timepiece
      const g = ctx.createRadialGradient(wristX, wristY, 120, wristX, wristY, w * 0.64);
      g.addColorStop(0, 'rgba(255, 248, 234, 0.05)');
      g.addColorStop(0.7, 'rgba(0, 0, 0, 0.04)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0.36)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  /**
   * Main 60fps Photorealistic Wrist + Transitional Watch Scene Renderer
   */
  function renderWristScene(canvas, baseWatch, state) {
    preloadWristPhotos();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 1120;
    const h = 630; // Exact 16:9 matching our 1408x792 studio wrist photographs
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Draw Real Photographic Human Wrist with Seamless Tone Crossfade & Grade
    const { toneKey, filterCss } = resolveSkinPhotoAndGrade(state.skinHex, state.undertone || 0);
    const photoKey = `${state.gender}-${toneKey}`;
    const img = imageCache[photoKey];

    if (transition.targetPhotoKey !== photoKey) {
      transition.prevPhotoKey = transition.targetPhotoKey;
      transition.targetPhotoKey = photoKey;
      transition.photoFadeStart = performance.now();
    }
    const prevImg = transition.prevPhotoKey ? imageCache[transition.prevPhotoKey] : null;
    const photoFade = clamp((performance.now() - transition.photoFadeStart) / 360, 0, 1);

    ctx.fillStyle = state.gender === 'women' ? '#241c19' : '#14161a';
    ctx.fillRect(0, 0, w, h);

    if (prevImg && prevImg.complete && prevImg.naturalWidth > 0 && photoFade < 1) {
      ctx.save();
      ctx.filter = filterCss;
      ctx.drawImage(prevImg, 0, 0, w, h);
      ctx.restore();
    }

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = prevImg && photoFade < 1 ? easeOutCubic(photoFade) : 1;
      ctx.filter = filterCss;
      ctx.drawImage(img, 0, 0, w, h);
      ctx.restore();
    } else {
      ctx.fillStyle = '#1b1d22';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(220,195,140,0.6)';
      ctx.font = '600 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Loading Studio Wrist Photography...', w / 2, h / 2);
    }

    // 2. Exact Pixel-Aligned Real Wrist Geometry Coordinates
    const isMen = state.gender === 'men';
    const wristOffsetPct = (state.wristOffset || 0) * 0.0022;
    const wristX = w * (0.415 + wristOffsetPct);
    const wristY = h * 0.514;
    const wristHalf = h * (isMen ? 0.142 : 0.122);

    // Optional Companion Diamond Tennis Bracelet (Women's)
    if (state.companionJewelry) {
      drawCompanionTennisBracelet(ctx, wristX, wristY, wristHalf, state.gender);
    }

    // 3. Build Active Customized Watch & Compute Proportional Millimeter Scale
    const activeWatch = buildCustomizedWatch(baseWatch, state);
    const watchScaleFactor = (activeWatch.caseDiameter / 40);
    const baseWatchR = isMen ? h * 0.104 : h * 0.092;
    const watchR = clamp(baseWatchR * watchScaleFactor, h * 0.068, h * 0.128);
    const lightShift = (state.tiltDeg || 0) / 25;
    const userTiltRad = ((state.tiltDeg || 0) * Math.PI) / 180;

    // 4. Physics-Driven Transitional Lift-Off & Drop-In Landing Motion!
    const now = performance.now();
    const elapsed = now - transition.startTime;

    // Outgoing watch lifts gracefully upward & fades out during first 280ms
    if (transition.outgoingWatch && elapsed < 300) {
      const pOut = easeInCubic(elapsed / 300);
      const outR = clamp(baseWatchR * (transition.outgoingWatch.caseDiameter / 40), h * 0.068, h * 0.128);
      drawMountedWatch(ctx, transition.outgoingWatch, wristX, wristY, wristHalf, outR, {
        liftY: lerp(0, -56, pOut),
        scale: lerp(1, 1.16, pOut),
        alpha: 1 - pOut,
        rot: lerp(0, -0.07, pOut) + userTiltRad * 0.2,
        shadowSpread: lerp(1, 2.0, pOut),
        glintProgress: -1
      }, lightShift);
    }

    // Incoming watch glides smoothly down onto the real wrist & settles!
    const dropStart = transition.outgoingWatch ? 140 : 0;
    const dropDur = 680;
    const pIn = clamp((elapsed - dropStart) / dropDur, 0, 1);
    const easedDrop = easeOutBackSoft(pIn);
    const alphaIn = easeOutCubic(clamp(pIn * 1.6, 0, 1));

    // Sapphire glint sweeps across crystal right as watch locks onto wrist!
    const glintStart = dropStart + dropDur * 0.72;
    const glintP = (elapsed >= glintStart && elapsed <= glintStart + 580)
      ? easeOutCubic((elapsed - glintStart) / 580)
      : -1;

    drawMountedWatch(ctx, activeWatch, wristX, wristY, wristHalf, watchR, {
      liftY: lerp(-78, 0, easedDrop),
      scale: lerp(1.24, 1.0, easeOutCubic(pIn)),
      alpha: alphaIn,
      rot: lerp(0.08, 0, easeOutCubic(pIn)) + userTiltRad * 0.2,
      shadowSpread: lerp(2.1, 1.0, easeOutCubic(pIn)),
      glintProgress: glintP
    }, lightShift);

    // 5. Studio Lighting Atmosphere Overlay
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
