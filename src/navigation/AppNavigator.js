import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import CartScreen from '../screens/CartScreen';
import DashboardScreen from '../screens/DashboardScreen';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import MenuScreen from '../screens/MenuScreen';
import OrderSummaryScreen from '../screens/OrderSummaryScreen';
import OrderTrackingScreen from '../screens/OrderTrackingScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ReservationScreen from '../screens/ReservationScreen';

const Root = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

// Each tab hosts its own stack (nested navigation) so headers and back buttons work per tab.
function makeStack(screens) {
  const Stack = createNativeStackNavigator();
  return function StackNav() {
    const { colors } = useTheme();
    return (
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.primaryLight,
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {screens.map(([name, component, title, opts]) => (
          <Stack.Screen key={name} name={name} component={component} options={{ title, ...(opts || {}) }} />
        ))}
      </Stack.Navigator>
    );
  };
}

const HomeStack = makeStack([
  ['HomeMain', HomeScreen, 'MSD EATS', { headerShown: false }],
  ['CartScreen', CartScreen, 'Your Cart'],
  ['OrderSummary', OrderSummaryScreen, 'Order Summary'],
  ['ReserveScreen', ReservationScreen, 'Reserve a Table'],
]);

const MenuStack = makeStack([
  ['MenuMain', MenuScreen, 'MSD EATS Menu'],
  ['CartScreen', CartScreen, 'Your Cart'],
  ['OrderSummary', OrderSummaryScreen, 'Order Summary'],
  ['ReserveScreen', ReservationScreen, 'Reserve a Table'],
]);

const OrdersStack = makeStack([
  ['OrderTracking', OrderTrackingScreen, 'Orders'],
  ['CartScreen', CartScreen, 'Your Cart'],
  ['OrderSummary', OrderSummaryScreen, 'Order Summary'],
]);

const DashStack = makeStack([['DashboardMain', DashboardScreen, 'Manager Dashboard']]);

const ProfileStack = makeStack([
  ['ProfileMain', ProfileScreen, 'Profile'],
  ['ReserveScreen', ReservationScreen, 'Reserve a Table'],
]);

function MainTabs() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { itemCount } = useCart();
  const icon = (activeName, inactiveName) => ({ focused, color, size }) => (
    <Ionicons name={focused ? activeName : inactiveName} size={size} color={color} />
  );
  const isManager = user?.role === 'manager';

  return (
    <Tabs.Navigator
      initialRouteName={isManager ? 'DashboardTab' : 'HomeTab'}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryLight,
        tabBarInactiveTintColor: colors.subtext,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11.5, fontWeight: '700' },
      }}
    >
      {isManager && (
        <Tabs.Screen
          name="DashboardTab"
          component={DashStack}
          options={{ title: 'Dashboard', tabBarIcon: icon('speedometer', 'speedometer-outline') }}
        />
      )}
      <Tabs.Screen
        name="HomeTab"
        component={HomeStack}
        options={{ title: 'Home', tabBarIcon: icon('home', 'home-outline') }}
      />
      <Tabs.Screen
        name="MenuTab"
        component={MenuStack}
        options={{
          title: 'Menu',
          tabBarIcon: icon('restaurant', 'restaurant-outline'),
          tabBarBadge: !isManager && itemCount > 0 ? itemCount : undefined,
        }}
      />
      {!isManager && (
        <Tabs.Screen
          name="OrdersTab"
          component={OrdersStack}
          options={{ title: 'Orders', tabBarIcon: icon('receipt', 'receipt-outline') }}
        />
      )}
      <Tabs.Screen
        name="ProfileTab"
        component={ProfileStack}
        options={{ title: 'Profile', tabBarIcon: icon('person', 'person-outline') }}
      />
    </Tabs.Navigator>
  );
}

export default function AppNavigator() {
  const { isDark, colors } = useTheme();
  const { user } = useAuth();
  const base = isDark ? DarkTheme : DefaultTheme;
  return (
    <NavigationContainer
      theme={{
        ...base,
        colors: {
          ...base.colors,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          primary: colors.primary,
          border: colors.border,
        },
      }}
    >
      <Root.Navigator initialRouteName={user ? 'Main' : 'Login'} screenOptions={{ headerShown: false }}>
        <Root.Screen name="Login" component={LoginScreen} />
        <Root.Screen name="Main" component={MainTabs} />
      </Root.Navigator>
    </NavigationContainer>
  );
}
