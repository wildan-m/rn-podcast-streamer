import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Episode, Podcast } from '../types';

interface StreamCardProps {
  episode?: Episode;
  podcast?: Podcast;
  onPress: () => void;
  compact?: boolean;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m} min`;
}

export function StreamCard({
  episode,
  podcast,
  onPress,
  compact = false,
}: StreamCardProps) {
  const title = episode?.title ?? podcast?.title ?? '';
  const subtitle = episode
    ? formatDuration(episode.duration)
    : podcast
      ? `${podcast.episodeCount} episodes`
      : '';
  const artwork = episode?.artworkUrl ?? podcast?.artworkUrl;
  const description = episode?.description ?? podcast?.description ?? '';

  if (compact) {
    return (
      <TouchableOpacity style={styles.compactContainer} onPress={onPress}>
        {artwork ? (
          <Image source={{ uri: artwork }} style={styles.compactArt} />
        ) : (
          <View style={[styles.compactArt, styles.placeholderArt]} />
        )}
        <View style={styles.compactText}>
          <Text style={styles.compactTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.compactSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {artwork ? (
        <Image source={{ uri: artwork }} style={styles.artwork} />
      ) : (
        <View style={[styles.artwork, styles.placeholderArt]} />
      )}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        {description.length > 0 && (
          <Text style={styles.description} numberOfLines={2}>
            {description}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#1C2128',
    borderRadius: 12,
    marginBottom: 10,
  },
  artwork: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  placeholderArt: {
    backgroundColor: '#30363D',
  },
  content: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  title: {
    color: '#E6EDF3',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    color: '#7D8590',
    fontSize: 13,
  },
  description: {
    color: '#7D8590',
    fontSize: 12,
    marginTop: 6,
    lineHeight: 16,
  },
  compactContainer: {
    width: 140,
    marginRight: 12,
  },
  compactArt: {
    width: 140,
    height: 140,
    borderRadius: 10,
    marginBottom: 8,
  },
  compactText: {
    paddingHorizontal: 2,
  },
  compactTitle: {
    color: '#E6EDF3',
    fontSize: 14,
    fontWeight: '600',
  },
  compactSubtitle: {
    color: '#7D8590',
    fontSize: 12,
    marginTop: 2,
  },
});
