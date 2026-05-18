import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator, Alert
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import useAppStore from '../../src/store/useAppStore';
import { COLORS } from '../../src/utils/constants';
import { register } from '../../src/api/auth';

function RegisterField({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  secure,
  icon,
  showPassword,
  onTogglePassword,
}) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrapper}>
        <Ionicons name={icon} size={18} color={COLORS.textSecondary} style={styles.inputIcon} />
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textSecondary}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType || 'default'}
          autoCapitalize={keyboardType === 'email-address' ? 'none' : 'words'}
          secureTextEntry={secure && !showPassword}
        />
        {secure ? (
          <TouchableOpacity onPress={onTogglePassword} style={styles.eyeBtn}>
            <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

export default function RegisterScreen() {
  const [form, setForm] = useState({
    nom: '', prenom: '', email: '',
    password: '', password2: '', telephone: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAppStore();

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const handleRegister = async () => {
    if (!form.nom || !form.prenom || !form.email || !form.password) {
      Alert.alert('Erreur', 'Tous les champs obligatoires doivent être remplis');
      return;
    }
  
    if (form.password !== form.password2) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }
  
    if (form.password.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
  
    try {
      setLoading(true);
  
      const data = await register(form);
      const { token, user } = data;
  
      await setAuth(token, user);
      router.replace('/');
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.error || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <View style={styles.logoContainer}>
            <Ionicons name="person-add" size={36} color={COLORS.white} />
          </View>
          <Text style={styles.appName}>Créer un compte</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <RegisterField
                label="Prénom *"
                value={form.prenom}
                onChangeText={set('prenom')}
                placeholder="Jean"
                icon="person-outline"
              />
            </View>
            <View style={{ flex: 1 }}>
              <RegisterField
                label="Nom *"
                value={form.nom}
                onChangeText={set('nom')}
                placeholder="Dupont"
                icon="person-outline"
              />
            </View>
          </View>

          <RegisterField
            label="Email *"
            value={form.email}
            onChangeText={set('email')}
            placeholder="jean@example.com"
            keyboardType="email-address"
            icon="mail-outline"
          />
          <RegisterField
            label="Téléphone"
            value={form.telephone}
            onChangeText={set('telephone')}
            placeholder="06 00 00 00 00"
            keyboardType="phone-pad"
            icon="call-outline"
          />
          <RegisterField
            label="Mot de passe *"
            value={form.password}
            onChangeText={set('password')}
            placeholder="••••••••"
            secure
            icon="lock-closed-outline"
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((prev) => !prev)}
          />
          <RegisterField
            label="Confirmer le mot de passe *"
            value={form.password2}
            onChangeText={set('password2')}
            placeholder="••••••••"
            secure
            icon="lock-closed-outline"
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword((prev) => !prev)}
          />

          <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading}>
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.btnText}>Créer mon compte</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} style={styles.linkBtn}>
            <Text style={styles.linkText}>
              Déjà un compte ? <Text style={styles.linkBold}>Se connecter</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  scroll: { flexGrow: 1, padding: 24, paddingTop: 60 },
  header: { alignItems: 'center', marginBottom: 28, position: 'relative' },
  backBtn: { position: 'absolute', left: 0, top: 0, padding: 4 },
  logoContainer: {
    width: 72, height: 72, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center', marginBottom: 10,
  },
  appName: { fontSize: 22, fontWeight: '700', color: COLORS.white },
  card: {
    backgroundColor: COLORS.white, borderRadius: 24,
    padding: 24, shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15,
    shadowRadius: 24, elevation: 10,
  },
  row: { flexDirection: 'row' },
  inputGroup: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 12, paddingHorizontal: 12, backgroundColor: '#F9FAFB',
  },
  inputIcon: { marginRight: 8 },
  input: { height: 46, fontSize: 14, color: COLORS.text },
  eyeBtn: { padding: 4 },
  btn: {
    backgroundColor: COLORS.primary, borderRadius: 12,
    height: 52, justifyContent: 'center', alignItems: 'center',
    marginTop: 8, shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  btnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  linkBtn: { alignItems: 'center', marginTop: 16 },
  linkText: { fontSize: 14, color: COLORS.textSecondary },
  linkBold: { color: COLORS.primary, fontWeight: '700' },
});
