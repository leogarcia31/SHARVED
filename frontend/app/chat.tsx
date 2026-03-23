import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'other';
  time: string;
}

const MOCK_MESSAGES: Message[] = [
  { id: '1', text: 'Salut ! Ta carte Dracaufeu est toujours disponible ?', sender: 'other', time: '14:20' },
  { id: '2', text: 'Oui elle est dispo !', sender: 'me', time: '14:22' },
  { id: '3', text: 'Super ! Tu la vendrais à combien ?', sender: 'other', time: '14:25' },
  { id: '4', text: 'Je pensais à 150€, elle est en parfait état', sender: 'me', time: '14:28' },
  { id: '5', text: 'Ça me va ! On fait l\'échange demain ?', sender: 'other', time: '14:32' },
];

export default function ChatScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [newMessage, setNewMessage] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const msg: Message = {
      id: Date.now().toString(),
      text: newMessage.trim(),
      sender: 'me',
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([...messages, msg]);
    setNewMessage('');
    setTimeout(() => flatListRef.current?.scrollToEnd(), 100);
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.messageRow, item.sender === 'me' && styles.messageRowMe]}>
      {item.sender === 'me' ? (
        <LinearGradient colors={colors.primaryGradient} style={[styles.messageBubble, styles.messageBubbleMe]}>
          <Text style={styles.messageTextMe}>{item.text}</Text>
          <Text style={styles.messageTimeMe}>{item.time}</Text>
        </LinearGradient>
      ) : (
        <View style={[styles.messageBubble, styles.messageBubbleOther, { backgroundColor: colors.card }]}>
          <Text style={[styles.messageText, { color: colors.text }]}>{item.text}</Text>
          <Text style={[styles.messageTime, { color: colors.textTertiary }]}>{item.time}</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { backgroundColor: colors.backgroundSecondary }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <LinearGradient colors={colors.primaryGradient} style={styles.headerAvatar}>
            <Text style={styles.headerAvatarText}>{(params.name as string)?.charAt(0) || 'U'}</Text>
          </LinearGradient>
          <View>
            <Text style={[styles.headerName, { color: colors.text }]}>{params.name || 'Utilisateur'}</Text>
            <Text style={[styles.headerStatus, { color: colors.success }]}>En ligne</Text>
          </View>
        </View>
        <TouchableOpacity style={[styles.headerButton, { backgroundColor: colors.background }]}>
          <Ionicons name="ellipsis-vertical" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        />

        <View style={[styles.inputContainer, { backgroundColor: colors.backgroundSecondary }]}>
          <TouchableOpacity style={[styles.attachButton, { backgroundColor: colors.background }]}>
            <Ionicons name="add" size={24} color={colors.primary} />
          </TouchableOpacity>
          <View style={[styles.inputWrapper, { backgroundColor: colors.background }]}>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Message..."
              placeholderTextColor={colors.textTertiary}
              value={newMessage}
              onChangeText={setNewMessage}
              multiline
            />
          </View>
          <TouchableOpacity onPress={sendMessage}>
            <LinearGradient colors={colors.primaryGradient} style={styles.sendButton}>
              <Ionicons name="send" size={20} color="#FFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10 },
  backButton: { width: 44, height: 44, justifyContent: 'center' },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerAvatar: { width: 40, height: 40, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  headerAvatarText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  headerName: { fontSize: 16, fontWeight: '700' },
  headerStatus: { fontSize: 12, marginTop: 2 },
  headerButton: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  messagesList: { padding: 16 },
  messageRow: { marginBottom: 12 },
  messageRowMe: { alignItems: 'flex-end' },
  messageBubble: { maxWidth: '80%', padding: 14, borderRadius: 20 },
  messageBubbleMe: { borderBottomRightRadius: 6 },
  messageBubbleOther: { borderBottomLeftRadius: 6 },
  messageText: { fontSize: 15, lineHeight: 22 },
  messageTextMe: { fontSize: 15, lineHeight: 22, color: '#FFF' },
  messageTime: { fontSize: 11, marginTop: 6, alignSelf: 'flex-end' },
  messageTimeMe: { fontSize: 11, marginTop: 6, alignSelf: 'flex-end', color: 'rgba(255,255,255,0.7)' },
  inputContainer: { flexDirection: 'row', alignItems: 'flex-end', padding: 12, gap: 10 },
  attachButton: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  inputWrapper: { flex: 1, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, maxHeight: 120 },
  input: { fontSize: 16 },
  sendButton: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
});
