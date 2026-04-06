export interface Podcast {
  id: string;
  title: string;
  author: string;
  description: string;
  artworkUrl: string;
  feedUrl: string;
  categories: string[];
  episodeCount: number;
}

export interface Episode {
  id: string;
  podcastId: string;
  title: string;
  description: string;
  audioUrl: string;
  duration: number;
  publishedAt: string;
  artworkUrl?: string;
  fileSize?: number;
  mimeType: string;
}

export interface StreamMetadata {
  title: string;
  artist: string;
  album?: string;
  artwork?: string;
  duration: number;
  bitrate?: number;
  codec?: string;
}

export enum PlaybackStatus {
  Idle = 'idle',
  Loading = 'loading',
  Buffering = 'buffering',
  Playing = 'playing',
  Paused = 'paused',
  Stopped = 'stopped',
  Error = 'error',
}

export enum NetworkStatus {
  Online = 'online',
  Offline = 'offline',
  Reconnecting = 'reconnecting',
}

export interface PlayerState {
  currentTrack: Episode | null;
  status: PlaybackStatus;
  position: number;
  duration: number;
  buffered: number;
  networkStatus: NetworkStatus;
}

export interface ApiResponse<T> {
  data: T;
  total: number;
  page: number;
  pageSize: number;
}
