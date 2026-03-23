import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'sale' | 'price';
  title: string;
  message: string;
  time: string;
  read: boolean;
  avatar?: string;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: '1', type: 'like', title: 'Nouveau like', message: 'Marie a aimé votre Carte Pokémon', time: 'Il y a 5 min', read: false },
  { id: '2', type: 'comment', title: 'Nouveau commentaire', message: 'Pierre: "Super collection !"', time: 'Il y a 15 min', read: false },
  { id: '3', type: 'follow', title: 'Nouveau follower', message: 'Lucas vous suit maintenant', time: 'Il y a 1h', read: false },
  { id: '4', type: 'price', title: 'Alerte prix', message: 'Votre Dracaufeu a pris +15% de valeur', time: 'Il y a 2h', read: true },
  { id: '5', type: 'sale', title: 'Vente réussie', message: 'Votre objet a été vendu pour 150€', time: 'Hier', read: true },
  { id: '6', type: 'like', title: 'Nouveau like', message: 'Sophie a aimé votre collection', time: 'Hier', read: true },
];

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [refreshing, setRefreshing] = useState(false);

  const getIconForType = (type: string) => {
    switch (type) {
      case 'like': return { name: 'heart', colors: ['#FF2D55', '#FF6B6B'] };
      case 'comment': return { name: 'chatbubble', colors: ['#0A84FF', '#5AC8FA'] };
      case 'follow': return { name: 'person-add', colors: ['#5E5CE6', '#AF52DE'] };
      case 'sale': return { name: 'cart', colors: ['#34C759', '#30D158'] };
      case 'price': return { name: 'trending-up', colors: ['#FF9500', '#FFCC00'] };
      default: return { name: 'notifications', colors: ['#8E8E93', '#C7C7CC'] };
    }
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const renderNotification = ({ item }: { item: Notification }) => {
    const icon = getIconForType(item.type);
    return (
      <TouchableOpacity 
        style={[styles.notificationItem, { backgroundColor: item.read ? colors.card : colors.primaryLight }]}
        activeOpacity={0.7}
      >
        <LinearGradient colors={icon.colors} style={styles.notificationIcon}>
          <Ionicons name={icon.name as any} size={20} color="#FFF" />
        </LinearGradient>
        <View style={styles.notificationContent}>
          <Text style={[styles.notificationTitle, { color: colors.text }]}>{item.title}</Text>
          <Text style={[styles.notificationMessage, { color: colors.textSecondary }]} numberOfLines={1}>{item.message}</Text>
          <Text style={[styles.notificationTime, { color: colors.textTertiary }]}>{item.time}</Text>
        </View>
        {!item.read && <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.backgroundSecondary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Notifications</Text>
        <TouchableOpacity onPress={markAllAsRead}>
          <Text style={[styles.markAllRead, { color: colors.primary }]}>Tout lire</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => {}} tintColor={colors.primary} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={64} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>Aucune notification</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  backButton: { width: 44, height: 44, justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  markAllRead: { fontSize: 15, fontWeight: '600' },
  listContent: { padding: 16 },
  notificationItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, marginBottom: 10 },
  notificationIcon: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  notificationContent: { flex: 1, marginLeft: 14 },
  notificationTitle: { fontSize: 15, fontWeight: '700' },
  notificationMessage: { fontSize: 14, marginTop: 2 },
  notificationTime: { fontSize: 12, marginTop: 4 },
  unreadDot: { width: 10, height: 10, borderRadius: 5 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 },
  emptyText: { fontSize: 16, marginTop: 16 },
});
