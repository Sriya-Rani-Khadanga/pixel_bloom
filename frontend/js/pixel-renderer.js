/**
 * PixelBloom Pixel-Art Rendering Engine
 * Programmatic 16-bit pixel-grid sprites & layered HTML5 Canvas bouquet renderer.
 */
(function (global) {
  'use strict';

  const PALETTE = {
    '.': null,
    'K': '#514451', // dark pixel outline
    // Rose
    'R': '#E95D7C',
    'r': '#C63D5E',
    'P': '#F9A8BC',
    'p': '#F4B6C2',
    // Tulip
    'T': '#F38BA0',
    't': '#D6647B',
    'h': '#FFD3DD',
    // Sunflower
    'Y': '#F7C948',
    'y': '#E0A326',
    'B': '#6D4C3D',
    'b': '#4E342E',
    // Daisy
    'W': '#FFFCF8',
    'w': '#E9E2D8',
    // Lily
    'L': '#FFE5EC',
    'l': '#F5B8C8',
    'A': '#E89B4E',
    // Cherry Blossom
    'C': '#F8BBD0',
    'c': '#F08CAE',
    'M': '#FCE4EC',
    // Lavender
    'V': '#B895E8',
    'v': '#8E68C7',
    'u': '#D9C7F1',
    // Bluebell
    'U': '#7E9CF2',
    'd': '#5974CA',
    'i': '#B9CCFF',
    // Greens
    'G': '#83A869',
    'g': '#5F8248',
    's': '#B8C9A5',
    // Highlights
    'S': '#FFF3B0'
  };

  // 16x16 flower head pixel grids
  const SPRITES = {
    ROSE: [
      '......KKKK......',
      '....KKRRRRKK....',
      '...KRPPPPPPpK...',
      '..KRPPKKKKPPRK..',
      '..KRPPRRRRPRPK..',
      '.KRPKRrKKrRKPRK.',
      '.KRPKrRKKRrKPRK.',
      '.KRPKrRRRRrKPRK.',
      '..KRPPRRRRPRPK..',
      '..KRRPPPPPPRRK..',
      '...KRRRRRRRRK...',
      '....KKrRRrKK....',
      '.....KGGGGK.....',
      '......KGGK......',
      '......KGGK......',
      '.......KK.......'
    ],
    TULIP: [
      '....KK....KK....',
      '...KThK..KhTK...',
      '..KThhK..KhhTK..',
      '..KTThKKKKhTTK..',
      '..KTTTTTTTTTTK..',
      '..KTTTtTTtTTTK..',
      '..KTtTTTTTTtTK..',
      '...KtTTTTTTtK...',
      '...KttTTTTttK...',
      '....KKttttKK....',
      '.....KGGGGK.....',
      '......KGGK......',
      '....KKKGGK......',
      '...KGssGGK......',
      '....KKKGGK......',
      '.......KK.......'
    ],
    SUNFLOWER: [
      '.....KK..KK.....',
      '...KKYYKKYYKK...',
      '..KYYyYKKYyYYK..',
      '.KYyYKKKKKKYyYK.',
      '.KYyKBBBBBBKYyK.',
      'KYYKBBbBBbBBKYYK',
      'KYyKBBBBBBBBKYyK',
      'KYyKBBbBBbBBKYyK',
      '.KYyKBBBBBBKYyK.',
      '.KYYyKKKKKKyYYK.',
      '..KYYyYKKYyYYK..',
      '...KKYYKKYYKK...',
      '.....KKGGKK.....',
      '......KGGK......',
      '......KGGK......',
      '.......KK.......'
    ],
    DAISY: [
      '.....KK..KK.....',
      '...KKWWKKWWKK...',
      '..KWWwWKKWwWWK..',
      '.KWWwKKKKKKwWWK.',
      '.KWWKYYYYYYKWWK.',
      'KWWKYYyYYyYYKWWK',
      'KWWKYYYYYYYYKWWK',
      '.KWWKYYYYYYKWWK.',
      '.KWWwKKKKKKwWWK.',
      '..KWWwWKKWwWWK..',
      '...KKWWKKWWKK...',
      '.....KKGGKK.....',
      '......KGGK......',
      '......KGGK......',
      '......KGGK......',
      '.......KK.......'
    ],
    LILY: [
      '.......KK.......',
      '......KLLK......',
      '....KKLLLLKK....',
      '..KKLLlLLlLLKK..',
      '.KLLlLLLLLLlLLK.',
      '.KLLLLAaAALLLLK.',
      '..KKLLAAAAALLKK.',
      '...KLLlLLlLLK...',
      '..KLLlK..KlLLK..',
      '.KLLlK.KK.KlLLK.',
      '.KLLK..GG..KLLK.',
      '..KK..KGGK..KK..',
      '......KGGK......',
      '......KGGK......',
      '......KGGK......',
      '.......KK.......'
    ],
    CHERRY_BLOSSOM: [
      '....KK....KK....',
      '..KKMMK..KMMKK..',
      '.KMMCCK..KCCMMK.',
      '.KMCcCKKKKCcCMK.',
      '..KKCCYYYYCCKK..',
      '.KKCCYYSSYYCCKK.',
      'KMMCCcYYYYcCCMMK',
      'KMCcCCKKKKCCcCMK',
      '.KKCCK....KCCKK.',
      '..KMCK....KCMK..',
      '..KKK..GG..KKK..',
      '......KGGK......',
      '.....KGGK.......',
      '....KGGK........',
      '....KKK.........',
      '................'
    ],
    LAVENDER: [
      '.......KK.......',
      '......KVuK......',
      '.....KVVvVK.....',
      '....KVuKVvVK....',
      '.....KKKVVvK....',
      '....KVuKKvK.....',
      '...KVVvVKGGK....',
      '....KKvVKGGK....',
      '...KVuKGGK......',
      '..KVVvKGGK......',
      '...KKKGGK.......',
      '.....KGGK.......',
      '.....KGGK.......',
      '......KGK.......',
      '......KGK.......',
      '.......K........'
    ],
    BLUEBELL: [
      '......KKKK......',
      '....KKGGGGKK....',
      '...KGGK..KGGK...',
      '..KGGK..KKiUUK..',
      '..KGK..KiUUUdUK.',
      '..KGK..KUUUddUK.',
      '..KGK..KdUdKdUK.',
      '..KGK...KK..KK..',
      '..KGK.KKiUUK....',
      '..KGKKiUUUdUK...',
      '..KGKKUUUddUK...',
      '..KGKKdUdKdUK...',
      '..KGK..KK..KK...',
      '..KGGK..........',
      '...KK...........',
      '................'
    ]
  };

  const WRAPPING_THEMES = {
    KRAFT: { main: '#D4A87E', shade: '#B8895E', highlight: '#E7C4A1', fold: '#92715E', pattern: null },
    PASTEL_PINK: { main: '#F4B6C2', shade: '#E095A6', highlight: '#FBD5DD', fold: '#C87388', pattern: null },
    LAVENDER: { main: '#D9C7F1', shade: '#B79EE0', highlight: '#ECE2FA', fold: '#8E73BA', pattern: null },
    CREAM: { main: '#FFF3DF', shade: '#E8D7BC', highlight: '#FFFCF8', fold: '#C5B091', pattern: null },
    FLORAL: { main: '#FBE3EA', shade: '#E7B9C8', highlight: '#FFFCF8', fold: '#C58498', pattern: '#E98FA5' }
  };

  const RIBBON_THEMES = {
    PINK: { main: '#E98FA5', shade: '#C46880', highlight: '#FFD3DF' },
    RED: { main: '#D94B64', shade: '#A62D43', highlight: '#F48A9D' },
    LAVENDER: { main: '#B18FE6', shade: '#8662C2', highlight: '#E1D2F8' },
    SAGE_GREEN: { main: '#92B07B', shade: '#6A8853', highlight: '#C7DAB7' },
    GOLD: { main: '#EBB844', shade: '#C48D20', highlight: '#FFF0A8' }
  };

  function px(ctx, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(size), Math.round(size));
  }

  function drawSpriteMatrix(ctx, matrix, x, y, pixelSize, rotationDeg) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const w = cols * pixelSize;
    const h = rows * pixelSize;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(Math.round(x), Math.round(y));
    if (rotationDeg) {
      ctx.rotate((rotationDeg * Math.PI) / 180);
    }

    for (let r = 0; r < rows; r++) {
      const row = matrix[r];
      for (let c = 0; c < cols; c++) {
        const ch = row[c];
        const color = PALETTE[ch];
        if (color) {
          px(ctx, c * pixelSize - w / 2, r * pixelSize - h / 2, pixelSize, color);
        }
      }
    }
    ctx.restore();
  }

  function drawFlowerByType(ctx, flowerType, x, y, scale, rotation) {
    const key = (flowerType || 'ROSE').toUpperCase();
    const matrix = SPRITES[key] || SPRITES.ROSE;
    const pixelSize = Math.max(2, Math.round(3.2 * (scale || 1)));
    drawSpriteMatrix(ctx, matrix, x, y, pixelSize, rotation || 0);
  }

  function drawRose(ctx, x, y, scale, rotation) {
    drawFlowerByType(ctx, 'ROSE', x, y, scale, rotation);
  }
  function drawTulip(ctx, x, y, scale, rotation) {
    drawFlowerByType(ctx, 'TULIP', x, y, scale, rotation);
  }
  function drawSunflower(ctx, x, y, scale, rotation) {
    drawFlowerByType(ctx, 'SUNFLOWER', x, y, scale, rotation);
  }
  function drawDaisy(ctx, x, y, scale, rotation) {
    drawFlowerByType(ctx, 'DAISY', x, y, scale, rotation);
  }
  function drawLily(ctx, x, y, scale, rotation) {
    drawFlowerByType(ctx, 'LILY', x, y, scale, rotation);
  }
  function drawCherryBlossom(ctx, x, y, scale, rotation) {
    drawFlowerByType(ctx, 'CHERRY_BLOSSOM', x, y, scale, rotation);
  }
  function drawLavender(ctx, x, y, scale, rotation) {
    drawFlowerByType(ctx, 'LAVENDER', x, y, scale, rotation);
  }
  function drawBluebell(ctx, x, y, scale, rotation) {
    drawFlowerByType(ctx, 'BLUEBELL', x, y, scale, rotation);
  }

  function drawStem(ctx, x1, y1, x2, y2, pixelSize) {
    const p = pixelSize || 4;
    const steps = Math.max(8, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / p));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = Math.round((x1 + (x2 - x1) * t) / p) * p;
      const sy = Math.round((y1 + (y2 - y1) * t) / p) * p;
      px(ctx, sx - p, sy, p, '#514451');
      px(ctx, sx, sy, p, '#6E9454');
      px(ctx, sx + p, sy, p, '#514451');
    }
  }

  function drawLeaf(ctx, x, y, scale, rotation, flip) {
    const leafGrid = [
      '....KKKK....',
      '..KKGssGKK..',
      '.KGGssssGGK.',
      'KGGGgGGgGGGK',
      '.KGGgGGgGGK.',
      '..KKggggKK..',
      '....KKKK....'
    ];
    ctx.save();
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.rotate(((rotation || 0) * Math.PI) / 180);
    const p = Math.max(2, Math.round(3 * (scale || 1)));
    const w = leafGrid[0].length * p;
    const h = leafGrid.length * p;
    for (let r = 0; r < leafGrid.length; r++) {
      for (let c = 0; c < leafGrid[r].length; c++) {
        const color = PALETTE[leafGrid[r][c]];
        if (color) px(ctx, c * p - w / 2, r * p - h / 2, p, color);
      }
    }
    ctx.restore();
  }

  function drawWrapping(ctx, cx, cy, style, scale) {
    const theme = WRAPPING_THEMES[(style || 'KRAFT').toUpperCase()] || WRAPPING_THEMES.KRAFT;
    const p = Math.max(3, Math.round(4 * (scale || 1)));

    // Back collar of wrapping paper
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    const topY = cy - 18 * p;
    const botY = cy + 32 * p;

    for (let row = 0; row <= 50; row++) {
      const t = row / 50;
      const halfW = Math.round((26 - t * 18) * p / p) * p;
      const y = topY + row * p;
      px(ctx, cx - halfW - p, y, p, '#514451');
      px(ctx, cx + halfW, y, p, '#514451');

      for (let x = cx - halfW; x < cx + halfW; x += p) {
        let color = theme.main;
        if (x > cx + halfW * 0.45) color = theme.shade;
        else if (x < cx - halfW * 0.45) color = theme.highlight;
        if (row < 3) color = theme.highlight;
        if (theme.pattern && row % 5 === 2 && ((Math.floor(x / p) + row) % 6 === 0)) {
          color = theme.pattern;
        }
        px(ctx, x, y, p, color);
      }
    }

    // Bottom edge outline
    for (let x = cx - 8 * p; x <= cx + 8 * p; x += p) {
      px(ctx, x, botY, p, '#514451');
    }

    // Diagonal fold lines for cozy paper cone look
    for (let i = 0; i < 24; i++) {
      px(ctx, cx - 20 * p + i * p * 0.85, topY + 6 * p + i * p * 1.1, p, theme.fold);
      px(ctx, cx + 19 * p - i * p * 0.85, topY + 6 * p + i * p * 1.1, p, theme.fold);
    }
    ctx.restore();
  }

  function drawRibbon(ctx, cx, cy, colorKey, scale) {
    const theme = RIBBON_THEMES[(colorKey || 'PINK').toUpperCase()] || RIBBON_THEMES.PINK;
    const p = Math.max(3, Math.round(4 * (scale || 1)));
    const by = cy + 12 * p;

    // Horizontal wrap band
    for (let x = cx - 12 * p; x <= cx + 12 * p; x += p) {
      px(ctx, x, by - p, p, '#514451');
      px(ctx, x, by, p, theme.main);
      px(ctx, x, by + p, p, theme.shade);
      px(ctx, x, by + 2 * p, p, '#514451');
    }

    // Bow loops
    const bowGrid = [
      '..KKKK......KKKK..',
      '.KhhhKK....KKhhhK.',
      'KhMMMMK.KK.KMMMMhK',
      'KMMssMKKKKKKMssMMK',
      '.KMMssMMMMMMssMMK.',
      '..KKKK.KMMK.KKKK..',
      '.....KMK..KMK.....',
      '....KMMK..KMMK....',
      '...KMMK....KMMK...',
      '...KKK......KKK...'
    ];

    const bowMap = {
      'K': '#514451',
      'M': theme.main,
      's': theme.shade,
      'h': theme.highlight,
      '.': null
    };

    const w = bowGrid[0].length * p;
    const h = bowGrid.length * p;
    for (let r = 0; r < bowGrid.length; r++) {
      for (let c = 0; c < bowGrid[r].length; c++) {
        const col = bowMap[bowGrid[r][c]];
        if (col) {
          px(ctx, cx + c * p - w / 2, by + r * p - h / 3, p, col);
        }
      }
    }
  }

  function drawSparkles(ctx, sparkles, time) {
    const list = sparkles || [
      { x: 0.22, y: 0.22 },
      { x: 0.78, y: 0.19 },
      { x: 0.16, y: 0.48 },
      { x: 0.84, y: 0.46 },
      { x: 0.50, y: 0.12 }
    ];
    const t = time || 0;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    list.forEach((sp, idx) => {
      const pulse = Math.sin(t * 0.004 + idx * 1.4);
      if (pulse < -0.35) return;
      const sx = Math.round(sp.x * w);
      const sy = Math.round(sp.y * h);
      const p = pulse > 0.35 ? 4 : 3;
      const color = idx % 2 === 0 ? '#FFF3B0' : '#F4B6C2';
      px(ctx, sx, sy - p * 2, p, color);
      px(ctx, sx, sy + p * 2, p, color);
      px(ctx, sx - p * 2, sy, p, color);
      px(ctx, sx + p * 2, sy, p, color);
      px(ctx, sx, sy, p, '#FFFCF8');
    });
  }

  function expandPlacements(bouquetState) {
    const items = [];
    const raw = (bouquetState && bouquetState.flowers) || [];
    raw.forEach((entry, idx) => {
      const qty = Math.max(1, Number(entry.quantity) || 1);
      const baseX = entry.positionX != null ? Number(entry.positionX) : 500;
      const baseY = entry.positionY != null ? Number(entry.positionY) : 340;
      const baseRot = entry.rotation != null ? Number(entry.rotation) : 0;

      for (let q = 0; q < qty; q++) {
        // Fan out extra stems gently around the base placement
        const offsetAngle = q === 0 ? 0 : (q % 2 === 0 ? 1 : -1) * Math.ceil(q / 2) * 26;
        const offsetY = q === 0 ? 0 : Math.ceil(q / 2) * 14;
        items.push({
          ...entry,
          placementIndex: idx,
          subIndex: q,
          renderX: Math.max(150, Math.min(850, baseX + offsetAngle)),
          renderY: Math.max(130, Math.min(540, baseY + offsetY)),
          renderRotation: baseRot + (q === 0 ? 0 : (q % 2 === 0 ? 6 : -6))
        });
      }
    });

    // Sort back-to-front by Y coordinate for natural depth layering
    items.sort((a, b) => a.renderY - b.renderY);
    return items;
  }

  function drawBouquet(canvas, bouquetState, options) {
    if (!canvas) return [];
    const ctx = canvas.getContext('2d');
    const opts = options || {};
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;

    // Optional soft studio backdrop
    if (opts.background !== 'transparent') {
      ctx.fillStyle = opts.background || '#FFF8EF';
      ctx.fillRect(0, 0, w, h);
    }

    const scale = Math.min(w, h) / 480;
    const anchorX = w * 0.5;
    const anchorY = h * 0.67;

    const placements = expandPlacements(bouquetState);

    // 1. Stems converging into the wrapping cone
    placements.forEach((p) => {
      const fx = (p.renderX / 1000) * w;
      const fy = (p.renderY / 1000) * h;
      drawStem(ctx, fx, fy + 16 * scale, anchorX, anchorY + 25 * scale, Math.max(3, Math.round(3.5 * scale)));
    });

    // 2. Decorative foliage leaves
    if (bouquetState && bouquetState.includeLeaves !== false) {
      drawLeaf(ctx, anchorX - 66 * scale, anchorY - 58 * scale, scale * 1.15, -28, false);
      drawLeaf(ctx, anchorX + 66 * scale, anchorY - 58 * scale, scale * 1.15, 28, true);
      drawLeaf(ctx, anchorX - 42 * scale, anchorY - 82 * scale, scale * 1.0, -14, false);
      drawLeaf(ctx, anchorX + 42 * scale, anchorY - 82 * scale, scale * 1.0, 14, true);
    }

    // 3. Flower heads (layered back-to-front)
    const renderedBoxes = [];
    placements.forEach((p) => {
      const fx = (p.renderX / 1000) * w;
      const fy = (p.renderY / 1000) * h;
      const flowerScale = scale * (opts.flowerScale || 1.25);

      if (opts.selectedPlacementIndex === p.placementIndex) {
        ctx.save();
        ctx.strokeStyle = '#E98FA5';
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(fx - 34 * scale, fy - 34 * scale, 68 * scale, 68 * scale);
        ctx.restore();
      }

      drawFlowerByType(ctx, p.flowerType, fx, fy, flowerScale, p.renderRotation);

      renderedBoxes.push({
        placementIndex: p.placementIndex,
        flower: p,
        x: fx,
        y: fy,
        radius: 32 * scale
      });
    });

    // 4. Wrapping paper & ribbon bow in foreground
    drawWrapping(
      ctx,
      anchorX,
      anchorY + 12 * scale,
      (bouquetState && bouquetState.wrappingStyle) || 'KRAFT',
      scale
    );
    drawRibbon(
      ctx,
      anchorX,
      anchorY + 18 * scale,
      (bouquetState && bouquetState.ribbonColor) || 'PINK',
      scale
    );

    // 5. Sparkles
    if (!bouquetState || bouquetState.includeSparkles !== false) {
      drawSparkles(ctx, opts.sparkles, opts.time || 0);
    }

    return renderedBoxes;
  }

  function drawFlowerThumbnail(canvas, flowerType) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    const scale = Math.min(canvas.width, canvas.height) / 56;
    drawFlowerByType(ctx, flowerType, canvas.width / 2, canvas.height / 2, scale, 0);
  }

  function hitTestFlower(renderedBoxes, canvas, clientX, clientY) {
    if (!renderedBoxes || !canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const cx = (clientX - rect.left) * scaleX;
    const cy = (clientY - rect.top) * scaleY;

    // Check top-most (last drawn) first
    for (let i = renderedBoxes.length - 1; i >= 0; i--) {
      const box = renderedBoxes[i];
      const dist = Math.hypot(cx - box.x, cy - box.y);
      if (dist <= box.radius) {
        return box;
      }
    }
    return null;
  }

  function exportBouquetPng(canvas, filename) {
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = filename || 'pixelbloom-bouquet.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  global.PixelRenderer = {
    drawRose,
    drawTulip,
    drawSunflower,
    drawDaisy,
    drawLily,
    drawCherryBlossom,
    drawLavender,
    drawBluebell,
    drawStem,
    drawLeaf,
    drawWrapping,
    drawRibbon,
    drawSparkles,
    drawBouquet,
    drawFlowerByType,
    drawFlowerThumbnail,
    hitTestFlower,
    exportBouquetPng
  };
})(window);
