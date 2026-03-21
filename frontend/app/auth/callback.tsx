import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { useTheme } from '../../src/context/ThemeContext';

export default function AuthCallback() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { processSessionId } = useAuth();
  const { colors } = useTheme();
  const hasProcessed = useRef(false);

  useEffect(() => {
    const handleCallback = async () => {
      if (hasProcessed.current) return;
      hasProcessed.current = true;

      // Get session_id from URL fragment or params
      const sessionId = params.session_id as string;

      if (sessionId) {
        try {
          await processSessionId(sessionId);
          router.replace('/(tabs)');
        } catch (error) {
          console.error('Auth callback error:', error);
          router.replace('/');
        }
      } else {
        router.replace('/');
      }
    };

    handleCallback();
  }, [params]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.text, { color: colors.text }]}>Connexion en cours...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: 16,
    fontSize: 16,
  },
});
