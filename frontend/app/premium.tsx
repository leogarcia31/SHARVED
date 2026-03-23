import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

export default function PremiumScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const features = [
    { icon: 'sparkles', title: 'IA avancée', desc: 'Reconnaissance et estimation illimitées' },
    { icon: 'analytics', title: 'Analytics Pro', desc: 'Graphiques détaillés et prédictions' },
    { icon: 'rocket', title: 'Boost visibilité', desc: 'Vos objets mis en avant sur le marché' },
    { icon: 'shield-checkmark', title: 'Vérification', desc: 'Badge vérifié sur votre profil' },
    { icon: 'cloud-upload', title: 'Stockage illimité', desc: 'Photos HD sans limite' },
    { icon: 'notifications', title: 'Alertes prioritaires', desc: 'Soyez le premier informé des opportunités' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <LinearGradient colors={['#5E5CE6', '#0A84FF']} style={styles.heroIcon}>
            <Ionicons name="diamond" size={48} color="#FFF" />
          </LinearGradient>
          <Text style={[styles.heroTitle, { color: colors.text }]}>Sharved Premium</Text>
          <Text style={[styles.heroSubtitle, { color: colors.textSecondary }]}>
            Débloquez tout le potentiel de votre collection
          </Text>
        </View>

        {/* Features */}
        <View style={styles.featuresGrid}>
          {features.map((feature, index) => (
            <View key={index} style={[styles.featureCard, { backgroundColor: colors.card }]}>
              <LinearGradient colors={colors.primaryGradient} style={styles.featureIcon}>
                <Ionicons name={feature.icon as any} size={24} color="#FFF" />
              </LinearGradient>
              <Text style={[styles.featureTitle, { color: colors.text }]}>{feature.title}</Text>
              <Text style={[styles.featureDesc, { color: colors.textTertiary }]}>{feature.desc}</Text>
            </View>
          ))}
        </View>

        {/* Pricing */}
        <View style={styles.pricingSection}>
          <TouchableOpacity style={[styles.pricingCard, styles.pricingCardHighlighted]}>
            <LinearGradient colors={['#5E5CE6', '#0A84FF']} style={StyleSheet.absoluteFill} />
            <View style={styles.popularBadge}>
              <Text style={styles.popularText}>POPULAIRE</Text>
            </View>
            <Text style={styles.pricingPeriod}>Annuel</Text>
            <Text style={styles.pricingPrice}>4,99€<Text style={styles.pricingMonth}>/mois</Text></Text>
            <Text style={styles.pricingBilled}>Facturé 59,88€/an</Text>
            <Text style={styles.pricingSave}>Économisez 40%</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.pricingCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.pricingPeriod, { color: colors.text }]}>Mensuel</Text>
            <Text style={[styles.pricingPrice, { color: colors.text }]}>7,99€<Text style={[styles.pricingMonth, { color: colors.textTertiary }]}>/mois</Text></Text>
            <Text style={[styles.pricingBilled, { color: colors.textTertiary }]}>Sans engagement</Text>
          </TouchableOpacity>
        </View>

        {/* CTA */}
        <TouchableOpacity style={styles.ctaButton}>
          <LinearGradient colors={['#5E5CE6', '#0A84FF']} style={styles.ctaGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={styles.ctaText}>Commencer l'essai gratuit</Text>
          </LinearGradient>
        </TouchableOpacity>
        <Text style={[styles.trialText, { color: colors.textTertiary }]}>7 jours d'essai gratuit, annulez à tout moment</Text>

        <View style={{ height: 50 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 16, paddingVertical: 10 },
  closeButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  content: { flex: 1, padding: 20 },
  hero: { alignItems: 'center', marginBottom: 32 },
  heroIcon: { width: 100, height: 100, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  heroTitle: { fontSize: 32, fontWeight: '800' },
  heroSubtitle: { fontSize: 16, textAlign: 'center', marginTop: 8 },
  featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 32 },
  featureCard: { width: '48%', padding: 16, borderRadius: 16 },
  featureIcon: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  featureTitle: { fontSize: 15, fontWeight: '700' },
  featureDesc: { fontSize: 12, marginTop: 4, lineHeight: 18 },
  pricingSection: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  pricingCard: { flex: 1, padding: 20, borderRadius: 20, alignItems: 'center', overflow: 'hidden' },
  pricingCardHighlighted: { position: 'relative' },
  popularBadge: { position: 'absolute', top: 10, right: -30, backgroundColor: '#FFCC00', paddingHorizontal: 20, paddingVertical: 4, transform: [{ rotate: '45deg' }] },
  popularText: { color: '#000', fontSize: 9, fontWeight: '800' },
  pricingPeriod: { fontSize: 14, fontWeight: '600', color: '#FFF', marginBottom: 8 },
  pricingPrice: { fontSize: 32, fontWeight: '800', color: '#FFF' },
  pricingMonth: { fontSize: 16, fontWeight: '500', color: 'rgba(255,255,255,0.7)' },
  pricingBilled: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 8 },
  pricingSave: { fontSize: 12, fontWeight: '700', color: '#FFCC00', marginTop: 8, backgroundColor: 'rgba(0,0,0,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  ctaButton: { borderRadius: 16, overflow: 'hidden' },
  ctaGradient: { paddingVertical: 18, alignItems: 'center' },
  ctaText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  trialText: { fontSize: 13, textAlign: 'center', marginTop: 12 },
});
