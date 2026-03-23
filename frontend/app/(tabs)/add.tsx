import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Image, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { api } from '../../src/services/api';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const CONDITIONS = [
  { id: 'mint', label: 'Neuf', color: '#34C759', icon: 'sparkles' },
  { id: 'excellent', label: 'Excellent', color: '#0A84FF', icon: 'star' },
  { id: 'good', label: 'Bon', color: '#FF9500', icon: 'checkmark-circle' },
  { id: 'fair', label: 'Correct', color: '#FF3B30', icon: 'alert-circle' },
];

export default function AddScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [addMode, setAddMode] = useState<'manual' | 'scan' | null>(null);
  
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [condition, setCondition] = useState('good');
  const [tags, setTags] = useState('');
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', 'Nous avons besoin de l\'accès à vos photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImages([...images, `data:image/jpeg;base64,${result.assets[0].base64}`]);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', 'Nous avons besoin de l\'accès à la caméra.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImages([...images, `data:image/jpeg;base64,${result.assets[0].base64}`]);
    }
  };

  const resetForm = () => {
    setName(''); setCategory(''); setDescription('');
    setPurchasePrice(''); setCurrentValue('');
    setCondition('good'); setTags(''); setImages([]);
    setAddMode(null);
  };

  const handleSubmit = async () => {
    if (!name.trim()) { Alert.alert('Erreur', 'Le nom est requis'); return; }
    if (!category) { Alert.alert('Erreur', 'La catégorie est requise'); return; }

    setLoading(true);
    try {
      await api.post('/items', {
        name: name.trim(),
        category,
        description: description.trim(),
        purchase_price: parseFloat(purchasePrice) || 0,
        current_value: parseFloat(currentValue) || 0,
        condition,
        tags: tags.split(',').map(t => t.trim()).filter(t => t),
        images,
      });
      Alert.alert('Succès', 'Objet ajouté !', [{ text: 'OK', onPress: () => { resetForm(); router.push('/(tabs)/collection'); }}]);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'ajouter l\'objet');
    } finally {
      setLoading(false);
    }
  };

  if (!addMode) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.backgroundSecondary }]}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Ajouter</Text>
        </View>

        <View style={styles.modeContainer}>
          <Text style={[styles.modeTitle, { color: colors.text }]}>Comment ajouter ?</Text>
          <Text style={[styles.modeSubtitle, { color: colors.textTertiary }]}>
            Choisissez la méthode qui vous convient
          </Text>

          <TouchableOpacity style={[styles.modeCard, { backgroundColor: colors.card }]} onPress={() => setAddMode('manual')} activeOpacity={0.8}>
            <LinearGradient colors={colors.primaryGradient} style={styles.modeIcon}>
              <Ionicons name="create" size={28} color="#FFF" />
            </LinearGradient>
            <View style={styles.modeInfo}>
              <Text style={[styles.modeCardTitle, { color: colors.text }]}>Ajout manuel</Text>
              <Text style={[styles.modeCardDesc, { color: colors.textTertiary }]}>Remplissez les informations vous-même</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.textTertiary} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.modeCard, { backgroundColor: colors.card }]} activeOpacity={0.8}>
            <LinearGradient colors={['#AF52DE', '#5E5CE6']} style={styles.modeIcon}>
              <Ionicons name="sparkles" size={28} color="#FFF" />
            </LinearGradient>
            <View style={styles.modeInfo}>
              <Text style={[styles.modeCardTitle, { color: colors.text }]}>Scan IA</Text>
              <Text style={[styles.modeCardDesc, { color: colors.textTertiary }]}>L'IA identifie votre objet</Text>
            </View>
            <View style={[styles.comingSoon, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.comingSoonText, { color: colors.primary }]}>Bientôt</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.modeCard, { backgroundColor: colors.card }]} activeOpacity={0.8}>
            <LinearGradient colors={['#FF9500', '#FF3B30']} style={styles.modeIcon}>
              <Ionicons name="barcode" size={28} color="#FFF" />
            </LinearGradient>
            <View style={styles.modeInfo}>
              <Text style={[styles.modeCardTitle, { color: colors.text }]}>Scan code-barres</Text>
              <Text style={[styles.modeCardDesc, { color: colors.textTertiary }]}>Scannez le code EAN</Text>
            </View>
            <View style={[styles.comingSoon, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.comingSoonText, { color: colors.primary }]}>Bientôt</Text>
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={[styles.header, { backgroundColor: colors.backgroundSecondary }]}>
          <TouchableOpacity onPress={resetForm} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Nouvel objet</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
          {/* Images */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Photos</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesScroll}>
              {images.map((img, index) => (
                <View key={index} style={styles.imageContainer}>
                  <Image source={{ uri: img }} style={styles.imagePreview} />
                  <TouchableOpacity style={[styles.removeImageButton, { backgroundColor: colors.error }]} onPress={() => setImages(images.filter((_, i) => i !== index))}>
                    <Ionicons name="close" size={16} color="#FFF" />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity style={[styles.addImageButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={pickImage}>
                <Ionicons name="images" size={24} color={colors.textTertiary} />
                <Text style={[styles.addImageText, { color: colors.textTertiary }]}>Galerie</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.addImageButton, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={takePhoto}>
                <Ionicons name="camera" size={24} color={colors.textTertiary} />
                <Text style={[styles.addImageText, { color: colors.textTertiary }]}>Photo</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Name */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Nom *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
              placeholder="Ex: Carte Pokémon Dracaufeu"
              placeholderTextColor={colors.textTertiary}
              value={name}
              onChangeText={setName}
            />
          </View>

          {/* Category */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Catégorie *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryChip, { backgroundColor: category === cat.id ? colors.primary : colors.card }]}
                  onPress={() => setCategory(cat.id)}
                >
                  <Ionicons name={cat.icon as any} size={18} color={category === cat.id ? '#FFF' : colors.text} />
                  <Text style={[styles.categoryChipText, { color: category === cat.id ? '#FFF' : colors.text }]}>{cat.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Prices */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Valeurs</Text>
            <View style={styles.priceRow}>
              <View style={styles.priceInput}>
                <Text style={[styles.priceLabel, { color: colors.textTertiary }]}>Prix d'achat</Text>
                <View style={[styles.inputWithUnit, { backgroundColor: colors.card }]}>
                  <TextInput style={[styles.priceInputField, { color: colors.text }]} placeholder="0" placeholderTextColor={colors.textTertiary} value={purchasePrice} onChangeText={setPurchasePrice} keyboardType="decimal-pad" />
                  <Text style={[styles.unitText, { color: colors.textTertiary }]}>€</Text>
                </View>
              </View>
              <View style={styles.priceInput}>
                <Text style={[styles.priceLabel, { color: colors.textTertiary }]}>Valeur actuelle</Text>
                <View style={[styles.inputWithUnit, { backgroundColor: colors.card }]}>
                  <TextInput style={[styles.priceInputField, { color: colors.text }]} placeholder="0" placeholderTextColor={colors.textTertiary} value={currentValue} onChangeText={setCurrentValue} keyboardType="decimal-pad" />
                  <Text style={[styles.unitText, { color: colors.textTertiary }]}>€</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Condition */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>État</Text>
            <View style={styles.conditionsRow}>
              {CONDITIONS.map((cond) => (
                <TouchableOpacity
                  key={cond.id}
                  style={[styles.conditionChip, { backgroundColor: condition === cond.id ? cond.color : colors.card, borderColor: cond.color }]}
                  onPress={() => setCondition(cond.id)}
                >
                  <Ionicons name={cond.icon as any} size={16} color={condition === cond.id ? '#FFF' : cond.color} />
                  <Text style={[styles.conditionChipText, { color: condition === cond.id ? '#FFF' : cond.color }]}>{cond.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.card, color: colors.text }]}
              placeholder="Décrivez votre objet..."
              placeholderTextColor={colors.textTertiary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Submit */}
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
            <LinearGradient colors={colors.primaryGradient} style={styles.submitGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              {loading ? <ActivityIndicator color="#FFF" /> : (
                <>
                  <Ionicons name="add-circle" size={24} color="#FFF" />
                  <Text style={styles.submitButtonText}>Ajouter à ma collection</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <View style={{ height: 120 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  backButton: { width: 44, height: 44, justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  modeContainer: { flex: 1, padding: 20 },
  modeTitle: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  modeSubtitle: { fontSize: 15, marginBottom: 32 },
  modeCard: { flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 20, marginBottom: 14 },
  modeIcon: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  modeInfo: { flex: 1, marginLeft: 16 },
  modeCardTitle: { fontSize: 17, fontWeight: '700' },
  modeCardDesc: { fontSize: 13, marginTop: 4 },
  comingSoon: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  comingSoonText: { fontSize: 12, fontWeight: '700' },
  formContainer: { flex: 1, padding: 16 },
  section: { marginBottom: 28 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 14 },
  imagesScroll: { flexDirection: 'row' },
  imageContainer: { marginRight: 12, position: 'relative' },
  imagePreview: { width: 100, height: 100, borderRadius: 16 },
  removeImageButton: { position: 'absolute', top: -6, right: -6, width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  addImageButton: { width: 100, height: 100, borderRadius: 16, borderWidth: 2, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  addImageText: { fontSize: 12, marginTop: 6 },
  input: { paddingHorizontal: 18, paddingVertical: 16, borderRadius: 16, fontSize: 16 },
  textArea: { paddingHorizontal: 18, paddingVertical: 16, borderRadius: 16, fontSize: 16, minHeight: 120, textAlignVertical: 'top' },
  categoryChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 14, marginRight: 10, gap: 8 },
  categoryChipText: { fontSize: 14, fontWeight: '600' },
  priceRow: { flexDirection: 'row', gap: 14 },
  priceInput: { flex: 1 },
  priceLabel: { fontSize: 13, marginBottom: 10 },
  inputWithUnit: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, borderRadius: 16 },
  priceInputField: { flex: 1, paddingVertical: 16, fontSize: 18, fontWeight: '700' },
  unitText: { fontSize: 18, fontWeight: '700' },
  conditionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  conditionChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14, borderWidth: 1.5, gap: 8 },
  conditionChipText: { fontSize: 14, fontWeight: '600' },
  submitButton: { borderRadius: 16, overflow: 'hidden', marginTop: 8 },
  submitGradient: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 18, gap: 10 },
  submitButtonText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
});
