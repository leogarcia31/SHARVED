import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, RefreshControl, ActivityIndicator, TextInput, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { api } from '../../src/services/api';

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

interface Folder {
  id: string;
  name: string;
  color: string;
}

export default function CollectionScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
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
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalValue = items.reduce((sum, item) => sum + (item.current_value || 0), 0);
  const totalItems = items.length;

  const openItemDetails = (item: Item) => {
    setSelectedItem(item);
    setShowItemModal(true);
  };

  const getConditionLabel = (condition: string) => {
    const labels: Record<string, string> = {
      mint: 'Neuf',
      excellent: 'Excellent',
      good: 'Bon',
      fair: 'Correct',
      poor: 'Usé'
    };
    return labels[condition] || condition;
  };

  const getConditionColor = (condition: string) => {
    const conditionColors: Record<string, string> = {
      mint: '#22C55E',
      excellent: '#3B82F6',
      good: '#F59E0B',
      fair: '#F97316',
      poor: '#EF4444'
    };
    return conditionColors[condition] || colors.textSecondary;
  };

  const renderGridItem = ({ item }: { item: Item }) => (
    <TouchableOpacity
      style={[styles.gridItem, { backgroundColor: colors.card }]}
      onPress={() => openItemDetails(item)}
    >
      {item.images && item.images.length > 0 ? (
        <Image
          source={{ uri: item.images[0].startsWith('data:') ? item.images[0] : `data:image/jpeg;base64,${item.images[0]}` }}
          style={styles.gridImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.gridImagePlaceholder, { backgroundColor: colors.background }]}>
          <Ionicons name="image-outline" size={32} color={colors.textSecondary} />
        </View>
      )}
      <View style={styles.gridItemInfo}>
        <Text style={[styles.gridItemName, { color: colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.gridItemValue, { color: colors.primary }]}>
          {item.current_value?.toFixed(2)} €
        </Text>
      </View>
      {item.is_for_sale && (
        <View style={[styles.saleTag, { backgroundColor: '#22C55E' }]}>
          <Text style={styles.saleTagText}>En vente</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderListItem = ({ item }: { item: Item }) => (
    <TouchableOpacity
      style={[styles.listItem, { backgroundColor: colors.card }]}
      onPress={() => openItemDetails(item)}
    >
      {item.images && item.images.length > 0 ? (
        <Image
          source={{ uri: item.images[0].startsWith('data:') ? item.images[0] : `data:image/jpeg;base64,${item.images[0]}` }}
          style={styles.listImage}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.listImagePlaceholder, { backgroundColor: colors.background }]}>
          <Ionicons name="image-outline" size={24} color={colors.textSecondary} />
        </View>
      )}
      <View style={styles.listItemInfo}>
        <Text style={[styles.listItemName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.listItemCategory, { color: colors.textSecondary }]}>
          {item.category}
        </Text>
        <View style={styles.listItemMeta}>
          <View style={[styles.conditionBadge, { backgroundColor: getConditionColor(item.condition) + '20' }]}>
            <Text style={[styles.conditionText, { color: getConditionColor(item.condition) }]}>
              {getConditionLabel(item.condition)}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.listItemValues}>
        <Text style={[styles.listItemValue, { color: colors.primary }]}>
          {item.current_value?.toFixed(2)} €
        </Text>
        {item.purchase_price > 0 && (
          <Text style={[styles.listItemROI, { 
            color: item.current_value >= item.purchase_price ? '#22C55E' : '#EF4444' 
          }]}>
            {item.current_value >= item.purchase_price ? '+' : ''}
            {((item.current_value - item.purchase_price) / item.purchase_price * 100).toFixed(0)}%
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="albums-outline" size={64} color={colors.textSecondary} />
      <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucun objet</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        Ajoutez votre premier objet de collection !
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
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Ma Collection</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.viewModeButton}
            onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          >
            <Ionicons
              name={viewMode === 'grid' ? 'list' : 'grid'}
              size={24}
              color={colors.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats */}
      <View style={[styles.statsContainer, { backgroundColor: colors.card }]}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.primary }]}>{totalItems}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Objets</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.primary }]}>{totalValue.toFixed(2)} €</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Valeur totale</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchInputContainer, { backgroundColor: colors.card }]}>
          <Ionicons name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Rechercher..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Folders */}
      {folders.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.foldersContainer}
          contentContainerStyle={styles.foldersContent}
        >
          <TouchableOpacity
            style={[
              styles.folderChip,
              { backgroundColor: selectedFolder === null ? colors.primary : colors.card }
            ]}
            onPress={() => setSelectedFolder(null)}
          >
            <Text style={[styles.folderChipText, { color: selectedFolder === null ? '#FFF' : colors.text }]}>
              Tous
            </Text>
          </TouchableOpacity>
          {folders.map(folder => (
            <TouchableOpacity
              key={folder.id}
              style={[
                styles.folderChip,
                { backgroundColor: selectedFolder === folder.id ? colors.primary : colors.card }
              ]}
              onPress={() => setSelectedFolder(folder.id)}
            >
              <View style={[styles.folderDot, { backgroundColor: folder.color }]} />
              <Text style={[styles.folderChipText, { color: selectedFolder === folder.id ? '#FFF' : colors.text }]}>
                {folder.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Items List */}
      <FlatList
        data={filteredItems}
        renderItem={viewMode === 'grid' ? renderGridItem : renderListItem}
        keyExtractor={(item) => item.id}
        numColumns={viewMode === 'grid' ? 2 : 1}
        key={viewMode}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />

      {/* Item Detail Modal */}
      <Modal
        visible={showItemModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowItemModal(false)}
      >
        {selectedItem && (
          <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
            <View style={[styles.modalHeader, { backgroundColor: colors.card }]}>
              <TouchableOpacity onPress={() => setShowItemModal(false)}>
                <Ionicons name="close" size={28} color={colors.text} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Détails</Text>
              <TouchableOpacity>
                <Ionicons name="ellipsis-horizontal" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalContent}>
              {selectedItem.images && selectedItem.images.length > 0 && (
                <Image
                  source={{ uri: selectedItem.images[0].startsWith('data:') ? selectedItem.images[0] : `data:image/jpeg;base64,${selectedItem.images[0]}` }}
                  style={styles.modalImage}
                  resizeMode="cover"
                />
              )}
              <View style={styles.modalInfo}>
                <Text style={[styles.modalItemName, { color: colors.text }]}>{selectedItem.name}</Text>
                <Text style={[styles.modalItemCategory, { color: colors.textSecondary }]}>
                  {selectedItem.category}
                </Text>
                
                <View style={styles.modalValueRow}>
                  <View>
                    <Text style={[styles.modalValueLabel, { color: colors.textSecondary }]}>Valeur actuelle</Text>
                    <Text style={[styles.modalValueAmount, { color: colors.primary }]}>
                      {selectedItem.current_value?.toFixed(2)} €
                    </Text>
                  </View>
                  <View>
                    <Text style={[styles.modalValueLabel, { color: colors.textSecondary }]}>Prix d'achat</Text>
                    <Text style={[styles.modalValueAmount, { color: colors.text }]}>
                      {selectedItem.purchase_price?.toFixed(2)} €
                    </Text>
                  </View>
                </View>

                {selectedItem.description && (
                  <View style={styles.modalSection}>
                    <Text style={[styles.modalSectionTitle, { color: colors.text }]}>Description</Text>
                    <Text style={[styles.modalDescription, { color: colors.textSecondary }]}>
                      {selectedItem.description}
                    </Text>
                  </View>
                )}

                <View style={styles.modalSection}>
                  <Text style={[styles.modalSectionTitle, { color: colors.text }]}>État</Text>
                  <View style={[styles.conditionBadgeLarge, { backgroundColor: getConditionColor(selectedItem.condition) + '20' }]}>
                    <Text style={[styles.conditionTextLarge, { color: getConditionColor(selectedItem.condition) }]}>
                      {getConditionLabel(selectedItem.condition)}
                    </Text>
                  </View>
                </View>

                {selectedItem.tags && selectedItem.tags.length > 0 && (
                  <View style={styles.modalSection}>
                    <Text style={[styles.modalSectionTitle, { color: colors.text }]}>Tags</Text>
                    <View style={styles.tagsContainer}>
                      {selectedItem.tags.map((tag, index) => (
                        <View key={index} style={[styles.tagChip, { backgroundColor: colors.card }]}>
                          <Text style={[styles.tagText, { color: colors.text }]}>#{tag}</Text>
                        </View>
                      ))}
                    </View>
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
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  viewModeButton: {
    padding: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    margin: 16,
    padding: 16,
    borderRadius: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: '100%',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 13,
    marginTop: 4,
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  foldersContainer: {
    maxHeight: 44,
    marginBottom: 12,
  },
  foldersContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  folderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    gap: 8,
  },
  folderDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  folderChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  listContent: {
    padding: 8,
    paddingBottom: 100,
  },
  gridItem: {
    flex: 1,
    margin: 8,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gridImage: {
    width: '100%',
    height: 160,
  },
  gridImagePlaceholder: {
    width: '100%',
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridItemInfo: {
    padding: 12,
  },
  gridItemName: {
    fontSize: 14,
    fontWeight: '600',
  },
  gridItemValue: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
  },
  saleTag: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  saleTagText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
  },
  listItem: {
    flexDirection: 'row',
    margin: 8,
    borderRadius: 16,
    overflow: 'hidden',
    padding: 12,
  },
  listImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  listImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listItemInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  listItemName: {
    fontSize: 16,
    fontWeight: '600',
  },
  listItemCategory: {
    fontSize: 13,
    marginTop: 4,
  },
  listItemMeta: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  conditionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  conditionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listItemValues: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  listItemValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  listItemROI: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
  },
  modalImage: {
    width: '100%',
    height: 300,
  },
  modalInfo: {
    padding: 20,
  },
  modalItemName: {
    fontSize: 24,
    fontWeight: '700',
  },
  modalItemCategory: {
    fontSize: 15,
    marginTop: 4,
  },
  modalValueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  modalValueLabel: {
    fontSize: 13,
  },
  modalValueAmount: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },
  modalSection: {
    marginTop: 24,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  modalDescription: {
    fontSize: 15,
    lineHeight: 22,
  },
  conditionBadgeLarge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  conditionTextLarge: {
    fontSize: 14,
    fontWeight: '600',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 13,
  },
});
