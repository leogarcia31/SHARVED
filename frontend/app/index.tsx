import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { useTheme } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

// Warm up browser for faster auth
WebBrowser.maybeCompleteAuthSession();

export default function Index() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated, processSessionId } = useAuth();
  const { colors } = useTheme();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const hasProcessedSession = useRef(false);

  useEffect(() => {
    const checkAuth = async () => {
      if (!isLoading) {
        if (isAuthenticated && user) {
          router.replace('/(tabs)');
        }
        setCheckingAuth(false);
      }
    };
    checkAuth();
  }, [isLoading, isAuthenticated, user]);

  // Handle web callback - check URL hash on load (ONCE)
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && !hasProcessedSession.current) {
      const hash = window.location.hash;
      if (hash.includes('session_id=')) {
        hasProcessedSession.current = true;
        setAuthLoading(true);
        
        const sessionId = hash.split('session_id=')[1]?.split('&')[0];
        if (sessionId) {
          console.log('Web callback - processing session_id');
          
          // Clear the hash immediately
          window.history.replaceState(null, '', window.location.pathname);
          
          processSessionId(sessionId)
            .then(() => {
              console.log('Session processed successfully');
              router.replace('/(tabs)');
            })
            .catch((error) => {
              console.error('Web auth error:', error);
              setAuthLoading(false);
            });
        } else {
          setAuthLoading(false);
        }
      }
    }
  }, []);

  const handleGoogleLogin = async () => {
    try {
      setAuthLoading(true);
      
      // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
      let redirectUrl: string;
      
      if (Platform.OS === 'web') {
        redirectUrl = window.location.origin;
      } else {
        redirectUrl = Linking.createURL('/');
      }
      
      const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
      console.log('Opening auth URL:', authUrl);
      
      if (Platform.OS === 'web') {
        window.location.href = authUrl;
      } else {
        const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);
        console.log('WebBrowser result:', result);
        
        if (result.type === 'success' && result.url) {
          const url = result.url;
          let sessionId = null;
          
          if (url.includes('#session_id=')) {
            sessionId = url.split('#session_id=')[1]?.split('&')[0];
          } else if (url.includes('session_id=')) {
            sessionId = url.split('session_id=')[1]?.split('&')[0];
          }
          
          if (sessionId) {
            await processSessionId(sessionId);
            router.replace('/(tabs)');
          }
        }
        setAuthLoading(false);
      }
    } catch (error) {
      console.error('Login error:', error);
      setAuthLoading(false);
    }
  };

  if (checkingAuth || isLoading || authLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        {authLoading && (
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Connexion en cours...
          </Text>
        )}
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
            <Ionicons name="diamond" size={60} color="#FFFFFF" />
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>Sharved</Text>
          <Text style={[styles.tagline, { color: colors.textSecondary }]}>
            La plateforme des collectionneurs
          </Text>
        </View>

        {/* Features */}
        <View style={styles.featuresContainer}>
          <FeatureItem 
            icon="albums-outline" 
            title="Gérez votre collection" 
            colors={colors}
          />
          <FeatureItem 
            icon="people-outline" 
            title="Rejoignez la communauté" 
            colors={colors}
          />
          <FeatureItem 
            icon="trending-up-outline" 
            title="Suivez la valeur" 
            colors={colors}
          />
        </View>

        {/* Login Buttons */}
        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={[styles.button, styles.googleButton]}
            onPress={handleGoogleLogin}
            disabled={authLoading}
          >
            <Ionicons name="logo-google" size={24} color="#FFFFFF" />
            <Text style={styles.buttonText}>Continuer avec Google</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.appleButton]}
            onPress={() => {/* TODO: Apple login */}}
          >
            <Ionicons name="logo-apple" size={24} color="#FFFFFF" />
            <Text style={styles.buttonText}>Continuer avec Apple</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}
            onPress={() => router.push('/email-auth')}
          >
            <Ionicons name="mail-outline" size={24} color={colors.text} />
            <Text style={[styles.buttonText, { color: colors.text }]}>Continuer avec Email</Text>
          </TouchableOpacity>
        </View>

        {/* Terms */}
        <Text style={[styles.terms, { color: colors.textSecondary }]}>
          En continuant, vous acceptez nos Conditions d'utilisation et notre Politique de confidentialité
        </Text>
      </View>
    </SafeAreaView>
  );
}

const FeatureItem = ({ icon, title, colors }: { icon: string; title: string; colors: any }) => (
  <View style={styles.featureItem}>
    <View style={[styles.featureIcon, { backgroundColor: colors.primaryLight }]}>
      <Ionicons name={icon as any} size={24} color={colors.primary} />
    </View>
    <Text style={[styles.featureText, { color: colors.text }]}>{title}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingTop: 40,
    paddingBottom: 24,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 36,
    fontWeight: '700',
  },
  tagline: {
    fontSize: 16,
    marginTop: 8,
  },
  featuresContainer: {
    gap: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 16,
    fontWeight: '500',
  },
  buttonsContainer: {
    gap: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 12,
  },
  googleButton: {
    backgroundColor: '#4285F4',
  },
  appleButton: {
    backgroundColor: '#000000',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  terms: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});
