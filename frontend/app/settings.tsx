import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const router = useRouter();
  
  const [notifications, setNotifications] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [priceAlerts, setPriceAlerts] = useState(true);
  const [privateProfile, setPrivateProfile] = useState(false);
  const [showCollection, setShowCollection] = useState(true);

  const sections = [
    {
      title: 'Apparence',
      items: [
        { icon: isDark ? 'moon' : 'sunny-outline', label: 'Mode sombre', toggle: true, value: isDark, onToggle: toggleTheme },
      ]
    },
    {
      title: 'Notifications',
      items: [
        { icon: 'notifications-outline', label: 'Notifications push', toggle: true, value: notifications, onToggle: () => setNotifications(!notifications) },
        { icon: 'mail-outline', label: 'Notifications email', toggle: true, value: emailNotifs, onToggle: () => setEmailNotifs(!emailNotifs) },
        { icon: 'trending-up-outline', label: 'Alertes de prix', toggle: true, value: priceAlerts, onToggle: () => setPriceAlerts(!priceAlerts) },
      ]
    },
    {
      title: 'Confidentialité',
      items: [
        { icon: 'lock-closed-outline', label: 'Profil privé', toggle: true, value: privateProfile, onToggle: () => setPrivateProfile(!privateProfile) },
        { icon: 'eye-outline', label: 'Afficher ma collection', toggle: true, value: showCollection, onToggle: () => setShowCollection(!showCollection) },
      ]
    },
    {
      title: 'Compte',
      items: [
        { icon: 'key-outline', label: 'Changer le mot de passe', chevron: true, action: () => Alert.alert('Mot de passe', 'Fonctionnalité bientôt disponible') },
        { icon: 'shield-checkmark-outline', label: 'Authentification à deux facteurs', chevron: true, action: () => Alert.alert('2FA', 'Fonctionnalité bientôt disponible') },
        { icon: 'download-outline', label: 'Exporter mes données', chevron: true, action: () => Alert.alert('Export', 'Vos données seront envoyées par email') },
      ]
    },
    {
      title: 'Danger',
      items: [
        { icon: 'trash-outline', label: 'Supprimer mon compte', chevron: true, danger: true, action: () => Alert.alert('Supprimer le compte', 'Êtes-vous sûr ? Cette action est irréversible.', [{ text: 'Annuler' }, { text: 'Supprimer', style: 'destructive' }]) },
      ]
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.backgroundSecondary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Paramètres</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {sections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>{section.title}</Text>
            <View style={[styles.sectionCard, { backgroundColor: colors.card }]}>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  style={[styles.settingItem, itemIndex < section.items.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
                  onPress={item.action}
                  activeOpacity={item.toggle ? 1 : 0.7}
                >
                  <View style={[styles.settingIcon, { backgroundColor: item.danger ? colors.errorLight : colors.background }]}>
                    <Ionicons name={item.icon as any} size={20} color={item.danger ? colors.error : colors.primary} />
                  </View>
                  <Text style={[styles.settingLabel, { color: item.danger ? colors.error : colors.text }]}>{item.label}</Text>
                  {item.toggle && (
                    <Switch
                      value={item.value}
                      onValueChange={item.onToggle}
                      trackColor={{ false: colors.border, true: colors.primary }}
                      thumbColor="#FFF"
                    />
                  )}
                  {item.chevron && <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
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
  section: { marginBottom: 28 },
  sectionTitle: { fontSize: 13, fontWeight: '600', marginBottom: 10, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  sectionCard: { borderRadius: 16, overflow: 'hidden' },
  settingItem: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  settingIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  settingLabel: { flex: 1, fontSize: 16 },
});
