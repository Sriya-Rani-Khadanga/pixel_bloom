(function () {
  'use strict';

  function drawPixelShopScene(canvas, time) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;

    // Sky & clouds
    ctx.fillStyle = '#EAF3FF';
    ctx.fillRect(0, 0, w, h * 0.68);
    ctx.fillStyle = '#FFFCF8';
    ctx.fillRect(46, 34, 56, 16);
    ctx.fillRect(58, 24, 32, 12);
    ctx.fillRect(354, 48, 64, 16);
    ctx.fillRect(368, 38, 36, 12);

    // Meadow ground
    ctx.fillStyle = '#B8C9A5';
    ctx.fillRect(0, h * 0.68, w, h * 0.32);
    ctx.fillStyle = '#97B082';
    ctx.fillRect(0, h * 0.68, w, 6);

    // Cozy pixel flower shop cottage
    const sx = 128;
    const sy = 96;
    // Cottage body
    ctx.fillStyle = '#514451';
    ctx.fillRect(sx - 4, sy + 36, 232, 114);
    ctx.fillStyle = '#FFFCF8';
    ctx.fillRect(sx, sy + 40, 224, 106);

    // Striped awning
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#E98FA5' : '#FFFCF8';
      ctx.fillRect(sx - 8 + i * 17, sy + 28, 17, 26);
      ctx.fillStyle = '#514451';
      ctx.fillRect(sx - 8 + i * 17, sy + 52, 17, 3);
    }

    // Roof
    ctx.fillStyle = '#92715E';
    ctx.fillRect(sx - 10, sy, 244, 30);
    ctx.fillStyle = '#514451';
    ctx.fillRect(sx - 10, sy, 244, 4);

    // Shop sign
    ctx.fillStyle = '#514451';
    ctx.fillRect(sx + 54, sy + 8, 116, 18);
    ctx.fillStyle = '#FFF3B0';
    ctx.fillRect(sx + 57, sy + 11, 110, 12);

    // Shop window & door
    ctx.fillStyle = '#514451';
    ctx.fillRect(sx + 18, sy + 68, 86, 56);
    ctx.fillStyle = '#D9C7F1';
    ctx.fillRect(sx + 22, sy + 72, 78, 48);

    ctx.fillStyle = '#514451';
    ctx.fillRect(sx + 138, sy + 68, 56, 78);
    ctx.fillStyle = '#D4A87E';
    ctx.fillRect(sx + 142, sy + 72, 48, 74);
    ctx.fillStyle = '#FFF3B0';
    ctx.fillRect(sx + 180, sy + 108, 6, 6);

    // Flower boxes & animated garden blooms
    const sway = Math.sin(time * 0.0022) * 3;
    PixelRenderer.drawRose(ctx, sx + 44, sy + 100, 0.72, sway);
    PixelRenderer.drawTulip(ctx, sx + 76, sy + 100, 0.72, -sway);

    const garden = [
      { type: 'SUNFLOWER', x: 54, y: 248 },
      { type: 'DAISY', x: 96, y: 266 },
      { type: 'LAVENDER', x: 392, y: 246 },
      { type: 'BLUEBELL', x: 432, y: 264 },
      { type: 'CHERRY_BLOSSOM', x: 162, y: 274 },
      { type: 'LILY', x: 326, y: 274 }
    ];
    garden.forEach((g, idx) => {
      const angle = Math.sin(time * 0.002 + idx) * 4;
      PixelRenderer.drawFlowerByType(ctx, g.type, g.x, g.y, 0.9, angle);
    });

    PixelRenderer.drawSparkles(ctx, [
      { x: 0.14, y: 0.25 },
      { x: 0.86, y: 0.28 },
      { x: 0.50, y: 0.14 },
      { x: 0.25, y: 0.62 },
      { x: 0.76, y: 0.60 }
    ], time);
  }

  async function loadFeaturedFlowers() {
    const grid = document.getElementById('featured-flowers-grid');
    if (!grid) return;

    try {
      const flowers = await PixelApi.getFlowers();
      const featured = flowers.slice(0, 4);
      grid.innerHTML = featured.map((f) => `
        <article class="pixel-card featured-card">
          <canvas class="pixel-canvas" data-flower-thumb="${PixelState.escapeHtml(f.flowerType)}" width="64" height="64"></canvas>
          <h3 style="margin:0.25rem 0;font-size:0.9rem;">${PixelState.escapeHtml(f.name)}</h3>
          <p style="margin:0;font-size:0.88rem;color:var(--warm-brown);">${PixelState.escapeHtml(f.meaning)}</p>
          <a href="/pages/shop.html" class="pixel-btn pixel-btn-sm pixel-btn-secondary" style="margin-top:0.5rem;">View in Shop</a>
        </article>
      `).join('');

      grid.querySelectorAll('[data-flower-thumb]').forEach((c) => {
        PixelRenderer.drawFlowerThumbnail(c, c.getAttribute('data-flower-thumb'));
      });
    } catch (_) {
      const fallbackTypes = [
        { name: 'Rose', type: 'ROSE', meaning: 'Love, warmth, and heartfelt affection' },
        { name: 'Tulip', type: 'TULIP', meaning: 'Perfect comfort, joy, and new beginnings' },
        { name: 'Sunflower', type: 'SUNFLOWER', meaning: 'Adoration, loyalty, and radiant optimism' },
        { name: 'Cherry Blossom', type: 'CHERRY_BLOSSOM', meaning: 'Fleeting beauty, kindness, and gentle renewal' }
      ];
      grid.innerHTML = fallbackTypes.map((f) => `
        <article class="pixel-card featured-card">
          <canvas class="pixel-canvas" data-flower-thumb="${f.type}" width="64" height="64"></canvas>
          <h3 style="margin:0.25rem 0;font-size:0.9rem;">${f.name}</h3>
          <p style="margin:0;font-size:0.88rem;color:var(--warm-brown);">${f.meaning}</p>
          <a href="/pages/shop.html" class="pixel-btn pixel-btn-sm pixel-btn-secondary" style="margin-top:0.5rem;">Enter Shop</a>
        </article>
      `).join('');
      grid.querySelectorAll('[data-flower-thumb]').forEach((c) => {
        PixelRenderer.drawFlowerThumbnail(c, c.getAttribute('data-flower-thumb'));
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const brandCanvas = document.getElementById('brand-flower-icon');
    if (brandCanvas) PixelRenderer.drawFlowerThumbnail(brandCanvas, 'TULIP');

    const heroCanvas = document.getElementById('hero-shop-canvas');
    if (heroCanvas) {
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        drawPixelShopScene(heroCanvas, 0);
      } else {
        const loop = (t) => {
          drawPixelShopScene(heroCanvas, t);
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }
    }

    loadFeaturedFlowers();
  });
})();
