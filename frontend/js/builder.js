(function () {
  'use strict';

  let catalogue = [];
  let selectedIndex = null;
  let renderedBoxes = [];
  let dragging = false;
  let animFrameId = null;

  function renderCanvas(time) {
    const canvas = document.getElementById('bouquet-canvas');
    if (!canvas) return;
    const state = PixelState.loadState();
    renderedBoxes = PixelRenderer.drawBouquet(canvas, state, {
      selectedPlacementIndex: selectedIndex,
      time: time || 0
    });
  }

  function syncControlsFromState() {
    const state = PixelState.loadState();
    document.getElementById('bouquet-name-input').value = state.bouquetName || '';
    document.getElementById('toggle-leaves').checked = state.includeLeaves !== false;
    document.getElementById('toggle-sparkles').checked = state.includeSparkles !== false;

    document.querySelectorAll('[data-wrap]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-wrap') === state.wrappingStyle);
    });
    document.querySelectorAll('[data-ribbon]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-ribbon') === state.ribbonColor);
    });

    const combo = PixelState.detectSpecialCombination(state.flowers);
    const comboBanner = document.getElementById('builder-combo-banner');
    if (combo) {
      comboBanner.style.display = 'block';
      comboBanner.textContent = 'Special Bouquet Unlocked: ' + combo.title + ' (' + combo.badge + ')';
    } else {
      comboBanner.style.display = 'none';
    }

    document.getElementById('builder-stem-count').textContent = String(PixelState.getTotalCount(state));
    document.getElementById('builder-total-price').textContent = '$' + PixelState.getTotalPrice(state).toFixed(2);
    PixelState.updateNavBasket(state);
    syncSelectedPanel(state);
  }

  function syncSelectedPanel(state) {
    const panel = document.getElementById('selected-flower-panel');
    if (selectedIndex == null || !state.flowers[selectedIndex]) {
      panel.style.display = 'none';
      return;
    }
    const f = state.flowers[selectedIndex];
    panel.style.display = 'block';
    document.getElementById('sel-flower-name').textContent = f.flowerName + ' (' + f.color + ')';
    document.getElementById('sel-rot-slider').value = String(Math.round(f.rotation || 0));
    document.getElementById('sel-rot-val').textContent = String(Math.round(f.rotation || 0));
    document.getElementById('sel-qty-val').textContent = String(f.quantity);
  }

  function renderQuickFlowers() {
    const strip = document.getElementById('quick-flower-strip');
    if (!catalogue.length) {
      strip.innerHTML = '<span style="font-size:0.84rem;color:var(--warm-brown);">Unable to load flowers from backend.</span>';
      return;
    }
    strip.innerHTML = catalogue.map((f) => `
      <button type="button" class="quick-flower-btn" data-quick-add="${f.id}">
        <span>+ ${PixelState.escapeHtml(f.name)}</span>
      </button>
    `).join('');
  }

  async function saveBouquetToBackend() {
    const state = PixelState.loadState();
    if (!state.flowers.length) {
      PixelState.showToast('Please add at least one flower before saving.', 'error');
      return null;
    }

    const payload = PixelState.toBouquetRequestPayload(state);
    try {
      let saved;
      if (state.savedBouquetId) {
        saved = await PixelApi.updateBouquet(state.savedBouquetId, payload);
      } else {
        saved = await PixelApi.createBouquet(payload);
      }
      state.savedBouquetId = saved.id;
      PixelState.saveState(state);
      PixelSound.playChime();
      PixelState.showToast('Bouquet saved! (#' + saved.id + ')', 'success');
      return saved;
    } catch (err) {
      PixelState.showToast(err.message || 'Could not save bouquet.', 'error');
      return null;
    }
  }

  function buildRandomBouquet() {
    if (!catalogue.length) {
      PixelState.showToast('Flower catalogue is still loading.', 'error');
      return;
    }
    const state = PixelState.loadState();
    const shuffled = [...catalogue].sort(() => Math.random() - 0.5);
    const pickCount = 3 + Math.floor(Math.random() * 2);
    const chosen = shuffled.slice(0, pickCount);

    state.flowers = chosen.map((f, idx) => {
      const slot = PixelState.getDefaultSlot(idx);
      return {
        flowerId: f.id,
        flowerName: f.name,
        flowerType: f.flowerType,
        color: f.color,
        meaning: f.meaning,
        description: f.description,
        price: Number(f.price),
        quantity: 1 + Math.floor(Math.random() * 2),
        positionX: slot.x,
        positionY: slot.y,
        rotation: slot.rot
      };
    });

    const wraps = ['KRAFT', 'PASTEL_PINK', 'LAVENDER', 'CREAM', 'FLORAL'];
    const ribbons = ['PINK', 'RED', 'LAVENDER', 'SAGE_GREEN', 'GOLD'];
    state.wrappingStyle = wraps[Math.floor(Math.random() * wraps.length)];
    state.ribbonColor = ribbons[Math.floor(Math.random() * ribbons.length)];
    const combo = PixelState.detectSpecialCombination(state.flowers);
    state.bouquetName = combo ? combo.title : 'Surprise Pixel Bouquet';
    state.savedBouquetId = null;
    selectedIndex = 0;

    PixelState.saveState(state);
    PixelSound.playChime();
    syncControlsFromState();
    renderCanvas(performance.now());
  }

  function resetArrangement() {
    const state = PixelState.loadState();
    state.flowers.forEach((f, idx) => {
      const slot = PixelState.getDefaultSlot(idx);
      f.positionX = slot.x;
      f.positionY = slot.y;
      f.rotation = slot.rot;
    });
    state.savedBouquetId = null;
    PixelState.saveState(state);
    syncControlsFromState();
    renderCanvas(performance.now());
    PixelState.showToast('Arrangement reset to classic fan layout.', 'success');
  }

  function setupCanvasPointerEvents() {
    const canvas = document.getElementById('bouquet-canvas');
    if (!canvas) return;

    function updatePositionFromPointer(clientX, clientY) {
      if (selectedIndex == null) return;
      const state = PixelState.loadState();
      const target = state.flowers[selectedIndex];
      if (!target) return;

      const rect = canvas.getBoundingClientRect();
      const normX = ((clientX - rect.left) / rect.width) * 1000;
      const normY = ((clientY - rect.top) / rect.height) * 1000;

      target.positionX = Math.max(150, Math.min(850, Math.round(normX)));
      target.positionY = Math.max(130, Math.min(540, Math.round(normY)));
      state.savedBouquetId = null;
      PixelState.saveState(state);
      renderCanvas(performance.now());
    }

    canvas.addEventListener('pointerdown', (e) => {
      const hit = PixelRenderer.hitTestFlower(renderedBoxes, canvas, e.clientX, e.clientY);
      if (hit) {
        selectedIndex = hit.placementIndex;
        dragging = true;
        canvas.setPointerCapture(e.pointerId);
        syncControlsFromState();
        renderCanvas(performance.now());
      } else {
        selectedIndex = null;
        syncControlsFromState();
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updatePositionFromPointer(e.clientX, e.clientY);
    });

    canvas.addEventListener('pointerup', (e) => {
      if (dragging) {
        dragging = false;
        try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const brandCanvas = document.getElementById('brand-flower-icon');
    if (brandCanvas) PixelRenderer.drawFlowerThumbnail(brandCanvas, 'TULIP');

    syncControlsFromState();
    setupCanvasPointerEvents();

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      renderCanvas(0);
    } else {
      const animate = (t) => {
        if (!dragging) renderCanvas(t);
        animFrameId = requestAnimationFrame(animate);
      };
      animFrameId = requestAnimationFrame(animate);
    }

    try {
      catalogue = await PixelApi.getFlowers();
      renderQuickFlowers();
    } catch (_) {
      document.getElementById('quick-flower-strip').innerHTML =
        '<span style="font-size:0.84rem;color:var(--warm-brown);">Backend offline — start Spring Boot on port 8080 to load flowers.</span>';
    }

    document.getElementById('quick-flower-strip').addEventListener('click', (e) => {
      const id = e.target.closest('[data-quick-add]')?.getAttribute('data-quick-add');
      if (!id) return;
      const flower = catalogue.find((f) => f.id === Number(id));
      if (!flower) return;
      const state = PixelState.addFlowerToState(PixelState.loadState(), flower, 1);
      selectedIndex = state.flowers.findIndex((f) => f.flowerId === flower.id);
      PixelSound.playPop();
      syncControlsFromState();
      renderCanvas(performance.now());
    });

    document.getElementById('bouquet-name-input').addEventListener('input', (e) => {
      const state = PixelState.loadState();
      state.bouquetName = e.target.value;
      state.savedBouquetId = null;
      PixelState.saveState(state);
    });

    document.getElementById('wrapping-options').addEventListener('click', (e) => {
      const wrap = e.target.closest('[data-wrap]')?.getAttribute('data-wrap');
      if (!wrap) return;
      const state = PixelState.loadState();
      state.wrappingStyle = wrap;
      state.savedBouquetId = null;
      PixelState.saveState(state);
      PixelSound.playPop();
      syncControlsFromState();
      renderCanvas(performance.now());
    });

    document.getElementById('ribbon-options').addEventListener('click', (e) => {
      const ribbon = e.target.closest('[data-ribbon]')?.getAttribute('data-ribbon');
      if (!ribbon) return;
      const state = PixelState.loadState();
      state.ribbonColor = ribbon;
      state.savedBouquetId = null;
      PixelState.saveState(state);
      PixelSound.playPop();
      syncControlsFromState();
      renderCanvas(performance.now());
    });

    document.getElementById('toggle-leaves').addEventListener('change', (e) => {
      const state = PixelState.loadState();
      state.includeLeaves = e.target.checked;
      state.savedBouquetId = null;
      PixelState.saveState(state);
      renderCanvas(performance.now());
    });

    document.getElementById('toggle-sparkles').addEventListener('change', (e) => {
      const state = PixelState.loadState();
      state.includeSparkles = e.target.checked;
      state.savedBouquetId = null;
      PixelState.saveState(state);
      renderCanvas(performance.now());
    });

    document.getElementById('sel-rot-slider').addEventListener('input', (e) => {
      if (selectedIndex == null) return;
      const state = PixelState.loadState();
      if (!state.flowers[selectedIndex]) return;
      state.flowers[selectedIndex].rotation = Number(e.target.value);
      state.savedBouquetId = null;
      PixelState.saveState(state);
      document.getElementById('sel-rot-val').textContent = e.target.value;
      renderCanvas(performance.now());
    });

    document.getElementById('sel-inc-btn').addEventListener('click', () => {
      if (selectedIndex == null) return;
      const state = PixelState.loadState();
      const target = state.flowers[selectedIndex];
      if (!target) return;
      PixelState.updateFlowerQuantity(state, target.flowerId, 1);
      syncControlsFromState();
      renderCanvas(performance.now());
    });

    document.getElementById('sel-dec-btn').addEventListener('click', () => {
      if (selectedIndex == null) return;
      const state = PixelState.loadState();
      const target = state.flowers[selectedIndex];
      if (!target) return;
      PixelState.updateFlowerQuantity(state, target.flowerId, -1);
      if (selectedIndex >= PixelState.loadState().flowers.length) selectedIndex = null;
      syncControlsFromState();
      renderCanvas(performance.now());
    });

    document.getElementById('sel-remove-btn').addEventListener('click', () => {
      if (selectedIndex == null) return;
      const state = PixelState.loadState();
      const target = state.flowers[selectedIndex];
      if (!target) return;
      PixelState.removeFlower(state, target.flowerId);
      selectedIndex = null;
      syncControlsFromState();
      renderCanvas(performance.now());
    });

    document.getElementById('random-bouquet-btn').addEventListener('click', buildRandomBouquet);
    document.getElementById('reset-arrangement-btn').addEventListener('click', resetArrangement);
    document.getElementById('download-png-btn').addEventListener('click', () => {
      const canvas = document.getElementById('bouquet-canvas');
      PixelRenderer.exportBouquetPng(canvas, 'pixelbloom-bouquet.png');
      PixelSound.playPop();
    });

    document.getElementById('save-bouquet-btn').addEventListener('click', saveBouquetToBackend);
    document.getElementById('next-card-btn').addEventListener('click', async () => {
      const saved = await saveBouquetToBackend();
      if (saved) {
        window.location.href = '/pages/card.html';
      }
    });
  });
})();
