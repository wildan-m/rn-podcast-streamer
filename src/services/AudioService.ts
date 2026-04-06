import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  Event,
  RepeatMode,
  State,
} from 'react-native-track-player';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { Episode, PlaybackStatus, NetworkStatus } from '../types';

type StatusListener = (status: PlaybackStatus) => void;
type NetworkListener = (status: NetworkStatus) => void;
type MetadataListener = (meta: { title: string; artist: string }) => void;

class AudioService {
  private initialized = false;
  private statusListeners: StatusListener[] = [];
  private networkListeners: NetworkListener[] = [];
  private metadataListeners: MetadataListener[] = [];
  private currentNetworkStatus: NetworkStatus = NetworkStatus.Online;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private lastTrackUrl: string | null = null;
  private lastPosition = 0;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    await TrackPlayer.setupPlayer({
      maxCacheSize: 1024 * 50, // 50MB cache
      autoHandleInterruptions: true,
    });

    await TrackPlayer.updateOptions({
      android: {
        appKilledPlaybackBehavior: AppKilledPlaybackBehavior.ContinuePlayback,
      },
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
        Capability.SeekTo,
        Capability.JumpForward,
        Capability.JumpBackward,
      ],
      compactCapabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
      ],
      forwardJumpInterval: 15,
      backwardJumpInterval: 15,
      progressUpdateEventInterval: 1,
    });

    await TrackPlayer.setRepeatMode(RepeatMode.Off);

    this.registerPlaybackListeners();
    this.registerNetworkListener();
    this.initialized = true;
  }

  private registerPlaybackListeners(): void {
    TrackPlayer.addEventListener(Event.PlaybackState, (event) => {
      const status = this.mapState(event.state);
      this.notifyStatusListeners(status);
    });

    TrackPlayer.addEventListener(Event.PlaybackError, (event) => {
      console.error('[AudioService] Playback error:', event.message);
      this.notifyStatusListeners(PlaybackStatus.Error);
      this.attemptReconnect();
    });

    TrackPlayer.addEventListener(
      Event.PlaybackMetadataReceived,
      (event) => {
        const meta = {
          title: event.title ?? '',
          artist: event.artist ?? '',
        };
        this.metadataListeners.forEach((listener) => listener(meta));
      }
    );

    TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
    TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
    TrackPlayer.addEventListener(Event.RemoteStop, () => TrackPlayer.stop());
    TrackPlayer.addEventListener(Event.RemoteNext, () =>
      TrackPlayer.skipToNext()
    );
    TrackPlayer.addEventListener(Event.RemotePrevious, () =>
      TrackPlayer.skipToPrevious()
    );
    TrackPlayer.addEventListener(Event.RemoteSeek, (event) =>
      TrackPlayer.seekTo(event.position)
    );
    TrackPlayer.addEventListener(Event.RemoteJumpForward, async (event) => {
      const pos = await TrackPlayer.getPosition();
      await TrackPlayer.seekTo(pos + event.interval);
    });
    TrackPlayer.addEventListener(Event.RemoteJumpBackward, async (event) => {
      const pos = await TrackPlayer.getPosition();
      await TrackPlayer.seekTo(Math.max(0, pos - event.interval));
    });
  }

  private registerNetworkListener(): void {
    NetInfo.addEventListener((state: NetInfoState) => {
      const wasOffline = this.currentNetworkStatus === NetworkStatus.Offline;
      const isConnected = state.isConnected ?? false;

      if (!isConnected) {
        this.currentNetworkStatus = NetworkStatus.Offline;
        this.notifyNetworkListeners(NetworkStatus.Offline);
        return;
      }

      if (wasOffline && isConnected) {
        this.currentNetworkStatus = NetworkStatus.Reconnecting;
        this.notifyNetworkListeners(NetworkStatus.Reconnecting);
        this.attemptReconnect();
        return;
      }

      this.currentNetworkStatus = NetworkStatus.Online;
      this.notifyNetworkListeners(NetworkStatus.Online);
    });
  }

  private async attemptReconnect(): Promise<void> {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);

    const netState = await NetInfo.fetch();
    if (!netState.isConnected) return;

    this.reconnectTimer = setTimeout(async () => {
      try {
        if (!this.lastTrackUrl) return;

        const state = await TrackPlayer.getState();
        if (state === State.Playing) return;

        this.lastPosition = await TrackPlayer.getPosition();
        await TrackPlayer.seekTo(this.lastPosition);
        await TrackPlayer.play();

        this.currentNetworkStatus = NetworkStatus.Online;
        this.notifyNetworkListeners(NetworkStatus.Online);
      } catch (error) {
        console.error('[AudioService] Reconnect failed:', error);
        this.reconnectTimer = setTimeout(
          () => this.attemptReconnect(),
          5000
        );
      }
    }, 1500);
  }

  async loadEpisode(episode: Episode): Promise<void> {
    await this.initialize();
    await TrackPlayer.reset();

    const track = {
      id: episode.id,
      url: episode.audioUrl,
      title: episode.title,
      artist: episode.podcastId,
      duration: episode.duration,
      artwork: episode.artworkUrl,
      contentType: episode.mimeType,
    };

    await TrackPlayer.add(track);
    this.lastTrackUrl = episode.audioUrl;
  }

  async loadQueue(episodes: Episode[], startIndex = 0): Promise<void> {
    await this.initialize();
    await TrackPlayer.reset();

    const tracks = episodes.map((ep) => ({
      id: ep.id,
      url: ep.audioUrl,
      title: ep.title,
      artist: ep.podcastId,
      duration: ep.duration,
      artwork: ep.artworkUrl,
      contentType: ep.mimeType,
    }));

    await TrackPlayer.add(tracks);
    if (startIndex > 0) {
      await TrackPlayer.skip(startIndex);
    }
    this.lastTrackUrl = episodes[startIndex]?.audioUrl ?? null;
  }

  async play(): Promise<void> {
    await TrackPlayer.play();
  }

  async pause(): Promise<void> {
    await TrackPlayer.pause();
  }

  async stop(): Promise<void> {
    await TrackPlayer.stop();
    this.lastTrackUrl = null;
  }

  async seekTo(position: number): Promise<void> {
    await TrackPlayer.seekTo(position);
  }

  async skipForward(seconds = 15): Promise<void> {
    const position = await TrackPlayer.getPosition();
    const duration = await TrackPlayer.getDuration();
    await TrackPlayer.seekTo(Math.min(position + seconds, duration));
  }

  async skipBackward(seconds = 15): Promise<void> {
    const position = await TrackPlayer.getPosition();
    await TrackPlayer.seekTo(Math.max(position - seconds, 0));
  }

  async skipToNext(): Promise<void> {
    await TrackPlayer.skipToNext();
  }

  async skipToPrevious(): Promise<void> {
    await TrackPlayer.skipToPrevious();
  }

  private mapState(state: State): PlaybackStatus {
    switch (state) {
      case State.None:
        return PlaybackStatus.Idle;
      case State.Loading:
        return PlaybackStatus.Loading;
      case State.Buffering:
        return PlaybackStatus.Buffering;
      case State.Playing:
        return PlaybackStatus.Playing;
      case State.Paused:
        return PlaybackStatus.Paused;
      case State.Stopped:
        return PlaybackStatus.Stopped;
      default:
        return PlaybackStatus.Idle;
    }
  }

  onStatusChange(listener: StatusListener): () => void {
    this.statusListeners.push(listener);
    return () => {
      this.statusListeners = this.statusListeners.filter(
        (l) => l !== listener
      );
    };
  }

  onNetworkChange(listener: NetworkListener): () => void {
    this.networkListeners.push(listener);
    return () => {
      this.networkListeners = this.networkListeners.filter(
        (l) => l !== listener
      );
    };
  }

  onMetadataUpdate(listener: MetadataListener): () => void {
    this.metadataListeners.push(listener);
    return () => {
      this.metadataListeners = this.metadataListeners.filter(
        (l) => l !== listener
      );
    };
  }

  private notifyStatusListeners(status: PlaybackStatus): void {
    this.statusListeners.forEach((listener) => listener(status));
  }

  private notifyNetworkListeners(status: NetworkStatus): void {
    this.networkListeners.forEach((listener) => listener(status));
  }

  getNetworkStatus(): NetworkStatus {
    return this.currentNetworkStatus;
  }

  async destroy(): Promise<void> {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    await TrackPlayer.reset();
    this.initialized = false;
    this.statusListeners = [];
    this.networkListeners = [];
    this.metadataListeners = [];
  }
}

export const audioService = new AudioService();
