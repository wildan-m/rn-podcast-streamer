import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { usePlayer } from '../hooks/usePlayer';
import { PlaybackStatus } from '../types';

interface MiniPlayerProps {
  onPress: () => void;
}

export function MiniPlayer({ onPress }: MiniPlayerProps) {
  const { state, activeTrack, isPlaying, isBuffering, togglePlayback } =
    usePlayer();

  if (!activeTrack && state.status === PlaybackStatus.Idle) {
    return null;
  }

  const title = activeTrack?.title ?? 'No track loaded';
  const artist = activeTrack?.artist ?? '';
  const artwork = activeTrack?.artwork as string | undefined;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width:
                state.duration > 0
                  ? `${(state.position / state.duration) * 100}%`
                  : '0%',
            },
          ]}
        />
      </View>

      <View style={styles.content}>
        {artwork ? (
          <Image source={{ uri: artwork }} style={styles.artwork} />
        ) : (
          <View style={[styles.artwork, styles.placeholderArt]} />
        )}

        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {artist.length > 0 && (
            <Text style={styles.artist} numberOfLines={1}>
              {artist}
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={styles.playButton}
          onPress={togglePlayback}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {isBuffering ? (
            <ActivityIndicator size="small" color="#E6EDF3" />
          ) : (
            <Text style={styles.playIcon}>{isPlaying ? '⏸' : '▶'}</Text>
          )}
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1C2128',
    borderTopWidth: 1,
    borderTopColor: '#30363D',
  },
  progressBar: {
    height: 2,
    backgroundColor: '#30363D',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#58A6FF',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  artwork: {
    width: 40,
    height: 40,
    borderRadius: 6,
  },
  placeholderArt: {
    backgroundColor: '#30363D',
  },
  textContainer: {
    flex: 1,
    marginLeft: 10,
  },
  title: {
    color: '#E6EDF3',
    fontSize: 14,
    fontWeight: '600',
  },
  artist: {
    color: '#7D8590',
    fontSize: 12,
    marginTop: 1,
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#30363D',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  playIcon: {
    fontSize: 14,
    color: '#E6EDF3',
  },
});
