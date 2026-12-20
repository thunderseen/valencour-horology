/**
 * MAISON VALENCOUR — High-DPI Procedural Horological Rendering Engine
 * Renders photorealistic luxury timepieces with metallic shaders,
 * faceted sapphire reflections, live rotating tourbillons, moonphases,
 * chronographs, guilloché/tapisserie/meteorite/skeleton dials, and bracelets.
 */
(function (root) {
  'use strict';

  function hexToRgb(hex) {
    const clean = (hex || '#111111').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
    const n = parseInt(full, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function shiftColor(hex, amt) {
    const { r, g, b } = hexToRgb(hex);
    const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
    return `rgb(${clamp(r + amt)}, ${clamp(g + amt)}, ${clamp(b + amt)})`;
  }

  function rgba(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function isLightColor(hex) {
    const { r, g, b } = hexToRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 155;
  }

  function seededRand(seedStr) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return function () {
      h += 0x6D2B79F5;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildCasePath(ctx, shape, r, scaleX = 1, scaleY = 1) {
    ctx.beginPath();
    if (shape === 'octagonal') {
      const sides = 8;
      for (let i = 0; i < sides; i++) {
        const a = (i * Math.PI * 2) / sides + Math.PI / 8;
        const x = Math.cos(a) * r * 1.04 * scaleX;
        const y = Math.sin(a) * r * 1.04 * scaleY;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else if (shape === 'tank') {
      const w = r * 0.78 * scaleX;
      const h = r * 1.04 * scaleY;
      const cr = r * 0.12;
      ctx.roundRect(-w, -h, w * 2, h * 2, cr);
    } else if (shape === 'tonneau') {
      const w = r * 0.86 * scaleX;
      const h = r * 1.08 * scaleY;
      ctx.moveTo(-w * 0.72, -h);
      ctx.quadraticCurveTo(0, -h * 1.06, w * 0.72, -h);
      ctx.quadraticCurveTo(w * 1.12, 0, w * 0.72, h);
      ctx.quadraticCurveTo(0, h * 1.06, -w * 0.72, h);
      ctx.quadraticCurveTo(-w * 1.12, 0, -w * 0.72, -h);
      ctx.closePath();
    } else if (shape === 'cushion') {
      const w = r * 0.96 * scaleX;
      const h = r * 0.96 * scaleY;
      const cr = r * 0.42;
      ctx.roundRect(-w, -h, w * 2, h * 2, cr);
    } else if (shape === 'oval') {
      ctx.ellipse(0, 0, r * 0.84 * scaleX, r * 1.06 * scaleY, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(0, 0, r * scaleX, r * scaleY, 0, 0, Math.PI * 2);
    }
  }

  function makeMetalGradient(ctx, metal, x0, y0, x1, y1, lightShift = 0) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    const p1 = Math.max(0.05, Math.min(0.45, 0.25 + lightShift * 0.15));
    const p2 = Math.max(0.45, Math.min(0.85, 0.62 + lightShift * 0.12));
    g.addColorStop(0, metal.dark);
    g.addColorStop(p1, metal.light);
    g.addColorStop(p1 + 0.08, metal.accent);
    g.addColorStop(p2, metal.mid);
    g.addColorStop(1, metal.dark);
    return g;
  }

  function drawStrap(ctx, watch, metal, R, opts) {
    const strapType = watch.strapType || 'oyster';
    const strapColor = watch.strapColor || metal.mid;
    const isHorizontal = !!opts.horizontalStrap;
    const strapLen = opts.strapLength || R * 2.15;
    const baseW = watch.caseShape === 'tank' ? R * 0.62 : watch.caseShape === 'oval' ? R * 0.48 : R * 0.64;

    ctx.save();
    if (isHorizontal) ctx.rotate(-Math.PI / 2);

    const sides = [-1, 1];
    for (const dir of sides) {
      ctx.save();
      const startY = dir * R * 0.86;
      const endY = dir * (R * 0.86 + strapLen);
      const topW = baseW;
      const botW = baseW * (opts.taperFactor || 0.78);

      // Soft cast shadow under strap
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = R * 0.22;
      ctx.shadowOffsetX = isHorizontal ? 0 : R * 0.06;
      ctx.shadowOffsetY = isHorizontal ? R * 0.08 : R * 0.05;
      ctx.beginPath();
      ctx.moveTo(-topW, startY);
      ctx.lineTo(topW, startY);
      ctx.lineTo(botW, endY);
      ctx.lineTo(-botW, endY);
      ctx.closePath();
      ctx.fillStyle = strapColor;
      ctx.fill();
      ctx.restore();

      // Clip to strap silhouette
      ctx.beginPath();
      ctx.moveTo(-topW, startY);
      ctx.lineTo(topW, startY);
      ctx.lineTo(botW, endY);
      ctx.lineTo(-botW, endY);
      ctx.closePath();
      ctx.clip();

      if (strapType === 'oyster' || strapType === 'integrated') {
        const links = strapType === 'integrated' ? 7 : 6;
        const step = strapLen / links;
        const linkMetal = (watch.strapColor && watch.metalKey === 'twotone')
          ? root.ValencourCatalog.METAL_PALETTES.steel
          : metal;
        const centerMetal = watch.metalKey === 'twotone'
          ? root.ValencourCatalog.METAL_PALETTES.gold
          : metal;

        for (let i = 0; i < links; i++) {
          const y0 = startY + dir * (i * step);
          const y1 = startY + dir * ((i + 1) * step);
          const minY = Math.min(y0, y1);
          const h = Math.abs(y1 - y0);
          const t = i / links;
          const w = topW + (botW - topW) * t;

          // Cylindrical vertical link shade
          const sideGrad = ctx.createLinearGradient(0, minY, 0, minY + h);
          sideGrad.addColorStop(0, linkMetal.dark);
          sideGrad.addColorStop(0.28, linkMetal.light);
          sideGrad.addColorStop(0.65, linkMetal.mid);
          sideGrad.addColorStop(1, linkMetal.dark);
          ctx.fillStyle = sideGrad;
          ctx.fillRect(-w - 2, minY, w * 2 + 4, h - 1.2);

          // Center polished link
          const cw = strapType === 'integrated' ? w * 0.42 : w * 0.36;
          const cGrad = ctx.createLinearGradient(-cw, minY, cw, minY + h);
          cGrad.addColorStop(0, centerMetal.mid);
          cGrad.addColorStop(0.45, centerMetal.accent);
          cGrad.addColorStop(1, centerMetal.dark);
          ctx.fillStyle = cGrad;
          ctx.fillRect(-cw, minY, cw * 2, h - 1.2);

          // Link seams
          ctx.strokeStyle = 'rgba(0,0,0,0.45)';
          ctx.lineWidth = Math.max(1, R * 0.012);
          ctx.beginPath();
          ctx.moveTo(-w, minY);
          ctx.lineTo(w, minY);
          ctx.moveTo(-cw, minY);
          ctx.lineTo(-cw, minY + h);
          ctx.moveTo(cw, minY);
          ctx.lineTo(cw, minY + h);
          ctx.stroke();
        }
      } else if (strapType === 'jubilee' || strapType === 'jewelry') {
        const links = 11;
        const step = strapLen / links;
        const cols = strapType === 'jewelry' ? 5 : 5;
        for (let i = 0; i < links; i++) {
          const y0 = startY + dir * (i * step);
          const y1 = startY + dir * ((i + 1) * step);
          const minY = Math.min(y0, y1);
          const h = Math.abs(y1 - y0);
          const w = topW + (botW - topW) * (i / links);
          const colW = (w * 2) / cols;

          for (let c = 0; c < cols; c++) {
            const x = -w + c * colW;
            const isCenter = c >= 1 && c <= 3;
            const offset = (c % 2 === 0) ? 0 : h * 0.25;
            const g = ctx.createLinearGradient(x, minY, x, minY + h);
            g.addColorStop(0, metal.dark);
            g.addColorStop(0.42, isCenter ? metal.accent : metal.light);
            g.addColorStop(1, metal.dark);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.roundRect(x + 0.8, minY + 0.6 + (offset * 0.2), colW - 1.6, h - 1.5, 2.5);
            ctx.fill();

            if (strapType === 'jewelry' && isCenter && (i + c) % 2 === 0) {
              // Faceted pavé diamond sparkle on jewelry bracelet
              ctx.fillStyle = 'rgba(255,255,255,0.92)';
              ctx.beginPath();
              ctx.arc(x + colW / 2, minY + h / 2, Math.max(1.4, colW * 0.2), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      } else if (strapType === 'milanese') {
        const bg = ctx.createLinearGradient(-topW, 0, topW, 0);
        bg.addColorStop(0, metal.dark);
        bg.addColorStop(0.35, metal.light);
        bg.addColorStop(0.55, metal.accent);
        bg.addColorStop(1, metal.dark);
        ctx.fillStyle = bg;
        ctx.fillRect(-topW, Math.min(startY, endY), topW * 2, strapLen);

        ctx.strokeStyle = 'rgba(0,0,0,0.22)';
        ctx.lineWidth = 1;
        const pitch = Math.max(3.5, R * 0.048);
        const minY = Math.min(startY, endY);
        for (let y = minY; y < minY + strapLen; y += pitch) {
          ctx.beginPath();
          for (let x = -topW; x <= topW; x += pitch) {
            ctx.moveTo(x, y);
            ctx.lineTo(x + pitch * 0.6, y + pitch * 0.7);
          }
          ctx.stroke();
        }
      } else if (strapType === 'alligator' || strapType === 'leather' || strapType === 'satin' || strapType === 'rubber') {
        // Horizontal 3D bolster curvature
        const grad = ctx.createLinearGradient(-topW, 0, topW, 0);
        grad.addColorStop(0, shiftColor(strapColor, -34));
        grad.addColorStop(0.22, shiftColor(strapColor, 12));
        grad.addColorStop(0.5, shiftColor(strapColor, strapType === 'satin' ? 38 : 22));
        grad.addColorStop(0.78, shiftColor(strapColor, 8));
        grad.addColorStop(1, shiftColor(strapColor, -36));
        ctx.fillStyle = grad;
        ctx.fillRect(-topW - 2, Math.min(startY, endY), topW * 2 + 4, strapLen);

        if (strapType === 'alligator') {
          // Hand-carved alligator scale tiles
          const rows = 9;
          const step = strapLen / rows;
          ctx.strokeStyle = 'rgba(0,0,0,0.34)';
          ctx.lineWidth = Math.max(1, R * 0.014);
          for (let i = 0; i < rows; i++) {
            const y = Math.min(startY, endY) + i * step;
            ctx.beginPath();
            ctx.moveTo(-topW, y);
            ctx.quadraticCurveTo(0, y + (i % 2 ? 3 : -2), topW, y);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(-topW * 0.34, y);
            ctx.lineTo(-topW * 0.3, y + step);
            ctx.moveTo(topW * 0.34, y);
            ctx.lineTo(topW * 0.3, y + step);
            ctx.stroke();
          }
        } else if (strapType === 'rubber') {
          // Racing FKM rubber central ridges
          const minY = Math.min(startY, endY);
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect(-topW * 0.42, minY, topW * 0.84, strapLen);
          ctx.strokeStyle = 'rgba(0,0,0,0.4)';
          ctx.lineWidth = 1.5;
          for (let y = minY + 10; y < minY + strapLen; y += 11) {
            ctx.beginPath();
            ctx.moveTo(-topW * 0.38, y);
            ctx.lineTo(topW * 0.38, y);
            ctx.stroke();
          }
        }

        // Saddle stitching on leather / alligator
        if (strapType === 'alligator' || strapType === 'leather') {
          const minY = Math.min(startY, endY);
          ctx.strokeStyle = isLightColor(strapColor) ? 'rgba(60,40,30,0.45)' : 'rgba(235,222,198,0.36)';
          ctx.lineWidth = Math.max(1, R * 0.014);
          ctx.setLineDash([R * 0.05, R * 0.045]);
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(side * topW * 0.82, startY);
            ctx.lineTo(side * botW * 0.82, endY);
            ctx.stroke();
          }
          ctx.setLineDash([]);
        }
      }

      // Wrist curve wrap darkening near outer edges of strap
      const fade = ctx.createLinearGradient(0, startY, 0, endY);
      fade.addColorStop(0, 'rgba(0,0,0,0.36)');
      fade.addColorStop(0.14, 'rgba(0,0,0,0.0)');
      fade.addColorStop(0.72, 'rgba(0,0,0,0.08)');
      fade.addColorStop(1, opts.wristFade ? 'rgba(0,0,0,0.58)' : 'rgba(0,0,0,0.42)');
      ctx.fillStyle = fade;
      ctx.fillRect(-topW - 2, Math.min(startY, endY), topW * 2 + 4, strapLen);

      ctx.restore();
    }
    ctx.restore();
  }

  function drawLugsAndCrown(ctx, watch, metal, R, lightShift) {
    const shape = watch.caseShape || 'round';

    // Lugs
    if (shape !== 'tank' && shape !== 'tonneau') {
      const lugW = R * 0.24;
      const lugOuterX = shape === 'oval' ? R * 0.56 : R * 0.72;
      const lugLen = R * 1.24;

      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(sx * (lugOuterX - lugW * 0.7), sy * R * 0.64);
          ctx.lineTo(sx * lugOuterX, sy * R * 0.68);
          ctx.quadraticCurveTo(sx * (lugOuterX * 0.96), sy * lugLen * 0.96, sx * (lugOuterX - lugW * 0.55), sy * lugLen);
          ctx.lineTo(sx * (lugOuterX - lugW * 1.15), sy * (lugLen * 0.96));
          ctx.closePath();
          ctx.fillStyle = makeMetalGradient(ctx, metal, -R, -R, R, R, lightShift);
          ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.3)';
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // Winding Crown at 3 o'clock
    const crownX = shape === 'tank' ? R * 0.78 : shape === 'oval' ? R * 0.84 : shape === 'tonneau' ? R * 0.95 : R * 1.02;
    const crownW = R * 0.16;
    const crownH = R * 0.28;

    ctx.save();
    // Crown guards on sport watches
    if (watch.category === 'Diver' || watch.category === 'GMT' || watch.category === 'Chronograph') {
      ctx.fillStyle = makeMetalGradient(ctx, metal, crownX - R * 0.12, -R * 0.3, crownX + R * 0.1, R * 0.3, lightShift);
      ctx.beginPath();
      ctx.moveTo(crownX - R * 0.12, -R * 0.36);
      ctx.quadraticCurveTo(crownX + R * 0.08, -R * 0.24, crownX + R * 0.04, -R * 0.14);
      ctx.lineTo(crownX + R * 0.04, R * 0.14);
      ctx.quadraticCurveTo(crownX + R * 0.08, R * 0.24, crownX - R * 0.12, R * 0.36);
      ctx.closePath();
      ctx.fill();
    }

    // Main crown cylinder
    const cGrad = ctx.createLinearGradient(crownX, -crownH / 2, crownX, crownH / 2);
    cGrad.addColorStop(0, metal.dark);
    cGrad.addColorStop(0.32, metal.accent);
    cGrad.addColorStop(0.68, metal.mid);
    cGrad.addColorStop(1, metal.dark);
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.roundRect(crownX - 2, -crownH / 2, crownW, crownH, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Knurled crown grooves
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    for (let y = -crownH * 0.36; y <= crownH * 0.36; y += crownH * 0.18) {
      ctx.beginPath();
      ctx.moveTo(crownX, y);
      ctx.lineTo(crownX + crownW - 2, y);
      ctx.stroke();
    }

    // Blue sapphire cabochon on Tank/Oval couture crowns
    if (shape === 'tank' || shape === 'oval') {
      ctx.fillStyle = '#1b4999';
      ctx.beginPath();
      ctx.ellipse(crownX + crownW - 2, 0, crownW * 0.28, crownH * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(crownX + crownW - 2, -crownH * 0.08, crownW * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chronograph pushers at 2 & 4 o'clock
    if ((watch.complications || []).includes('chronograph')) {
      for (const ang of [-0.52, 0.52]) {
        ctx.save();
        ctx.rotate(ang);
        const px = R * 0.98;
        ctx.fillStyle = metal.mid;
        ctx.fillRect(px - 2, -R * 0.05, R * 0.11, R * 0.1);
        ctx.fillStyle = makeMetalGradient(ctx, metal, px + R * 0.08, -R * 0.09, px + R * 0.18, R * 0.09, lightShift);
        ctx.beginPath();
        ctx.roundRect(px + R * 0.07, -R * 0.09, R * 0.09, R * 0.18, 2.5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function drawBezel(ctx, watch, metal, R, lightShift, timeSec) {
    const shape = watch.caseShape || 'round';
    const bType = watch.bezelType || 'smooth';
    const bCol = watch.bezelColor || metal.mid;
    const dialR = R * 0.79;

    // Outer metallic case rim
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.52)';
    ctx.shadowBlur = R * 0.28;
    ctx.shadowOffsetY = R * 0.1;
    buildCasePath(ctx, shape, R * 1.02);
    ctx.fillStyle = makeMetalGradient(ctx, metal, -R, -R, R, R, lightShift);
    ctx.fill();
    ctx.restore();

    // Inner bevel step
    ctx.save();
    buildCasePath(ctx, shape, R * 0.98);
    ctx.fillStyle = makeMetalGradient(ctx, metal, R, -R, -R, R, -lightShift);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Specialized Bezel Rings
    if (bType === 'fluted' && shape === 'round') {
      const flutes = 72;
      for (let i = 0; i < flutes; i++) {
        const a0 = (i / flutes) * Math.PI * 2;
        const a1 = ((i + 1) / flutes) * Math.PI * 2;
        const bright = Math.sin(a0 * 3 + lightShift * 2.5) * 0.5 + 0.5;
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.97, a0, a1);
        ctx.arc(0, 0, dialR * 1.02, a1, a0, true);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0
          ? (bright > 0.5 ? metal.accent : metal.light)
          : (bright > 0.5 ? metal.mid : metal.dark);
        ctx.fill();
      }
    } else if (bType === 'diver' || bType === 'tachymeter' || bType.startsWith('gmt-')) {
      // Ceramic bezel insert ring
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.955, 0, Math.PI * 2);
      ctx.arc(0, 0, dialR * 1.03, 0, Math.PI * 2, true);
      ctx.clip();

      if (bType === 'gmt-pepsi') {
        ctx.fillStyle = '#132e68';
        ctx.fillRect(-R, -R, R * 2, R);
        ctx.fillStyle = '#9e1c24';
        ctx.fillRect(-R, 0, R * 2, R);
      } else if (bType === 'gmt-batman') {
        ctx.fillStyle = '#12151b';
        ctx.fillRect(-R, -R, R * 2, R);
        ctx.fillStyle = '#16428a';
        ctx.fillRect(-R, 0, R * 2, R);
      } else if (bType === 'gmt-rootbeer') {
        ctx.fillStyle = '#141212';
        ctx.fillRect(-R, -R, R * 2, R);
        ctx.fillStyle = '#6b3b24';
        ctx.fillRect(-R, 0, R * 2, R);
      } else {
        const bg = ctx.createLinearGradient(-R, -R, R, R);
        bg.addColorStop(0, shiftColor(bCol, 22));
        bg.addColorStop(0.5, bCol);
        bg.addColorStop(1, shiftColor(bCol, -26));
        ctx.fillStyle = bg;
        ctx.fillRect(-R, -R, R * 2, R * 2);
      }

      // Ceramic bezel sheen
      const sheen = ctx.createLinearGradient(-R, -R, R, R);
      sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
      sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
      sheen.addColorStop(0.7, 'rgba(0,0,0,0.2)');
      sheen.addColorStop(1, 'rgba(255,255,255,0.1)');
      ctx.fillStyle = sheen;
      ctx.fillRect(-R, -R, R * 2, R * 2);
      ctx.restore();

      // Bezel markings
      const midR = (R * 0.955 + dialR * 1.03) / 2;
      ctx.save();
      ctx.fillStyle = bType === 'gmt-rootbeer' ? '#ecc09f' : '#eef1f6';
      ctx.strokeStyle = bType === 'gmt-rootbeer' ? '#ecc09f' : '#eef1f6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (bType === 'diver') {
        // 12 o'clock lume triangle
        ctx.beginPath();
        ctx.moveTo(0, -dialR * 1.05);
        ctx.lineTo(-R * 0.06, -R * 0.93);
        ctx.lineTo(R * 0.06, -R * 0.93);
        ctx.closePath();
        ctx.fill();

        ctx.font = `600 ${Math.max(7, R * 0.095)}px ui-sans-serif, system-ui, sans-serif`;
        for (let m = 1; m < 60; m++) {
          const a = (m / 60) * Math.PI * 2 - Math.PI / 2;
          if (m % 10 === 0) {
            ctx.save();
            ctx.translate(Math.cos(a) * midR, Math.sin(a) * midR);
            ctx.rotate(a + Math.PI / 2);
            ctx.fillText(String(m), 0, 0);
            ctx.restore();
          } else if (m % 5 === 0 || m <= 15) {
            ctx.lineWidth = m % 5 === 0 ? 1.8 : 1;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * (midR - R * 0.03), Math.sin(a) * (midR - R * 0.03));
            ctx.lineTo(Math.cos(a) * (midR + R * 0.03), Math.sin(a) * (midR + R * 0.03));
            ctx.stroke();
          }
        }
      } else if (bType.startsWith('gmt-')) {
        ctx.beginPath();
        ctx.moveTo(0, -dialR * 1.05);
        ctx.lineTo(-R * 0.055, -R * 0.93);
        ctx.lineTo(R * 0.055, -R * 0.93);
        ctx.closePath();
        ctx.fill();
        ctx.font = `600 ${Math.max(7, R * 0.092)}px ui-sans-serif, system-ui, sans-serif`;
        for (let h = 2; h <= 22; h += 2) {
          const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
          ctx.save();
          ctx.translate(Math.cos(a) * midR, Math.sin(a) * midR);
          ctx.rotate(a + Math.PI / 2);
          ctx.fillText(String(h), 0, 0);
          ctx.restore();
        }
      } else if (bType === 'tachymeter') {
        ctx.font = `600 ${Math.max(6.5, R * 0.078)}px ui-sans-serif, system-ui, sans-serif`;
        const marks = [
          [60, 0], [65, 330], [70, 308], [75, 288], [80, 270], [90, 240],
          [100, 216], [110, 196], [120, 180], [140, 154], [160, 135],
          [180, 120], [200, 108], [240, 90], [300, 72], [400, 54]
        ];
        for (const [val, deg] of marks) {
          const a = ((deg - 90) * Math.PI) / 180;
          ctx.save();
          ctx.translate(Math.cos(a) * midR, Math.sin(a) * midR);
          ctx.rotate(a + Math.PI / 2);
          ctx.fillText(String(val), 0, 0);
          ctx.restore();
        }
      }
      ctx.restore();
    } else if (bType === 'octagonal-screws') {
      const count = 8;
      const screwR = shape === 'tonneau' ? R * 0.055 : R * 0.048;
      for (let i = 0; i < count; i++) {
        const a = (i * Math.PI * 2) / count + Math.PI / 8;
        const dist = shape === 'tonneau' ? R * 0.87 : R * 0.9;
        const sx = Math.cos(a) * dist * (shape === 'tonneau' ? 0.86 : 1);
        const sy = Math.sin(a) * dist * (shape === 'tonneau' ? 1.05 : 1);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = '#dce2ea';
        ctx.beginPath();
        ctx.arc(0, 0, screwR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
        // Aligned screw slot
        ctx.rotate(a + Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-screwR * 0.72, 0);
        ctx.lineTo(screwR * 0.72, 0);
        ctx.stroke();
        ctx.restore();
      }
    } else if (bType === 'diamond') {
      // Faceted VVS1 brilliant diamonds around perimeter
      const numStones = shape === 'tank' ? 28 : 40;
      for (let i = 0; i < numStones; i++) {
        let sx, sy;
        if (shape === 'tank') {
          // Left and right diamond rails
          const side = i < numStones / 2 ? -1 : 1;
          const idx = i % (numStones / 2);
          sx = side * R * 0.70;
          sy = -R * 0.90 + (idx / (numStones / 2 - 1)) * (R * 1.80);
        } else {
          const a = (i / numStones) * Math.PI * 2;
          const rx = shape === 'oval' ? R * 0.78 : shape === 'tonneau' ? R * 0.8 : R * 0.895;
          const ry = shape === 'oval' ? R * 0.98 : shape === 'tonneau' ? R * 0.98 : R * 0.895;
          sx = Math.cos(a) * rx;
          sy = Math.sin(a) * ry;
        }
        const stoneR = Math.max(2.3, R * 0.044);
        const twinkle = 0.72 + 0.28 * Math.sin(timeSec * 2.2 + i * 1.7 + lightShift * 4);
        ctx.save();
        ctx.translate(sx, sy);
        // Dark prong seat
        ctx.fillStyle = 'rgba(30,36,48,0.65)';
        ctx.beginPath();
        ctx.arc(0, 0, stoneR * 1.15, 0, Math.PI * 2);
        ctx.fill();
        // Faceted diamond crown
        const dg = ctx.createRadialGradient(-stoneR * 0.3, -stoneR * 0.3, 0.3, 0, 0, stoneR);
        dg.addColorStop(0, '#ffffff');
        dg.addColorStop(0.5, `rgba(225,238,255,${twinkle})`);
        dg.addColorStop(1, '#9fb2cc');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(0, 0, stoneR, 0, Math.PI * 2);
        ctx.fill();
        if (twinkle > 0.93) {
          // Subtle star glint
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(-stoneR * 1.4, 0); ctx.lineTo(stoneR * 1.4, 0);
          ctx.moveTo(0, -stoneR * 1.4); ctx.lineTo(0, stoneR * 1.4);
          ctx.stroke();
        }
        ctx.restore();
      }
    } else if (bType === 'double-step') {
      buildCasePath(ctx, shape, R * 0.89);
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      buildCasePath(ctx, shape, R * 0.875);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (bType === 'compass') {
      ctx.save();
      ctx.fillStyle = 'rgba(30,35,45,0.75)';
      ctx.font = `600 ${Math.max(6.5, R * 0.08)}px ui-sans-serif, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const pts = [['N', -Math.PI / 2], ['E', 0], ['S', Math.PI / 2], ['W', Math.PI]];
      for (const [lbl, a] of pts) {
        ctx.fillText(lbl, Math.cos(a) * R * 0.89, Math.sin(a) * R * 0.89);
      }
      ctx.restore();
    }
  }

  function drawDial(ctx, watch, metal, R, lightShift, timeSec) {
    const shape = watch.caseShape || 'round';
    const dialR = R * 0.79;
    const dialColor = watch.dialColor || '#131822';
    const tex = watch.dialTexture || 'sunburst';
    const lightDial = isLightColor(dialColor);
    const rand = seededRand(watch.id + dialColor + tex);

    ctx.save();
    buildCasePath(ctx, shape, dialR);
    ctx.clip();

    // Base dial fill
    if (tex === 'sunburst') {
      const baseG = ctx.createRadialGradient(0, 0, dialR * 0.05, 0, 0, dialR * 1.05);
      baseG.addColorStop(0, shiftColor(dialColor, 26));
      baseG.addColorStop(0.55, dialColor);
      baseG.addColorStop(1, shiftColor(dialColor, -30));
      ctx.fillStyle = baseG;
      ctx.fillRect(-dialR * 1.2, -dialR * 1.2, dialR * 2.4, dialR * 2.4);

      // Sunburst metallic light cones (dual bowtie sheen)
      for (let i = 0; i < 2; i++) {
        const ang = (i === 0 ? -0.65 : Math.PI - 0.65) + lightShift * 0.45;
        ctx.save();
        ctx.rotate(ang);
        const cone = ctx.createLinearGradient(0, -dialR * 0.4, 0, dialR * 0.4);
        cone.addColorStop(0, 'rgba(255,255,255,0)');
        cone.addColorStop(0.5, 'rgba(255,255,255,0.20)');
        cone.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, dialR * 1.2, -0.35, 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    } else if (tex === 'fume') {
      const g = ctx.createRadialGradient(0, 0, dialR * 0.08, 0, 0, dialR);
      g.addColorStop(0, shiftColor(dialColor, 34));
      g.addColorStop(0.58, dialColor);
      g.addColorStop(1, '#070709');
      ctx.fillStyle = g;
      ctx.fillRect(-dialR * 1.2, -dialR * 1.2, dialR * 2.4, dialR * 2.4);
    } else if (tex === 'mop') {
      // Mother-of-pearl iridescent pearlescent clouds
      ctx.fillStyle = dialColor;
      ctx.fillRect(-dialR * 1.2, -dialR * 1.2, dialR * 2.4, dialR * 2.4);
      const tints = ['rgba(248,212,226,0.34)', 'rgba(204,238,244,0.32)', 'rgba(255,244,218,0.36)', 'rgba(232,216,246,0.26)'];
      for (let i = 0; i < 7; i++) {
        const cx = (rand() - 0.5) * dialR * 1.3;
        const cy = (rand() - 0.5) * dialR * 1.3;
        const cr = dialR * (0.42 + rand() * 0.45);
        const mg = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
        mg.addColorStop(0, tints[i % tints.length]);
        mg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = mg;
        ctx.fillRect(-dialR * 1.2, -dialR * 1.2, dialR * 2.4, dialR * 2.4);
      }
    } else if (tex === 'tapisserie') {
      ctx.fillStyle = dialColor;
      ctx.fillRect(-dialR * 1.2, -dialR * 1.2, dialR * 2.4, dialR * 2.4);
      const step = Math.max(5.5, dialR * 0.095);
      for (let y = -dialR * 1.1; y < dialR * 1.1; y += step) {
        for (let x = -dialR * 1.1; x < dialR * 1.1; x += step) {
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(x + 0.8, y + 0.8, step - 2.2, step - 2.2);
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(x + step - 1.6, y + 0.8, 1.4, step - 1.4);
          ctx.fillRect(x + 0.8, y + step - 1.6, step - 1.4, 1.4);
        }
      }
    } else if (tex === 'guilloche') {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, dialR);
      g.addColorStop(0, shiftColor(dialColor, 14));
      g.addColorStop(1, shiftColor(dialColor, -18));
      ctx.fillStyle = g;
      ctx.fillRect(-dialR * 1.2, -dialR * 1.2, dialR * 2.4, dialR * 2.4);
      ctx.strokeStyle = lightDial ? 'rgba(80,68,55,0.14)' : 'rgba(255,255,255,0.10)';
      ctx.lineWidth = 0.85;
      for (let rad = dialR * 0.14; rad < dialR * 0.88; rad += Math.max(3.5, dialR * 0.055)) {
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2;
          const wave = Math.sin(a * 24) * 1.6;
          const x = Math.cos(a) * (rad + wave);
          const y = Math.sin(a) * (rad + wave);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (tex === 'meteorite') {
      ctx.fillStyle = dialColor;
      ctx.fillRect(-dialR * 1.2, -dialR * 1.2, dialR * 2.4, dialR * 2.4);
      // Widmanstatten crystalline bands
      for (let i = 0; i < 24; i++) {
        ctx.save();
        ctx.rotate((rand() - 0.5) * Math.PI);
        const y = (rand() - 0.5) * dialR * 2;
        const h = 2 + rand() * (dialR * 0.12);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(20,24,32,0.18)';
        ctx.fillRect(-dialR * 1.4, y, dialR * 2.8, h);
        ctx.restore();
      }
    } else if (tex === 'aventurine') {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, dialR);
      g.addColorStop(0, shiftColor(dialColor, 18));
      g.addColorStop(1, '#050918');
      ctx.fillStyle = g;
      ctx.fillRect(-dialR * 1.2, -dialR * 1.2, dialR * 2.4, dialR * 2.4);
      for (let i = 0; i < 85; i++) {
        const sx = (rand() - 0.5) * dialR * 1.9;
        const sy = (rand() - 0.5) * dialR * 1.9;
        const sr = 0.5 + rand() * 1.25;
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(timeSec * 1.4 + i));
        ctx.fillStyle = i % 4 === 0 ? `rgba(250,224,155,${alpha})` : `rgba(220,235,255,${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (tex === 'linen') {
      ctx.fillStyle = dialColor;
      ctx.fillRect(-dialR * 1.2, -dialR * 1.2, dialR * 2.4, dialR * 2.4);
      // Horizontal embossed Nautilus bars
      const step = Math.max(5, dialR * 0.11);
      for (let y = -dialR; y < dialR; y += step) {
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(-dialR, y, dialR * 2, 1.5);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(-dialR, y + 1.5, dialR * 2, 1.2);
      }
    } else if (tex === 'skeleton') {
      // Deep openworked chamber with mechanical gears, bridges & ruby jewels
      ctx.fillStyle = '#0c0e13';
      ctx.fillRect(-dialR * 1.2, -dialR * 1.2, dialR * 2.4, dialR * 2.4);

      // Rotating brass gear wheels
      const gears = [
        { x: -dialR * 0.28, y: -dialR * 0.24, r: dialR * 0.28, teeth: 14, col: '#caa459', speed: 0.4 },
        { x: dialR * 0.26, y: -dialR * 0.2, r: dialR * 0.22, teeth: 12, col: '#9da5b2', speed: -0.6 },
        { x: 0, y: dialR * 0.05, r: dialR * 0.32, teeth: 18, col: '#b8944c', speed: 0.25 },
        { x: -dialR * 0.3, y: dialR * 0.28, r: dialR * 0.2, teeth: 10, col: '#8c94a0', speed: -0.8 }
      ];
      for (const gr of gears) {
        ctx.save();
        ctx.translate(gr.x, gr.y);
        ctx.rotate(timeSec * gr.speed);
        ctx.strokeStyle = gr.col;
        ctx.lineWidth = Math.max(1.5, dialR * 0.032);
        ctx.beginPath();
        ctx.arc(0, 0, gr.r * 0.82, 0, Math.PI * 2);
        ctx.stroke();
        // Spokes
        for (let s = 0; s < 5; s++) {
          const sa = (s / 5) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(sa) * gr.r * 0.82, Math.sin(sa) * gr.r * 0.82);
          ctx.stroke();
        }
        // Teeth
        for (let t = 0; t < gr.teeth; t++) {
          const ta = (t / gr.teeth) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ta) * gr.r * 0.82, Math.sin(ta) * gr.r * 0.82);
          ctx.lineTo(Math.cos(ta) * gr.r, Math.sin(ta) * gr.r);
          ctx.stroke();
        }
        // Synthetic ruby pivot jewel
        ctx.fillStyle = '#c81e52';
        ctx.beginPath();
        ctx.arc(0, 0, gr.r * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Architectural anthracite bridges
      ctx.strokeStyle = '#474d59';
      ctx.lineWidth = Math.max(4, dialR * 0.09);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-dialR * 0.85, -dialR * 0.35);
      ctx.quadraticCurveTo(0, -dialR * 0.1, dialR * 0.85, -dialR * 0.35);
      ctx.moveTo(-dialR * 0.78, dialR * 0.42);
      ctx.quadraticCurveTo(0, dialR * 0.18, dialR * 0.78, dialR * 0.42);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      const g = ctx.createRadialGradient(-dialR * 0.25, -dialR * 0.25, 0, 0, 0, dialR * 1.1);
      g.addColorStop(0, shiftColor(dialColor, 12));
      g.addColorStop(1, shiftColor(dialColor, -14));
      ctx.fillStyle = g;
      ctx.fillRect(-dialR * 1.2, -dialR * 1.2, dialR * 2.4, dialR * 2.4);
    }

    // Inner chapter ring shadow
    ctx.save();
    buildCasePath(ctx, shape, dialR);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = dialR * 0.06;
    ctx.stroke();
    ctx.restore();

    // Minute track ticks
    const tickCol = lightDial ? 'rgba(30,26,22,0.52)' : 'rgba(240,235,224,0.48)';
    if (shape !== 'tank' && shape !== 'oval') {
      ctx.strokeStyle = tickCol;
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const rOut = dialR * 0.94;
        const rIn = i % 5 === 0 ? dialR * 0.88 : dialR * 0.91;
        ctx.lineWidth = i % 5 === 0 ? 1.2 : 0.7;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        ctx.stroke();
      }
    }

    // Brand Signature "VALENCOUR / GENÈVE"
    ctx.fillStyle = lightDial ? '#231d19' : '#ebe4d6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.max(6, dialR * 0.095)}px Georgia, "Times New Roman", serif`;
    ctx.fillText('VALENCOUR', 0, -dialR * 0.36);
    ctx.font = `500 ${Math.max(4.5, dialR * 0.058)}px ui-sans-serif, system-ui, sans-serif`;
    ctx.fillStyle = lightDial ? 'rgba(40,32,26,0.68)' : 'rgba(225,215,196,0.72)';
    ctx.fillText('GENÈVE', 0, -dialR * 0.25);

    // Hour Indices
    drawIndices(ctx, watch, metal, dialR, lightDial);

    // Complications
    const comps = watch.complications || [];
    if (comps.includes('chronograph')) drawChronoSubdials(ctx, dialR, lightDial, dialColor, timeSec);
    if (comps.includes('moonphase')) drawMoonphase(ctx, dialR, metal);
    if (comps.includes('tourbillon')) drawTourbillon(ctx, dialR, metal, timeSec);
    if (comps.includes('power-reserve')) drawPowerReserve(ctx, dialR, lightDial, metal);
    if (comps.includes('small-seconds') && !comps.includes('chronograph') && !comps.includes('tourbillon')) {
      drawSmallSeconds(ctx, dialR, lightDial, timeSec);
    }
    if (comps.includes('date')) drawDateWindow(ctx, dialR, shape, lightDial);

    // Hands
    drawHands(ctx, watch, metal, dialR, lightDial, timeSec);

    // Curved Sapphire Crystal Glare
    ctx.save();
    ctx.rotate(-0.55 + lightShift * 0.35);
    const glare = ctx.createLinearGradient(-dialR, -dialR, dialR * 0.6, dialR * 0.6);
    glare.addColorStop(0, 'rgba(255,255,255,0.22)');
    glare.addColorStop(0.28, 'rgba(255,255,255,0.06)');
    glare.addColorStop(0.45, 'rgba(255,255,255,0)');
    glare.addColorStop(1, 'rgba(255,255,255,0.05)');
    ctx.fillStyle = glare;
    ctx.fillRect(-dialR * 1.4, -dialR * 1.4, dialR * 2.8, dialR * 2.8);
    ctx.restore();

    ctx.restore();
  }

  function drawIndices(ctx, watch, metal, dialR, lightDial) {
    const idx = watch.indexStyle || 'baton';
    const shape = watch.caseShape || 'round';
    const comps = watch.complications || [];
    const markerCol = watch.metalKey === 'ceramic' ? '#d8dde5' : (lightDial ? '#2a2420' : metal.light);
    const romans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

    for (let i = 0; i < 12; i++) {
      // Skip markers overlapped by date or tourbillon
      if (i === 3 && comps.includes('date')) continue;
      if (i === 6 && (comps.includes('tourbillon') || comps.includes('moonphase'))) continue;

      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const rx = shape === 'tank' ? dialR * 0.56 : shape === 'oval' ? dialR * 0.64 : dialR * 0.78;
      const ry = shape === 'tank' ? dialR * 0.80 : shape === 'oval' ? dialR * 0.82 : dialR * 0.78;
      const x = Math.cos(a) * rx;
      const y = Math.sin(a) * ry;

      ctx.save();
      ctx.translate(x, y);

      if (idx === 'roman') {
        ctx.fillStyle = lightDial ? '#201b17' : metal.light;
        ctx.font = `600 ${Math.max(7.5, dialR * 0.13)}px Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(romans[i], 0, 0);
      } else if (idx === 'arabic') {
        ctx.fillStyle = lightDial ? '#231e1a' : '#f1ece2';
        ctx.font = `600 ${Math.max(8, dialR * 0.135)}px ui-sans-serif, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i === 0 ? 12 : i), 0, 0);
      } else if (idx === 'diver') {
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = '#f2f7ec';
        ctx.strokeStyle = metal.mid;
        ctx.lineWidth = 1.2;
        if (i === 0) {
          ctx.beginPath();
          ctx.moveTo(0, dialR * 0.08);
          ctx.lineTo(-dialR * 0.075, -dialR * 0.06);
          ctx.lineTo(dialR * 0.075, -dialR * 0.06);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (i % 3 === 0) {
          ctx.beginPath();
          ctx.roundRect(-dialR * 0.038, -dialR * 0.075, dialR * 0.076, dialR * 0.15, 1.5);
          ctx.fill(); ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, dialR * 0.048, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        }
      } else if (idx === 'diamond') {
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = metal.light;
        ctx.fillRect(-dialR * 0.036, -dialR * 0.056, dialR * 0.072, dialR * 0.112);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-dialR * 0.025, -dialR * 0.044, dialR * 0.05, dialR * 0.088);
      } else {
        // Faceted baton markers
        ctx.rotate(a + Math.PI / 2);
        const w = i === 0 ? dialR * 0.052 : dialR * 0.034;
        const h = i % 3 === 0 ? dialR * 0.15 : dialR * 0.125;
        ctx.fillStyle = markerCol;
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(-w / 2, -h / 2, w * 0.45, h);
      }
      ctx.restore();
    }
  }

  function drawChronoSubdials(ctx, dialR, lightDial, dialColor, timeSec) {
    const subs = [
      { x: -dialR * 0.38, y: 0, angle: (timeSec * 0.12) % (Math.PI * 2) },
      { x: dialR * 0.38, y: 0, angle: (timeSec * 0.03) % (Math.PI * 2) },
      { x: 0, y: dialR * 0.38, angle: ((timeSec % 60) / 60) * Math.PI * 2 - Math.PI / 2 }
    ];
    const subR = dialR * 0.21;
    const isPanda = lightDial;

    for (const s of subs) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.beginPath();
      ctx.arc(0, 0, subR, 0, Math.PI * 2);
      ctx.fillStyle = isPanda ? '#16181e' : shiftColor(dialColor, -14);
      ctx.fill();
      ctx.strokeStyle = isPanda ? 'rgba(180,180,185,0.5)' : 'rgba(220,210,190,0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Subdial ticks
      ctx.strokeStyle = 'rgba(240,240,245,0.55)';
      ctx.lineWidth = 0.7;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * subR * 0.72, Math.sin(a) * subR * 0.72);
        ctx.lineTo(Math.cos(a) * subR * 0.92, Math.sin(a) * subR * 0.92);
        ctx.stroke();
      }
      // Subdial hand
      ctx.rotate(s.angle);
      ctx.strokeStyle = '#e5c475';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-subR * 0.2, 0);
      ctx.lineTo(subR * 0.75, 0);
      ctx.stroke();
      ctx.fillStyle = '#e5c475';
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawMoonphase(ctx, dialR, metal) {
    ctx.save();
    ctx.translate(0, dialR * 0.36);
    const r = dialR * 0.22;
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI, 0);
    ctx.quadraticCurveTo(r * 0.5, -r * 0.22, 0, 0);
    ctx.quadraticCurveTo(-r * 0.5, -r * 0.22, -r, 0);
    ctx.closePath();
    ctx.save();
    ctx.clip();

    // Midnight sky disc
    ctx.fillStyle = '#0d1a3d';
    ctx.fillRect(-r, -r, r * 2, r * 2);
    // Golden full moon
    ctx.fillStyle = '#f2d079';
    ctx.beginPath();
    ctx.arc(-r * 0.26, -r * 0.45, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    // Stars
    ctx.fillStyle = '#f7e6b2';
    for (const [sx, sy] of [[0.35, -0.52], [0.15, -0.7], [0.55, -0.32], [-0.62, -0.35]]) {
      ctx.beginPath();
      ctx.arc(sx * r, sy * r, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = metal.light;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();
  }

  function drawTourbillon(ctx, dialR, metal, timeSec) {
    ctx.save();
    ctx.translate(0, dialR * 0.39);
    const r = dialR * 0.25;

    // Aperture depth
    ctx.fillStyle = '#090b10';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = metal.light;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Live rotating 60-second flying tourbillon cage!
    ctx.save();
    ctx.rotate((timeSec * Math.PI * 2) / 14);
    ctx.strokeStyle = '#e5c475';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85);
      ctx.stroke();
    }
    // Oscillating balance rim
    ctx.strokeStyle = '#cfd6e0';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Bridge bar + ruby jewel
    ctx.strokeStyle = metal.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
    ctx.fillStyle = '#d11d53';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPowerReserve(ctx, dialR, lightDial, metal) {
    ctx.save();
    ctx.translate(-dialR * 0.36, -dialR * 0.34);
    const r = dialR * 0.18;
    ctx.strokeStyle = lightDial ? 'rgba(30,25,20,0.6)' : 'rgba(235,220,185,0.65)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();
    // Indicator hand pointing near 80% reserve
    ctx.strokeStyle = '#d4a84f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(-Math.PI * 0.32) * r * 0.9, Math.sin(-Math.PI * 0.32) * r * 0.9);
    ctx.stroke();
    ctx.restore();
  }

  function drawSmallSeconds(ctx, dialR, lightDial, timeSec) {
    ctx.save();
    ctx.translate(0, dialR * 0.42);
    const r = dialR * 0.19;
    ctx.strokeStyle = lightDial ? 'rgba(30,26,22,0.35)' : 'rgba(235,228,215,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(((timeSec % 60) / 60) * Math.PI * 2 - Math.PI / 2);
    ctx.strokeStyle = lightDial ? '#1a3875' : '#e5c475';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.2, 0);
    ctx.lineTo(r * 0.82, 0);
    ctx.stroke();
    ctx.restore();
  }

  function drawDateWindow(ctx, dialR, shape, lightDial) {
    const dx = shape === 'tank' ? dialR * 0.46 : dialR * 0.62;
    const w = dialR * 0.21;
    const h = dialR * 0.17;
    ctx.save();
    ctx.fillStyle = lightDial ? '#ffffff' : '#f4f0e8';
    ctx.strokeStyle = 'rgba(180,165,140,0.85)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(dx - w / 2, -h / 2, w, h, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#18181b';
    ctx.font = `700 ${Math.max(7, dialR * 0.11)}px ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const day = new Date().getDate();
    ctx.fillText(String(day), dx, 0.5);
    ctx.restore();
  }

  function drawHands(ctx, watch, metal, dialR, lightDial, timeSec) {
    const style = watch.handStyle || 'dauphine';
    const comps = watch.complications || [];
    const customTime = watch._customTime; // { h, m, s } optional

    let h, m, s;
    if (customTime) {
      h = customTime.h; m = customTime.m; s = customTime.s;
    } else {
      const now = new Date();
      h = now.getHours() % 12;
      m = now.getMinutes();
      s = now.getSeconds() + now.getMilliseconds() / 1000;
    }

    const hAngle = ((h + m / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const mAngle = ((m + s / 60) / 60) * Math.PI * 2 - Math.PI / 2;
    const sAngle = (s / 60) * Math.PI * 2 - Math.PI / 2;

    const handMain = style === 'breguet' && lightDial
      ? '#173e8c'
      : (watch.metalKey === 'ceramic' ? '#eef2f7' : (lightDial && watch.metalKey === 'steel' ? '#1c2a44' : metal.light));
    const handShade = lightDial ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.45)';

    // GMT 4th hand
    if (comps.includes('gmt')) {
      const gmtA = ((h + 6) / 24) * Math.PI * 2 - Math.PI / 2;
      ctx.save();
      ctx.rotate(gmtA);
      ctx.strokeStyle = '#d4382c';
      ctx.lineWidth = Math.max(1.5, dialR * 0.025);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dialR * 0.76, 0);
      ctx.stroke();
      ctx.fillStyle = '#d4382c';
      ctx.beginPath();
      ctx.moveTo(dialR * 0.84, 0);
      ctx.lineTo(dialR * 0.68, -dialR * 0.06);
      ctx.lineTo(dialR * 0.68, dialR * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function paintHand(angle, len, width) {
      ctx.save();
      ctx.rotate(angle);
      ctx.shadowColor = handShade;
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = handMain;

      if (style === 'dauphine') {
        ctx.beginPath();
        ctx.moveTo(-len * 0.14, 0);
        ctx.lineTo(0, -width);
        ctx.lineTo(len, 0);
        ctx.lineTo(0, width);
        ctx.closePath();
        ctx.fill();
        // Faceted center spine shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.moveTo(-len * 0.14, 0);
        ctx.lineTo(len, 0);
        ctx.lineTo(0, width);
        ctx.closePath();
        ctx.fill();
      } else if (style === 'breguet') {
        ctx.strokeStyle = handMain;
        ctx.lineWidth = width * 0.85;
        ctx.beginPath();
        ctx.moveTo(-len * 0.16, 0);
        ctx.lineTo(len * 0.72, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(len * 0.79, 0, width * 1.45, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(len * 0.88, 0);
        ctx.lineTo(len, 0);
        ctx.stroke();
      } else if (style === 'mercedes') {
        ctx.beginPath();
        ctx.roundRect(-len * 0.12, -width * 0.65, len * 1.12, width * 1.3, width);
        ctx.fill();
        ctx.fillStyle = '#eff5e9';
        ctx.fillRect(len * 0.15, -width * 0.34, len * 0.65, width * 0.68);
        if (len < dialR * 0.65) {
          ctx.fillStyle = handMain;
          ctx.beginPath();
          ctx.arc(len * 0.62, 0, width * 1.65, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#eff5e9';
          ctx.beginPath();
          ctx.arc(len * 0.62, 0, width * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Baton / Sword
        ctx.beginPath();
        ctx.moveTo(-len * 0.14, -width * 0.6);
        ctx.lineTo(len * 0.86, -width * 0.75);
        ctx.lineTo(len, 0);
        ctx.lineTo(len * 0.86, width * 0.75);
        ctx.lineTo(-len * 0.14, width * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(len * 0.14, -width * 0.26, len * 0.66, width * 0.52);
      }
      ctx.restore();
    }

    paintHand(hAngle, dialR * 0.52, Math.max(2.6, dialR * 0.056));
    paintHand(mAngle, dialR * 0.74, Math.max(2.1, dialR * 0.044));

    // Sweep second hand (when no small-seconds)
    if (!comps.includes('small-seconds')) {
      ctx.save();
      ctx.rotate(sAngle);
      ctx.strokeStyle = comps.includes('chronograph') ? '#c9a354' : (lightDial ? '#8f2525' : '#e6c576');
      ctx.lineWidth = Math.max(1.1, dialR * 0.018);
      ctx.beginPath();
      ctx.moveTo(-dialR * 0.22, 0);
      ctx.lineTo(dialR * 0.83, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Center pinion cap
    ctx.fillStyle = metal.accent;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(3, dialR * 0.055), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  /**
   * Main Watch Renderer: draws any watch onto a target Canvas 2D context
   */
  function drawWatch(ctx, watch, cx, cy, R, opts = {}) {
    const metals = root.ValencourCatalog.METAL_PALETTES;
    const metal = metals[watch.metalKey] || metals.steel;
    const lightShift = opts.lightShift || 0;
    const timeSec = opts.timeSec != null ? opts.timeSec : performance.now() / 1000;

    ctx.save();
    ctx.translate(cx, cy);
    if (opts.rotation) ctx.rotate(opts.rotation);

    if (!opts.skipStrap) {
      drawStrap(ctx, watch, metal, R, opts);
    }
    drawLugsAndCrown(ctx, watch, metal, R, lightShift);
    drawBezel(ctx, watch, metal, R, lightShift, timeSec);
    drawDial(ctx, watch, metal, R, lightShift, timeSec);

    ctx.restore();
  }

  /**
   * Renders a high-DPI crisp watch image directly into a <canvas> element
   */
  function renderWatchCardCanvas(canvas, watch, opts = {}) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = opts.width || 240;
    const h = opts.height || 290;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Subtle luxury studio spotlight behind watch
    const bgGlow = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.56);
    if (watch.gender === 'women') {
      bgGlow.addColorStop(0, 'rgba(218, 178, 152, 0.24)');
      bgGlow.addColorStop(1, 'rgba(250, 244, 238, 0)');
    } else {
      bgGlow.addColorStop(0, 'rgba(205, 168, 96, 0.16)');
      bgGlow.addColorStop(1, 'rgba(12, 14, 18, 0)');
    }
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, w, h);

    const R = Math.min(w, h) * 0.295;
    drawWatch(ctx, watch, w / 2, h / 2, R, {
      strapLength: R * 1.48,
      lightShift: opts.lightShift || 0,
      timeSec: opts.timeSec
    });
  }

  root.ValencourRenderer = {
    drawWatch,
    renderWatchCardCanvas,
    hexToRgb,
    shiftColor,
    rgba
  };
})(typeof window !== 'undefined' ? window : globalThis);
