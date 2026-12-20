import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function ProfileScreen({ navigation }) {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const onLogout = () => {
    // Reset the root stack so Back can never return to a logged-in screen, then clear the user.
    navigation.getParent()?.getParent()?.reset({ index: 0, routes: [{ name: 'Login' }] });
    logout();
  };
  const Row = ({ label, value }) => (
    <View style={[s.row, { borderColor: colors.border }]}>
      <Text style={{ color: colors.subtext }}>{label}</Text><Text style={{ color: colors.text, fontWeight: '600' }}>{value}</Text>
    </View>
  );
  return (
    <View style={[s.wrap, { backgroundColor: colors.background }]}>
      <View style={s.head}>
        <BrandLogo size={74} />
        <Text style={[s.brand, { color: colors.primaryLight }]}>MSD EATS</Text>
      </View>
      <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Row label="Name" value={user?.fullName} /><Row label="Email" value={user?.email} />
        <Row label="Role" value={user?.role === 'manager' ? 'Manager' : 'Customer'} />
        <View style={[s.row, { borderBottomWidth: 0 }]}>
          <Text style={{ color: colors.text }}>Dark black & gold mode</Text><Switch value={isDark} onValueChange={toggleTheme} />
        </View>
      </View>
      {user?.role !== 'manager' && (
        <Pressable onPress={() => navigation.navigate('ReserveScreen')} style={[s.reserveBtn, { backgroundColor: colors.card, borderColor: colors.borderStrong }]}>
          <Text style={{ color: colors.primaryLight, fontWeight: '700' }}>Reserve a Table</Text>
        </Pressable>
      )}
      <Pressable onPress={onLogout} style={[s.btn, { backgroundColor: colors.danger }]}><Text style={{ color: '#fff', fontWeight: '700' }}>Log Out</Text></Pressable>
    </View>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, padding: 16, gap: 16 },
  head: { alignItems: 'center', gap: 8, marginTop: 8 },
  brand: { fontSize: 18, fontWeight: '800', letterSpacing: 2.5 },
  card: { borderRadius: 14, paddingHorizontal: 16, borderWidth: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  reserveBtn: { padding: 14, borderRadius: 12, alignItems: 'center', borderWidth: 1 },
  btn: { padding: 14, borderRadius: 12, alignItems: 'center' },
});
