import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, RefreshControl, ActivityIndicator, Animated, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { api } from '../../src/services/api';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface Post {
  id: string;
  user_id: string;
  type: string;
  content: string;
  images: string[];
  likes_count: number;
  comments_count: number;
  created_at: string;
  user?: {
    name: string;
    picture: string;
  };
  item?: any;
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const scrollY = useRef(new Animated.Value(0)).current;

  const fetchPosts = useCallback(async () => {
    try {
      const response = await api.get('/posts');
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPosts();
  }, [fetchPosts]);

  const handleLike = async (postId: string) => {
    try {
      const response = await api.post(`/posts/${postId}/like`);
      const isLiked = response.data.liked;
      
      setLikedPosts(prev => {
        const newSet = new Set(prev);
        if (isLiked) {
          newSet.add(postId);
        } else {
          newSet.delete(postId);
        }
        return newSet;
      });

      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            likes_count: isLiked ? p.likes_count + 1 : p.likes_count - 1
          };
        }
        return p;
      }));
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const postDate = new Date(date);
    const diff = Math.floor((now.getTime() - postDate.getTime()) / 1000);
    
    if (diff < 60) return 'À l\'instant';
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}j`;
    return postDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  };

  const renderPost = ({ item, index }: { item: Post; index: number }) => (
    <Animated.View 
      style={[
        styles.postCard, 
        { 
          backgroundColor: colors.card,
          shadowColor: colors.text,
        }
      ]}
    >
      {/* Header */}
      <View style={styles.postHeader}>
        <TouchableOpacity style={styles.userInfo}>
          {item.user?.picture ? (
            <Image source={{ uri: item.user.picture }} style={styles.avatar} />
          ) : (
            <LinearGradient
              colors={colors.primaryGradient}
              style={styles.avatarGradient}
            >
              <Text style={styles.avatarInitial}>
                {item.user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </LinearGradient>
          )}
          <View style={styles.userMeta}>
            <Text style={[styles.userName, { color: colors.text }]}>
              {item.user?.name || 'Collectionneur'}
            </Text>
            <Text style={[styles.postTime, { color: colors.textTertiary }]}>
              {formatTimeAgo(item.created_at)}
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.moreButton, { backgroundColor: colors.backgroundSecondary }]}>
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      {item.content && (
        <Text style={[styles.postContent, { color: colors.text }]}>
          {item.content}
        </Text>
      )}

      {/* Image */}
      {item.images && item.images.length > 0 && (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: item.images[0].startsWith('data:') ? item.images[0] : `data:image/jpeg;base64,${item.images[0]}` }}
            style={styles.postImage}
            resizeMode="cover"
          />
        </View>
      )}

      {/* Item Preview Card */}
      {item.item && (
        <View style={[styles.itemPreview, { backgroundColor: colors.backgroundSecondary }]}>
          <View style={styles.itemPreviewContent}>
            <View style={[styles.itemIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="diamond" size={18} color={colors.primary} />
            </View>
            <View style={styles.itemInfo}>
              <Text style={[styles.itemName, { color: colors.text }]} numberOfLines={1}>
                {item.item.name}
              </Text>
              <Text style={[styles.itemCategory, { color: colors.textTertiary }]}>
                {item.item.category}
              </Text>
            </View>
            <View style={styles.itemValue}>
              <Text style={[styles.itemPrice, { color: colors.primary }]}>
                {item.item.current_value?.toFixed(0)}€
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Actions */}
      <View style={styles.postActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => handleLike(item.id)}
        >
          <Animated.View>
            <Ionicons 
              name={likedPosts.has(item.id) ? "heart" : "heart-outline"} 
              size={24} 
              color={likedPosts.has(item.id) ? colors.accent1 : colors.textSecondary} 
            />
          </Animated.View>
          {item.likes_count > 0 && (
            <Text style={[styles.actionCount, { color: colors.textSecondary }]}>
              {item.likes_count}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="chatbubble-outline" size={22} color={colors.textSecondary} />
          {item.comments_count > 0 && (
            <Text style={[styles.actionCount, { color: colors.textSecondary }]}>
              {item.comments_count}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="paper-plane-outline" size={22} color={colors.textSecondary} />
        </TouchableOpacity>

        <View style={{ flex: 1 }} />

        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="bookmark-outline" size={22} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  const renderHeader = () => (
    <View style={[styles.header, { backgroundColor: colors.backgroundSecondary }]}>
      <Text style={[styles.headerTitle, { color: colors.text }]}>Sharved</Text>
      <View style={styles.headerActions}>
        <TouchableOpacity 
          style={[styles.headerButton, { backgroundColor: colors.background }]}
          onPress={() => router.push('/notifications')}
        >
          <Ionicons name="notifications-outline" size={22} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.headerButton, { backgroundColor: colors.background }]}
          onPress={() => router.push('/messages')}
        >
          <Ionicons name="chatbubbles-outline" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStories = () => (
    <View style={[styles.storiesContainer, { backgroundColor: colors.backgroundSecondary }]}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={[{ id: 'add', isAdd: true }, ...posts.slice(0, 8)]}
        keyExtractor={(item, index) => item.id || index.toString()}
        contentContainerStyle={styles.storiesContent}
        renderItem={({ item }) => (
          item.isAdd ? (
            <TouchableOpacity style={styles.storyItem}>
              <LinearGradient
                colors={colors.primaryGradient}
                style={styles.storyRing}
              >
                <View style={[styles.storyInner, { backgroundColor: colors.backgroundSecondary }]}>
                  <Ionicons name="add" size={28} color={colors.primary} />
                </View>
              </LinearGradient>
              <Text style={[styles.storyName, { color: colors.textSecondary }]} numberOfLines={1}>
                Votre story
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.storyItem}>
              <LinearGradient
                colors={['#FF3B30', '#FF9500', '#FFCC00']}
                style={styles.storyRing}
              >
                <View style={[styles.storyInner, { backgroundColor: colors.backgroundSecondary }]}>
                  {item.user?.picture ? (
                    <Image source={{ uri: item.user.picture }} style={styles.storyAvatar} />
                  ) : (
                    <LinearGradient
                      colors={colors.primaryGradient}
                      style={styles.storyAvatarPlaceholder}
                    >
                      <Text style={styles.storyInitial}>
                        {item.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </Text>
                    </LinearGradient>
                  )}
                </View>
              </LinearGradient>
              <Text style={[styles.storyName, { color: colors.textSecondary }]} numberOfLines={1}>
                {item.user?.name?.split(' ')[0] || 'User'}
              </Text>
            </TouchableOpacity>
          )
        )}
      />
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.primaryLight }]}>
        <Ionicons name="newspaper-outline" size={48} color={colors.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucune publication</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
        Soyez le premier à partager votre collection avec la communauté !
      </Text>
      <TouchableOpacity style={styles.emptyButton}>
        <LinearGradient
          colors={colors.primaryGradient}
          style={styles.emptyButtonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.emptyButtonText}>Créer une publication</Text>
        </LinearGradient>
      </TouchableOpacity>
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
      {renderHeader()}
      
      <Animated.FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderStories}
        contentContainerStyle={styles.feedContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      />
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
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storiesContainer: {
    paddingVertical: 16,
    marginBottom: 8,
  },
  storiesContent: {
    paddingHorizontal: 16,
    gap: 14,
  },
  storyItem: {
    alignItems: 'center',
    width: 72,
  },
  storyRing: {
    width: 68,
    height: 68,
    borderRadius: 22,
    padding: 3,
  },
  storyInner: {
    flex: 1,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyAvatar: {
    width: 56,
    height: 56,
    borderRadius: 16,
  },
  storyAvatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyInitial: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  storyName: {
    fontSize: 11,
    marginTop: 6,
    fontWeight: '500',
    textAlign: 'center',
  },
  feedContent: {
    paddingBottom: 100,
  },
  postCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 24,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    overflow: 'hidden',
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
  },
  avatarGradient: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  userMeta: {
    marginLeft: 12,
  },
  userName: {
    fontSize: 15,
    fontWeight: '700',
  },
  postTime: {
    fontSize: 13,
    marginTop: 2,
  },
  moreButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  postContent: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  imageContainer: {
    marginHorizontal: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  postImage: {
    width: '100%',
    height: 280,
  },
  itemPreview: {
    margin: 12,
    borderRadius: 16,
    padding: 14,
  },
  itemPreviewContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
  },
  itemCategory: {
    fontSize: 13,
    marginTop: 2,
  },
  itemValue: {
    alignItems: 'flex-end',
  },
  itemPrice: {
    fontSize: 18,
    fontWeight: '800',
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionCount: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 80,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  emptyButton: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  emptyButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    gap: 8,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
