(function () {
  'use strict';

  function formatLabel(str) {
    return (str || '').replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function renderPreview() {
    const state = PixelState.loadState();
    const warning = document.getElementById('preview-warning');
    const sendBtn = document.getElementById('send-gift-btn');

    const missingBouquet = !state.flowers || state.flowers.length === 0;
    const missingCard = !state.card.recipientName.trim() || !state.card.senderName.trim() || !state.card.message.trim();

    if (missingBouquet || missingCard) {
      warning.style.display = 'block';
      const msgs = [];
      if (missingBouquet) msgs.push('Please select at least one flower in the Flower Shop or Bouquet Studio.');
      if (missingCard) msgs.push('Please complete the recipient, sender, and message in the Greeting Card Studio.');
      warning.textContent = msgs.join(' ');
      sendBtn.disabled = true;
    } else {
      warning.style.display = 'none';
      sendBtn.disabled = false;
    }

    document.getElementById('preview-bouquet-title').textContent = state.bouquetName || 'Custom Pixel Bouquet';
    document.getElementById('preview-wrap-info').textContent =
      'Wrapping: ' + formatLabel(state.wrappingStyle) + ' · Ribbon: ' + formatLabel(state.ribbonColor) +
      ' · Total: $' + PixelState.getTotalPrice(state).toFixed(2);

    const canvas = document.getElementById('preview-bouquet-canvas');
    PixelRenderer.drawBouquet(canvas, state, { time: 0 });

    const cardBox = document.getElementById('final-card-box');
    cardBox.style.backgroundColor = state.card.backgroundColor || '#FFFCF8';
    document.getElementById('final-recipient').textContent = state.card.recipientName || '(Not set)';
    document.getElementById('final-sender').textContent = state.card.senderName || '(Not set)';
    document.getElementById('final-message').textContent = state.card.message || '(No message written yet)';

    const listEl = document.getElementById('final-flower-list');
    listEl.innerHTML = state.flowers.map((f) =>
      `<li><strong>${PixelState.escapeHtml(f.flowerName)}</strong> x${f.quantity} — <em>${PixelState.escapeHtml(f.meaning)}</em></li>`
    ).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const brandCanvas = document.getElementById('brand-flower-icon');
    if (brandCanvas) PixelRenderer.drawFlowerThumbnail(brandCanvas, 'TULIP');

    renderPreview();

    const sendBtn = document.getElementById('send-gift-btn');
    sendBtn.addEventListener('click', async () => {
      const state = PixelState.loadState();
      sendBtn.disabled = true;
      sendBtn.textContent = 'Wrapping Gift...';

      try {
        const giftRequest = {};
        if (state.savedBouquetId) {
          giftRequest.bouquetId = state.savedBouquetId;
        } else {
          giftRequest.bouquet = PixelState.toBouquetRequestPayload(state);
        }

        if (state.card.savedCardId) {
          giftRequest.greetingCardId = state.card.savedCardId;
        } else {
          giftRequest.greetingCard = PixelState.toCardRequestPayload(state.card);
        }

        const created = await PixelApi.createGift(giftRequest);
        const giftUrl = window.location.origin + '/gift/' + created.giftCode;

        state.lastGift = { giftCode: created.giftCode, shareableUrl: giftUrl };
        // Clear saved IDs so any future gift creates fresh entities
        state.savedBouquetId = null;
        state.card.savedCardId = null;
        PixelState.saveState(state);

        document.getElementById('share-url-input').value = giftUrl;
        document.getElementById('open-gift-link').href = '/gift/' + created.giftCode;
        document.getElementById('share-result-box').style.display = 'block';
        PixelSound.playChime();
        PixelState.showToast('Gift created! Shareable link is ready.', 'success');
      } catch (err) {
        PixelState.showToast(err.message || 'Failed to send gift.', 'error');
      } finally {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send Gift';
      }
    });

    document.getElementById('copy-link-btn').addEventListener('click', async () => {
      const input = document.getElementById('share-url-input');
      if (!input.value) return;
      try {
        await navigator.clipboard.writeText(input.value);
        PixelState.showToast('Gift link copied to clipboard!', 'success');
      } catch (_) {
        input.select();
        document.execCommand('copy');
        PixelState.showToast('Gift link copied!', 'success');
      }
    });
  });
})();
