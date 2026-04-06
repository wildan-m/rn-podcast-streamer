# Podcast Streamer

A React Native podcast streaming player built with Expo and react-native-track-player. It handles background audio playback, lock screen controls, network interruption recovery, and live stream metadata updates.

## Features

- **Background Audio Playback** - Continues playing when the app is backgrounded or the screen is locked, on both iOS and Android.
- **Lock Screen Controls** - Play, pause, skip forward/backward 15 seconds, seek, and next/previous track controls appear on the lock screen and notification shade.
- **Network Resilience** - Detects WiFi/cellular switches and connection drops. Automatically reconnects and resumes playback from the last known position when connectivity returns.
- **Stream Quality Monitoring** - Real-time display of buffer health and stream quality (Excellent/Good/Fair/Poor) based on the ratio of buffered content to total duration.
- **Notification Shade Integration** - Full media controls in the system notification area with artwork, track metadata, and playback controls.
- **Podcast Discovery** - Browse featured podcasts and recently played episodes from the home screen.
- **Library Management** - View subscriptions and playback history in the library tab.
- **Persistent Mini Player** - A mini player bar with progress indicator persists across all screens, providing quick access to playback controls.

## Architecture

```
src/
  services/
    AudioService.ts    # Core audio engine: player init, capabilities, reconnection logic
    api.ts             # REST client with response caching and retry-on-429
  screens/
    HomeScreen.tsx     # Featured podcasts, recently played
    PlayerScreen.tsx   # Full player: artwork, seek bar, quality/network indicators
    LibraryScreen.tsx  # Subscriptions and history
  components/
    MiniPlayer.tsx     # Persistent playback bar
    StreamCard.tsx     # Podcast/episode card (full and compact variants)
  hooks/
    usePlayer.ts       # React hook wrapping player state, progress, and controls
  types/
    index.ts           # TypeScript interfaces for Podcast, Episode, StreamMetadata
```

The audio engine (`AudioService`) is a singleton that manages the react-native-track-player lifecycle. It registers notification capabilities, handles remote control events (lock screen, headphone buttons, car Bluetooth), and monitors network state via `@react-native-community/netinfo` to trigger reconnection when the transport layer changes.

The `usePlayer` hook exposes the current playback state, progress, and control functions to any screen or component that needs them. It subscribes to track-player events and network status changes, keeping the UI in sync without manual polling.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure the API endpoint:
   Set `API_BASE_URL` in your environment or update the default in `src/services/api.ts`.

3. Run on iOS:
   ```bash
   npx expo run:ios
   ```

4. Run on Android:
   ```bash
   npx expo run:android
   ```

Note: Background audio requires a development build (`expo run:ios` / `expo run:android`), not Expo Go, because react-native-track-player uses native modules.

## iOS Configuration

Background audio mode is enabled in `app.json` via `UIBackgroundModes: ["audio"]`. This is required for playback to continue when the app enters the background.

## Android Configuration

`AppKilledPlaybackBehavior.ContinuePlayback` is set in the player options so that audio persists even if the system reclaims the app's activity. The foreground service notification is configured with compact capabilities (play, pause, skip).

## Tech Stack

- React Native (Expo managed workflow)
- react-native-track-player
- @react-navigation/native + bottom-tabs
- @react-native-community/netinfo
- axios
- TypeScript
