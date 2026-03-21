import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { useTheme } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function Index() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();
  const { colors } = useTheme();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      // Wait for auth check to complete
      if (!isLoading) {
        if (isAuthenticated && user) {
          router.replace('/(tabs)');
        }
        setCheckingAuth(false);
      }
    };
    checkAuth();
  }, [isLoading, isAuthenticated, user]);

  const handleGoogleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = `${EXPO_PUBLIC_BACKEND_URL}/auth/callback`;
    const authUrl = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
    router.push(authUrl as any);
  };

  if (checkingAuth || isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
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
            onPress={() => {/* TODO: Email login */}}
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
