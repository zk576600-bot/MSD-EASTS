import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { money } from '../utils/pricing';
import DishImage from './DishImage';

// React.memo: re-renders only when its props change. Handlers arrive wrapped in useCallback (stable references),
// so toggling one heart re-renders just that card.
function MenuItemCard({ item, isFavourite, onAdd, onToggleFavourite, canOrder, variant = 'list' }) {
  const { colors } = useTheme();
  console.log('render MenuItemCard:', item.name); // used for the before/after screenshots (Q8)
  const off = !item.isAvailable;

  if (variant === 'grid') {
    return (
      <View
        style={[
          s.gridCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            opacity: off ? 0.48 : 1,
          },
        ]}
      >
        <View style={s.gridImageWrap}>
          <DishImage photoKey={item.photoKey} emoji={item.image} style={s.gridImage} emojiSize={42} />
          {item.isSpecial && (
            <View style={[s.specialTag, { backgroundColor: 'rgba(11, 11, 14, 0.82)', borderColor: colors.borderStrong }]}>
              <Ionicons name="star" size={10} color={colors.primaryLight} />
              <Text style={[s.specialText, { color: colors.primaryLight }]}>{item.rating || '4.9'}</Text>
            </View>
          )}
          <Pressable
            onPress={() => onToggleFavourite(item.id)}
            accessibilityLabel="Toggle favourite"
            style={[s.heartBtn, { backgroundColor: 'rgba(11, 11, 14, 0.78)', borderColor: colors.border }]}
          >
            <Ionicons
              name={isFavourite ? 'heart' : 'heart-outline'}
              size={16}
              color={isFavourite ? '#F43F5E' : colors.primaryLight}
            />
          </Pressable>
        </View>

        <View style={s.gridBody}>
          <Text style={[s.gridName, { color: colors.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[s.gridDesc, { color: colors.subtext }]} numberOfLines={1}>
            {item.description}
          </Text>
          <View style={s.gridFooter}>
            <Text style={[s.gridPrice, { color: colors.primaryLight }]}>
              {money(item.price)}
              {off ? ' · Out' : ''}
            </Text>
            {canOrder && (
              <Pressable
                disabled={off}
                onPress={() => onAdd(item)}
                style={({ pressed }) => [
                  s.gridAddBtn,
                  {
                    backgroundColor: off ? colors.border : colors.primary,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Text style={[s.addText, { color: colors.onPrimary }]}>+ Add</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        s.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: off ? 0.48 : 1,
        },
      ]}
    >
      <View style={[s.thumbWrap, { borderColor: colors.border }]}>
        <DishImage photoKey={item.photoKey} emoji={item.image} style={s.thumb} emojiSize={34} />
      </View>
      <View style={s.body}>
        <View style={s.topLine}>
          {item.isSpecial && (
            <View style={[s.badge, { backgroundColor: colors.chip, borderColor: colors.borderStrong }]}>
              <Text style={[s.badgeText, { color: colors.primaryLight }]}>★ Chef Special</Text>
            </View>
          )}
          <Text style={[s.rating, { color: colors.primaryLight }]}>★ {item.rating || '4.8'}</Text>
        </View>
        <Text style={[s.name, { color: colors.text }]}>{item.name}</Text>
        <Text style={{ color: colors.subtext, fontSize: 12.5, lineHeight: 17 }} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={[s.price, { color: colors.primaryLight }]}>
          {money(item.price)}
          {off ? '  (Unavailable)' : ''}
        </Text>
      </View>
      <View style={s.actions}>
        <Pressable
          onPress={() => onToggleFavourite(item.id)}
          accessibilityLabel="Toggle favourite"
          style={[s.listHeart, { borderColor: colors.border, backgroundColor: colors.surface }]}
        >
          <Ionicons
            name={isFavourite ? 'heart' : 'heart-outline'}
            size={18}
            color={isFavourite ? '#F43F5E' : colors.primaryLight}
          />
        </Pressable>
        {canOrder && (
          <Pressable
            disabled={off}
            onPress={() => onAdd(item)}
            style={({ pressed }) => [
              s.add,
              {
                backgroundColor: off ? colors.border : colors.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text style={{ color: colors.onPrimary, fontWeight: '800', fontSize: 12 }}>+ Add</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  // Grid card (HomeScreen Popular Dishes)
  gridCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  gridImageWrap: {
    height: 118,
    width: '100%',
    position: 'relative',
    backgroundColor: '#111115',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  specialTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  specialText: { fontSize: 10.5, fontWeight: '700' },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridBody: {
    padding: 10,
    gap: 4,
  },
  gridName: {
    fontSize: 14,
    fontWeight: '700',
  },
  gridDesc: {
    fontSize: 11.5,
  },
  gridFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  gridPrice: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  gridAddBtn: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
  },
  addText: {
    fontSize: 12,
    fontWeight: '800',
  },

  // List card (MenuScreen)
  card: {
    flexDirection: 'row',
    padding: 12,
    marginHorizontal: 14,
    marginVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  thumbWrap: {
    width: 84,
    height: 84,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginRight: 12,
  },
  thumb: { width: '100%', height: '100%' },
  body: { flex: 1, gap: 3 },
  topLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeText: { fontSize: 10, fontWeight: '700' },
  rating: { fontSize: 11.5, fontWeight: '700' },
  name: { fontSize: 15.5, fontWeight: '700' },
  price: { marginTop: 2, fontWeight: '800', fontSize: 14 },
  actions: { alignItems: 'center', gap: 10, marginLeft: 10 },
  listHeart: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  add: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14 },
});

export default React.memo(MenuItemCard);
