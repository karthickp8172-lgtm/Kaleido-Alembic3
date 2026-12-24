/**
 * Kaleido Alembic — Animated Game Objects & Visual Identities
 * Renders Symmetry Shards, Charged Nodes, Connecting Rails,
 * Elixir Containers, Flasks (with temp/steam/shake), and Symmetry Axes.
 */
window.ALEMBIC_OBJECTS = {
  /**
   * 1. Symmetry-Axis Indicators: animated dashed flow + pulsing diamond markers
   */
  drawSymmetryAxis(ctx, angle, maxRadius, isHighlighted = false, timeMs = 0) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -(timeMs * 0.015) % 12;
    ctx.moveTo(-maxRadius, 0);
    ctx.lineTo(maxRadius, 0);
    ctx.lineWidth = isHighlighted ? 1.8 : 1;
    ctx.strokeStyle = isHighlighted
      ? 'rgba(116, 235, 213, 0.6)'
      : 'rgba(229, 193, 88, 0.22)';
    ctx.stroke();
    ctx.setLineDash([]);

    const pulse = isHighlighted ? 1 + Math.sin(timeMs * 0.005) * 0.2 : 1;
    [-maxRadius, maxRadius].forEach((x) => {
      ctx.save();
      ctx.translate(x, 0);
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 5);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fillStyle = isHighlighted ? '#74ebd5' : '#d4af37';
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  },

  /**
   * 2. Connecting Rails: conduits with multi-bead charge-colored energy streams
   */
  drawConnectingRail(ctx, angle, rStart, rEnd, color, isCharged, timeMs = 0, polarity = '+') {
    ctx.save();
    const x0 = Math.cos(angle) * rStart;
    const y0 = Math.sin(angle) * rStart;
    const x1 = Math.cos(angle) * rEnd;
    const y1 = Math.sin(angle) * rEnd;

    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1b1f2e';
    ctx.stroke();

    if (isCharged) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.stroke();

      // Multi-bead energy stream colored by node charge
      const streamColor = polarity === '+' ? '#ffeaa7' : polarity === '-' ? '#74ebd5' : '#ffffff';
      const basePhase = (timeMs * 0.0018) % 1;
      for (let b = 0; b < 3; b++) {
        const p = (basePhase + b * 0.333) % 1;
        const r = rStart + p * (rEnd - rStart);
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * r, Math.sin(angle) * r, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = streamColor;
        ctx.fill();
      }
    }
    ctx.restore();
  },

  /**
   * 3. Symmetry Shards: smooth scaling, glowing outlines & shimmer
   */
  drawSymmetryShard(ctx, cx, cy, angle, color, size = 11, isAligned = false, isHovered = false, timeMs = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    const scale = isHovered ? 1.16 : isAligned ? 1.06 + Math.sin(timeMs * 0.005) * 0.04 : 1;
    ctx.scale(scale, scale);

    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.65, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.65, 0);
    ctx.closePath();

    ctx.fillStyle = isAligned ? color + '88' : color + '44';
    ctx.fill();

    if (isAligned || isHovered) {
      ctx.shadowColor = color;
      ctx.shadowBlur = isHovered ? 12 : 8;
    }
    ctx.lineWidth = isAligned ? 1.6 : 1.1;
    ctx.strokeStyle = isAligned ? '#ffeaa7' : 'rgba(255, 255, 255, 0.5)';
    ctx.stroke();
    ctx.restore();
  },

  /**
   * 4. Charged Nodes: pulsing aura, orbiting spark particles & polarity badge
   */
  drawChargedNode(ctx, x, y, tincture, isCharged, timeMs = 0) {
    ctx.save();

    if (isCharged) {
      const pulseR = 22 + Math.sin(timeMs * 0.006) * 3;
      ctx.beginPath();
      ctx.arc(x, y, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = tincture.color + '66';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Orbiting electrical spark
      const sparkAng = timeMs * 0.004;
      ctx.beginPath();
      ctx.arc(x + Math.cos(sparkAng) * 23, y + Math.sin(sparkAng) * 23, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffeaa7';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.fillStyle = isCharged ? tincture.color : '#141724';
    ctx.fill();
    ctx.lineWidth = isCharged ? 3 : 1.5;
    ctx.strokeStyle = isCharged ? '#ffeaa7' : tincture.color;
    ctx.stroke();

    if (isCharged) {
      ctx.shadowColor = tincture.color;
      ctx.shadowBlur = 14;
    }
    ctx.fillStyle = isCharged ? '#0d0f17' : tincture.color;
    ctx.font = 'bold 15px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tincture.symbol, x, y + 1);

    // Charge polarity badge (+, -, ◇)
    const polarity = tincture.wild ? '◇' : (['ruby', 'amber', 'amethyst'].includes(tincture.key) ? '+' : '−');
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(x + 14, y - 14, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#0d0f17';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#d4af37';
    ctx.stroke();
    ctx.fillStyle = '#ffeaa7';
    ctx.font = 'bold 10px Inter, sans-serif';
    ctx.fillText(polarity, x + 14, y - 13.5);
    ctx.restore();
  },

  /**
   * 5. Elixir Containers: swirling liquid wave, glowing bubbles & collection aura
   */
  drawElixirContainer(ctx, x, y, fillRatio, color, timeMs = 0) {
    ctx.save();
    ctx.translate(x, y);

    const full = fillRatio >= 1;
    if (full) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 12 + Math.sin(timeMs * 0.006) * 4;
    }

    ctx.beginPath();
    ctx.roundRect(-8, -10, 16, 20, 4);
    ctx.fillStyle = '#121521';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = full ? '#ffeaa7' : '#d4af37';
    ctx.stroke();

    const h = Math.max(0, Math.min(1, fillRatio)) * 16;
    if (h > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-6, -8, 12, 16, 2);
      ctx.clip();

      const wave = Math.sin(timeMs * 0.006) * 1.4;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-6, 8);
      ctx.lineTo(-6, 8 - h + wave);
      ctx.quadraticCurveTo(0, 8 - h - wave, 6, 8 - h + wave);
      ctx.lineTo(6, 8);
      ctx.closePath();
      ctx.fill();

      if (full) {
        const bp = (timeMs * 0.003) % 1;
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.arc(Math.sin(bp * 6) * 2, 7 - bp * 13, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#b89242';
    ctx.fillRect(-5, -13, 10, 3);
    ctx.restore();
  },

  /**
   * 6. Alchemical Flasks: liquid movement, bubbles, temp color shift, steam & overheat shake
   */
  drawFlask(ctx, x, y, color, isActive, timeMs = 0, temp = 0) {
    ctx.save();
    const shake = temp >= 75 ? (Math.sin(timeMs * 0.09) * ((temp - 70) * 0.08)) : 0;
    ctx.translate(x + shake, y + (shake * 0.5));

    const liquidColor = temp >= 75 ? '#ff4757' : temp >= 45 ? '#f39c12' : color;

    if (isActive || temp >= 65) {
      ctx.shadowColor = liquidColor;
      ctx.shadowBlur = 12 + Math.sin(timeMs * 0.006) * 4;
    }

    ctx.beginPath();
    ctx.arc(0, 4, 8, 0, Math.PI * 2);
    ctx.fillStyle = (isActive || temp > 15) ? liquidColor : '#1a1e2e';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = temp >= 75 ? '#ff6b81' : isActive ? '#ffeaa7' : '#8c7335';
    ctx.stroke();

    ctx.beginPath();
    ctx.rect(-3, -9, 6, 8);
    ctx.fillStyle = '#141724';
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d4af37';
    ctx.fillRect(-4.5, -11, 9, 2.5);

    // Rising bubbles when active or heating
    if (isActive || temp >= 35) {
      ctx.shadowBlur = 0;
      for (let b = 0; b < 3; b++) {
        const phase = ((timeMs * 0.0022 + b * 0.33) % 1);
        const by = 6 - phase * 18;
        const bx = Math.sin(phase * Math.PI * 2 + b) * 2.5;
        ctx.beginPath();
        ctx.arc(bx, by, 1.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${1 - phase})`;
        ctx.fill();
      }
    }

    // Steam wisps when overheating (temp >= 50)
    if (temp >= 50) {
      ctx.shadowBlur = 0;
      for (let s = 0; s < 2; s++) {
        const sp = ((timeMs * 0.0016 + s * 0.5) % 1);
        ctx.beginPath();
        ctx.arc(Math.sin(sp * 5 + s) * 4, -12 - sp * 14, 2 + sp * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 225, 235, ${(1 - sp) * 0.45})`;
        ctx.fill();
      }
    }
    ctx.restore();
  }
};
