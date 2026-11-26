/**
 * PixelBloom Client State & Helpers
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'pixelbloom_draft_v1';

  const DEFAULT_SLOTS = [
    { x: 500, y: 290, rot: 0 },
    { x: 375, y: 325, rot: -12 },
    { x: 625, y: 325, rot: 12 },
    { x: 435, y: 225, rot: -6 },
    { x: 565, y: 225, rot: 6 },
    { x: 315, y: 390, rot: -18 },
    { x: 685, y: 390, rot: 18 },
    { x: 500, y: 385, rot: 0 }
  ];

  function createDefaultState() {
    return {
      bouquetName: 'Custom Pixel Bouquet',
      wrappingStyle: 'PASTEL_PINK',
      ribbonColor: 'PINK',
      includeLeaves: true,
      includeSparkles: true,
      savedBouquetId: null,
      flowers: [],
      card: {
        recipientName: '',
        senderName: '',
        message: '',
        template: 'SWEET_AND_SIMPLE',
        backgroundColor: '#FFFCF8',
        borderStyle: 'PIXEL_LACE',
        fontStyle: 'COZY_SANS',
        decorations: 'HEARTS,SPARKLES',
        savedCardId: null
      },
      lastGift: null
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      return {
        ...def,
        ...parsed,
        card: { ...def.card, ...(parsed.card || {}) },
        flowers: Array.isArray(parsed.flowers) ? parsed.flowers : []
      };
    } catch (_) {
      return createDefaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors
    }
    updateNavBasket(state);
  }

  function clearDraft() {
    const fresh = createDefaultState();
    saveState(fresh);
    return fresh;
  }

  function getDefaultSlot(index) {
    return DEFAULT_SLOTS[index % DEFAULT_SLOTS.length];
  }

  function addFlowerToState(state, flower, delta) {
    const amount = delta || 1;
    const existing = state.flowers.find((f) => f.flowerId === flower.id);
    if (existing) {
      existing.quantity = Math.min(50, existing.quantity + amount);
    } else if (amount > 0) {
      const slot = getDefaultSlot(state.flowers.length);
      state.flowers.push({
        flowerId: flower.id,
        flowerName: flower.name,
        flowerType: flower.flowerType,
        color: flower.color,
        meaning: flower.meaning,
        description: flower.description,
        price: Number(flower.price),
        quantity: Math.min(50, amount),
        positionX: slot.x,
        positionY: slot.y,
        rotation: slot.rot
      });
    }
    state.savedBouquetId = null;
    saveState(state);
    return state;
  }

  function updateFlowerQuantity(state, flowerId, delta) {
    const idx = state.flowers.findIndex((f) => f.flowerId === flowerId);
    if (idx === -1) return state;
    const nextQty = state.flowers[idx].quantity + delta;
    if (nextQty <= 0) {
      state.flowers.splice(idx, 1);
    } else {
      state.flowers[idx].quantity = Math.min(50, nextQty);
    }
    state.savedBouquetId = null;
    saveState(state);
    return state;
  }

  function removeFlower(state, flowerId) {
    state.flowers = state.flowers.filter((f) => f.flowerId !== flowerId);
    state.savedBouquetId = null;
    saveState(state);
    return state;
  }

  function getTotalCount(state) {
    return (state.flowers || []).reduce((sum, f) => sum + (Number(f.quantity) || 0), 0);
  }

  function getTotalPrice(state) {
    return (state.flowers || []).reduce((sum, f) => sum + (Number(f.price) || 0) * (Number(f.quantity) || 0), 0);
  }

  function detectSpecialCombination(flowers) {
    const types = new Set((flowers || []).map((f) => (f.flowerType || '').toUpperCase()));
    if (types.has('ROSE') && types.has('LAVENDER')) {
      return { title: 'Dream Garden', badge: 'Rose + Lavender Combo' };
    }
    if (types.has('SUNFLOWER') && types.has('DAISY')) {
      return { title: 'Sunshine Bundle', badge: 'Sunflower + Daisy Combo' };
    }
    if (types.has('TULIP') && types.has('CHERRY_BLOSSOM')) {
      return { title: 'Spring Whispers', badge: 'Tulip + Cherry Blossom Combo' };
    }
    if (types.has('LILY') && types.has('BLUEBELL')) {
      return { title: 'Moonlight Serenade', badge: 'Lily + Bluebell Combo' };
    }
    if (types.size >= 4) {
      return { title: 'Grand Meadow Mix', badge: '4+ Varieties Combo' };
    }
    return null;
  }

  function updateNavBasket(state) {
    const current = state || loadState();
    const countEl = document.getElementById('nav-basket-count');
    if (countEl) {
      countEl.textContent = String(getTotalCount(current));
    }
  }

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  function showToast(message, type) {
    let el = document.getElementById('pixelbloom-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pixelbloom-toast';
      el.className = 'toast-banner';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.className = 'toast-banner show ' + (type || 'success');
    el.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('show');
    }, 3400);
  }

  function toBouquetRequestPayload(state) {
    return {
      name: (state.bouquetName || 'Custom Pixel Bouquet').trim(),
      wrappingStyle: state.wrappingStyle || 'PASTEL_PINK',
      ribbonColor: state.ribbonColor || 'PINK',
      includeLeaves: state.includeLeaves !== false,
      includeSparkles: state.includeSparkles !== false,
      flowers: (state.flowers || []).map((f) => ({
        flowerId: f.flowerId,
        quantity: f.quantity,
        positionX: Math.round(f.positionX),
        positionY: Math.round(f.positionY),
        rotation: Math.round(f.rotation || 0)
      }))
    };
  }

  function toCardRequestPayload(card) {
    return {
      recipientName: (card.recipientName || '').trim(),
      senderName: (card.senderName || '').trim(),
      message: (card.message || '').trim(),
      template: card.template || 'SWEET_AND_SIMPLE',
      backgroundColor: card.backgroundColor || '#FFFCF8',
      borderStyle: card.borderStyle || 'PIXEL_LACE',
      fontStyle: card.fontStyle || 'COZY_SANS',
      decorations: card.decorations || 'HEARTS,SPARKLES'
    };
  }

  global.PixelState = {
    loadState,
    saveState,
    clearDraft,
    getDefaultSlot,
    addFlowerToState,
    updateFlowerQuantity,
    removeFlower,
    getTotalCount,
    getTotalPrice,
    detectSpecialCombination,
    updateNavBasket,
    escapeHtml,
    showToast,
    toBouquetRequestPayload,
    toCardRequestPayload
  };

  document.addEventListener('DOMContentLoaded', () => updateNavBasket());
})(window);
