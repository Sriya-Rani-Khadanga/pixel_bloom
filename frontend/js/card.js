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

  const TEMPLATE_SUGGESTIONS = {
    SWEET_AND_SIMPLE: 'Wishing you a day filled with tiny joys and cozy blooms!',
    BIRTHDAY_BLOOMS: 'Happy Birthday! May your year ahead bloom with laughter, warmth, and bright mornings.',
    JUST_BECAUSE: 'Saw these pixel blooms and thought of you. Hope this little bouquet brightens your day!',
    THANK_YOU: 'Thank you so much for your kindness and support. Sending a bundle of gratitude your way!',
    FRIENDSHIP_GARDEN: 'So grateful for our friendship. Here is a forever bouquet that never wilts!',
    SPECIAL_SURPRISE: 'A little digital surprise made just for you — open the bouquet to see each flower!'
  };

  function drawPixelHeart(canvas, color) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    const grid = [
      '.KK..KK.',
      'KRRKKRRK',
      'KRRRRRRK',
      'KRRRRRRK',
      '.KRRRRK.',
      '..KRRK..',
      '...KK...'
    ];
    const p = 3;
    grid.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] === 'K') {
          ctx.fillStyle = '#514451';
          ctx.fillRect(c * p, r * p, p, p);
        } else if (row[c] === 'R') {
          ctx.fillStyle = color || '#E98FA5';
          ctx.fillRect(c * p, r * p, p, p);
        }
      }
    });
  }

  function renderDecorations(decorStr) {
    const strip = document.getElementById('preview-decor-strip');
    strip.innerHTML = '';
    const parts = (decorStr || '').split(',').filter(Boolean);

    if (parts.includes('HEARTS')) {
      const c = document.createElement('canvas');
      c.width = 24;
      c.height = 22;
      c.className = 'pixel-canvas';
      drawPixelHeart(c, '#E98FA5');
      strip.appendChild(c);
    }
    if (parts.includes('SPARKLES')) {
      const c = document.createElement('canvas');
      c.width = 28;
      c.height = 24;
      c.className = 'pixel-canvas';
      PixelRenderer.drawSparkles(c.getContext('2d'), [{ x: 0.5, y: 0.5 }], 0);
      strip.appendChild(c);
    }
    if (parts.includes('BLOOMS')) {
      const c = document.createElement('canvas');
      c.width = 28;
      c.height = 28;
      c.className = 'pixel-canvas';
      PixelRenderer.drawFlowerThumbnail(c, 'CHERRY_BLOSSOM');
      strip.appendChild(c);
    }
  }

  function updatePreview() {
    const state = PixelState.loadState();
    const card = state.card;

    const previewEl = document.getElementById('live-card-preview');
    previewEl.style.backgroundColor = card.backgroundColor || '#FFFCF8';
    previewEl.className = 'greeting-preview-card border-' + (card.borderStyle || 'PIXEL_LACE') + ' font-' + (card.fontStyle || 'COZY_SANS');

    document.getElementById('preview-template-badge').textContent = TEMPLATE_LABELS[card.template] || 'Sweet and Simple';
    document.getElementById('preview-recipient').textContent = card.recipientName.trim() || 'Friend';
    document.getElementById('preview-sender').textContent = card.senderName.trim() || 'Someone Special';
    document.getElementById('preview-message').textContent = card.message.trim() || TEMPLATE_SUGGESTIONS[card.template] || '';

    const msgLen = (card.message || '').length;
    document.getElementById('msg-char-count').textContent = msgLen + ' / 500';

    document.querySelectorAll('#bg-swatches .swatch-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-bg') === card.backgroundColor);
    });

    renderDecorations(card.decorations);
  }

  function syncFormFromState() {
    const state = PixelState.loadState();
    const card = state.card;
    document.getElementById('card-template').value = card.template || 'SWEET_AND_SIMPLE';
    document.getElementById('recipient-name').value = card.recipientName || '';
    document.getElementById('sender-name').value = card.senderName || '';
    document.getElementById('card-message').value = card.message || '';
    document.getElementById('border-style').value = card.borderStyle || 'PIXEL_LACE';
    document.getElementById('font-style').value = card.fontStyle || 'COZY_SANS';

    const activeDecors = (card.decorations || '').split(',').filter(Boolean);
    document.querySelectorAll('.decor-check').forEach((chk) => {
      chk.checked = activeDecors.includes(chk.value);
    });

    updatePreview();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const brandCanvas = document.getElementById('brand-flower-icon');
    if (brandCanvas) PixelRenderer.drawFlowerThumbnail(brandCanvas, 'TULIP');
    const cornerCanvas = document.getElementById('preview-corner-flower');
    if (cornerCanvas) PixelRenderer.drawFlowerThumbnail(cornerCanvas, 'ROSE');

    syncFormFromState();

    document.getElementById('card-template').addEventListener('change', (e) => {
      const state = PixelState.loadState();
      state.card.template = e.target.value;
      if (!state.card.message.trim()) {
        state.card.message = TEMPLATE_SUGGESTIONS[e.target.value] || '';
        document.getElementById('card-message').value = state.card.message;
      }
      state.card.savedCardId = null;
      PixelState.saveState(state);
      PixelSound.playPop();
      updatePreview();
    });

    ['recipient-name', 'sender-name', 'card-message', 'border-style', 'font-style'].forEach((id) => {
      document.getElementById(id).addEventListener('input', () => {
        const state = PixelState.loadState();
        state.card.recipientName = document.getElementById('recipient-name').value;
        state.card.senderName = document.getElementById('sender-name').value;
        state.card.message = document.getElementById('card-message').value;
        state.card.borderStyle = document.getElementById('border-style').value;
        state.card.fontStyle = document.getElementById('font-style').value;
        state.card.savedCardId = null;
        PixelState.saveState(state);
        updatePreview();
      });
    });

    document.getElementById('bg-swatches').addEventListener('click', (e) => {
      const bg = e.target.closest('[data-bg]')?.getAttribute('data-bg');
      if (!bg) return;
      const state = PixelState.loadState();
      state.card.backgroundColor = bg;
      state.card.savedCardId = null;
      PixelState.saveState(state);
      PixelSound.playPop();
      updatePreview();
    });

    document.querySelectorAll('.decor-check').forEach((chk) => {
      chk.addEventListener('change', () => {
        const selected = Array.from(document.querySelectorAll('.decor-check'))
          .filter((c) => c.checked)
          .map((c) => c.value);
        const state = PixelState.loadState();
        state.card.decorations = selected.join(',');
        state.card.savedCardId = null;
        PixelState.saveState(state);
        updatePreview();
      });
    });

    document.getElementById('card-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const state = PixelState.loadState();
      const card = state.card;

      if (!card.recipientName.trim() || !card.senderName.trim() || !card.message.trim()) {
        PixelState.showToast('Please fill in recipient name, your name, and a message.', 'error');
        return;
      }
      if (card.message.length > 500) {
        PixelState.showToast('Message must be 500 characters or fewer.', 'error');
        return;
      }

      const payload = PixelState.toCardRequestPayload(card);
      try {
        let saved;
        if (card.savedCardId) {
          saved = await PixelApi.updateCard(card.savedCardId, payload);
        } else {
          saved = await PixelApi.createCard(payload);
        }
        state.card.savedCardId = saved.id;
        PixelState.saveState(state);
        PixelSound.playChime();
        window.location.href = '/pages/preview.html';
      } catch (err) {
        PixelState.showToast(err.message || 'Could not save greeting card.', 'error');
      }
    });
  });
})();
