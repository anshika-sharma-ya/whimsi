'use strict';

const trc = (s, v) => (window.WhimsiI18n ? window.WhimsiI18n.t(s, v) : s);

// Share cards: draws 1080x1920 "story" PNGs on a canvas, entirely in the browser.
// Uses the same SVG stickers as the UI. Nothing is uploaded anywhere.
//
//   WhimsiCards.scoreCard({ guesserName, creatorName, tierTitle, tierSticker, score, total, percent })
//   WhimsiCards.winnerCard({ winnerName, creatorName, score, total, tierTitle })
//   WhimsiCards.duelCard({ a: { name, percent }, b: { name, percent } })   // percent = how well that person knows the other
// Each returns a Promise<Blob> (image/png).

(function () {
  const W = 1080;
  const H = 1920;
  const INK = '#1f1a1c';
  const HOT = '#ee6aa7';
  const SUN = '#ffe9a8';
  const SERIF = '"Instrument Serif", Georgia, "Times New Roman", serif';
  const HAND = '"Caveat", "Segoe Script", cursive';
  const SANS = '"DM Sans", system-ui, -apple-system, "Segoe UI", sans-serif';

  async function loadFonts() {
    try {
      await Promise.race([
        Promise.all([
          document.fonts.load('italic 100px "Instrument Serif"'),
          document.fonts.load('100px "Instrument Serif"'),
          document.fonts.load('700 60px "Caveat"'),
          document.fonts.load('700 40px "DM Sans"'),
        ]),
        new Promise((r) => setTimeout(r, 1500)),
      ]);
    } catch { /* fall back to system fonts */ }
  }

  function stickerImage(name) {
    return new Promise((resolve) => {
      const svg = window.WhimsiStickers.sticker(name);
      svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      svg.setAttribute('width', '256');
      svg.setAttribute('height', '256');
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  function drawSticker(ctx, img, cx, cy, size, rotation) {
    if (!img) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((rotation || 0) * Math.PI) / 180);
    if ('filter' in ctx) {
      const o = Math.max(3, size / 38);
      ctx.filter = `drop-shadow(${o}px 0 0 #fff) drop-shadow(${-o}px 0 0 #fff) drop-shadow(0 ${o}px 0 #fff) drop-shadow(0 ${-o}px 0 #fff) drop-shadow(${o * 1.6}px ${o * 2.6}px 0 rgba(31,26,28,.25))`;
    } else {
      // Safari has no ctx.filter: plain offset shadow instead of the white die-cut edge.
      ctx.shadowColor = 'rgba(31,26,28,.25)';
      ctx.shadowOffsetX = size / 30;
      ctx.shadowOffsetY = size / 20;
    }
    ctx.drawImage(img, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Chunky "sticker" panel: ink border plus offset shadow.
  function panel(ctx, x, y, w, h, fill, r, rotation) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(((rotation || 0) * Math.PI) / 180);
    roundRectPath(ctx, -w / 2 + 10, -h / 2 + 12, w, h, r);
    ctx.fillStyle = INK;
    ctx.fill();
    roundRectPath(ctx, -w / 2, -h / 2, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
  }

  function wrap(ctx, text, maxWidth) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  // Shrinks the font until the text fits on one line.
  function fitFont(ctx, text, maxWidth, startPx, family, style) {
    let px = startPx;
    for (; px > 36; px -= 4) {
      ctx.font = `${style || ''} ${px}px ${family}`.trim();
      if (ctx.measureText(text).width <= maxWidth) break;
    }
    return px;
  }

  function background(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#bfe9ee');
    g.addColorStop(0.38, '#e3f5f6');
    g.addColorStop(0.62, '#ffffff');
    g.addColorStop(1, '#ffc9e0');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function header(ctx, spark) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = INK;
    ctx.font = `italic 112px ${SERIF}`;
    ctx.fillText('whimsi', W / 2 - 40, 170);
    const w = ctx.measureText('whimsi').width;
    drawSticker(ctx, spark, W / 2 - 40 + w / 2 + 52, 126, 84, 8);
  }

  function footer(ctx, line) {
    ctx.textAlign = 'center';
    const text = trc(line || 'Think you know me? Try it');
    ctx.font = `700 46px ${SANS}`;
    const host = location.host;
    const pillW = Math.max(ctx.measureText(host).width + 90, 480);
    ctx.fillStyle = INK;
    ctx.font = `600 50px ${HAND}`;
    ctx.fillText(text, W / 2, H - 205);
    panel(ctx, W / 2 - pillW / 2, H - 170, pillW, 100, '#ffffff', 50, 0);
    ctx.fillStyle = INK;
    ctx.font = `700 44px ${SANS}`;
    ctx.fillText(host, W / 2, H - 104);
  }

  function toBlob(canvas) {
    return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error(trc('Could not make the image.')))), 'image/png'));
  }

  async function start(names) {
    await loadFonts();
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const imgs = {};
    await Promise.all(names.map(async (n) => { imgs[n] = await stickerImage(n); }));
    background(ctx);
    return { canvas, ctx, imgs };
  }

  async function scoreCard(d) {
    const { canvas, ctx, imgs } = await start([d.tierSticker || 'star', 'sparkle', 'star', 'heart', 'flower']);
    header(ctx, imgs.sparkle);

    ctx.textAlign = 'center';
    ctx.fillStyle = HOT;
    ctx.font = `700 64px ${HAND}`;
    const intro = trc("{a} took {b}'s test", { a: d.guesserName, b: d.creatorName });
    const introPx = fitFont(ctx, intro, 900, 64, HAND, '700');
    ctx.font = `700 ${introPx}px ${HAND}`;
    ctx.fillText(intro, W / 2, 310);

    drawSticker(ctx, imgs.star, 150, 470, 170, -14);
    drawSticker(ctx, imgs.heart, 930, 520, 150, 12);
    drawSticker(ctx, imgs[d.tierSticker || 'star'], W / 2, 640, 470, -4);

    ctx.fillStyle = INK;
    ctx.font = `150px ${SERIF}`;
    const lines = wrap(ctx, d.tierTitle, 900);
    lines.slice(0, 3).forEach((l, i) => ctx.fillText(l, W / 2, 1010 + i * 150));
    const afterTitle = 1010 + Math.min(lines.length, 3) * 150;

    const badgeY = Math.min(afterTitle + 10, 1290);
    panel(ctx, W / 2 - 330, badgeY, 660, 330, SUN, 56, -2);
    ctx.save();
    ctx.translate(W / 2, badgeY + 165);
    ctx.rotate((-2 * Math.PI) / 180);
    ctx.fillStyle = INK;
    ctx.font = `220px ${SERIF}`;
    ctx.fillText(`${d.score}/${d.total}`, 0, 52);
    ctx.fillStyle = '#5d5558';
    ctx.font = `500 50px ${SANS}`;
    ctx.fillText(trc('{p}% right', { p: d.percent }), 0, 130);
    ctx.restore();

    drawSticker(ctx, imgs.flower, 140, 1620, 150, 10);
    footer(ctx);
    return toBlob(canvas);
  }

  async function winnerCard(d) {
    const { canvas, ctx, imgs } = await start(['crown', 'sparkle', 'star', 'heart', 'flower']);
    header(ctx, imgs.sparkle);

    drawSticker(ctx, imgs.crown, W / 2, 560, 520, -5);
    drawSticker(ctx, imgs.star, 150, 430, 150, -14);
    drawSticker(ctx, imgs.heart, 940, 500, 150, 12);

    ctx.textAlign = 'center';
    ctx.fillStyle = HOT;
    ctx.font = `700 78px ${HAND}`;
    const line = trc('knows {name} best', { name: d.creatorName });
    const linePx = fitFont(ctx, line, 900, 78, HAND, '700');
    ctx.font = `700 ${linePx}px ${HAND}`;
    ctx.fillText(line, W / 2, 930);

    ctx.fillStyle = INK;
    const px = fitFont(ctx, d.winnerName, 880, 250, SERIF);
    ctx.font = `${px}px ${SERIF}`;
    ctx.fillText(d.winnerName, W / 2, 1130);

    panel(ctx, W / 2 - 360, 1250, 720, 250, SUN, 52, -2);
    ctx.save();
    ctx.translate(W / 2, 1375);
    ctx.rotate((-2 * Math.PI) / 180);
    ctx.fillStyle = INK;
    ctx.font = `170px ${SERIF}`;
    ctx.fillText(`${d.score}/${d.total}`, 0, 30);
    ctx.fillStyle = '#5d5558';
    ctx.font = `500 46px ${SANS}`;
    const tier = fitFont(ctx, d.tierTitle, 620, 46, SANS, '500');
    ctx.font = `500 ${tier}px ${SANS}`;
    ctx.fillText(d.tierTitle, 0, 100);
    ctx.restore();

    drawSticker(ctx, imgs.flower, 150, 1650, 150, 10);
    footer(ctx, 'Who knows you best? Try it');
    return toBlob(canvas);
  }

  // a and b: { name, percent } where percent is how well that person knows the other.
  async function duelCard(d) {
    const { canvas, ctx, imgs } = await start(['crown', 'sparkle', 'heart', 'star', 'flower']);
    header(ctx, imgs.sparkle);

    ctx.textAlign = 'center';
    ctx.fillStyle = HOT;
    ctx.font = `700 76px ${HAND}`;
    ctx.fillText(trc('head to head'), W / 2, 320);

    const tie = d.a.percent === d.b.percent;
    const winner = tie ? null : d.a.percent > d.b.percent ? d.a : d.b;
    const loser = tie ? null : winner === d.a ? d.b : d.a;

    // Two panels with a clear gutter; every text line is shrunk to fit inside its panel.
    const PW = 430;
    const PH = 640;
    const PY = 540;
    const col = (person, other, cx, tilt, isWinner) => {
      panel(ctx, cx - PW / 2, PY, PW, PH, isWinner ? SUN : '#ffffff', 56, tilt);
      ctx.save();
      ctx.translate(cx, PY + PH / 2);
      ctx.rotate((tilt * Math.PI) / 180);
      const inner = PW - 90;
      ctx.fillStyle = INK;
      const namePx = fitFont(ctx, person.name, inner, 84, SERIF);
      ctx.font = `${namePx}px ${SERIF}`;
      ctx.fillText(person.name, 0, -175);
      ctx.fillStyle = '#5d5558';
      const sub = trc('knows {name}', { name: other.name });
      const subPx = fitFont(ctx, sub, inner, 40, SANS, '500');
      ctx.font = `500 ${subPx}px ${SANS}`;
      ctx.fillText(sub, 0, -108);
      ctx.fillStyle = INK;
      const pct = `${person.percent}%`;
      const pctPx = fitFont(ctx, pct, inner, 220, SERIF);
      ctx.font = `${pctPx}px ${SERIF}`;
      ctx.fillText(pct, 0, 105);
      ctx.restore();
    };
    col(d.a, d.b, 285, -2, winner === d.a);
    col(d.b, d.a, 795, 2, winner === d.b);

    // the crown goes to the winner only; a tie gets a heart between the panels instead
    if (!tie) drawSticker(ctx, imgs.crown, winner === d.b ? 795 : 285, PY - 20, 190, winner === d.b ? 10 : -10);
    else drawSticker(ctx, imgs.heart, W / 2, PY + PH / 2, 130, 0);

    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    const result = tie ? trc('A dead heat') : trc('{a} knows {b} better', { a: winner.name, b: loser.name });
    const rpx = fitFont(ctx, result, 940, 120, SERIF);
    ctx.font = `${rpx}px ${SERIF}`;
    ctx.fillText(result, W / 2, PY + PH + 190);

    drawSticker(ctx, imgs.star, 170, 1560, 150, -14);
    drawSticker(ctx, imgs.flower, 910, 1580, 150, 10);
    footer(ctx, 'Who knows you better? Try it');
    return toBlob(canvas);
  }

  function save(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // Native share sheet with the image where the browser supports it (most phones); otherwise saves the file.
  async function share(blob, filename, text) {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
    }
    save(blob, filename);
    return 'saved';
  }

  window.WhimsiCards = { scoreCard, winnerCard, duelCard, save, share, size: { width: W, height: H } };
})();
