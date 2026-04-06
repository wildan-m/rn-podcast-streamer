import { useState, useEffect, useCallback, useRef } from 'react';
import TrackPlayer, {
  usePlaybackState,
  useProgress,
  useActiveTrack,
  State,
} from 'react-native-track-player';
import { audioService } from '../services/AudioService';
import {
  Episode,
  PlaybackStatus,
  NetworkStatus,
  PlayerState,
} from '../types';

export function usePlayer() {
  const playbackState = usePlaybackState();
  const progress = useProgress(500);
  const activeTrack = useActiveTrack();

  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>(
    NetworkStatus.Online
  );
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);

  const episodeRef = useRef<Episode | null>(null);

  useEffect(() => {
    const unsubNetwork = audioService.onNetworkChange(setNetworkStatus);
    return () => {
      unsubNetwork();
    };
  }, []);

  const mapPlaybackState = useCallback((): PlaybackStatus => {
    const state = playbackState.state;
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
  }, [playbackState.state]);

  const playerState: PlayerState = {
    currentTrack: currentEpisode,
    status: mapPlaybackState(),
    position: progress.position,
    duration: progress.duration,
    buffered: progress.buffered,
    networkStatus,
  };

  const playEpisode = useCallback(async (episode: Episode) => {
    episodeRef.current = episode;
    setCurrentEpisode(episode);
    await audioService.loadEpisode(episode);
    await audioService.play();
  }, []);

  const playQueue = useCallback(
    async (episodes: Episode[], startIndex = 0) => {
      const episode = episodes[startIndex];
      if (episode) {
        episodeRef.current = episode;
        setCurrentEpisode(episode);
      }
      await audioService.loadQueue(episodes, startIndex);
      await audioService.play();
    },
    []
  );

  const togglePlayback = useCallback(async () => {
    const state = playbackState.state;
    if (state === State.Playing) {
      await audioService.pause();
    } else {
      await audioService.play();
    }
  }, [playbackState.state]);

  const seekTo = useCallback(async (position: number) => {
    await audioService.seekTo(position);
  }, []);

  const skipForward = useCallback(async () => {
    await audioService.skipForward(15);
  }, []);

  const skipBackward = useCallback(async () => {
    await audioService.skipBackward(15);
  }, []);

  const skipToNext = useCallback(async () => {
    await audioService.skipToNext();
  }, []);

  const skipToPrevious = useCallback(async () => {
    await audioService.skipToPrevious();
  }, []);

  const isPlaying = mapPlaybackState() === PlaybackStatus.Playing;
  const isBuffering =
    mapPlaybackState() === PlaybackStatus.Buffering ||
    mapPlaybackState() === PlaybackStatus.Loading;

  return {
    state: playerState,
    activeTrack,
    isPlaying,
    isBuffering,
    playEpisode,
    playQueue,
    togglePlayback,
    seekTo,
    skipForward,
    skipBackward,
    skipToNext,
    skipToPrevious,
  };
}
