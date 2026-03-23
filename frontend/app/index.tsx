import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { useTheme } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

const { width, height } = Dimensions.get('window');
const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

WebBrowser.maybeCompleteAuthSession();

export default function Index() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated, processSessionId } = useAuth();
  const { colors } = useTheme();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const hasProcessedSession = useRef(false);
  
  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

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

  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && !hasProcessedSession.current) {
      const hash = window.location.hash;
      if (hash.includes('session_id=')) {
        hasProcessedSession.current = true;
        setAuthLoading(true);
        const sessionId = hash.split('session_id=')[1]?.split('&')[0];
        if (sessionId) {
          window.history.replaceState(null, '', window.location.pathname);
          processSessionId(sessionId)
            .then(() => router.replace('/(tabs)'))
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
      let redirectUrl = Platform.OS === 'web' ? window.location.origin : Linking.createURL('/');
      const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
      
      if (Platform.OS === 'web') {
        window.location.href = authUrl;
      } else {
        const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);
        if (result.type === 'success' && result.url) {
          const url = result.url;
          let sessionId = url.includes('#session_id=') 
            ? url.split('#session_id=')[1]?.split('&')[0]
            : url.split('session_id=')[1]?.split('&')[0];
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
        <LinearGradient
          colors={colors.primaryGradient}
          style={styles.loadingGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <ActivityIndicator size="large" color="#FFFFFF" />
          <Text style={styles.loadingText}>
            {authLoading ? 'Connexion...' : 'Chargement...'}
          </Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background Gradient Circles */}
      <View style={styles.backgroundDecoration}>
        <LinearGradient
          colors={['rgba(10, 132, 255, 0.15)', 'rgba(94, 92, 230, 0.1)']}
          style={[styles.gradientCircle, styles.circle1]}
        />
        <LinearGradient
          colors={['rgba(255, 45, 85, 0.1)', 'rgba(175, 82, 222, 0.08)']}
          style={[styles.gradientCircle, styles.circle2]}
        />
      </View>

      <SafeAreaView style={styles.safeArea}>
        <Animated.View 
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          {/* Logo Section */}
          <View style={styles.logoSection}>
            <Animated.View style={[styles.logoContainer, { transform: [{ scale: scaleAnim }] }]}>
              <LinearGradient
                colors={colors.primaryGradient}
                style={styles.logoGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="diamond" size={48} color="#FFFFFF" />
              </LinearGradient>
            </Animated.View>
            <Text style={[styles.appName, { color: colors.text }]}>Sharved</Text>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>
              Collectionnez. Partagez. Prospérez.
            </Text>
          </View>

          {/* Features Pills */}
          <View style={styles.featuresContainer}>
            <FeaturePill icon="sparkles" label="IA intégrée" colors={colors} />
            <FeaturePill icon="shield-checkmark" label="Sécurisé" colors={colors} />
            <FeaturePill icon="trending-up" label="Valorisation" colors={colors} />
          </View>

          {/* Auth Buttons */}
          <View style={styles.buttonsContainer}>
            {/* Google */}
            <TouchableOpacity
              style={styles.authButton}
              onPress={handleGoogleLogin}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#4285F4', '#356AC3']}
                style={styles.authButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <View style={styles.authButtonIcon}>
                  <Ionicons name="logo-google" size={20} color="#FFFFFF" />
                </View>
                <Text style={styles.authButtonText}>Continuer avec Google</Text>
                <Ionicons name="arrow-forward" size={20} color="rgba(255,255,255,0.7)" />
              </LinearGradient>
            </TouchableOpacity>

            {/* Apple */}
            <TouchableOpacity
              style={styles.authButton}
              activeOpacity={0.8}
            >
              <View style={[styles.authButtonSolid, { backgroundColor: colors.text }]}>
                <View style={[styles.authButtonIcon, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
                  <Ionicons name="logo-apple" size={20} color={colors.background} />
                </View>
                <Text style={[styles.authButtonText, { color: colors.background }]}>Continuer avec Apple</Text>
                <Ionicons name="arrow-forward" size={20} color={colors.textTertiary} />
              </View>
            </TouchableOpacity>

            {/* Email */}
            <TouchableOpacity
              style={styles.authButton}
              onPress={() => router.push('/email-auth')}
              activeOpacity={0.8}
            >
              <View style={[styles.authButtonOutline, { borderColor: colors.border, backgroundColor: colors.card }]}>
                <View style={[styles.authButtonIcon, { backgroundColor: colors.primaryLight }]}>
                  <Ionicons name="mail" size={20} color={colors.primary} />
                </View>
                <Text style={[styles.authButtonText, { color: colors.text }]}>Continuer avec Email</Text>
                <Ionicons name="arrow-forward" size={20} color={colors.textTertiary} />
              </View>
            </TouchableOpacity>
          </View>

          {/* Terms */}
          <Text style={[styles.terms, { color: colors.textTertiary }]}>
            En continuant, vous acceptez nos{' '}
            <Text style={{ color: colors.primary }}>Conditions</Text> et{' '}
            <Text style={{ color: colors.primary }}>Politique de confidentialité</Text>
          </Text>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const FeaturePill = ({ icon, label, colors }: { icon: string; label: string; colors: any }) => (
  <View style={[styles.featurePill, { backgroundColor: colors.card, borderColor: colors.border }]}>
    <Ionicons name={icon as any} size={16} color={colors.primary} />
    <Text style={[styles.featurePillText, { color: colors.text }]}>{label}</Text>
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
  loadingGradient: {
    width: 120,
    height: 120,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
  },
  backgroundDecoration: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  gradientCircle: {
    position: 'absolute',
    borderRadius: 999,
  },
  circle1: {
    width: width * 1.2,
    height: width * 1.2,
    top: -width * 0.3,
    right: -width * 0.3,
  },
  circle2: {
    width: width * 0.8,
    height: width * 0.8,
    bottom: -width * 0.2,
    left: -width * 0.2,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logoGradient: {
    width: 100,
    height: 100,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0A84FF',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 15,
  },
  appName: {
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 17,
    marginTop: 8,
    fontWeight: '500',
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 48,
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 100,
    borderWidth: 1,
    gap: 6,
  },
  featurePillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  buttonsContainer: {
    gap: 12,
    marginBottom: 32,
  },
  authButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  authButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  authButtonSolid: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
  },
  authButtonOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  authButtonIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  authButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  terms: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
});
