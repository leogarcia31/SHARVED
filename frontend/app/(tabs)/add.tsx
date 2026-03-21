import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Image, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuth } from '../../src/context/AuthContext';
import { api } from '../../src/services/api';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

interface Category {
  id: string;
  name: string;
  icon: string;
}

const CONDITIONS = [
  { id: 'mint', label: 'Neuf', color: '#22C55E' },
  { id: 'excellent', label: 'Excellent', color: '#3B82F6' },
  { id: 'good', label: 'Bon', color: '#F59E0B' },
  { id: 'fair', label: 'Correct', color: '#F97316' },
  { id: 'poor', label: 'Usé', color: '#EF4444' },
];

export default function AddScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [addMode, setAddMode] = useState<'manual' | 'scan' | null>(null);
  
  // Form state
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

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setName('');
    setCategory('');
    setDescription('');
    setPurchasePrice('');
    setCurrentValue('');
    setCondition('good');
    setTags('');
    setImages([]);
    setAddMode(null);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Erreur', 'Le nom est requis');
      return;
    }
    if (!category) {
      Alert.alert('Erreur', 'La catégorie est requise');
      return;
    }

    setLoading(true);
    try {
      const itemData = {
        name: name.trim(),
        category,
        description: description.trim(),
        purchase_price: parseFloat(purchasePrice) || 0,
        current_value: parseFloat(currentValue) || 0,
        condition,
        tags: tags.split(',').map(t => t.trim()).filter(t => t),
        images,
      };

      await api.post('/items', itemData);
      Alert.alert('Succès', 'Objet ajouté à votre collection !', [
        { text: 'OK', onPress: () => {
          resetForm();
          router.push('/(tabs)/collection');
        }}
      ]);
    } catch (error) {
      console.error('Error creating item:', error);
      Alert.alert('Erreur', 'Impossible d\'ajouter l\'objet');
    } finally {
      setLoading(false);
    }
  };

  if (!addMode) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Ajouter</Text>
        </View>

        <View style={styles.modeContainer}>
          <Text style={[styles.modeTitle, { color: colors.text }]}>
            Comment voulez-vous ajouter votre objet ?
          </Text>

          <TouchableOpacity
            style={[styles.modeCard, { backgroundColor: colors.card }]}
            onPress={() => setAddMode('manual')}
          >
            <View style={[styles.modeIconContainer, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="create-outline" size={32} color={colors.primary} />
            </View>
            <View style={styles.modeInfo}>
              <Text style={[styles.modeCardTitle, { color: colors.text }]}>Ajout manuel</Text>
              <Text style={[styles.modeCardDesc, { color: colors.textSecondary }]}>
                Remplissez les informations vous-même
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeCard, { backgroundColor: colors.card }]}
            onPress={() => {
              Alert.alert('Bientôt disponible', 'Le scan IA sera disponible dans une prochaine mise à jour !');
            }}
          >
            <View style={[styles.modeIconContainer, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="scan-outline" size={32} color={colors.primary} />
            </View>
            <View style={styles.modeInfo}>
              <Text style={[styles.modeCardTitle, { color: colors.text }]}>Scan IA</Text>
              <Text style={[styles.modeCardDesc, { color: colors.textSecondary }]}>
                Prenez une photo et laissez l'IA identifier
              </Text>
            </View>
            <View style={[styles.comingSoonBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.comingSoonText}>Bientôt</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeCard, { backgroundColor: colors.card }]}
            onPress={() => {
              Alert.alert('Bientôt disponible', 'Le scan code-barres sera disponible dans une prochaine mise à jour !');
            }}
          >
            <View style={[styles.modeIconContainer, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="barcode-outline" size={32} color={colors.primary} />
            </View>
            <View style={styles.modeInfo}>
              <Text style={[styles.modeCardTitle, { color: colors.text }]}>Scan code-barres</Text>
              <Text style={[styles.modeCardDesc, { color: colors.textSecondary }]}>
                Scannez le code EAN pour auto-remplir
              </Text>
            </View>
            <View style={[styles.comingSoonBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.comingSoonText}>Bientôt</Text>
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={resetForm}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Nouvel objet</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
          {/* Images */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Photos</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesScroll}>
              {images.map((img, index) => (
                <View key={index} style={styles.imageContainer}>
                  <Image source={{ uri: img }} style={styles.imagePreview} />
                  <TouchableOpacity
                    style={styles.removeImageButton}
                    onPress={() => removeImage(index)}
                  >
                    <Ionicons name="close-circle" size={24} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity
                style={[styles.addImageButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={pickImage}
              >
                <Ionicons name="image-outline" size={28} color={colors.textSecondary} />
                <Text style={[styles.addImageText, { color: colors.textSecondary }]}>Galerie</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addImageButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={takePhoto}
              >
                <Ionicons name="camera-outline" size={28} color={colors.textSecondary} />
                <Text style={[styles.addImageText, { color: colors.textSecondary }]}>Photo</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Name */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Nom *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="Ex: Carte Pokémon Dracaufeu"
              placeholderTextColor={colors.textSecondary}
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
                  style={[
                    styles.categoryChip,
                    { backgroundColor: category === cat.id ? colors.primary : colors.card }
                  ]}
                  onPress={() => setCategory(cat.id)}
                >
                  <Ionicons
                    name={cat.icon as any}
                    size={18}
                    color={category === cat.id ? '#FFF' : colors.text}
                  />
                  <Text style={[
                    styles.categoryChipText,
                    { color: category === cat.id ? '#FFF' : colors.text }
                  ]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="Décrivez votre objet..."
              placeholderTextColor={colors.textSecondary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Prices */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Valeurs</Text>
            <View style={styles.priceRow}>
              <View style={styles.priceInput}>
                <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Prix d'achat</Text>
                <View style={[styles.inputWithUnit, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.priceInputField, { color: colors.text }]}
                    placeholder="0"
                    placeholderTextColor={colors.textSecondary}
                    value={purchasePrice}
                    onChangeText={setPurchasePrice}
                    keyboardType="decimal-pad"
                  />
                  <Text style={[styles.unitText, { color: colors.textSecondary }]}>€</Text>
                </View>
              </View>
              <View style={styles.priceInput}>
                <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Valeur actuelle</Text>
                <View style={[styles.inputWithUnit, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.priceInputField, { color: colors.text }]}
                    placeholder="0"
                    placeholderTextColor={colors.textSecondary}
                    value={currentValue}
                    onChangeText={setCurrentValue}
                    keyboardType="decimal-pad"
                  />
                  <Text style={[styles.unitText, { color: colors.textSecondary }]}>€</Text>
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
                  style={[
                    styles.conditionChip,
                    {
                      backgroundColor: condition === cond.id ? cond.color : colors.card,
                      borderColor: cond.color,
                    }
                  ]}
                  onPress={() => setCondition(cond.id)}
                >
                  <Text style={[
                    styles.conditionChipText,
                    { color: condition === cond.id ? '#FFF' : cond.color }
                  ]}>
                    {cond.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Tags */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Tags</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="Séparés par des virgules (ex: rare, vintage, collector)"
              placeholderTextColor={colors.textSecondary}
              value={tags}
              onChangeText={setTags}
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, { backgroundColor: colors.primary }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Ionicons name="add-circle" size={24} color="#FFF" />
                <Text style={styles.submitButtonText}>Ajouter à ma collection</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    fontSize: 20,
    fontWeight: '700',
  },
  modeContainer: {
    flex: 1,
    padding: 20,
  },
  modeTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 24,
    textAlign: 'center',
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  modeIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeInfo: {
    flex: 1,
    marginLeft: 16,
  },
  modeCardTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  modeCardDesc: {
    fontSize: 13,
    marginTop: 4,
  },
  comingSoonBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  comingSoonText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
  },
  formContainer: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  imagesScroll: {
    flexDirection: 'row',
  },
  imageContainer: {
    marginRight: 12,
    position: 'relative',
  },
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 12,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFF',
    borderRadius: 12,
  },
  addImageButton: {
    width: 100,
    height: 100,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  addImageText: {
    fontSize: 12,
    marginTop: 4,
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
  },
  textArea: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    gap: 8,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  priceRow: {
    flexDirection: 'row',
    gap: 12,
  },
  priceInput: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 13,
    marginBottom: 8,
  },
  inputWithUnit: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  priceInputField: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
  },
  unitText: {
    fontSize: 16,
    fontWeight: '600',
  },
  conditionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  conditionChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  conditionChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  submitButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '600',
  },
});
