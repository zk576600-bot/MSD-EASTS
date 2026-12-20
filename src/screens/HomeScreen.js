import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import BrandLogo from '../components/BrandLogo';
import MenuItemCard from '../components/MenuItemCard';
import MountainHeroBanner from '../components/MountainHeroBanner';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useMenu } from '../context/MenuContext';
import { useTheme } from '../context/ThemeContext';
import useDebounce from '../hooks/useDebounce';
import { showAlert } from '../utils/alert';
import { money } from '../utils/pricing';

const HOME_CATEGORIES = ['All Food', 'Chicken', 'Beef', 'Rice & Biryani'];

export default function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { items, loading, error, refreshMenu } = useMenu();
  const { state: cartState, dispatch: cartDispatch, itemCount } = useCart();
  const insets = useSafeAreaInsets();

  const [selectedCategory, setSelectedCategory] = useState('All Food');
  const [searchText, setSearchText] = useState('');
  const [favourites, setFavourites] = useState([]);
  const [hasUnreadNotif, setHasUnreadNotif] = useState(true);
  const [bannerMsg, setBannerMsg] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const scrollRef = useRef(null);
  const dishesY = useRef(360);
  const query = useDebounce(searchText, 300);

  const visibleDishes = useMemo(() => {
    let list = items;
    if (selectedCategory !== 'All Food') {
      list = list.filter(
        (i) =>
          i.category === selectedCategory ||
          (Array.isArray(i.extraCategories) && i.extraCategories.includes(selectedCategory))
      );
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (i) => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q)
      );
    }
    return list;
  }, [items, selectedCategory, query]);

  const rows = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < visibleDishes.length; i += 2) {
      pairs.push(visibleDishes.slice(i, i + 2));
    }
    return pairs;
  }, [visibleDishes]);

  const cartSubtotal = useMemo(
    () => cartState.items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [cartState.items]
  );

  const handleAdd = useCallback((item) => cartDispatch({ type: 'ADD_ITEM', item }), [cartDispatch]);

  const handleFavourite = useCallback((id) => {
    setFavourites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const handleOrderNow = () => {
    scrollRef.current?.scrollTo({ y: dishesY.current, animated: true });
  };

  const handleNotifications = () => {
    setHasUnreadNotif(false);
    const msg = 'Free express delivery is active on orders above Rs. 1,500.';
    setBannerMsg(msg);
    showAlert('MSD EATS', msg);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshMenu();
    setRefreshing(false);
  };

  const openCart = () => navigation.navigate('CartScreen');
  const openReserve = () => navigation.navigate('ReserveScreen');

  return (
    <View style={[s.root, { backgroundColor: colors.background }]}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        contentContainerStyle={[
          s.scrollContent,
          {
            paddingTop: Math.max(insets.top, 10) + 6,
            paddingBottom: itemCount > 0 ? 96 : 24,
          },
        ]}
      >
        {/* 1. Header: Logo, MSD EATS brand name, Cart shortcut & Notification bell */}
        <View style={s.header}>
          <View style={s.brandRow}>
            <BrandLogo size={42} />
            <View>
              <Text style={[s.brandName, { color: colors.primaryLight }]}>MSD EATS</Text>
              <Text style={[s.brandSub, { color: colors.subtext }]}>Authentic Pashtun Kitchen</Text>
            </View>
          </View>
          <View style={s.headerIcons}>
            {user?.role !== 'manager' && (
              <Pressable
                onPress={openCart}
                accessibilityLabel="Open cart"
                style={[s.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Ionicons name="bag-handle-outline" size={19} color={colors.primaryLight} />
                {itemCount > 0 && (
                  <View style={[s.badgeCount, { backgroundColor: colors.primary }]}>
                    <Text style={[s.badgeCountText, { color: colors.onPrimary }]}>{itemCount}</Text>
                  </View>
                )}
              </Pressable>
            )}
            <Pressable
              onPress={handleNotifications}
              accessibilityLabel="Notifications"
              style={[s.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Ionicons name="notifications-outline" size={20} color={colors.primaryLight} />
              {hasUnreadNotif && <View style={[s.notifDot, { backgroundColor: colors.primary }]} />}
            </Pressable>
          </View>
        </View>

        {!!bannerMsg && (
          <Pressable
            onPress={() => setBannerMsg('')}
            style={[s.notifBanner, { backgroundColor: colors.card, borderColor: colors.borderStrong }]}
          >
            <Ionicons name="sparkles" size={15} color={colors.primaryLight} />
            <Text style={[s.notifText, { color: colors.text }]} numberOfLines={2}>
              {bannerMsg}
            </Text>
            <Ionicons name="close" size={15} color={colors.subtext} />
          </Pressable>
        )}

        {/* 2. Modern Rounded Search Bar */}
        <View style={[s.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.primary} />
          <TextInput
            style={[s.searchInput, { color: colors.text }]}
            placeholder="Search dishes, karahi, biryani..."
            placeholderTextColor={colors.subtext}
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <Pressable onPress={() => setSearchText('')} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={18} color={colors.subtext} />
            </Pressable>
          )}
        </View>

        {/* 3, 4, 5. Large Premium Mountain Hero Banner (no quote) + Golden Order Now CTA */}
        <MountainHeroBanner onOrderNow={handleOrderNow} />

        {/* 6. Food Categories: All Food, Chicken, Beef, Rice & Biryani */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.categoriesRow}
        >
          {HOME_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  s.catChip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primaryLight : colors.border,
                  },
                ]}
              >
                <Text style={[s.catText, { color: active ? colors.onPrimary : colors.text }]}>{cat}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* 7. Popular Dishes Section */}
        <View
          onLayout={(e) => {
            dishesY.current = e.nativeEvent.layout.y;
          }}
          style={s.sectionHead}
        >
          <Text style={[s.sectionTitle, { color: colors.text }]}>Popular Dishes</Text>
          <Pressable onPress={() => navigation.navigate('MenuTab')}>
            <Text style={[s.seeAll, { color: colors.primaryLight }]}>Full Menu →</Text>
          </Pressable>
        </View>

        {loading && items.length === 0 ? (
          <View style={[s.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ color: colors.subtext, marginTop: 10 }}>Loading dishes from server…</Text>
          </View>
        ) : error && items.length === 0 ? (
          <View style={[s.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={{ color: colors.danger, marginBottom: 10, textAlign: 'center' }}>{error}</Text>
            <Pressable onPress={refreshMenu} style={[s.retryBtn, { backgroundColor: colors.primary }]}>
              <Text style={{ color: colors.onPrimary, fontWeight: '800' }}>Retry</Text>
            </Pressable>
          </View>
        ) : rows.length === 0 ? (
          <View style={[s.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="restaurant-outline" size={32} color={colors.primary} />
            <Text style={{ color: colors.subtext, marginTop: 8, textAlign: 'center' }}>
              No dishes match “{query}” in {selectedCategory}.
            </Text>
          </View>
        ) : (
          <View style={s.gridWrap}>
            {rows.map((pair, idx) => (
              <View key={idx} style={s.gridRow}>
                {pair.map((dish) => (
                  <MenuItemCard
                    key={dish.id || dish._id}
                    item={dish}
                    variant="grid"
                    isFavourite={favourites.includes(dish.id || dish._id)}
                    onAdd={handleAdd}
                    onToggleFavourite={handleFavourite}
                    canOrder={user?.role !== 'manager'}
                  />
                ))}
                {pair.length === 1 && <View style={{ flex: 1 }} />}
              </View>
            ))}
          </View>
        )}

        {/* 8. Delivery Promotion Banner */}
        <View style={[s.promoCard, { backgroundColor: colors.card, borderColor: colors.borderStrong }]}>
          <View style={[s.promoIconWrap, { backgroundColor: colors.chip, borderColor: colors.border }]}>
            <Ionicons name="bicycle-outline" size={22} color={colors.primaryLight} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.promoTitle, { color: colors.text }]}>
              Fast & Free Delivery on Orders Above{' '}
              <Text style={{ color: colors.primaryLight }}>Rs. 1,500</Text>
            </Text>
            <Text style={[s.promoSub, { color: colors.subtext }]}>
              Hot from our karahi kitchen straight to your door · Dine-in reservations also open
            </Text>
          </View>
          {user?.role !== 'manager' && (
            <Pressable
              onPress={openReserve}
              style={[s.reserveMini, { borderColor: colors.borderStrong, backgroundColor: colors.surface }]}
            >
              <Text style={[s.reserveMiniText, { color: colors.primaryLight }]}>Book Table</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      {itemCount > 0 && user?.role !== 'manager' && (
        <Pressable onPress={openCart} style={[s.floatingCart, { backgroundColor: colors.primary }]}>
          <View style={s.floatingLeft}>
            <View style={[s.floatingBadge, { backgroundColor: colors.onPrimary }]}>
              <Text style={{ color: colors.primaryLight, fontWeight: '800', fontSize: 12 }}>
                {itemCount}
              </Text>
            </View>
            <Text style={[s.floatingLabel, { color: colors.onPrimary }]}>View Cart & Checkout</Text>
          </View>
          <Text style={[s.floatingPrice, { color: colors.onPrimary }]}>{money(cartSubtotal)}</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { paddingHorizontal: 14, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandName: { fontSize: 20, fontWeight: '800', letterSpacing: 1.5 },
  brandSub: { fontSize: 11, letterSpacing: 0.4 },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifDot: { position: 'absolute', top: 9, right: 9, width: 7, height: 7, borderRadius: 4 },
  badgeCount: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeCountText: { fontSize: 10, fontWeight: '800' },
  notifBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  notifText: { flex: 1, fontSize: 12.5, fontWeight: '500' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 26,
    borderWidth: 1,
    height: 46,
  },
  searchInput: { flex: 1, fontSize: 14.5, paddingVertical: 6 },
  categoriesRow: { gap: 8, paddingVertical: 2 },
  catChip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, borderWidth: 1 },
  catText: { fontSize: 13, fontWeight: '700' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '800', letterSpacing: 0.3 },
  seeAll: { fontSize: 13, fontWeight: '700' },
  gridWrap: { gap: 12 },
  gridRow: { flexDirection: 'row', gap: 12 },
  emptyBox: { padding: 28, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  retryBtn: { paddingHorizontal: 22, paddingVertical: 10, borderRadius: 14 },
  promoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 2,
  },
  promoIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoTitle: { fontSize: 13, fontWeight: '700' },
  promoSub: { fontSize: 11, marginTop: 2 },
  reserveMini: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10, borderWidth: 1 },
  reserveMiniText: { fontSize: 11, fontWeight: '700' },
  floatingCart: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 6,
  },
  floatingLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  floatingBadge: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  floatingLabel: { fontSize: 14.5, fontWeight: '800' },
  floatingPrice: { fontSize: 14.5, fontWeight: '800' },
});
