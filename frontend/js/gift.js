(function () {
  'use strict';

  const TEMPLATE_LABELS = {
    SWEET_AND_SIMPLE: 'Sweet and Simple',
    BIRTHDAY_BLOOMS: 'Birthday Blooms',
    JUST_BECAUSE: 'Just Because',
    THANK_YOU: 'Thank You',
    FRIENDSHIP_GARDEN: 'Friendship Garden',
    SPECIAL_SURPRISE: 'Special Surprise'
  };

  let giftData = null;
  let renderedBoxes = [];

  function extractGiftCode() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('code')) return params.get('code').trim();
    const parts = window.location.pathname.split('/').filter(Boolean);
    const giftIdx = parts.indexOf('gift');
    if (giftIdx !== -1 && parts[giftIdx + 1]) {
      return decodeURIComponent(parts[giftIdx + 1]);
    }
    return '';
  }

  function drawEnvelope(canvas, time) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;

    const ex = 32;
    const ey = 36;
    const ew = 176;
    const eh = 116;

    // Shadow
    ctx.fillStyle = '#514451';
    ctx.fillRect(ex + 6, ey + 6, ew, eh);
    // Envelope body
    ctx.fillStyle = '#FFFCF8';
    ctx.fillRect(ex, ey, ew, eh);
    ctx.strokeStyle = '#514451';
    ctx.lineWidth = 4;
    ctx.strokeRect(ex, ey, ew, eh);

    // Flap lines
    ctx.fillStyle = '#F4B6C2';
    ctx.beginPath();
    ctx.moveTo(ex + 4, ey + 4);
    ctx.lineTo(ex + ew / 2, ey + 66);
    ctx.lineTo(ex + ew - 4, ey + 4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#514451';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex + ew / 2, ey + 66);
    ctx.lineTo(ex + ew, ey);
    ctx.stroke();

    // Wax seal pixel heart
    const hx = ex + ew / 2 - 12;
    const hy = ey + 56;
    ctx.fillStyle = '#E98FA5';
    ctx.fillRect(hx, hy, 24, 20);
    ctx.strokeStyle = '#514451';
    ctx.lineWidth = 3;
    ctx.strokeRect(hx, hy, 24, 20);

    PixelRenderer.drawSparkles(ctx, [
      { x: 0.12, y: 0.20 },
      { x: 0.88, y: 0.22 },
      { x: 0.16, y: 0.82 },
      { x: 0.86, y: 0.80 }
    ], time || 0);
  }

  function renderOpenedGift() {
    if (!giftData) return;
    const bouquet = giftData.bouquet;
    const card = giftData.greetingCard;

    document.getElementById('gift-bouquet-name').textContent = bouquet.name;

    const cardBox = document.getElementById('gift-card-box');
    cardBox.style.backgroundColor = card.backgroundColor || '#FFFCF8';
    cardBox.className = 'recipient-card-box font-' + (card.fontStyle || 'COZY_SANS');

    document.getElementById('gift-card-template').textContent = TEMPLATE_LABELS[card.template] || 'Sweet and Simple';
    document.getElementById('gift-recipient-name').textContent = card.recipientName;
    document.getElementById('gift-sender-name').textContent = card.senderName;
    document.getElementById('gift-card-message').textContent = card.message;

    const canvas = document.getElementById('gift-bouquet-canvas');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      renderedBoxes = PixelRenderer.drawBouquet(canvas, bouquet, { time: 0 });
    } else {
      const loop = (t) => {
        renderedBoxes = PixelRenderer.drawBouquet(canvas, bouquet, { time: t });
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  }

  async function init() {
    const brandCanvas = document.getElementById('brand-flower-icon');
    if (brandCanvas) PixelRenderer.drawFlowerThumbnail(brandCanvas, 'TULIP');

    const code = extractGiftCode();
    const loadingEl = document.getElementById('gift-loading');
    const notFoundEl = document.getElementById('gift-not-found');
    const closedEl = document.getElementById('gift-closed-stage');
    const revealEl = document.getElementById('gift-reveal-stage');

    if (!code) {
      loadingEl.style.display = 'none';
      notFoundEl.style.display = 'block';
      return;
    }

    try {
      giftData = await PixelApi.getGiftByCode(code);
      loadingEl.style.display = 'none';
      closedEl.style.display = 'block';
      document.getElementById('closed-subtitle').textContent =
        'For ' + giftData.greetingCard.recipientName + ' · Sent with care by ' + giftData.greetingCard.senderName;

      const envCanvas = document.getElementById('envelope-canvas');
      let envRunning = true;
      const envLoop = (t) => {
        if (!envRunning) return;
        drawEnvelope(envCanvas, t);
        requestAnimationFrame(envLoop);
      };
      requestAnimationFrame(envLoop);

      document.getElementById('open-gift-btn').addEventListener('click', () => {
        PixelSound.playOpenGift();
        document.getElementById('envelope-wrap').classList.add('opening');
        setTimeout(() => {
          envRunning = false;
          closedEl.style.display = 'none';
          revealEl.classList.add('visible');
          renderOpenedGift();
        }, 420);
      });
    } catch (_) {
      loadingEl.style.display = 'none';
      notFoundEl.style.display = 'block';
    }

    document.getElementById('gift-bouquet-canvas').addEventListener('click', (e) => {
      const canvas = e.currentTarget;
      const hit = PixelRenderer.hitTestFlower(renderedBoxes, canvas, e.clientX, e.clientY);
      const inspector = document.getElementById('flower-inspector');
      if (hit && hit.flower) {
        const f = hit.flower;
        PixelSound.playPop();
        inspector.innerHTML =
          '<strong>' + PixelState.escapeHtml(f.flowerName) + '</strong> (' + PixelState.escapeHtml(f.color) + ')<br>' +
          '<em>Meaning:</em> ' + PixelState.escapeHtml(f.meaning) + '<br>' +
          '<span style="color:var(--warm-brown);">' + PixelState.escapeHtml(f.description) + '</span>';
      }
    });

    document.getElementById('gift-download-btn').addEventListener('click', () => {
      PixelRenderer.exportBouquetPng(document.getElementById('gift-bouquet-canvas'), 'my-pixelbloom-gift.png');
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
