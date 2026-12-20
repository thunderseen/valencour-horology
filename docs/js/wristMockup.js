/**
 * MAISON VALENCOUR — Interactive Anatomical Wrist Mockup & Bespoke Studio
 * Renders realistic male & female wrists with customizable body/skin tone
 * (8 curated tones + any custom color picker + undertone), wrist girth,
 * watch diameter scale, sleeves/cuffs, companion jewelry, lighting moods,
 * and live full watch customization (metal, dial, bezel, strap, time).
 */
(function (root) {
  'use strict';

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function hexToRgb(hex) {
    const clean = (hex || '#c99774').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
    const n = parseInt(full, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbStr(r, g, b, a = 1) {
    const rr = clamp(Math.round(r), 0, 255);
    const gg = clamp(Math.round(g), 0, 255);
    const bb = clamp(Math.round(b), 0, 255);
    return a < 1 ? `rgba(${rr},${gg},${bb},${a})` : `rgb(${rr},${gg},${bb})`;
  }

  /**
   * Computes photorealistic subsurface-scattering skin shading stops
   * from any user-selected body color hex + undertone warmth shift.
   */
  function computeSkinPalette(hex, undertone = 0, lightPreset = 'boutique') {
    const base = hexToRgb(hex);
    // Apply subtle undertone (-20 cool rose -> +20 warm golden)
    const r = clamp(base.r + undertone * 0.55, 18, 252);
    const g = clamp(base.g + undertone * 0.35, 14, 245);
    const b = clamp(base.b - undertone * 0.65, 12, 238);

    const warmBoost = lightPreset === 'golden' ? 16 : lightPreset === 'gala' ? -6 : 4;
    const coolBoost = lightPreset === 'daylight' ? 10 : lightPreset === 'gala' ? 12 : 0;

    return {
      rimLight:   rgbStr(r + 48 + warmBoost, g + 42 + warmBoost * 0.5, b + 36 + coolBoost),
      highlight:  rgbStr(r + 28 + warmBoost * 0.7, g + 22 + warmBoost * 0.3, b + 16 + coolBoost * 0.5),
      midtone:    rgbStr(r, g, b),
      subsurface: rgbStr(r * 0.84 + 14, g * 0.72 + 2, b * 0.65),
      shadow:     rgbStr(r * 0.56, g * 0.48, b * 0.46),
      deepShadow: rgbStr(r * 0.36, g * 0.30, b * 0.30),
      veinTint:   rgbStr(r * 0.66, g * 0.68, b * 0.76, 0.14),
      hairCol:    rgbStr(r * 0.32, g * 0.24, b * 0.19, 0.32)
    };
  }

  function drawBackdrop(ctx, w, h, lighting, gender) {
    const g = ctx.createRadialGradient(w * 0.52, h * 0.46, 20, w * 0.52, h * 0.5, w * 0.72);
    if (lighting === 'golden') {
      g.addColorStop(0, '#3e2d20');
      g.addColorStop(0.55, '#221812');
      g.addColorStop(1, '#100b08');
    } else if (lighting === 'daylight') {
      g.addColorStop(0, gender === 'women' ? '#f5ede4' : '#e6e3dd');
      g.addColorStop(0.65, gender === 'women' ? '#e5d7c9' : '#cbc7bf');
      g.addColorStop(1, gender === 'women' ? '#d0bfb0' : '#a9a59d');
    } else if (lighting === 'gala') {
      g.addColorStop(0, '#1a2232');
      g.addColorStop(0.58, '#0c1018');
      g.addColorStop(1, '#05070b');
    } else {
      // Geneva Boutique Studio
      g.addColorStop(0, gender === 'women' ? '#2c221f' : '#1e2129');
      g.addColorStop(0.6, gender === 'women' ? '#191311' : '#111319');
      g.addColorStop(1, '#090a0d');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal studio softbox reflection
    const beam = ctx.createLinearGradient(0, 0, w * 0.8, h * 0.85);
    beam.addColorStop(0, lighting === 'golden' ? 'rgba(255,214,155,0.14)' : 'rgba(255,255,255,0.06)');
    beam.addColorStop(0.45, 'rgba(255,255,255,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, w, h);

    // Subtle boutique floor shadow plane
    const shadow = ctx.createRadialGradient(w * 0.52, h * 0.79, 25, w * 0.52, h * 0.81, w * 0.44);
    shadow.addColorStop(0, 'rgba(0,0,0,0.44)');
    shadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadow;
    ctx.fillRect(0, h * 0.5, w, h * 0.5);
  }

  /**
   * Builds anatomical forearm + wrist + back-of-hand silhouette path.
   * Men's anatomy: broader muscular forearm taper, firmer wrist bone, broader metacarpals.
   * Women's anatomy: slender delicate forearm, graceful curved wrist, slim elongated hand.
   */
  function traceArmPath(ctx, w, h, gender, wristScale) {
    const cy = h * 0.52;
    const isMen = gender === 'men';
    const wristHalf = (isMen ? 86 : 66) * wristScale;
    const forearmHalf = wristHalf * (isMen ? 1.28 : 1.24);
    const handHalf = wristHalf * (isMen ? 1.12 : 1.04);

    const wristX = w * 0.50;
    const handStartX = w * 0.64;
    const handEndX = w * 0.89;

    ctx.beginPath();
    // Top contour: Forearm -> Wrist -> Back of Hand -> Knuckles -> Index/Middle Fingers
    ctx.moveTo(-10, cy - forearmHalf);
    ctx.bezierCurveTo(
      w * 0.16, cy - forearmHalf * 0.96,
      w * 0.34, cy - wristHalf * 1.04,
      wristX, cy - wristHalf
    );
    // Subtle ulnar wrist contour into back of hand
    ctx.bezierCurveTo(
      w * 0.57, cy - wristHalf * 0.96,
      handStartX, cy - handHalf * 0.92,
      w * 0.74, cy - handHalf * 0.84
    );
    // Fingers taper softly off right edge
    ctx.bezierCurveTo(
      w * 0.82, cy - handHalf * 0.78,
      handEndX, cy - handHalf * 0.56,
      w + 14, cy - handHalf * 0.42
    );

    // Right edge closure (off-canvas natural continuation of relaxed fingers)
    ctx.lineTo(w + 14, cy + handHalf * 0.48);

    // Bottom contour: Thumb prominence & palm heel -> Wrist -> Underside of Forearm
    ctx.bezierCurveTo(
      w * 0.88, cy + handHalf * 0.62,
      w * 0.78, cy + handHalf * 1.05,
      w * 0.67, cy + handHalf * 0.96
    );
    // Thenar (thumb base) gentle curve back to wrist
    ctx.bezierCurveTo(
      w * 0.60, cy + wristHalf * 1.08,
      w * 0.55, cy + wristHalf * 1.02,
      wristX, cy + wristHalf
    );
    // Muscular forearm underside
    ctx.bezierCurveTo(
      w * 0.34, cy + wristHalf * 1.06,
      w * 0.18, cy + forearmHalf * 1.04,
      -10, cy + forearmHalf * 1.02
    );
    ctx.closePath();

    return { cy, wristX, wristHalf, forearmHalf, handHalf };
  }

  function drawArmAndSkin(ctx, w, h, state) {
    const skin = computeSkinPalette(state.skinHex, state.undertone, state.lighting);
    const wristScale = state.gender === 'men'
      ? 0.84 + ((state.wristSizeCm - 15) / 6) * 0.34
      : 0.84 + ((state.wristSizeCm - 13) / 5) * 0.34;

    ctx.save();
    // Soft shadow under the arm
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.48)';
    ctx.shadowBlur = 38;
    ctx.shadowOffsetY = 26;
    const geom = traceArmPath(ctx, w, h, state.gender, wristScale);
    ctx.fillStyle = skin.midtone;
    ctx.fill();
    ctx.restore();

    // Clip to arm silhouette for realistic cylindrical skin shading
    traceArmPath(ctx, w, h, state.gender, wristScale);
    ctx.clip();

    const { cy, wristX, wristHalf, forearmHalf } = geom;

    // 1. Primary vertical cylindrical subsurface gradient across arm
    const cylGrad = ctx.createLinearGradient(0, cy - forearmHalf * 1.1, 0, cy + forearmHalf * 1.15);
    cylGrad.addColorStop(0.00, skin.rimLight);
    cylGrad.addColorStop(0.18, skin.highlight);
    cylGrad.addColorStop(0.48, skin.midtone);
    cylGrad.addColorStop(0.75, skin.subsurface);
    cylGrad.addColorStop(0.92, skin.shadow);
    cylGrad.addColorStop(1.00, skin.deepShadow);
    ctx.fillStyle = cylGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Horizontal longitudinal lighting falloff (brightest near wrist & watch studio zone)
    const longGrad = ctx.createRadialGradient(wristX + 20, cy - wristHalf * 0.25, 20, wristX, cy, w * 0.56);
    longGrad.addColorStop(0, 'rgba(255,248,238,0.14)');
    longGrad.addColorStop(0.55, 'rgba(255,248,238,0)');
    longGrad.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = longGrad;
    ctx.fillRect(0, 0, w, h);

    // 3. Anatomical wrist bone (ulnar styloid) soft highlight
    const boneX = wristX + wristHalf * 0.62;
    const boneY = cy - wristHalf * 0.52;
    const boneGrad = ctx.createRadialGradient(boneX, boneY, 2, boneX, boneY, wristHalf * 0.45);
    boneGrad.addColorStop(0, 'rgba(255,245,235,0.22)');
    boneGrad.addColorStop(0.6, 'rgba(255,245,235,0.04)');
    boneGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = boneGrad;
    ctx.fillRect(0, 0, w, h);

    // 4. Subtle hand tendon & finger separation shading on right side
    ctx.strokeStyle = skin.shadow;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 2.2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.68, cy + i * wristHalf * 0.34);
      ctx.quadraticCurveTo(w * 0.79, cy + i * wristHalf * 0.30, w * 0.94, cy + i * wristHalf * 0.28);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 5. Very subtle natural skin grain / male forearm hair option
    if (state.gender === 'men' && state.armHair !== 'none') {
      const density = state.armHair === 'natural' ? 210 : 90;
      ctx.strokeStyle = skin.hairCol;
      ctx.lineWidth = 0.85;
      for (let i = 0; i < density; i++) {
        const s1 = Math.sin(i * 12.9898) * 43758.5453;
        const rx = (s1 - Math.floor(s1));
        const s2 = Math.sin(i * 78.233) * 28411.123;
        const ry = (s2 - Math.floor(s2));
        const hx = w * 0.06 + rx * (w * 0.58);
        const hy = (cy - wristHalf * 0.88) + ry * (wristHalf * 1.72);
        const len = 6 + (i % 6);
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.quadraticCurveTo(hx + len * 0.5, hy + 2.2, hx + len, hy + 1.1);
        ctx.stroke();
      }
    }

    // 6. Wrist crease micro-detail near hand joint
    ctx.strokeStyle = skin.subsurface;
    ctx.globalAlpha = 0.26;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(w * 0.61, cy - wristHalf * 0.72);
    ctx.quadraticCurveTo(w * 0.625, cy, w * 0.605, cy + wristHalf * 0.74);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.restore();
    return geom;
  }

  function drawSleeveCuff(ctx, w, h, geom, state) {
    if (state.sleeve === 'bare') return;
    const { cy, forearmHalf } = geom;
    const cuffX = w * 0.30;
    const cuffH = forearmHalf * 1.16;

    ctx.save();

    if (state.sleeve === 'shirt' || state.sleeve === 'suit') {
      // Crisp Tailored White French Dress Shirt Cuff
      const shirtEnd = state.sleeve === 'suit' ? cuffX + 34 : cuffX + 12;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.34)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetX = 6;
      const g = ctx.createLinearGradient(0, cy - cuffH, 0, cy + cuffH);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.25, '#f6f5f2');
      g.addColorStop(0.7, '#dedcd6');
      g.addColorStop(1, '#b5b2ab');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-10, cy - cuffH * 1.06);
      ctx.lineTo(shirtEnd, cy - cuffH * 0.94);
      ctx.quadraticCurveTo(shirtEnd + 14, cy, shirtEnd, cy + cuffH * 0.94);
      ctx.lineTo(-10, cy + cuffH * 1.06);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Tailored cuff seam & gold/platinum cufflink
      ctx.strokeStyle = 'rgba(130,130,135,0.35)';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(shirtEnd - 12, cy - cuffH * 0.9);
      ctx.quadraticCurveTo(shirtEnd, cy, shirtEnd - 12, cy + cuffH * 0.9);
      ctx.stroke();
      ctx.setLineDash([]);

      // Luxury metallic cufflink
      ctx.fillStyle = '#d8b566';
      ctx.beginPath();
      ctx.arc(shirtEnd - 24, cy + cuffH * 0.42, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6f531a';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      if (state.sleeve === 'suit') {
        // Savile Row Charcoal Wool Suit Sleeve layered over shirt
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 8;
        const sg = ctx.createLinearGradient(0, cy - cuffH * 1.15, 0, cy + cuffH * 1.15);
        sg.addColorStop(0, '#363a44');
        sg.addColorStop(0.32, '#24272f');
        sg.addColorStop(0.75, '#15171d');
        sg.addColorStop(1, '#0c0d11');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(-10, cy - cuffH * 1.18);
        ctx.lineTo(cuffX - 4, cy - cuffH * 1.04);
        ctx.quadraticCurveTo(cuffX + 10, cy, cuffX - 4, cy + cuffH * 1.04);
        ctx.lineTo(-10, cy + cuffH * 1.18);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // 3 Horn sleeve buttons
        for (let i = 0; i < 3; i++) {
          const bx = cuffX - 30 - i * 22;
          const by = cy + cuffH * 0.54;
          ctx.fillStyle = '#14151a';
          ctx.beginPath();
          ctx.arc(bx, by, 6.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    } else if (state.sleeve === 'silk') {
      // Draped Champagne Silk Couture Blouse Sleeve
      ctx.save();
      ctx.shadowColor = 'rgba(40,25,18,0.34)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetX = 6;
      const g = ctx.createLinearGradient(0, cy - cuffH * 1.12, 0, cy + cuffH * 1.12);
      g.addColorStop(0, '#fdf5eb');
      g.addColorStop(0.24, '#f0dfd0');
      g.addColorStop(0.5, '#fff9f2');
      g.addColorStop(0.76, '#d9bfae');
      g.addColorStop(1, '#a98a77');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-10, cy - cuffH * 1.15);
      ctx.bezierCurveTo(cuffX * 0.5, cy - cuffH * 1.1, cuffX, cy - cuffH * 0.98, cuffX + 18, cy - cuffH * 0.94);
      ctx.quadraticCurveTo(cuffX + 30, cy, cuffX + 18, cy + cuffH * 0.94);
      ctx.bezierCurveTo(cuffX, cy + cuffH * 0.98, cuffX * 0.5, cy + cuffH * 1.1, -10, cy + cuffH * 1.15);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Pearl cuff button
      ctx.fillStyle = '#fffaf4';
      ctx.beginPath();
      ctx.arc(cuffX - 6, cy + cuffH * 0.45, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c89e89';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (state.sleeve === 'knit') {
      // Warm Cashmere Ribbed Knit Sweater Cuff
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.36)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetX = 6;
      const isWomen = state.gender === 'women';
      const g = ctx.createLinearGradient(0, cy - cuffH * 1.1, 0, cy + cuffH * 1.1);
      g.addColorStop(0, isWomen ? '#e8dfd5' : '#4a433d');
      g.addColorStop(0.5, isWomen ? '#d2c5b7' : '#312c28');
      g.addColorStop(1, isWomen ? '#a8998a' : '#1b1815');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(-20, cy - cuffH * 1.06, cuffX + 34, cuffH * 2.12, 18);
      ctx.fill();
      ctx.restore();

      // Ribbed knitting lines
      ctx.strokeStyle = isWomen ? 'rgba(90,72,58,0.16)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 2;
      for (let y = cy - cuffH; y <= cy + cuffH; y += 9) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(cuffX + 12, y);
        ctx.stroke();
      }
    } else if (state.sleeve === 'tuxedo') {
      // Midnight Evening Tuxedo / Velvet with Satin Trim
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetX = 8;
      const g = ctx.createLinearGradient(0, cy - cuffH * 1.15, 0, cy + cuffH * 1.15);
      g.addColorStop(0, '#232630');
      g.addColorStop(0.4, '#121319');
      g.addColorStop(1, '#07080b');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-10, cy - cuffH * 1.16);
      ctx.lineTo(cuffX + 8, cy - cuffH * 1.02);
      ctx.quadraticCurveTo(cuffX + 20, cy, cuffX + 8, cy + cuffH * 1.02);
      ctx.lineTo(-10, cy + cuffH * 1.16);
      ctx.closePath();
      ctx.fill();
      // Satin edge trim
      ctx.strokeStyle = 'rgba(220,210,190,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cuffX + 4, cy - cuffH * 1.01);
      ctx.quadraticCurveTo(cuffX + 16, cy, cuffX + 4, cy + cuffH * 1.01);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawCompanionBracelet(ctx, geom, state) {
    if (!state.companionJewelry) return;
    const { cy, wristX, wristHalf } = geom;
    const bx = wristX + wristHalf * 1.06;

    ctx.save();
    // Subtle cast shadow on skin
    ctx.strokeStyle = 'rgba(0,0,0,0.34)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(bx + 2, cy - wristHalf * 0.96);
    ctx.quadraticCurveTo(bx + 12, cy, bx + 2, cy + wristHalf * 0.96);
    ctx.stroke();

    // 18k Gold & Diamond Tennis Bracelet
    ctx.strokeStyle = state.gender === 'women' ? '#e5b9a3' : '#d8b664';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(bx, cy - wristHalf * 0.96);
    ctx.quadraticCurveTo(bx + 10, cy, bx, cy + wristHalf * 0.96);
    ctx.stroke();

    // Individual diamond links
    const stones = 13;
    for (let i = 1; i < stones; i++) {
      const t = i / stones;
      const y = (cy - wristHalf * 0.94) + t * (wristHalf * 1.88);
      const curve = Math.sin(t * Math.PI) * 5;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bx + curve, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Builds a customized virtual watch object from the base watch + studio overrides
   */
  function buildCustomizedWatch(baseWatch, state) {
    const cat = root.ValencourCatalog;
    const dialObj = cat.CUSTOM_DIALS.find(d => d.id === state.dialId);
    const bezelObj = cat.CUSTOM_BEZELS.find(b => b.id === state.bezelId);
    const strapObj = cat.CUSTOM_STRAPS.find(s => s.id === state.strapId);
    const metalKey = state.metalKey === 'keep' ? baseWatch.metalKey : state.metalKey;
    const metalPalette = cat.METAL_PALETTES[metalKey] || cat.METAL_PALETTES.steel;

    const custom = {
      ...baseWatch,
      metalKey,
      caseDiameter: state.caseDiameter || baseWatch.caseDiameter,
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

    if (!state.liveTime) {
      custom._customTime = { h: 10, m: 10, s: 32 };
    }

    // Compute bespoke upgrade delta
    let delta = 0;
    if (state.metalKey !== 'keep' && state.metalKey !== baseWatch.metalKey) {
      delta += (cat.METAL_PALETTES[state.metalKey]?.delta || 0);
    }
    if (dialObj && dialObj.id !== 'keep') delta += dialObj.delta;
    if (bezelObj && bezelObj.id !== 'keep') delta += bezelObj.delta;
    if (strapObj && strapObj.id !== 'keep') delta += strapObj.delta;

    custom._bespokePrice = baseWatch.price + delta;
    custom._bespokeDelta = delta;
    return custom;
  }

  /**
   * Main Wrist Mockup Render Frame
   */
  function renderWristScene(canvas, baseWatch, state) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 820;
    const h = 560;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Studio ambient lighting backdrop
    drawBackdrop(ctx, w, h, state.lighting, state.gender);

    // 2. Anatomical male/female arm & customizable body color skin
    const geom = drawArmAndSkin(ctx, w, h, state);

    // 3. Optional companion jewelry (tennis bracelet)
    drawCompanionBracelet(ctx, geom, state);

    // 4. Tailored cuff / sleeve
    drawSleeveCuff(ctx, w, h, geom, state);

    // 5. Watch strapped onto the wrist with realistic proportional mm scaling
    const watch = buildCustomizedWatch(baseWatch, state);
    const { cy, wristX, wristHalf } = geom;

    // Realistic mm-to-pixel proportion relative to wrist girth
    const watchR = clamp((watch.caseDiameter / 40) * (state.gender === 'men' ? 66 : 54), 38, 82);

    // Cast realistic ambient occlusion shadow from watch & strap directly onto skin
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.filter = 'blur(12px)';
    ctx.beginPath();
    ctx.ellipse(wristX + 5, cy + 9, watchR * 1.08, Math.min(wristHalf * 0.96, watchR * 1.04), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const tiltRad = ((state.tiltDeg || 0) * Math.PI) / 180;
    const lightShift = (state.tiltDeg || 0) / 25;
    const exactStrapLen = Math.max(14, wristHalf * 1.02 - watchR * 0.84);

    ctx.save();
    root.ValencourRenderer.drawWatch(ctx, watch, wristX, cy, watchR, {
      strapLength: exactStrapLen,
      taperFactor: 0.95,
      wristFade: true,
      lightShift,
      rotation: tiltRad * 0.22,
      timeSec: performance.now() / 1000
    });
    ctx.restore();

    // Subtle luxury studio corner engraving badge on canvas
    ctx.save();
    ctx.fillStyle = state.lighting === 'daylight' ? 'rgba(38,27,24,0.62)' : 'rgba(243,237,226,0.52)';
    ctx.font = '600 11px Georgia, serif';
    ctx.letterSpacing = '2px';
    ctx.fillText(`VALENCOUR WRIST ATELIER  •  ${watch.caseDiameter}MM ON ${state.wristSizeCm}CM ${state.gender === 'men' ? 'MEN’S' : 'WOMEN’S'} WRIST`, 24, 30);
    ctx.restore();

    return watch;
  }

  root.ValencourWristStudio = {
    renderWristScene,
    buildCustomizedWatch,
    computeSkinPalette
  };
})(typeof window !== 'undefined' ? window : globalThis);
