import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, RefreshControl, ActivityIndicator, TextInput, Modal, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { api } from '../../src/services/api';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const ITEM_SIZE = (width - 48) / 2;

interface Item {
  id: string;
  name: string;
  category: string;
  images: string[];
  description: string;
  purchase_price: number;
  current_value: number;
  rarity_score: number;
  condition: string;
  date_added: string;
  tags: string[];
  is_for_sale: boolean;
  sale_price?: number;
  folder_id?: string;
}

export default function CollectionScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [folders, setFolders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [showItemModal, setShowItemModal] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [itemsRes, foldersRes] = await Promise.all([
        api.get('/items', { params: { folder_id: selectedFolder } }),
        api.get('/folders')
      ]);
      setItems(itemsRes.data);
      setFolders(foldersRes.data);
    } catch (error) {
      console.error('Error fetching collection:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedFolder]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, [fetchData]);

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalValue = items.reduce((sum, item) => sum + (item.current_value || 0), 0);
  const totalItems = items.length;

  const getConditionColor = (condition: string) => {
    const colors: Record<string, string> = {
      mint: '#34C759',
      excellent: '#0A84FF',
      good: '#FF9500',
      fair: '#FF3B30',
      poor: '#8E8E93'
    };
    return colors[condition] || '#8E8E93';
  };

  const renderGridItem = ({ item }: { item: Item }) => (
    <TouchableOpacity
      style={[styles.gridItem, { backgroundColor: colors.card }]}
      onPress={() => { setSelectedItem(item); setShowItemModal(true); }}
      activeOpacity={0.8}
    >
      {item.images && item.images.length > 0 ? (
        <Image
          source={{ uri: item.images[0].startsWith('data:') ? item.images[0] : `data:image/jpeg;base64,${item.images[0]}` }}
          style={styles.gridImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.gridImagePlaceholder, { backgroundColor: colors.background }]}>
          <Ionicons name="cube-outline" size={40} color={colors.textTertiary} />
        </View>
      )}
      
      {/* Condition Badge */}
      <View style={[styles.conditionDot, { backgroundColor: getConditionColor(item.condition) }]} />
      
      {item.is_for_sale && (
        <View style={styles.saleBadge}>
          <Ionicons name="pricetag" size={10} color="#FFF" />
          <Text style={styles.saleBadgeText}>En vente</Text>
        </View>
      )}
      
      <View style={styles.gridItemInfo}>
        <Text style={[styles.gridItemName, { color: colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={styles.gridItemMeta}>
          <Text style={[styles.gridItemCategory, { color: colors.textTertiary }]} numberOfLines={1}>
            {item.category}
          </Text>
          <Text style={[styles.gridItemValue, { color: colors.primary }]}>
            {item.current_value?.toFixed(0)}€
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.primaryLight }]}>
        <Ionicons name="albums-outline" size={48} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>Votre collection est vide</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
        Commencez à ajouter vos objets de collection
      </Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.backgroundSecondary }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Collection</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.viewModeButton, { backgroundColor: colors.background }]}
            onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          >
            <Ionicons name={viewMode === 'grid' ? 'list' : 'grid'} size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.card }]}>
          <LinearGradient
            colors={colors.primaryGradient}
            style={styles.statIcon}
          >
            <Ionicons name="cube" size={20} color="#FFF" />
          </LinearGradient>
          <View>
            <Text style={[styles.statValue, { color: colors.text }]}>{totalItems}</Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Objets</Text>
          </View>
        </View>
        
        <View style={[styles.statCard, { backgroundColor: colors.card }]}>
          <LinearGradient
            colors={['#34C759', '#30D158']}
            style={styles.statIcon}
          >
            <Ionicons name="trending-up" size={20} color="#FFF" />
          </LinearGradient>
          <View>
            <Text style={[styles.statValue, { color: colors.text }]}>{totalValue.toFixed(0)}€</Text>
            <Text style={[styles.statLabel, { color: colors.textTertiary }]}>Valeur</Text>
          </View>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchBox, { backgroundColor: colors.card }]}>
          <Ionicons name="search" size={20} color={colors.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Rechercher un objet..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Items Grid */}
      <FlatList
        data={filteredItems}
        renderItem={renderGridItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />

      {/* Item Modal */}
      <Modal
        visible={showItemModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowItemModal(false)}
      >
        {selectedItem && (
          <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { backgroundColor: colors.backgroundSecondary }]}>
              <TouchableOpacity onPress={() => setShowItemModal(false)} style={styles.modalCloseButton}>
                <Ionicons name="chevron-down" size={28} color={colors.text} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Détails</Text>
              <TouchableOpacity style={styles.modalCloseButton}>
                <Ionicons name="share-outline" size={24} color={colors.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              {selectedItem.images && selectedItem.images.length > 0 && (
                <Image
                  source={{ uri: selectedItem.images[0].startsWith('data:') ? selectedItem.images[0] : `data:image/jpeg;base64,${selectedItem.images[0]}` }}
                  style={styles.modalImage}
                  resizeMode="cover"
                />
              )}
              <View style={styles.modalInfo}>
                <Text style={[styles.modalItemName, { color: colors.text }]}>{selectedItem.name}</Text>
                <Text style={[styles.modalItemCategory, { color: colors.textTertiary }]}>{selectedItem.category}</Text>
                
                <View style={[styles.valueCard, { backgroundColor: colors.card }]}>
                  <View style={styles.valueRow}>
                    <View>
                      <Text style={[styles.valueLabel, { color: colors.textTertiary }]}>Valeur actuelle</Text>
                      <Text style={[styles.valueAmount, { color: colors.primary }]}>{selectedItem.current_value?.toFixed(2)}€</Text>
                    </View>
                    <View style={styles.valueDivider} />
                    <View>
                      <Text style={[styles.valueLabel, { color: colors.textTertiary }]}>Prix d'achat</Text>
                      <Text style={[styles.valueAmountSecondary, { color: colors.text }]}>{selectedItem.purchase_price?.toFixed(2)}€</Text>
                    </View>
                  </View>
                </View>

                {selectedItem.description && (
                  <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
                    <Text style={[styles.descriptionText, { color: colors.textSecondary }]}>{selectedItem.description}</Text>
                  </View>
                )}
              </View>
            </ScrollView>
          </View>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 },
  headerTitle: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  headerActions: { flexDirection: 'row', gap: 10 },
  viewModeButton: { width: 42, height: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginVertical: 16 },
  statCard: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 20, gap: 12 },
  statIcon: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 13, marginTop: 2 },
  searchContainer: { paddingHorizontal: 16, marginBottom: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 16, gap: 12 },
  searchInput: { flex: 1, fontSize: 16 },
  listContent: { paddingHorizontal: 16, paddingBottom: 120 },
  columnWrapper: { gap: 12, marginBottom: 12 },
  gridItem: { width: ITEM_SIZE, borderRadius: 20, overflow: 'hidden' },
  gridImage: { width: '100%', height: ITEM_SIZE },
  gridImagePlaceholder: { width: '100%', height: ITEM_SIZE, justifyContent: 'center', alignItems: 'center' },
  conditionDot: { position: 'absolute', top: 12, right: 12, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#FFF' },
  saleBadge: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: '#34C759', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4 },
  saleBadgeText: { color: '#FFF', fontSize: 10, fontWeight: '700' },
  gridItemInfo: { padding: 14 },
  gridItemName: { fontSize: 15, fontWeight: '700' },
  gridItemMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  gridItemCategory: { fontSize: 13, flex: 1 },
  gridItemValue: { fontSize: 16, fontWeight: '800' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  emptyIcon: { width: 100, height: 100, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  emptyTitle: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { fontSize: 15, textAlign: 'center' },
  modalContainer: { flex: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  modalCloseButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  modalContent: { flex: 1 },
  modalImage: { width: '100%', height: 320 },
  modalInfo: { padding: 20 },
  modalItemName: { fontSize: 28, fontWeight: '800' },
  modalItemCategory: { fontSize: 16, marginTop: 4 },
  valueCard: { marginTop: 24, padding: 20, borderRadius: 20 },
  valueRow: { flexDirection: 'row', alignItems: 'center' },
  valueDivider: { width: 1, height: 40, backgroundColor: '#E5E5EA', marginHorizontal: 24 },
  valueLabel: { fontSize: 13 },
  valueAmount: { fontSize: 28, fontWeight: '800', marginTop: 4 },
  valueAmountSecondary: { fontSize: 20, fontWeight: '700', marginTop: 4 },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  descriptionText: { fontSize: 15, lineHeight: 24 },
});
