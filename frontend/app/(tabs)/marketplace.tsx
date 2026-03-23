import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, RefreshControl, ActivityIndicator, TextInput, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { api } from '../../src/services/api';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const ITEM_SIZE = (width - 48) / 2;

interface MarketplaceItem {
  id: string;
  name: string;
  category: string;
  images: string[];
  sale_price: number;
  current_value: number;
  condition: string;
  seller?: { name: string; picture: string; };
}

export default function MarketplaceScreen() {
  const { colors } = useTheme();
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<any[]>([]);

  const fetchData = useCallback(async () => {
    try {
      const [marketRes, catRes] = await Promise.all([
        api.get('/marketplace', { params: { category: selectedCategory } }),
        api.get('/categories')
      ]);
      setItems(marketRes.data);
      setCategories(catRes.data);
    } catch (error) {
      console.error('Error fetching marketplace:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onRefresh = useCallback(() => { setRefreshing(true); fetchData(); }, [fetchData]);

  const filteredItems = items.filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const getConditionLabel = (condition: string) => {
    const labels: Record<string, string> = { mint: 'Neuf', excellent: 'Excellent', good: 'Bon', fair: 'Correct', poor: 'Usé' };
    return labels[condition] || condition;
  };

  const renderItem = ({ item }: { item: MarketplaceItem }) => (
    <TouchableOpacity style={[styles.itemCard, { backgroundColor: colors.card }]} activeOpacity={0.8}>
      {item.images && item.images.length > 0 ? (
        <Image source={{ uri: item.images[0].startsWith('data:') ? item.images[0] : `data:image/jpeg;base64,${item.images[0]}` }} style={styles.itemImage} resizeMode="cover" />
      ) : (
        <View style={[styles.imagePlaceholder, { backgroundColor: colors.background }]}>
          <Ionicons name="cube-outline" size={36} color={colors.textTertiary} />
        </View>
      )}
      
      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>{item.name}</Text>
        <Text style={[styles.itemMeta, { color: colors.textTertiary }]}>{item.category} • {getConditionLabel(item.condition)}</Text>
        
        <View style={styles.sellerRow}>
          {item.seller?.picture ? (
            <Image source={{ uri: item.seller.picture }} style={styles.sellerAvatar} />
          ) : (
            <LinearGradient colors={colors.primaryGradient} style={styles.sellerAvatarGradient}>
              <Text style={styles.sellerInitial}>{item.seller?.name?.charAt(0) || 'U'}</Text>
            </LinearGradient>
          )}
          <Text style={[styles.sellerName, { color: colors.textTertiary }]} numberOfLines={1}>{item.seller?.name || 'Vendeur'}</Text>
        </View>
        
        <View style={styles.priceRow}>
          <Text style={[styles.price, { color: colors.primary }]}>{item.sale_price?.toFixed(0)}€</Text>
          <TouchableOpacity style={styles.buyButton}>
            <LinearGradient colors={colors.primaryGradient} style={styles.buyButtonGradient}>
              <Ionicons name="cart" size={14} color="#FFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.primaryLight }]}>
        <Ionicons name="storefront-outline" size={48} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucune annonce</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>Revenez plus tard ou mettez vos objets en vente !</Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}><ActivityIndicator size="large" color={colors.primary} /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.backgroundSecondary }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Marché</Text>
        <TouchableOpacity style={[styles.filterButton, { backgroundColor: colors.background }]}>
          <Ionicons name="options-outline" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchBox, { backgroundColor: colors.card }]}>
          <Ionicons name="search" size={20} color={colors.textTertiary} />
          <TextInput style={[styles.searchInput, { color: colors.text }]} placeholder="Rechercher une pépite..." placeholderTextColor={colors.textTertiary} value={searchQuery} onChangeText={setSearchQuery} />
        </View>
      </View>

      {/* Categories */}
      <FlatList
        horizontal
        data={[{ id: null, name: 'Tous', icon: 'apps' }, ...categories]}
        keyExtractor={(item) => item.id || 'all'}
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.categoryChip, { backgroundColor: selectedCategory === item.id ? colors.primary : colors.card }]}
            onPress={() => setSelectedCategory(item.id)}
          >
            <Ionicons name={item.icon as any} size={16} color={selectedCategory === item.id ? '#FFF' : colors.text} />
            <Text style={[styles.categoryChipText, { color: selectedCategory === item.id ? '#FFF' : colors.text }]}>{item.name}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Items Grid */}
      <FlatList
        data={filteredItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.itemsContainer}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 },
  headerTitle: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  filterButton: { width: 42, height: 42, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  searchContainer: { paddingHorizontal: 16, paddingVertical: 12 },
  searchBox: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderRadius: 16, gap: 12 },
  searchInput: { flex: 1, fontSize: 16 },
  categoriesContainer: { maxHeight: 50 },
  categoriesContent: { paddingHorizontal: 16, gap: 8 },
  categoryChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, marginRight: 8, gap: 8 },
  categoryChipText: { fontSize: 14, fontWeight: '600' },
  itemsContainer: { padding: 16, paddingBottom: 120 },
  columnWrapper: { gap: 12, marginBottom: 12 },
  itemCard: { width: ITEM_SIZE, borderRadius: 20, overflow: 'hidden' },
  itemImage: { width: '100%', height: ITEM_SIZE * 0.85 },
  imagePlaceholder: { width: '100%', height: ITEM_SIZE * 0.85, justifyContent: 'center', alignItems: 'center' },
  itemInfo: { padding: 14 },
  itemName: { fontSize: 15, fontWeight: '700' },
  itemMeta: { fontSize: 12, marginTop: 4 },
  sellerRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 8 },
  sellerAvatar: { width: 22, height: 22, borderRadius: 7 },
  sellerAvatarGradient: { width: 22, height: 22, borderRadius: 7, justifyContent: 'center', alignItems: 'center' },
  sellerInitial: { color: '#FFF', fontSize: 10, fontWeight: '700' },
  sellerName: { flex: 1, fontSize: 12 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  price: { fontSize: 20, fontWeight: '800' },
  buyButton: { borderRadius: 10, overflow: 'hidden' },
  buyButtonGradient: { width: 34, height: 34, justifyContent: 'center', alignItems: 'center' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
  emptyIcon: { width: 100, height: 100, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  emptyTitle: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { fontSize: 15, textAlign: 'center', paddingHorizontal: 40 },
});
