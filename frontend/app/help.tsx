import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const FAQ_ITEMS = [
  { q: 'Comment ajouter un objet à ma collection ?', a: 'Cliquez sur le bouton "+" dans la barre de navigation, puis choisissez "Ajout manuel" ou attendez la fonctionnalité de scan IA.' },
  { q: 'Comment vendre un objet ?', a: 'Allez dans votre collection, sélectionnez l\'objet, puis cliquez sur "Mettre en vente" et définissez votre prix.' },
  { q: 'Comment fonctionne l\'estimation de valeur ?', a: 'Notre IA analyse les ventes récentes et les tendances du marché pour estimer la valeur actuelle de vos objets.' },
  { q: 'Mes données sont-elles sécurisées ?', a: 'Oui, nous utilisons un chiffrement de bout en bout et vos données ne sont jamais partagées avec des tiers.' },
  { q: 'Comment contacter le support ?', a: 'Utilisez le formulaire de contact ci-dessous ou envoyez un email à support@sharved.com' },
];

export default function HelpScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.backgroundSecondary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Aide & Support</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={[styles.quickAction, { backgroundColor: colors.card }]}>
            <LinearGradient colors={colors.primaryGradient} style={styles.quickActionIcon}>
              <Ionicons name="chatbubble" size={24} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.quickActionText, { color: colors.text }]}>Chat en direct</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickAction, { backgroundColor: colors.card }]}>
            <LinearGradient colors={['#34C759', '#30D158']} style={styles.quickActionIcon}>
              <Ionicons name="mail" size={24} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.quickActionText, { color: colors.text }]}>Email</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.quickAction, { backgroundColor: colors.card }]}>
            <LinearGradient colors={['#FF9500', '#FFCC00']} style={styles.quickActionIcon}>
              <Ionicons name="book" size={24} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.quickActionText, { color: colors.text }]}>Guide</Text>
          </TouchableOpacity>
        </View>

        {/* FAQ */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Questions fréquentes</Text>
        <View style={[styles.faqContainer, { backgroundColor: colors.card }]}>
          {FAQ_ITEMS.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.faqItem, index < FAQ_ITEMS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
              onPress={() => setExpandedFaq(expandedFaq === index ? null : index)}
            >
              <View style={styles.faqHeader}>
                <Text style={[styles.faqQuestion, { color: colors.text }]}>{item.q}</Text>
                <Ionicons name={expandedFaq === index ? 'chevron-up' : 'chevron-down'} size={20} color={colors.textTertiary} />
              </View>
              {expandedFaq === index && (
                <Text style={[styles.faqAnswer, { color: colors.textSecondary }]}>{item.a}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Contact Form */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Nous contacter</Text>
        <View style={styles.contactForm}>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
            placeholder="Sujet"
            placeholderTextColor={colors.textTertiary}
            value={contactSubject}
            onChangeText={setContactSubject}
          />
          <TextInput
            style={[styles.textArea, { backgroundColor: colors.card, color: colors.text }]}
            placeholder="Votre message..."
            placeholderTextColor={colors.textTertiary}
            value={contactMessage}
            onChangeText={setContactMessage}
            multiline
            numberOfLines={5}
          />
          <TouchableOpacity style={styles.sendButton}>
            <LinearGradient colors={colors.primaryGradient} style={styles.sendButtonGradient}>
              <Ionicons name="send" size={20} color="#FFF" />
              <Text style={styles.sendButtonText}>Envoyer</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  backButton: { width: 44, height: 44, justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  content: { flex: 1, padding: 16 },
  quickActions: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  quickAction: { flex: 1, alignItems: 'center', padding: 16, borderRadius: 16 },
  quickActionIcon: { width: 52, height: 52, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  quickActionText: { fontSize: 13, fontWeight: '600' },
  sectionTitle: { fontSize: 20, fontWeight: '800', marginBottom: 14 },
  faqContainer: { borderRadius: 16, overflow: 'hidden', marginBottom: 28 },
  faqItem: { padding: 16 },
  faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  faqQuestion: { flex: 1, fontSize: 15, fontWeight: '600', marginRight: 10 },
  faqAnswer: { fontSize: 14, lineHeight: 22, marginTop: 12 },
  contactForm: { gap: 14 },
  input: { paddingHorizontal: 18, paddingVertical: 16, borderRadius: 14, fontSize: 16 },
  textArea: { paddingHorizontal: 18, paddingVertical: 16, borderRadius: 14, fontSize: 16, minHeight: 120, textAlignVertical: 'top' },
  sendButton: { borderRadius: 14, overflow: 'hidden' },
  sendButtonGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 10 },
  sendButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
