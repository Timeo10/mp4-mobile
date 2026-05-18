import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Image } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import AppHeader from '../../src/components/layout/AppHeader';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../../src/theme';
import { createSignalement } from '../../src/api/signalement';

const TYPES = [
  { label: 'Mobilier', value: 'meuble' },
  { label: 'Électroménager', value: 'electromenager' },
  { label: 'Électronique', value: 'electronique' },
  { label: 'Déchets verts', value: 'materiel_jardin' },
  { label: 'Matériaux', value: 'dechet_construction' },
  { label: 'Autre', value: 'autre' },
];

export default function NouveauSignalementScreen() {
  const [form, setForm] = useState({
    description: '', typeEncombrant: '', adresse: '', ville: 'Amiens', codePostal: '80000',
  });
  const [photo, setPhoto] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [position, setPosition] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k) => (v) => setForm(f => ({ ...f, [k]: v }));

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission refusée'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, quality: 0.7,
    });
    if (!result.canceled) setPhoto(result.assets[0]);
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission refusée'); return; }
    const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, quality: 0.7 });
    if (!result.canceled) setPhoto(result.assets[0]);
  };

  const fillWithCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission refusée', 'L’accès à la localisation est nécessaire pour placer le signalement sur la carte.');
        return;
      }

      const current = await Location.getCurrentPositionAsync({});
      const reverse = await Location.reverseGeocodeAsync({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });

      const address = reverse?.[0];
      setPosition({
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      });
      setForm((previous) => ({
        ...previous,
        adresse: [address?.streetNumber, address?.street].filter(Boolean).join(' ') || previous.adresse,
        ville: address?.city || previous.ville,
        codePostal: address?.postalCode || previous.codePostal,
      }));
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de récupérer votre position actuelle.');
    } finally {
      setLocationLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.description || !form.typeEncombrant || !form.adresse) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }
  
    try {
      setLoading(true);
  
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));

      if (position) {
        data.append('latitude', String(position.latitude));
        data.append('longitude', String(position.longitude));
      }
  
      if (photo) {
        data.append('photo', {
          uri: photo.uri,
          type: 'image/jpeg',
          name: 'photo.jpg',
        });
      }
  
      await createSignalement(data);
  
      Alert.alert('Succès', 'Votre signalement a été créé !', [
        { text: 'OK', onPress: () => router.replace('/(citoyen)/signalements') }
      ]);
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors de la création');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
        <AppHeader
          title="Nouveau signalement"
          subtitle="Ajoutez une photo, l'adresse et si possible la position GPS pour une prise en charge plus rapide."
        />

        <View style={styles.form}>
          {/* Type */}
          <Text style={styles.label}>Type d'encombrant *</Text>
          <View style={styles.typeGrid}>
            {TYPES.map((t) => (
              <TouchableOpacity
                key={t.value}
                style={[styles.typeChip, form.typeEncombrant === t.value && styles.typeChipActive]}
                onPress={() => set('typeEncombrant')(t.value)}
              >
                <Text style={[styles.typeText, form.typeEncombrant === t.value && styles.typeTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Description */}
          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Décrivez l'encombrant (type, taille, quantité...)"
            placeholderTextColor={COLORS.textSecondary}
            value={form.description}
            onChangeText={set('description')}
            multiline numberOfLines={4}
            textAlignVertical="top"
          />

          {/* Adresse */}
          <Text style={styles.label}>Adresse *</Text>
          <View style={styles.inputRow}>
            <Ionicons name="location-outline" size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { flex: 1, borderWidth: 0 }]}
              placeholder="Numéro et rue"
              placeholderTextColor={COLORS.textSecondary}
              value={form.adresse}
              onChangeText={set('adresse')}
            />
          </View>

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Ville</Text>
              <TextInput style={styles.input} value={form.ville} onChangeText={set('ville')} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Code Postal</Text>
              <TextInput style={styles.input} value={form.codePostal} onChangeText={set('codePostal')} keyboardType="number-pad" />
            </View>
          </View>

          <View style={styles.locationCard}>
            <View style={styles.locationIntro}>
              <View>
                <Text style={styles.locationTitle}>Position GPS</Text>
                <Text style={styles.locationText}>
                  Ajoutez votre localisation actuelle pour rendre la carte agent exploitable.
                </Text>
              </View>
              <TouchableOpacity style={styles.locationBtn} onPress={fillWithCurrentLocation} disabled={locationLoading}>
                {locationLoading ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <>
                    <Ionicons name="locate-outline" size={18} color={COLORS.white} />
                    <Text style={styles.locationBtnText}>Utiliser ma position</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            {position ? (
              <View style={styles.mapPreview}>
                <MapView
                  style={StyleSheet.absoluteFill}
                  initialRegion={{
                    latitude: position.latitude,
                    longitude: position.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                  }}
                  scrollEnabled={false}
                  zoomEnabled={false}
                  rotateEnabled={false}
                  pitchEnabled={false}
                >
                  <Marker coordinate={position} />
                </MapView>
              </View>
            ) : null}
          </View>

          {/* Photo */}
          <Text style={styles.label}>Photo (optionnel)</Text>
          {photo ? (
            <View style={styles.photoPreview}>
              <Image source={{ uri: photo.uri }} style={styles.previewImg} />
              <TouchableOpacity style={styles.removePhoto} onPress={() => setPhoto(null)}>
                <Ionicons name="close-circle" size={28} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.photoRow}>
              <TouchableOpacity style={styles.photoBtn} onPress={takePhoto}>
                <Ionicons name="camera-outline" size={24} color={COLORS.primary} />
                <Text style={styles.photoBtnText}>Prendre</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.photoBtn} onPress={pickImage}>
                <Ionicons name="image-outline" size={24} color={COLORS.primary} />
                <Text style={styles.photoBtnText}>Galerie</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color={COLORS.white} /> : (
              <>
                <Ionicons name="send-outline" size={20} color={COLORS.white} />
                <Text style={styles.submitText}>Envoyer le signalement</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  form: { padding: SPACING.md, gap: 4 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6, marginTop: 12 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeChip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  typeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  typeTextActive: { color: COLORS.white },
  input: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 12,
    backgroundColor: COLORS.surface, fontSize: 14, color: COLORS.text,
  },
  textarea: { height: 100, paddingTop: 12 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 12, paddingHorizontal: 12, backgroundColor: COLORS.surface,
  },
  inputIcon: { marginRight: 6 },
  locationCard: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  locationIntro: {
    gap: SPACING.md,
  },
  locationTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  locationText: {
    marginTop: 4,
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
  },
  locationBtnText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  mapPreview: {
    height: 180,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.surfaceMuted,
  },
  photoRow: { flexDirection: 'row', gap: 12 },
  photoBtn: {
    flex: 1, borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: 12,
    borderStyle: 'dashed', padding: 18, alignItems: 'center', gap: 6,
    backgroundColor: COLORS.surface,
  },
  photoBtnText: { color: COLORS.primary, fontWeight: '600', fontSize: 13 },
  photoPreview: { position: 'relative' },
  previewImg: { width: '100%', height: 180, borderRadius: 12 },
  removePhoto: { position: 'absolute', top: 8, right: 8 },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.primary, borderRadius: 14,
    height: 54, gap: 8, marginTop: 20, marginBottom: 40,
    ...SHADOWS.card,
  },
  submitText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
});
