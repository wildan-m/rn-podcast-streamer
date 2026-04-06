import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { apiClient } from '../services/api';
import { StreamCard } from '../components/StreamCard';
import { usePlayer } from '../hooks/usePlayer';
import { Podcast, Episode } from '../types';

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const { playEpisode } = usePlayer();

  const [featured, setFeatured] = useState<Podcast[]>([]);
  const [recentEpisodes, setRecentEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [podcasts, recent] = await Promise.all([
        apiClient.getFeaturedPodcasts(),
        apiClient.getRecentlyPlayed(),
      ]);
      setFeatured(podcasts);
      setRecentEpisodes(recent);
    } catch (error) {
      console.error('[HomeScreen] Failed to fetch data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    apiClient.clearCache();
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#58A6FF" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#58A6FF"
        />
      }
    >
      <Text style={styles.sectionTitle}>Featured Podcasts</Text>
      <FlatList
        data={featured}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.horizontalList}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <StreamCard
            podcast={item}
            compact
            onPress={() =>
              navigation.navigate('Player', { podcastId: item.id })
            }
          />
        )}
      />

      <Text style={styles.sectionTitle}>Recently Played</Text>
      <View style={styles.episodeList}>
        {recentEpisodes.map((episode) => (
          <StreamCard
            key={episode.id}
            episode={episode}
            onPress={() => playEpisode(episode)}
          />
        ))}
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1117',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0D1117',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    color: '#E6EDF3',
    fontSize: 22,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 14,
    paddingHorizontal: 16,
  },
  horizontalList: {
    paddingHorizontal: 16,
  },
  episodeList: {
    paddingHorizontal: 16,
  },
  bottomSpacer: {
    height: 80,
  },
});
