/**
 * PixelBloom API Client
 * Communicates with the Java Spring Boot REST backend.
 */
(function (global) {
  'use strict';

  function getApiBase() {
    if (global.PIXELBLOOM_API_BASE) return global.PIXELBLOOM_API_BASE;
    const port = global.location.port;
    if (port && port !== '8080') {
      return 'http://localhost:8080/api';
    }
    return '/api';
  }

  async function request(path, options) {
    const url = getApiBase() + path;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(options && options.headers ? options.headers : {})
      },
      ...options
    };

    const response = await fetch(url, config);
    if (response.status === 204) {
      return null;
    }

    let payload = null;
    try {
      payload = await response.json();
    } catch (_) {
      payload = null;
    }

    if (!response.ok) {
      let message = (payload && payload.message) || ('Request failed with status ' + response.status);
      if (payload && payload.fieldErrors) {
        const details = Object.values(payload.fieldErrors).join('; ');
        if (details) message = details;
      }
      const err = new Error(message);
      err.status = response.status;
      err.payload = payload;
      throw err;
    }

    return payload;
  }

  global.PixelApi = {
    getFlowers(search) {
      const qs = search ? '?search=' + encodeURIComponent(search) : '';
      return request('/flowers' + qs, { method: 'GET' });
    },
    getFlowerById(id) {
      return request('/flowers/' + encodeURIComponent(id), { method: 'GET' });
    },
    createBouquet(body) {
      return request('/bouquets', { method: 'POST', body: JSON.stringify(body) });
    },
    getBouquet(id) {
      return request('/bouquets/' + encodeURIComponent(id), { method: 'GET' });
    },
    updateBouquet(id, body) {
      return request('/bouquets/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify(body) });
    },
    deleteBouquet(id) {
      return request('/bouquets/' + encodeURIComponent(id), { method: 'DELETE' });
    },
    createCard(body) {
      return request('/cards', { method: 'POST', body: JSON.stringify(body) });
    },
    getCard(id) {
      return request('/cards/' + encodeURIComponent(id), { method: 'GET' });
    },
    updateCard(id, body) {
      return request('/cards/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify(body) });
    },
    createGift(body) {
      return request('/gifts', { method: 'POST', body: JSON.stringify(body) });
    },
    getGiftByCode(giftCode) {
      return request('/gifts/' + encodeURIComponent(giftCode), { method: 'GET' });
    }
  };
})(window);
