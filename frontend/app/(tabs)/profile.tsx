import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Switch, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { api } from '../../src/services/api';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const menuSections = [
    {
      title: 'Compte',
      items: [
        { icon: 'person-outline', label: 'Modifier le profil', chevron: true },
        { icon: 'notifications-outline', label: 'Notifications', chevron: true },
        { icon: 'shield-checkmark-outline', label: 'Confidentialité', chevron: true },
      ]
    },
    {
      title: 'Préférences',
      items: [
        { icon: isDark ? 'moon' : 'sunny-outline', label: 'Mode sombre', toggle: true, value: isDark, onToggle: toggleTheme },
        { icon: 'language-outline', label: 'Langue', value: 'Français', chevron: true },
      ]
    },
    {
      title: 'Support',
      items: [
        { icon: 'help-circle-outline', label: 'Aide & FAQ', chevron: true },
        { icon: 'chatbubble-outline', label: 'Nous contacter', chevron: true },
        { icon: 'star-outline', label: 'Noter l\'app', chevron: true },
      ]
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.backgroundSecondary }]}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Profil</Text>
          <TouchableOpacity style={[styles.settingsButton, { backgroundColor: colors.background }]}>
            <Ionicons name="settings-outline" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
          <View style={styles.profileTop}>
            {user?.picture ? (
              <Image source={{ uri: user.picture }} style={styles.avatar} />
            ) : (
              <LinearGradient
                colors={colors.primaryGradient}
                style={styles.avatarGradient}
              >
                <Text style={styles.avatarInitial}>
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </Text>
              </LinearGradient>
            )}
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: colors.text }]}>
                {user?.name || 'Utilisateur'}
              </Text>
              <Text style={[styles.profileEmail, { color: colors.textTertiary }]}>
                {user?.email || ''}
              </Text>
            </View>
            <TouchableOpacity style={[styles.editButton, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="pencil" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>
          
          {user?.bio && (
            <Text style={[styles.bio, { color: colors.textSecondary }]}>{user.bio}</Text>
          )}
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statItem, { backgroundColor: colors.card }]}>
            <LinearGradient colors={colors.primaryGradient} style={styles.statIconBg}>
              <Ionicons name="cube" size={20} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {stats?.total_items || 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Objets</Text>
          </View>
          
          <View style={[styles.statItem, { backgroundColor: colors.card }]}>
            <LinearGradient colors={['#34C759', '#30D158']} style={styles.statIconBg}>
              <Ionicons name="wallet" size={20} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {stats?.total_value?.toFixed(0) || 0}€
            </Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Valeur</Text>
          </View>
          
          <View style={[styles.statItem, { backgroundColor: colors.card }]}>
            <LinearGradient colors={['#FF9500', '#FF3B30']} style={styles.statIconBg}>
              <Ionicons name="trending-up" size={20} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.statValue, { color: colors.text }]}>
              {stats?.roi_percentage?.toFixed(0) || 0}%
            </Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>ROI</Text>
          </View>
        </View>

        {/* Premium Banner */}
        <TouchableOpacity style={styles.premiumBanner} activeOpacity={0.9}>
          <LinearGradient
            colors={['#5E5CE6', '#0A84FF']}
            style={styles.premiumGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.premiumContent}>
              <View style={styles.premiumIcon}>
                <Ionicons name="diamond" size={28} color="#FFF" />
              </View>
              <View style={styles.premiumInfo}>
                <Text style={styles.premiumTitle}>Sharved Premium</Text>
                <Text style={styles.premiumSubtitle}>Débloquez toutes les fonctionnalités</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color="rgba(255,255,255,0.7)" />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Menu Sections */}
        {menuSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.menuSection}>
            <Text style={[styles.menuSectionTitle, { color: colors.textTertiary }]}>
              {section.title}
            </Text>
            <View style={[styles.menuCard, { backgroundColor: colors.card }]}>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  style={[
                    styles.menuItem,
                    itemIndex < section.items.length - 1 && [styles.menuItemBorder, { borderBottomColor: colors.border }]
                  ]}
                  activeOpacity={item.toggle ? 1 : 0.7}
                >
                  <View style={[styles.menuIconBg, { backgroundColor: colors.background }]}>
                    <Ionicons name={item.icon as any} size={20} color={colors.primary} />
                  </View>
                  <Text style={[styles.menuItemLabel, { color: colors.text }]}>{item.label}</Text>
                  {item.toggle ? (
                    <Switch
                      value={item.value}
                      onValueChange={item.onToggle}
                      trackColor={{ false: colors.border, true: colors.primary }}
                      thumbColor="#FFFFFF"
                    />
                  ) : item.value ? (
                    <Text style={[styles.menuItemValue, { color: colors.textTertiary }]}>{item.value}</Text>
                  ) : item.chevron ? (
                    <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                  ) : null}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: colors.errorLight }]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={22} color={colors.error} />
          <Text style={[styles.logoutText, { color: colors.error }]}>Déconnexion</Text>
        </TouchableOpacity>

        {/* Version */}
        <Text style={[styles.version, { color: colors.textTertiary }]}>Sharved v1.0.0</Text>
        
        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 },
  headerTitle: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  settingsButton: { width: 42, height: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  profileCard: { marginHorizontal: 16, marginTop: 8, padding: 20, borderRadius: 24 },
  profileTop: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 72, height: 72, borderRadius: 22 },
  avatarGradient: { width: 72, height: 72, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { color: '#FFF', fontSize: 28, fontWeight: '800' },
  profileInfo: { flex: 1, marginLeft: 16 },
  profileName: { fontSize: 22, fontWeight: '800' },
  profileEmail: { fontSize: 14, marginTop: 4 },
  editButton: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  bio: { marginTop: 16, fontSize: 15, lineHeight: 22 },
  statsContainer: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 16, gap: 10 },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: 16, borderRadius: 20 },
  statIconBg: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 12, marginTop: 4 },
  premiumBanner: { marginHorizontal: 16, marginTop: 20, borderRadius: 20, overflow: 'hidden' },
  premiumGradient: { padding: 20 },
  premiumContent: { flexDirection: 'row', alignItems: 'center' },
  premiumIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  premiumInfo: { flex: 1, marginLeft: 14 },
  premiumTitle: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  premiumSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  menuSection: { marginTop: 24, paddingHorizontal: 16 },
  menuSectionTitle: { fontSize: 13, fontWeight: '600', marginBottom: 10, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  menuCard: { borderRadius: 20, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  menuItemBorder: { borderBottomWidth: 1 },
  menuIconBg: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  menuItemLabel: { flex: 1, fontSize: 16 },
  menuItemValue: { fontSize: 15, marginRight: 8 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginHorizontal: 16, marginTop: 24, padding: 16, borderRadius: 16, gap: 10 },
  logoutText: { fontSize: 16, fontWeight: '600' },
  version: { textAlign: 'center', marginTop: 24, fontSize: 13 },
});
