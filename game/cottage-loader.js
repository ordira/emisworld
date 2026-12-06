(function (global) {
  'use strict';

  const COTTAGE_CATALOG = {
    house_candy_dome: {
      id: 'house_candy_dome',
      icon: '🍓',
      name: '马卡龙草莓穹顶屋',
      nameEn: 'Strawberry Macaron Dome',
      src: './cottages/house-candy-dome.html?embed=1',
      standaloneUrl: 'cottages/house-candy-dome.html'
    },
    house_choco_waffle: {
      id: 'house_choco_waffle',
      icon: '🍫',
      name: '可可华夫木屋',
      nameEn: 'Cocoa Waffle Cabin',
      src: './cottages/house-choco-waffle.html?embed=1',
      standaloneUrl: 'cottages/house-choco-waffle.html'
    },
    house_gingerbread: {
      id: 'house_gingerbread',
      icon: '🍪',
      name: '姜饼糖霜小屋',
      nameEn: 'Gingerbread Frosting Cottage',
      src: './cottages/house-gingerbread.html?embed=1',
      standaloneUrl: 'cottages/house-gingerbread.html'
    },
    house_wind_loft: {
      id: 'house_wind_loft',
      icon: '🌬️',
      name: '风谷木质阁楼',
      nameEn: 'Wind Valley Timber Loft',
      src: './cottages/house-wind-loft.html?embed=1',
      standaloneUrl: 'cottages/house-wind-loft.html'
    },
    house_peach_tea: {
      id: 'house_peach_tea',
      icon: '🌸',
      name: '桃花木韵茶居',
      nameEn: 'Peach Blossom Tea Cottage',
      src: './cottages/house-peach-tea.html?embed=1',
      standaloneUrl: 'cottages/house-peach-tea.html'
    },
    house_starry_studio: {
      id: 'house_starry_studio',
      icon: '🎨',
      name: '星空蓝调画室',
      nameEn: 'Starry Night Atelier',
      src: './cottages/house-starry-studio.html?embed=1',
      standaloneUrl: 'cottages/house-starry-studio.html'
    },
    house_crystal_dome: {
      id: 'house_crystal_dome',
      icon: '💎',
      name: '虹彩水晶温室',
      nameEn: 'Rainbow Crystal Conservatory',
      src: './cottages/house-crystal-dome.html?embed=1',
      standaloneUrl: 'cottages/house-crystal-dome.html'
    },
    house_celestial_pavilion: {
      id: 'house_celestial_pavilion',
      icon: '☁️',
      name: '九霄云玉仙阁',
      nameEn: 'Celestial Cloud Pavilion',
      src: './cottages/house-celestial-pavilion.html?embed=1',
      standaloneUrl: 'cottages/house-celestial-pavilion.html'
    }
  };

  const factoryCache = new Map();
  const pendingCache = new Map();

  function getHouseIds() {
    return Object.keys(COTTAGE_CATALOG);
  }

  function getHouseUrl(houseId) {
    const spec = COTTAGE_CATALOG[houseId];
    return spec ? spec.standaloneUrl : '';
  }

  function loadHouseFactory(houseId) {
    const spec = COTTAGE_CATALOG[houseId];
    if (!spec) return Promise.reject(new Error('Unknown houseId: ' + houseId));
    if (factoryCache.has(houseId)) return Promise.resolve(factoryCache.get(houseId));
    if (pendingCache.has(houseId)) return pendingCache.get(houseId);

    const promise = new Promise((resolve, reject) => {
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;top:-9999px;border:0;';
      iframe.setAttribute('aria-hidden', 'true');
      let settled = false;

      const cleanup = () => {
        global.removeEventListener('message', onMsg);
        clearTimeout(timer);
        pendingCache.delete(houseId);
        setTimeout(() => { if (iframe.parentNode) iframe.parentNode.removeChild(iframe); }, 80);
      };

      const finish = (factory) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (!factory || typeof factory.create !== 'function') {
          reject(new Error('Invalid cottage factory: ' + houseId));
          return;
        }
        factoryCache.set(houseId, factory);
        resolve(factory);
      };

      const onMsg = (ev) => {
        const d = ev.data;
        if (!d || d.type !== 'COTTAGE_FACTORY_SOURCE' || d.id !== spec.id || !d.code) return;
        try {
          const sandboxWin = { COTTAGE_REGISTRY: {} };
          const runner = new Function('window', d.code);
          runner(sandboxWin);
          const factory = sandboxWin.COTTAGE_REGISTRY && sandboxWin.COTTAGE_REGISTRY[spec.id];
          if (factory) finish(factory);
        } catch (err) {
          if (!settled) {
            settled = true;
            cleanup();
            reject(err);
          }
        }
      };

      global.addEventListener('message', onMsg);

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Timed out loading cottage: ' + spec.src));
      }, 15000);

      iframe.onload = () => {
        try {
          const win = iframe.contentWindow;
          const direct = win && win.COTTAGE_REGISTRY && win.COTTAGE_REGISTRY[spec.id];
          if (direct) {
            finish(direct);
            return;
          }
        } catch (_) {
          // file:// cross-origin sandbox fallback via postMessage
        }
        try {
          iframe.contentWindow.postMessage({ type: 'REQUEST_COTTAGE_FACTORY', id: spec.id }, '*');
        } catch (_) {}
      };

      iframe.onerror = () => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error('Failed to load iframe: ' + spec.src));
      };

      iframe.src = spec.src;
      document.body.appendChild(iframe);
    });

    pendingCache.set(houseId, promise);
    return promise;
  }

  async function loadHouse(THREE, houseId, opts = {}) {
    const spec = COTTAGE_CATALOG[houseId];
    if (!spec) throw new Error('Unknown houseId: ' + houseId);
    const factory = await loadHouseFactory(spec.id);
    return factory.create(THREE, Object.assign({ nightMode: false }, opts || {}));
  }

  global.GHIBLI_RPG = global.GHIBLI_RPG || {};
  global.GHIBLI_RPG.CottageLoader = {
    COTTAGE_CATALOG,
    getHouseIds,
    getHouseUrl,
    loadHouseFactory,
    loadHouse
  };
})(window);
