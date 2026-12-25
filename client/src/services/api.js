import axios from 'axios';
import { REGION } from '../config/catalog';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const CACHE_TTL_MS = 5 * 60 * 1000;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// In-memory cache & in-flight deduplication to avoid duplicate network fetches across pages
const cacheStore = new Map();
const inflightStore = new Map();

function buildCacheKey(prefix, params) {
  if (!params || Object.keys(params).length === 0) return prefix;
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}=${String(params[k])}`)
    .join('&');
  return `${prefix}?${sorted}`;
}

async function cachedRequest(key, fetcher, { force = false } = {}) {
  const now = Date.now();
  if (!force) {
    const cached = cacheStore.get(key);
    if (cached && now - cached.ts < CACHE_TTL_MS) {
      return cached.value;
    }
    if (inflightStore.has(key)) {
      return inflightStore.get(key);
    }
  }

  const promise = Promise.resolve()
    .then(fetcher)
    .then((value) => {
      cacheStore.set(key, { value, ts: Date.now() });
      return value;
    })
    .finally(() => {
      inflightStore.delete(key);
    });

  inflightStore.set(key, promise);
  return promise;
}

export const podesService = {
  getAllVillages: async (params = {}, options = {}) => {
    const key = buildCacheKey('villages', params);
    return cachedRequest(
      key,
      async () => {
        const response = await api.get('/villages', { params });
        return response.data?.data ?? [];
      },
      options
    );
  },

  getVillagesComparison: async (ids, options = {}) => {
    const idsStr = Array.isArray(ids) ? ids.join(',') : String(ids);
    const key = buildCacheKey('compare', { ids: idsStr });
    return cachedRequest(
      key,
      async () => {
        const response = await api.get('/villages/compare', {
          params: { ids: idsStr }
        });
        return response.data?.data ?? [];
      },
      options
    );
  },

  getMetadata: async (options = {}) => {
    return cachedRequest(
      'metadata',
      async () => {
        const response = await api.get('/villages/metadata');
        return response.data ?? {};
      },
      options
    );
  },

  getGeoJson: async (options = {}) => {
    const url = REGION.map?.geoJsonUrl || '/kelurahan.geojson';
    return cachedRequest(
      `geojson:${url}`,
      async () => {
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Gagal memuat data peta (${response.status})`);
        }
        return response.json();
      },
      options
    );
  },

  healthCheck: async (options = {}) => {
    const response = await api.get('/health', { signal: options.signal });
    return response.data;
  },

  clearCache: () => {
    cacheStore.clear();
  }
};

export const villageAPI = podesService;
export default podesService;
