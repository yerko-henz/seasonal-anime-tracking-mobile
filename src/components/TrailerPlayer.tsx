import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '../hooks/useTheme';

interface TrailerPlayerProps {
  videoId: string;
}

function buildPlayerHtml(videoId: string): string {
  return `
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { background: #000; overflow: hidden; }
      #player { width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="player"></div>
    <script>
      var tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      var first = document.getElementsByTagName('script')[0];
      first.parentNode.insertBefore(tag, first);

      var player;
      function onYouTubeIframeAPIReady() {
        player = new YT.Player('player', {
          videoId: '${videoId}',
          width: '100%',
          height: '100%',
          playerVars: {
            rel: 0,
            modestbranding: 1,
            controls: 1,
            playsinline: 1,
          },
          events: {
            onError: function() {
              document.body.innerHTML = '<p style="color:#888;text-align:center;padding:40px 16px;font-style:italic;font-family:sans-serif">Trailer unavailable</p>';
            },
          },
        });
      }
    </script>
  </body>
</html>`;
}

export default function TrailerPlayer({ videoId }: TrailerPlayerProps) {
  const { colors } = useTheme();
  const playerHtml = useMemo(() => buildPlayerHtml(videoId), [videoId]);

  return (
    <View style={styles.container}>
      <View style={[styles.embedContainer, { borderColor: colors.border }]}>
        <WebView
          source={{ html: playerHtml, baseUrl: 'https://myapp.local' }}
          style={styles.webview}
          javaScriptEnabled
          domStorageEnabled
          scrollEnabled={false}
          bounces={false}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flex: 1,
  },
  embedContainer: {
    width: '100%',
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
  },
  webview: {
    width: '100%',
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
});
