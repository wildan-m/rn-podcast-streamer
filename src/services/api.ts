import axios, { AxiosInstance, AxiosError } from 'axios';
import { Podcast, Episode, ApiResponse } from '../types';

const API_BASE_URL = process.env.API_BASE_URL ?? 'https://api.podcaststreamer.app/v1';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class ApiClient {
  private client: AxiosInstance;
  private cache = new Map<string, CacheEntry<unknown>>();

  constructor(baseURL: string = API_BASE_URL) {
    this.client = axios.create({
      baseURL,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        const status = error.response?.status;
        if (status === 429) {
          console.warn('[API] Rate limited, retrying in 2s');
          return new Promise((resolve) =>
            setTimeout(() => resolve(this.client.request(error.config!)), 2000)
          );
        }
        console.error('[API] Request failed:', error.message);
        return Promise.reject(error);
      }
    );
  }

  private getCached<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
      this.cache.delete(key);
      return null;
    }
    return entry.data as T;
  }

  private setCache<T>(key: string, data: T): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  async getFeaturedPodcasts(): Promise<Podcast[]> {
    const cacheKey = 'featured_podcasts';
    const cached = this.getCached<Podcast[]>(cacheKey);
    if (cached) return cached;

    const response = await this.client.get<ApiResponse<Podcast[]>>(
      '/podcasts/featured'
    );
    this.setCache(cacheKey, response.data.data);
    return response.data.data;
  }

  async getPodcast(id: string): Promise<Podcast> {
    const cacheKey = `podcast_${id}`;
    const cached = this.getCached<Podcast>(cacheKey);
    if (cached) return cached;

    const response = await this.client.get<{ data: Podcast }>(
      `/podcasts/${id}`
    );
    this.setCache(cacheKey, response.data.data);
    return response.data.data;
  }

  async getEpisodes(
    podcastId: string,
    page = 1,
    pageSize = 20
  ): Promise<ApiResponse<Episode[]>> {
    const cacheKey = `episodes_${podcastId}_${page}_${pageSize}`;
    const cached = this.getCached<ApiResponse<Episode[]>>(cacheKey);
    if (cached) return cached;

    const response = await this.client.get<ApiResponse<Episode[]>>(
      `/podcasts/${podcastId}/episodes`,
      { params: { page, pageSize } }
    );
    this.setCache(cacheKey, response.data);
    return response.data;
  }

  async getEpisode(episodeId: string): Promise<Episode> {
    const cacheKey = `episode_${episodeId}`;
    const cached = this.getCached<Episode>(cacheKey);
    if (cached) return cached;

    const response = await this.client.get<{ data: Episode }>(
      `/episodes/${episodeId}`
    );
    this.setCache(cacheKey, response.data.data);
    return response.data.data;
  }

  async searchPodcasts(query: string): Promise<Podcast[]> {
    const response = await this.client.get<ApiResponse<Podcast[]>>(
      '/podcasts/search',
      { params: { q: query } }
    );
    return response.data.data;
  }

  async getSubscriptions(): Promise<Podcast[]> {
    const cacheKey = 'subscriptions';
    const cached = this.getCached<Podcast[]>(cacheKey);
    if (cached) return cached;

    const response = await this.client.get<ApiResponse<Podcast[]>>(
      '/user/subscriptions'
    );
    this.setCache(cacheKey, response.data.data);
    return response.data.data;
  }

  async getRecentlyPlayed(): Promise<Episode[]> {
    const response = await this.client.get<ApiResponse<Episode[]>>(
      '/user/recently-played'
    );
    return response.data.data;
  }

  clearCache(): void {
    this.cache.clear();
  }
}

export const apiClient = new ApiClient();
