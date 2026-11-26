/**
 * PixelBloom Falling Petals & Ambient Effects
 */
(function (global) {
  'use strict';

  function initPetals() {
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const container = document.getElementById('petal-layer');
    if (!container) return;

    const colors = ['#F4B6C2', '#E98FA5', '#D9C7F1', '#FFF3B0', '#FFFCF8'];
    const count = 14;
    for (let i = 0; i < count; i++) {
      const petal = document.createElement('span');
      petal.className = 'falling-petal';
      petal.style.left = (Math.random() * 98).toFixed(1) + '%';
      petal.style.backgroundColor = colors[i % colors.length];
      petal.style.animationDuration = (9 + Math.random() * 9).toFixed(2) + 's';
      petal.style.animationDelay = (-Math.random() * 12).toFixed(2) + 's';
      const size = 8 + (i % 3) * 3;
      petal.style.width = size + 'px';
      petal.style.height = size + 'px';
      container.appendChild(petal);
    }
  }

  document.addEventListener('DOMContentLoaded', initPetals);
})(window);
