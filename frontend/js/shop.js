(function () {
  'use strict';

  let allFlowers = [];

  function openFlowerModal(flower) {
    const modal = document.getElementById('flower-modal');
    document.getElementById('modal-flower-name').textContent = flower.name;
    document.getElementById('modal-flower-color').textContent = flower.color;
    document.getElementById('modal-flower-price').textContent = '$' + Number(flower.price).toFixed(2);
    document.getElementById('modal-flower-meaning').textContent = flower.meaning;
    document.getElementById('modal-flower-desc').textContent = flower.description;
    PixelRenderer.drawFlowerThumbnail(document.getElementById('modal-flower-canvas'), flower.flowerType);
    modal.classList.add('open');
  }

  function renderBasket() {
    const state = PixelState.loadState();
    const listEl = document.getElementById('basket-items');
    const totalEl = document.getElementById('basket-total');
    const comboBox = document.getElementById('special-combo-box');
    const goBtn = document.getElementById('go-builder-btn');

    const combo = PixelState.detectSpecialCombination(state.flowers);
    if (combo) {
      comboBox.style.display = 'block';
      comboBox.textContent = 'Special Combo Unlocked: ' + combo.title + '!';
    } else {
      comboBox.style.display = 'none';
    }

    if (!state.flowers.length) {
      listEl.innerHTML = '<p style="margin:0.5rem 0;color:var(--warm-brown);font-size:0.9rem;">Your basket is empty. Add a few blooms to begin!</p>';
      goBtn.classList.add('disabled');
    } else {
      goBtn.classList.remove('disabled');
      listEl.innerHTML = state.flowers.map((item) => `
        <div class="basket-item">
          <div>
            <strong>${PixelState.escapeHtml(item.flowerName)}</strong>
            <div style="font-size:0.8rem;color:var(--warm-brown);">$${(Number(item.price) * item.quantity).toFixed(2)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:0.35rem;">
            <button type="button" class="pixel-btn pixel-btn-sm" data-basket-dec="${item.flowerId}" aria-label="Decrease ${PixelState.escapeHtml(item.flowerName)}">-</button>
            <span style="min-width:20px;text-align:center;font-weight:800;">${item.quantity}</span>
            <button type="button" class="pixel-btn pixel-btn-sm" data-basket-inc="${item.flowerId}" aria-label="Increase ${PixelState.escapeHtml(item.flowerName)}">+</button>
            <button type="button" class="pixel-btn pixel-btn-sm" data-basket-rem="${item.flowerId}" aria-label="Remove ${PixelState.escapeHtml(item.flowerName)}">x</button>
          </div>
        </div>
      `).join('');
    }

    totalEl.textContent = '$' + PixelState.getTotalPrice(state).toFixed(2);
    PixelState.updateNavBasket(state);
  }

  function renderCatalogue() {
    const grid = document.getElementById('catalogue-grid');
    const searchVal = (document.getElementById('flower-search').value || '').trim().toLowerCase();
    const colorVal = (document.getElementById('color-filter').value || '').trim().toLowerCase();
    const state = PixelState.loadState();

    const filtered = allFlowers.filter((f) => {
      const matchesSearch = !searchVal ||
        f.name.toLowerCase().includes(searchVal) ||
        f.color.toLowerCase().includes(searchVal) ||
        f.meaning.toLowerCase().includes(searchVal);
      const matchesColor = !colorVal || f.color.toLowerCase().includes(colorVal);
      return matchesSearch && matchesColor;
    });

    if (!filtered.length) {
      grid.innerHTML = '<div class="pixel-card">No flowers match your filter. Try clearing the search box!</div>';
      return;
    }

    grid.innerHTML = filtered.map((flower) => {
      const inBasket = state.flowers.find((b) => b.flowerId === flower.id);
      const qty = inBasket ? inBasket.quantity : 0;
      return `
        <article class="pixel-card flower-card">
          <div>
            <div class="flower-sprite-box" data-inspect-id="${flower.id}" title="Click to inspect ${PixelState.escapeHtml(flower.name)}">
              <canvas class="pixel-canvas" data-flower-thumb="${PixelState.escapeHtml(flower.flowerType)}" width="76" height="76"></canvas>
            </div>
            <div class="flower-meta" style="margin-top:0.65rem;">
              <h3 style="margin:0;font-size:0.88rem;">${PixelState.escapeHtml(flower.name)}</h3>
              <span class="price-tag">$${Number(flower.price).toFixed(2)}</span>
            </div>
            <div style="margin:0.4rem 0;">
              <span class="color-tag">${PixelState.escapeHtml(flower.color)}</span>
            </div>
            <p style="margin:0.35rem 0;font-size:0.85rem;"><strong>Meaning:</strong> ${PixelState.escapeHtml(flower.meaning)}</p>
            <p style="margin:0;font-size:0.84rem;color:var(--warm-brown);">${PixelState.escapeHtml(flower.description)}</p>
          </div>
          <div class="qty-row">
            <button type="button" class="pixel-btn pixel-btn-sm" data-inspect-id="${flower.id}">Details</button>
            ${qty > 0 ? `
              <div style="display:flex;align-items:center;gap:0.35rem;">
                <button type="button" class="pixel-btn pixel-btn-sm" data-dec-id="${flower.id}">-</button>
                <span style="min-width:22px;text-align:center;font-weight:800;">${qty}</span>
                <button type="button" class="pixel-btn pixel-btn-sm pixel-btn-primary" data-inc-id="${flower.id}">+</button>
              </div>
            ` : `
              <button type="button" class="pixel-btn pixel-btn-sm pixel-btn-primary" data-add-id="${flower.id}">+ Add Stem</button>
            `}
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('[data-flower-thumb]').forEach((c) => {
      PixelRenderer.drawFlowerThumbnail(c, c.getAttribute('data-flower-thumb'));
    });
  }

  async function loadCatalogue() {
    const statusEl = document.getElementById('catalogue-status');
    try {
      allFlowers = await PixelApi.getFlowers();
      statusEl.style.display = 'none';
      renderCatalogue();
    } catch (err) {
      statusEl.style.display = 'block';
      statusEl.innerHTML = '<strong>Could not reach the PixelBloom Java backend.</strong> Make sure the Spring Boot server is running on port 8080. (' + PixelState.escapeHtml(err.message) + ')';
      document.getElementById('catalogue-grid').innerHTML = '';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const brandCanvas = document.getElementById('brand-flower-icon');
    if (brandCanvas) PixelRenderer.drawFlowerThumbnail(brandCanvas, 'TULIP');

    renderBasket();
    loadCatalogue();

    document.getElementById('flower-search').addEventListener('input', renderCatalogue);
    document.getElementById('color-filter').addEventListener('change', renderCatalogue);

    document.getElementById('catalogue-grid').addEventListener('click', (e) => {
      const addId = e.target.closest('[data-add-id]')?.getAttribute('data-add-id');
      const incId = e.target.closest('[data-inc-id]')?.getAttribute('data-inc-id');
      const decId = e.target.closest('[data-dec-id]')?.getAttribute('data-dec-id');
      const inspectId = e.target.closest('[data-inspect-id]')?.getAttribute('data-inspect-id');

      if (addId || incId) {
        const id = Number(addId || incId);
        const flower = allFlowers.find((f) => f.id === id);
        if (flower) {
          PixelState.addFlowerToState(PixelState.loadState(), flower, 1);
          PixelSound.playPop();
          renderCatalogue();
          renderBasket();
        }
      } else if (decId) {
        PixelState.updateFlowerQuantity(PixelState.loadState(), Number(decId), -1);
        PixelSound.playPop();
        renderCatalogue();
        renderBasket();
      } else if (inspectId) {
        const flower = allFlowers.find((f) => f.id === Number(inspectId));
        if (flower) openFlowerModal(flower);
      }
    });

    document.getElementById('basket-items').addEventListener('click', (e) => {
      const dec = e.target.closest('[data-basket-dec]')?.getAttribute('data-basket-dec');
      const inc = e.target.closest('[data-basket-inc]')?.getAttribute('data-basket-inc');
      const rem = e.target.closest('[data-basket-rem]')?.getAttribute('data-basket-rem');
      if (dec) {
        PixelState.updateFlowerQuantity(PixelState.loadState(), Number(dec), -1);
      } else if (inc) {
        PixelState.updateFlowerQuantity(PixelState.loadState(), Number(inc), 1);
      } else if (rem) {
        PixelState.removeFlower(PixelState.loadState(), Number(rem));
      } else {
        return;
      }
      PixelSound.playPop();
      renderCatalogue();
      renderBasket();
    });

    document.getElementById('clear-basket-btn').addEventListener('click', () => {
      const state = PixelState.loadState();
      state.flowers = [];
      state.savedBouquetId = null;
      PixelState.saveState(state);
      renderCatalogue();
      renderBasket();
      PixelState.showToast('Basket cleared.', 'success');
    });

    document.getElementById('close-flower-modal').addEventListener('click', () => {
      document.getElementById('flower-modal').classList.remove('open');
    });
    document.getElementById('flower-modal').addEventListener('click', (e) => {
      if (e.target.id === 'flower-modal') e.target.classList.remove('open');
    });
  });
})();
