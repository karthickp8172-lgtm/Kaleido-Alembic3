/**
 * Kaleido Alembic — Distinct Game Objects & Visual Identities
 * Renders Symmetry Shards, Charged Nodes, Connecting Rails,
 * Elixir Containers, Flasks, and Symmetry-Axis Indicators.
 */
window.ALEMBIC_OBJECTS = {
  /**
   * 1. Symmetry-Axis Indicators: dashed golden-cyan radial lines with diamond markers
   */
  drawSymmetryAxis(ctx, angle, maxRadius, isHighlighted = false) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.setLineDash([6, 6]);
    ctx.moveTo(-maxRadius, 0);
    ctx.lineTo(maxRadius, 0);
    ctx.lineWidth = isHighlighted ? 1.8 : 1;
    ctx.strokeStyle = isHighlighted
      ? 'rgba(116, 235, 213, 0.55)'
      : 'rgba(229, 193, 88, 0.22)';
    ctx.stroke();
    ctx.setLineDash([]);

    // Diamond axis markers at both ends
    [-maxRadius, maxRadius].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, -5);
      ctx.lineTo(x + 5, 0);
      ctx.lineTo(x, 5);
      ctx.lineTo(x - 5, 0);
      ctx.closePath();
      ctx.fillStyle = isHighlighted ? '#74ebd5' : '#d4af37';
      ctx.fill();
    });
    ctx.restore();
  },

  /**
   * 2. Connecting Rails: brass/obsidian conduits linking core to outer nodes
   */
  drawConnectingRail(ctx, angle, rStart, rEnd, color, isCharged) {
    ctx.save();
    const x0 = Math.cos(angle) * rStart;
    const y0 = Math.sin(angle) * rStart;
    const x1 = Math.cos(angle) * rEnd;
    const y1 = Math.sin(angle) * rEnd;

    // Base obsidian/brass rail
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
      ctx.shadowBlur = 12;
      ctx.stroke();
    }
    ctx.restore();
  },

  /**
   * 3. Symmetry Shards: faceted crystal diamond inside each glass pane
   */
  drawSymmetryShard(ctx, cx, cy, angle, color, size = 11) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.65, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.65, 0);
    ctx.closePath();

    ctx.fillStyle = color + '55';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.stroke();
    ctx.restore();
  },

  /**
   * 4. Charged Nodes: octagonal/circular medallions on the outer bezel
   */
  drawChargedNode(ctx, x, y, tincture, isCharged) {
    ctx.save();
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

    // Charge polarity badge (+ or -)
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
   * 5. Elixir Containers: ornate vessels around the rim that fill with resonance
   */
  drawElixirContainer(ctx, x, y, fillRatio, color) {
    ctx.save();
    ctx.translate(x, y);

    // Vessel body
    ctx.beginPath();
    ctx.roundRect(-8, -10, 16, 20, 4);
    ctx.fillStyle = '#121521';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#d4af37';
    ctx.stroke();

    // Glowing elixir level
    const h = Math.max(0, Math.min(1, fillRatio)) * 16;
    if (h > 0) {
      ctx.fillStyle = color;
      ctx.fillRect(-6, 8 - h, 12, h);
    }

    // Brass cap
    ctx.fillStyle = '#b89242';
    ctx.fillRect(-5, -13, 10, 3);
    ctx.restore();
  },

  /**
   * 6. Alchemical Flasks: rounded-bottom flasks with neck, glowing aura & bubbles
   */
  drawFlask(ctx, x, y, color, isActive, timeMs = 0) {
    ctx.save();
    ctx.translate(x, y);

    if (isActive) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 14 + Math.sin(timeMs * 0.006) * 4;
    }

    // Flask bulb
    ctx.beginPath();
    ctx.arc(0, 4, 8, 0, Math.PI * 2);
    ctx.fillStyle = isActive ? color : '#1a1e2e';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = isActive ? '#ffeaa7' : '#8c7335';
    ctx.stroke();

    // Flask neck
    ctx.beginPath();
    ctx.rect(-3, -9, 6, 8);
    ctx.fillStyle = '#141724';
    ctx.fill();
    ctx.stroke();

    // Rim
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(-4.5, -11, 9, 2.5);

    // Rising pure elixir bubbles when active
    if (isActive) {
      ctx.shadowBlur = 0;
      for (let b = 0; b < 3; b++) {
        const phase = ((timeMs * 0.002 + b * 0.33) % 1);
        const by = 6 - phase * 20;
        const bx = Math.sin(phase * Math.PI * 2 + b) * 2.5;
        ctx.beginPath();
        ctx.arc(bx, by, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${1 - phase})`;
        ctx.fill();
      }
    }
    ctx.restore();
  }
};
