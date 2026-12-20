import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import MenuItemCard from '../components/MenuItemCard';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useMenu } from '../context/MenuContext';
import { useTheme } from '../context/ThemeContext';
import useApi from '../hooks/useApi';
import useDebounce from '../hooks/useDebounce';
import { MENU_CATEGORIES } from '../utils/constants';
import { money } from '../utils/pricing';

const SORTS = [
  { key: 'none', label: 'Default' },
  { key: 'low', label: 'Price ↑' },
  { key: 'high', label: 'Price ↓' },
  { key: 'az', label: 'Name A-Z' },
];

export default function MenuScreen({ navigation }) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { items: sharedItems } = useMenu();
  const { state: cartState, dispatch, itemCount } = useCart();

  // useApi fetches live menu from GET /api/menu (with loading, error, and refetch)
  const { data: apiItems, loading: isLoading, error, refetch } = useApi('/api/menu', {
    immediate: true,
    initialData: [],
  });

  // useRef: render counter (changing ref.current does not re-render).
  const renderCount = useRef(0);
  renderCount.current += 1;

  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All Food');
  const [sortKey, setSortKey] = useState('none');
  const [searchText, setSearchText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [recent, setRecent] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [showTop, setShowTop] = useState(false);

  const inputRef = useRef(null);
  const listRef = useRef(null);
  const prevQueryRef = useRef('');

  const menuItems = useMemo(() => {
    if (Array.isArray(sharedItems) && sharedItems.length > 0) return sharedItems;
    return Array.isArray(apiItems) ? apiItems : [];
  }, [sharedItems, apiItems]);

  const query = useDebounce(searchText, 400);

  const visibleItems = useMemo(() => {
    let list = menuItems;
    if (selectedCategory !== 'All Food') {
      list = list.filter(
        (i) =>
          i.category === selectedCategory ||
          (Array.isArray(i.extraCategories) && i.extraCategories.includes(selectedCategory))
      );
    }
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((i) => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q));
    const sorted = [...list];
    if (sortKey === 'low') sorted.sort((a, b) => a.price - b.price);
    else if (sortKey === 'high') sorted.sort((a, b) => b.price - a.price);
    else if (sortKey === 'az') sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [menuItems, selectedCategory, query, sortKey]);

  const cartSubtotal = useMemo(
    () => cartState.items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [cartState.items]
  );

  useEffect(() => {
    navigation.setOptions({ title: `MSD EATS Menu (${visibleItems.length})` });
  }, [navigation, visibleItems.length]);

  useEffect(() => {
    const q = query.trim();
    if (q && q !== prevQueryRef.current) {
      prevQueryRef.current = q;
      setRecent((r) => [q, ...r.filter((x) => x !== q)].slice(0, 5));
    }
  }, [query]);

  const handleAdd = useCallback((item) => dispatch({ type: 'ADD_ITEM', item }), [dispatch]);
  const handleFavourite = useCallback(
    (id) => setFavourites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    []
  );
  const keyExtractor = useCallback((i) => String(i.id || i._id), []);
  const renderItem = useCallback(
    ({ item }) => (
      <MenuItemCard
        item={item}
        variant="list"
        isFavourite={favourites.includes(item.id || item._id)}
        onAdd={handleAdd}
        onToggleFavourite={handleFavourite}
        canOrder={user?.role !== 'manager'}
      />
    ),
    [favourites, handleAdd, handleFavourite, user]
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const onScroll = (e) => {
    const past = e.nativeEvent.contentOffset.y > 300;
    setShowTop((p) => (p === past ? p : past));
  };

  const Chip = ({ label, active, onPress }) => (
    <Pressable
      onPress={onPress}
      style={[
        s.chip,
        {
          backgroundColor: active ? colors.primary : colors.card,
          borderColor: active ? colors.primaryLight : colors.border,
        },
      ]}
    >
      <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: '700', fontSize: 13 }}>
        {label}
      </Text>
    </Pressable>
  );

  if (isLoading && menuItems.length === 0) {
    return (
      <View style={[s.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.subtext, marginTop: 8 }}>Loading MSD EATS menu…</Text>
      </View>
    );
  }
  if (error && menuItems.length === 0) {
    return (
      <View style={[s.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.danger, marginBottom: 12 }}>{error}</Text>
        <Pressable onPress={refetch} style={[s.retry, { backgroundColor: colors.primary }]}>
          <Text style={{ color: colors.onPrimary, fontWeight: '700' }}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[s.search, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Pressable onPress={() => inputRef.current?.focus()}>
          <Ionicons name="search" size={18} color={colors.primary} />
        </Pressable>
        <TextInput
          ref={inputRef}
          style={[s.input, { color: colors.text }]}
          placeholder="Search dishes, karahi, biryani..."
          placeholderTextColor={colors.subtext}
          value={searchText}
          onChangeText={setSearchText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        {searchText.length > 0 && (
          <Pressable
            onPress={() => {
              setSearchText('');
              inputRef.current?.focus();
            }}
          >
            <Ionicons name="close-circle" size={18} color={colors.subtext} />
          </Pressable>
        )}
      </View>
      {isFocused && searchText === '' && recent.length > 0 && (
        <View style={s.rowWrap}>
          {recent.map((r) => (
            <Chip key={r} label={`🕘 ${r}`} onPress={() => setSearchText(r)} />
          ))}
        </View>
      )}
      <View>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={['All Food', ...MENU_CATEGORIES.map((c) => c.name)]}
          keyExtractor={(c) => c}
          contentContainerStyle={s.chips}
          renderItem={({ item: c }) => <Chip label={c} active={selectedCategory === c} onPress={() => setSelectedCategory(c)} />}
        />
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={SORTS}
          keyExtractor={(x) => x.key}
          contentContainerStyle={s.chips}
          renderItem={({ item: x }) => <Chip label={x.label} active={sortKey === x.key} onPress={() => setSortKey(x.key)} />}
        />
      </View>
      <Text style={[s.debug, { color: colors.subtext }]}>Renders: {renderCount.current}</Text>
      <FlatList
        ref={listRef}
        data={visibleItems}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: itemCount > 0 ? 96 : 40 }}
        ListEmptyComponent={
          <View style={s.center}>
            <Ionicons name="restaurant-outline" size={38} color={colors.primary} />
            <Text style={{ color: colors.subtext, marginTop: 8, textAlign: 'center' }}>
              No dishes match “{query}”. Try another search or category.
            </Text>
          </View>
        }
      />
      {showTop && (
        <Pressable
          onPress={() => listRef.current?.scrollToOffset({ offset: 0, animated: true })}
          style={[s.top, { backgroundColor: colors.primary }]}
        >
          <Text style={{ color: colors.onPrimary, fontWeight: '700' }}>↑ Back to top</Text>
        </Pressable>
      )}
      {itemCount > 0 && user?.role !== 'manager' && (
        <Pressable
          onPress={() => navigation.navigate('CartScreen')}
          style={[s.floatingCart, { backgroundColor: colors.primary }]}
        >
          <Text style={{ color: colors.onPrimary, fontWeight: '800' }}>View Cart ({itemCount})</Text>
          <Text style={{ color: colors.onPrimary, fontWeight: '800' }}>{money(cartSubtotal)}</Text>
        </Pressable>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  retry: { paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    margin: 14,
    marginBottom: 8,
    paddingHorizontal: 14,
    borderRadius: 24,
    borderWidth: 1,
    height: 46,
  },
  input: { flex: 1, paddingVertical: 8, fontSize: 15 },
  chips: { paddingHorizontal: 14, gap: 8, paddingVertical: 4 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 14, marginBottom: 4 },
  chip: { paddingHorizontal: 15, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  debug: { fontSize: 11, textAlign: 'right', paddingHorizontal: 14, marginTop: 2 },
  top: {
    position: 'absolute',
    bottom: 74,
    alignSelf: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    elevation: 4,
  },
  floatingCart: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 6,
  },
});
