import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions, Animated, PanResponder } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

interface Story {
  id: string;
  userName: string;
  userAvatar?: string;
  image: string;
  time: string;
}

const MOCK_STORIES: Story[] = [
  { id: '1', userName: 'Marie', time: 'Il y a 2h', image: 'https://picsum.photos/400/700?random=1' },
  { id: '2', userName: 'Pierre', time: 'Il y a 4h', image: 'https://picsum.photos/400/700?random=2' },
  { id: '3', userName: 'Lucas', time: 'Il y a 6h', image: 'https://picsum.photos/400/700?random=3' },
];

export default function StoryViewerScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [currentIndex, setCurrentIndex] = useState(parseInt(params.index as string) || 0);
  const [stories] = useState<Story[]>(MOCK_STORIES);
  const progress = useRef(new Animated.Value(0)).current;

  const currentStory = stories[currentIndex];

  useEffect(() => {
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 5000,
      useNativeDriver: false,
    });
    
    animation.start(({ finished }) => {
      if (finished) {
        goToNext();
      }
    });

    return () => animation.stop();
  }, [currentIndex]);

  const goToNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      router.back();
    }
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handlePress = (event: any) => {
    const x = event.nativeEvent.locationX;
    if (x < width / 3) {
      goToPrevious();
    } else {
      goToNext();
    }
  };

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.container, { backgroundColor: '#000' }]}>
      <TouchableOpacity activeOpacity={1} onPress={handlePress} style={styles.storyContainer}>
        {currentStory && (
          <Image source={{ uri: currentStory.image }} style={styles.storyImage} resizeMode="cover" />
        )}
        
        {/* Gradient Overlay */}
        <LinearGradient colors={['rgba(0,0,0,0.6)', 'transparent', 'transparent', 'rgba(0,0,0,0.6)']} style={styles.overlay} />
        
        {/* Progress Bars */}
        <SafeAreaView style={styles.progressContainer} edges={['top']}>
          <View style={styles.progressBars}>
            {stories.map((_, index) => (
              <View key={index} style={[styles.progressBarBg, { backgroundColor: 'rgba(255,255,255,0.3)' }]}>
                <Animated.View
                  style={[
                    styles.progressBarFill,
                    {
                      backgroundColor: '#FFF',
                      width: index < currentIndex ? '100%' : index === currentIndex ? progressWidth : '0%',
                    },
                  ]}
                />
              </View>
            ))}
          </View>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.userInfo}>
              <LinearGradient colors={colors.primaryGradient} style={styles.avatar}>
                <Text style={styles.avatarText}>{currentStory?.userName?.charAt(0) || 'U'}</Text>
              </LinearGradient>
              <View>
                <Text style={styles.userName}>{currentStory?.userName}</Text>
                <Text style={styles.storyTime}>{currentStory?.time}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
              <Ionicons name="close" size={28} color="#FFF" />
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        {/* Bottom Actions */}
        <SafeAreaView style={styles.bottomContainer} edges={['bottom']}>
          <View style={styles.replyContainer}>
            <View style={styles.replyInput}>
              <Text style={styles.replyPlaceholder}>Envoyer un message...</Text>
            </View>
            <TouchableOpacity style={styles.sendButton}>
              <Ionicons name="paper-plane" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  storyContainer: { flex: 1 },
  storyImage: { width, height, position: 'absolute' },
  overlay: { ...StyleSheet.absoluteFillObject },
  progressContainer: { position: 'absolute', top: 0, left: 0, right: 0 },
  progressBars: { flexDirection: 'row', paddingHorizontal: 8, paddingTop: 8, gap: 4 },
  progressBarBg: { flex: 1, height: 3, borderRadius: 1.5, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 1.5 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12 },
  userInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  userName: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  storyTime: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 },
  closeButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  bottomContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingBottom: 20 },
  replyContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 },
  replyInput: { flex: 1, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', borderRadius: 24, paddingHorizontal: 20, paddingVertical: 14 },
  replyPlaceholder: { color: 'rgba(255,255,255,0.6)', fontSize: 15 },
  sendButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
});
