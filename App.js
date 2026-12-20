import React from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { CartProvider } from './src/context/CartContext';
import { MenuProvider, useMenu } from './src/context/MenuContext';
import { OrdersProvider, useOrders } from './src/context/OrdersContext';
import { ReservationsProvider, useReservations } from './src/context/ReservationsContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';

// Shows a loading screen until every AsyncStorage load has finished, so the UI never flashes empty data.
function Gate() {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const ready = [useAuth().ready, useMenu().ready, useOrders().ready, useReservations().ready].every(Boolean);
  const isWideWeb = Platform.OS === 'web' && width > 500;

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.subtext, marginTop: 10 }}>Loading MSD EATS…</Text>
      </View>
    );
  }

  return (
    <View style={[s.outer, { backgroundColor: isWideWeb ? '#050507' : colors.background }]}>
      <View
        style={[
          s.shell,
          { backgroundColor: colors.background },
          isWideWeb && { maxWidth: 430, borderColor: colors.border, borderWidth: 1, borderRadius: 24, overflow: 'hidden', marginVertical: 12 },
        ]}
      >
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <AppNavigator />
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <MenuProvider>
            <OrdersProvider>
              <ReservationsProvider>
                <CartProvider>
                  <Gate />
                </CartProvider>
              </ReservationsProvider>
            </OrdersProvider>
          </MenuProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  outer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  shell: { flex: 1, width: '100%' },
});
