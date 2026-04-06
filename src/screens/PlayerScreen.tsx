import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { usePlayer } from '../hooks/usePlayer';
import { NetworkStatus, PlaybackStatus } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ARTWORK_SIZE = SCREEN_WIDTH - 80;

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function getStreamQualityLabel(buffered: number, duration: number): string {
  if (duration === 0) return '';
  const ratio = buffered / duration;
  if (ratio > 0.5) return 'Excellent';
  if (ratio > 0.2) return 'Good';
  if (ratio > 0.05) return 'Fair';
  return 'Poor';
}

function getNetworkLabel(status: NetworkStatus): string {
  switch (status) {
    case NetworkStatus.Online:
      return 'Connected';
    case NetworkStatus.Offline:
      return 'Offline';
    case NetworkStatus.Reconnecting:
      return 'Reconnecting...';
  }
}

function getNetworkColor(status: NetworkStatus): string {
  switch (status) {
    case NetworkStatus.Online:
      return '#3FB950';
    case NetworkStatus.Offline:
      return '#F85149';
    case NetworkStatus.Reconnecting:
      return '#D29922';
  }
}

export function PlayerScreen() {
  const {
    state,
    activeTrack,
    isPlaying,
    isBuffering,
    togglePlayback,
    seekTo,
    skipForward,
    skipBackward,
  } = usePlayer();

  const title = activeTrack?.title ?? 'No Episode Selected';
  const artist = activeTrack?.artist ?? '';
  const artwork = activeTrack?.artwork as string | undefined;
  const quality = getStreamQualityLabel(state.buffered, state.duration);

  const hasTrack = state.status !== PlaybackStatus.Idle;

  return (
    <View style={styles.container}>
      <View style={styles.statusRow}>
        <View style={styles.statusBadge}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: getNetworkColor(state.networkStatus) },
            ]}
          />
          <Text style={styles.statusText}>
            {getNetworkLabel(state.networkStatus)}
          </Text>
        </View>
        {quality.length > 0 && hasTrack && (
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>Stream: {quality}</Text>
          </View>
        )}
      </View>

      <View style={styles.artworkContainer}>
        {artwork ? (
          <Image source={{ uri: artwork }} style={styles.artwork} />
        ) : (
          <View style={[styles.artwork, styles.placeholderArt]}>
            <Text style={styles.placeholderIcon}>🎧</Text>
          </View>
        )}
      </View>

      <View style={styles.metadata}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {artist.length > 0 && (
          <Text style={styles.artist} numberOfLines={1}>
            {artist}
          </Text>
        )}
      </View>

      <View style={styles.progressContainer}>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={state.duration > 0 ? state.duration : 1}
          value={state.position}
          onSlidingComplete={seekTo}
          minimumTrackTintColor="#58A6FF"
          maximumTrackTintColor="#30363D"
          thumbTintColor="#58A6FF"
          disabled={!hasTrack}
        />
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatTime(state.position)}</Text>
          <Text style={styles.timeText}>
            -{formatTime(Math.max(0, state.duration - state.position))}
          </Text>
        </View>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={skipBackward}
          disabled={!hasTrack}
        >
          <Text style={[styles.controlIcon, !hasTrack && styles.disabled]}>
            ⏪
          </Text>
          <Text style={[styles.skipLabel, !hasTrack && styles.disabled]}>
            15
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.playButton}
          onPress={togglePlayback}
          disabled={!hasTrack}
          activeOpacity={0.7}
        >
          {isBuffering ? (
            <ActivityIndicator size="large" color="#0D1117" />
          ) : (
            <Text style={styles.playIcon}>{isPlaying ? '⏸' : '▶'}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={skipForward}
          disabled={!hasTrack}
        >
          <Text style={[styles.controlIcon, !hasTrack && styles.disabled]}>
            ⏩
          </Text>
          <Text style={[styles.skipLabel, !hasTrack && styles.disabled]}>
            15
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1117',
    alignItems: 'center',
    paddingTop: 16,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161B22',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    color: '#7D8590',
    fontSize: 12,
  },
  artworkContainer: {
    marginBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  artwork: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    borderRadius: 16,
  },
  placeholderArt: {
    backgroundColor: '#1C2128',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderIcon: {
    fontSize: 64,
  },
  metadata: {
    alignItems: 'center',
    paddingHorizontal: 32,
    marginBottom: 24,
  },
  title: {
    color: '#E6EDF3',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  artist: {
    color: '#7D8590',
    fontSize: 15,
    marginTop: 6,
  },
  progressContainer: {
    width: '100%',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  timeText: {
    color: '#7D8590',
    fontSize: 12,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
  },
  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlIcon: {
    fontSize: 28,
    color: '#E6EDF3',
  },
  skipLabel: {
    color: '#7D8590',
    fontSize: 11,
    marginTop: 2,
  },
  disabled: {
    opacity: 0.3,
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#58A6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    fontSize: 28,
    color: '#0D1117',
  },
});
