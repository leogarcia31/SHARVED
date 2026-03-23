import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../src/context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../src/services/api';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function EmailAuthScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async () => {
    setError(''); setSuccess('');
    
    if (!email.trim() || !password.trim()) { setError('Veuillez remplir tous les champs'); return; }
    if (!validateEmail(email)) { setError('Email invalide'); return; }
    if (password.length < 6) { setError('Le mot de passe doit contenir au moins 6 caractères'); return; }
    if (!isLogin && !name.trim()) { setError('Veuillez entrer votre nom'); return; }

    setLoading(true);
    setSuccess(isLogin ? 'Connexion...' : 'Création du compte...');
    
    try {
      const response = isLogin 
        ? await api.post('/auth/login', { email, password })
        : await api.post('/auth/register', { email, password, name });
      
      const { session_token } = response.data;
      
      if (Platform.OS === 'web') {
        localStorage.setItem('session_token', session_token);
      } else {
        const AsyncStorage = require('@react-native-async-storage/async-storage').default;
        await AsyncStorage.setItem('session_token', session_token);
      }
      
      api.defaults.headers.common['Authorization'] = `Bearer ${session_token}`;
      setSuccess('Succès !');
      setTimeout(() => router.replace('/(tabs)'), 500);
      
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Une erreur est survenue';
      setError(message);
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background Decoration */}
      <View style={styles.backgroundDecoration}>
        <LinearGradient colors={['rgba(10, 132, 255, 0.1)', 'rgba(94, 92, 230, 0.05)']} style={[styles.gradientCircle, styles.circle1]} />
      </View>

      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {/* Header */}
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="chevron-back" size={28} color={colors.text} />
            </TouchableOpacity>

            {/* Title */}
            <View style={styles.titleContainer}>
              <Text style={[styles.title, { color: colors.text }]}>{isLogin ? 'Bon retour !' : 'Créer un compte'}</Text>
              <Text style={[styles.subtitle, { color: colors.textTertiary }]}>
                {isLogin ? 'Connectez-vous pour continuer' : 'Rejoignez la communauté Sharved'}
              </Text>
            </View>

            {/* Messages */}
            {error ? (
              <View style={[styles.messageBox, { backgroundColor: colors.errorLight }]}>
                <Ionicons name="alert-circle" size={20} color={colors.error} />
                <Text style={[styles.messageText, { color: colors.error }]}>{error}</Text>
              </View>
            ) : null}
            
            {success ? (
              <View style={[styles.messageBox, { backgroundColor: colors.successLight }]}>
                <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                <Text style={[styles.messageText, { color: colors.success }]}>{success}</Text>
              </View>
            ) : null}

            {/* Form */}
            <View style={styles.form}>
              {!isLogin && (
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: colors.text }]}>Nom</Text>
                  <View style={[styles.inputWrapper, { backgroundColor: colors.card }]}>
                    <Ionicons name="person-outline" size={20} color={colors.textTertiary} />
                    <TextInput style={[styles.input, { color: colors.text }]} placeholder="Votre nom" placeholderTextColor={colors.textTertiary} value={name} onChangeText={(t) => { setName(t); setError(''); }} autoCapitalize="words" />
                  </View>
                </View>
              )}

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Email</Text>
                <View style={[styles.inputWrapper, { backgroundColor: colors.card }]}>
                  <Ionicons name="mail-outline" size={20} color={colors.textTertiary} />
                  <TextInput style={[styles.input, { color: colors.text }]} placeholder="votre@email.com" placeholderTextColor={colors.textTertiary} value={email} onChangeText={(t) => { setEmail(t); setError(''); }} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Mot de passe</Text>
                <View style={[styles.inputWrapper, { backgroundColor: colors.card }]}>
                  <Ionicons name="lock-closed-outline" size={20} color={colors.textTertiary} />
                  <TextInput style={[styles.input, { color: colors.text }]} placeholder="Minimum 6 caractères" placeholderTextColor={colors.textTertiary} value={password} onChangeText={(t) => { setPassword(t); setError(''); }} secureTextEntry={!showPassword} autoCapitalize="none" />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textTertiary} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Submit */}
              <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
                <LinearGradient colors={colors.primaryGradient} style={styles.submitGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  {loading ? <ActivityIndicator color="#FFF" /> : (
                    <Text style={styles.submitText}>{isLogin ? 'Se connecter' : 'Créer mon compte'}</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Toggle */}
              <View style={styles.toggleContainer}>
                <Text style={[styles.toggleText, { color: colors.textTertiary }]}>
                  {isLogin ? "Pas encore de compte ?" : "Déjà un compte ?"}
                </Text>
                <TouchableOpacity onPress={() => { setIsLogin(!isLogin); setError(''); setSuccess(''); }}>
                  <Text style={[styles.toggleLink, { color: colors.primary }]}>
                    {isLogin ? "S'inscrire" : "Se connecter"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backgroundDecoration: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  gradientCircle: { position: 'absolute', borderRadius: 999 },
  circle1: { width: width * 1.2, height: width * 1.2, top: -width * 0.5, right: -width * 0.3 },
  scrollContent: { flexGrow: 1, padding: 24 },
  backButton: { width: 48, height: 48, justifyContent: 'center', marginBottom: 20 },
  titleContainer: { marginBottom: 32 },
  title: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 16, marginTop: 8 },
  messageBox: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, marginBottom: 20, gap: 12 },
  messageText: { flex: 1, fontSize: 14, fontWeight: '500' },
  form: { gap: 20 },
  inputGroup: { gap: 10 },
  label: { fontSize: 15, fontWeight: '600', marginLeft: 4 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 16, borderRadius: 16, gap: 14 },
  input: { flex: 1, fontSize: 16 },
  submitButton: { borderRadius: 16, overflow: 'hidden', marginTop: 12 },
  submitGradient: { paddingVertical: 18, alignItems: 'center' },
  submitText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  toggleContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 20 },
  toggleText: { fontSize: 15 },
  toggleLink: { fontSize: 15, fontWeight: '700' },
});
