import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { apiClient } from '../services/api';
import { StreamCard } from '../components/StreamCard';
import { usePlayer } from '../hooks/usePlayer';
import { Podcast, Episode } from '../types';

interface Section {
  title: string;
  data: (Podcast | Episode)[];
  type: 'podcast' | 'episode';
}

export function LibraryScreen() {
  const { playEpisode } = usePlayer();

  const [subscriptions, setSubscriptions] = useState<Podcast[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [subs, recent] = await Promise.all([
        apiClient.getSubscriptions(),
        apiClient.getRecentlyPlayed(),
      ]);
      setSubscriptions(subs);
      setRecentlyPlayed(recent);
    } catch (error) {
      console.error('[LibraryScreen] Failed to fetch data:', error);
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

  const sections: Section[] = [
    { title: 'Subscriptions', data: subscriptions, type: 'podcast' },
    { title: 'Recently Played', data: recentlyPlayed, type: 'episode' },
  ];

  return (
    <SectionList<Podcast | Episode, Section>
      style={styles.container}
      sections={sections}
      keyExtractor={(item) => item.id}
      stickySectionHeadersEnabled={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#58A6FF"
        />
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <Text style={styles.sectionCount}>{section.data.length}</Text>
        </View>
      )}
      renderItem={({ item, section }) => {
        if (section.type === 'podcast') {
          return (
            <View style={styles.itemContainer}>
              <StreamCard
                podcast={item as Podcast}
                onPress={() => {
                  /* navigate to podcast detail */
                }}
              />
            </View>
          );
        }
        return (
          <View style={styles.itemContainer}>
            <StreamCard
              episode={item as Episode}
              onPress={() => playEpisode(item as Episode)}
            />
          </View>
        );
      }}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            Your library is empty. Subscribe to podcasts to see them here.
          </Text>
        </View>
      }
      ListFooterComponent={<View style={styles.bottomSpacer} />}
    />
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 12,
  },
  sectionTitle: {
    color: '#E6EDF3',
    fontSize: 22,
    fontWeight: '700',
  },
  sectionCount: {
    color: '#7D8590',
    fontSize: 15,
    marginLeft: 8,
    marginTop: 3,
  },
  itemContainer: {
    paddingHorizontal: 16,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: '#7D8590',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  bottomSpacer: {
    height: 80,
  },
});
