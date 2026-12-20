import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import useForm from '../hooks/useForm';
import { showAlert } from '../utils/alert';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INITIAL = { fullName: '', email: '', password: '', confirmPassword: '', role: 'customer' };

export default function LoginScreen({ navigation }) {
  const { colors } = useTheme();
  const { login, register } = useAuth();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = (v) => {
    const e = {};
    if (mode === 'signup' && !v.fullName.trim()) e.fullName = 'Full name is required';
    if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address';
    if (v.password.length < 8 || !/\d/.test(v.password)) e.password = 'At least 8 characters and one digit';
    if (mode === 'signup' && v.password !== v.confirmPassword) e.confirmPassword = 'Passwords do not match';
    return e;
  };

  const { values, errors, handleChange, handleSubmit, reset } = useForm(INITIAL, validate);

  const onValid = async (v) => {
    setIsSubmitting(true);
    setServerError('');
    try {
      const email = v.email.trim().toLowerCase();
      if (mode === 'signup') {
        await register(v.fullName.trim(), email, v.password, v.role);
      } else {
        await login(email, v.password);
      }
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } catch (err) {
      const msg = err.message || 'Authentication failed';
      setServerError(msg);
      showAlert(mode === 'signup' ? 'Signup failed' : 'Login failed', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemo = (role) => {
    setMode('login');
    setServerError('');
    if (role === 'manager') {
      handleChange('email', 'manager@test.com');
      handleChange('password', 'Manager123');
    } else {
      handleChange('email', 'customer@test.com');
      handleChange('password', 'Customer1');
    }
  };

  const switchMode = () => {
    setMode(mode === 'login' ? 'signup' : 'login');
    setServerError('');
    reset();
  };

  const input = [s.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }];
  // Plain render function (NOT a component) so inputs keep focus between renders.
  const field = (name, placeholder, secure, keyboardType) => (
    <View key={name}>
      <TextInput
        style={input}
        placeholder={placeholder}
        placeholderTextColor={colors.subtext}
        value={values[name]}
        onChangeText={(t) => {
          setServerError('');
          handleChange(name, t);
        }}
        secureTextEntry={secure && !showPassword}
        autoCapitalize={name === 'fullName' ? 'words' : 'none'}
        keyboardType={keyboardType}
        editable={!isSubmitting}
      />
      {errors[name] ? <Text style={[s.err, { color: colors.danger }]}>{errors[name]}</Text> : null}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[s.wrap, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <BrandLogo size={88} />
          <Text style={[s.brand, { color: colors.primaryLight }]}>MSD EATS</Text>
        </View>
        <Text style={[s.title, { color: colors.text }]}>{mode === 'login' ? 'Welcome back' : 'Create account'}</Text>

        {!!serverError && (
          <View style={[s.errBox, { borderColor: colors.danger, backgroundColor: 'rgba(239, 68, 68, 0.12)' }]}>
            <Text style={{ color: colors.danger, fontSize: 13, fontWeight: '600' }}>{serverError}</Text>
          </View>
        )}

        {mode === 'signup' && field('fullName', 'Full name')}
        {field('email', 'Email', false, 'email-address')}
        {field('password', 'Password', true)}
        {mode === 'signup' && field('confirmPassword', 'Confirm password', true)}

        <Pressable onPress={() => setShowPassword((p) => !p)}>
          <Text style={{ color: colors.primaryLight, fontWeight: '600' }}>
            {showPassword ? 'Hide password' : 'Show password'}
          </Text>
        </Pressable>

        {mode === 'signup' && (
          <View style={s.row}>
            {['customer', 'manager'].map((r) => (
              <Pressable
                key={r}
                onPress={() => handleChange('role', r)}
                style={[
                  s.chip,
                  {
                    backgroundColor: values.role === r ? colors.primary : colors.card,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <Text style={{ color: values.role === r ? colors.onPrimary : colors.text, fontWeight: '700' }}>
                  {r === 'customer' ? 'Customer' : 'Manager'}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <Pressable
          disabled={isSubmitting}
          onPress={handleSubmit(onValid)}
          style={[s.btn, { backgroundColor: colors.primary, opacity: isSubmitting ? 0.6 : 1 }]}
        >
          {isSubmitting ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={[s.btnText, { color: colors.onPrimary }]}>{mode === 'login' ? 'Log In' : 'Sign Up'}</Text>
          )}
        </Pressable>

        <Pressable onPress={switchMode} disabled={isSubmitting}>
          <Text style={{ color: colors.subtext, textAlign: 'center', marginTop: 4 }}>
            {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
          </Text>
        </Pressable>

        {mode === 'login' && (
          <View style={[s.demoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={{ color: colors.subtext, fontSize: 12, textAlign: 'center' }}>
              Quick fill seeded accounts:
            </Text>
            <View style={s.demoRow}>
              <Pressable
                onPress={() => fillDemo('customer')}
                style={[s.demoBtn, { borderColor: colors.borderStrong, backgroundColor: colors.surface }]}
              >
                <Text style={{ color: colors.primaryLight, fontSize: 12, fontWeight: '700' }}>Demo Customer</Text>
              </Pressable>
              <Pressable
                onPress={() => fillDemo('manager')}
                style={[s.demoBtn, { borderColor: colors.borderStrong, backgroundColor: colors.surface }]}
              >
                <Text style={{ color: colors.primaryLight, fontSize: 12, fontWeight: '700' }}>Demo Manager</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  wrap: { paddingHorizontal: 24, gap: 12 },
  brand: { fontSize: 22, fontWeight: '800', letterSpacing: 3 },
  title: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  errBox: { padding: 10, borderRadius: 10, borderWidth: 1 },
  input: { borderWidth: 1, borderRadius: 12, padding: 13, fontSize: 15.5 },
  err: { fontSize: 12, marginTop: 4 },
  row: { flexDirection: 'row', gap: 10 },
  chip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20 },
  btn: { padding: 14, borderRadius: 24, alignItems: 'center', marginTop: 6 },
  btnText: { fontWeight: '800', fontSize: 16 },
  demoCard: { marginTop: 10, padding: 12, borderRadius: 14, borderWidth: 1, gap: 8 },
  demoRow: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  demoBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1 },
});
