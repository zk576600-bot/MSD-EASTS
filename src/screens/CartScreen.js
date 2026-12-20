import React, { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import DishImage from '../components/DishImage';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import useApi from '../hooks/useApi';
import { lookupPromo } from '../reducers/cartReducer';
import { money } from '../utils/pricing';

const PICKUPS = ['In 15 minutes', 'In 30 minutes', 'In 45 minutes', 'In 60 minutes'];

export default function CartScreen({ navigation }) {
  const { colors } = useTheme();
  const { state, dispatch } = useCart();
  const { data: tables, loading: tablesLoading } = useApi('/api/tables', { immediate: true, initialData: [] });
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [orderType, setOrderType] = useState('dine-in'); // 'dine-in' | 'takeaway'
  const [selectedTable, setSelectedTable] = useState(null);
  const [pickupTime, setPickupTime] = useState(PICKUPS[1]);

  const applyPromo = () => {
    if (!lookupPromo(promoInput)) return setPromoError('Invalid promo code');
    setPromoError('');
    dispatch({ type: 'APPLY_PROMO', code: promoInput });
    setPromoInput('');
  };

  const canReview = state.items.length > 0 && (orderType === 'takeaway' || selectedTable);
  const Chip = ({ label, active, onPress }) => (
    <Pressable
      onPress={onPress}
      style={[
        s.chip,
        {
          backgroundColor: active ? colors.primary : colors.card,
          borderColor: active ? colors.primaryLight : colors.border,
          borderWidth: 1,
        },
      ]}
    >
      <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
  const Btn = ({ label, onPress, color }) => (
    <Pressable onPress={onPress} style={[s.qty, { backgroundColor: color ?? colors.chip }]}>
      <Text style={{ color: colors.text, fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );

  if (state.items.length === 0) {
    return (
      <View style={[s.empty, { backgroundColor: colors.background }]}>
        <Text style={{ fontSize: 48 }}>🛒</Text>
        <Text style={{ color: colors.subtext, marginTop: 8 }}>Your cart is empty. Add dishes from the menu.</Text>
      </View>
    );
  }

  const footer = (
    <View style={{ gap: 12, padding: 12 }}>
      <Text style={[s.h, { color: colors.text }]}>Promo code</Text>
      {state.promoCode ? (
        <View style={s.row}>
          <Text style={{ color: colors.success, fontWeight: '700' }}>
            {state.promoCode} applied: {state.discountPercent}% off
          </Text>
          <Pressable onPress={() => dispatch({ type: 'REMOVE_PROMO' })}>
            <Text style={{ color: colors.danger }}>Remove</Text>
          </Pressable>
        </View>
      ) : (
        <View style={s.row}>
          <TextInput
            style={[s.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
            placeholder="WELCOME10 or FEAST20"
            placeholderTextColor={colors.subtext}
            autoCapitalize="characters"
            value={promoInput}
            onChangeText={(t) => {
              setPromoInput(t);
              setPromoError('');
            }}
          />
          <Pressable onPress={applyPromo} style={[s.apply, { backgroundColor: colors.primary }]}>
            <Text style={{ color: colors.onPrimary, fontWeight: '700' }}>Apply</Text>
          </Pressable>
        </View>
      )}
      {!!promoError && <Text style={{ color: colors.danger }}>{promoError}</Text>}
      <Text style={[s.h, { color: colors.text }]}>Order type</Text>
      <View style={s.rowWrap}>
        <Chip label="🍽️ Dine-in" active={orderType === 'dine-in'} onPress={() => setOrderType('dine-in')} />
        <Chip label="🥡 Takeaway" active={orderType === 'takeaway'} onPress={() => setOrderType('takeaway')} />
      </View>
      {orderType === 'dine-in' ? (
        tablesLoading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <View style={s.rowWrap}>
            {(Array.isArray(tables) ? tables : []).map((t) => {
              const tid = t.id || t._id;
              return (
                <Chip
                  key={tid}
                  label={`${t.name} (${t.seats})`}
                  active={(selectedTable?.id || selectedTable?._id) === tid}
                  onPress={() => setSelectedTable(t)}
                />
              );
            })}
          </View>
        )
      ) : (
        <View style={s.rowWrap}>
          {PICKUPS.map((p) => (
            <Chip key={p} label={p} active={pickupTime === p} onPress={() => setPickupTime(p)} />
          ))}
        </View>
      )}
      <Pressable
        disabled={!canReview}
        onPress={() =>
          navigation.navigate('OrderSummary', {
            type: orderType,
            tableId: selectedTable?.id || selectedTable?._id || null,
            tableName: selectedTable?.name || null,
            pickupTime,
          })
        }
        style={[s.cta, { backgroundColor: canReview ? colors.primary : colors.border }]}
      >
        <Text style={{ color: colors.onPrimary, fontWeight: '700', fontSize: 16 }}>
          {orderType === 'dine-in' && !selectedTable ? 'Choose a table' : 'Review Order'}
        </Text>
      </Pressable>
      <Pressable onPress={() => dispatch({ type: 'CLEAR_CART' })}>
        <Text style={{ color: colors.danger, textAlign: 'center' }}>Clear cart</Text>
      </Pressable>
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      data={state.items}
      keyExtractor={(i) => String(i.id || i._id)}
      ListFooterComponent={footer}
      renderItem={({ item }) => (
        <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={s.row}>
            <View style={{ width: 52, height: 52, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
              <DishImage photoKey={item.photoKey} emoji={item.image} style={{ width: 52, height: 52 }} emojiSize={26} />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={{ color: colors.text, fontWeight: '700' }}>{item.name}</Text>
              <Text style={{ color: colors.subtext }}>
                {money(item.price)} × {item.quantity} = {money(item.price * item.quantity)}
              </Text>
            </View>
            <Pressable onPress={() => dispatch({ type: 'REMOVE_ITEM', id: item.id })}>
              <Text style={{ fontSize: 20 }}>🗑️</Text>
            </Pressable>
          </View>
          <View style={[s.row, { marginTop: 8 }]}>
            <Btn label="−" onPress={() => dispatch({ type: 'DECREMENT', id: item.id })} />
            <Text style={{ color: colors.text, fontWeight: '700', minWidth: 24, textAlign: 'center' }}>
              {item.quantity}
            </Text>
            <Btn label="+" onPress={() => dispatch({ type: 'INCREMENT', id: item.id })} />
            <TextInput
              style={[s.input, { flex: 1, color: colors.text, borderColor: colors.border }]}
              placeholder="Special instructions (e.g. no onions)"
              placeholderTextColor={colors.subtext}
              value={item.note}
              onChangeText={(note) => dispatch({ type: 'UPDATE_NOTE', id: item.id, note })}
            />
          </View>
        </View>
      )}
    />
  );
}

const s = StyleSheet.create({
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  h: { fontWeight: '700', fontSize: 15 },
  card: { margin: 12, marginBottom: 0, padding: 12, borderRadius: 12, borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'space-between' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  qty: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  input: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, flex: 1 },
  apply: { paddingHorizontal: 16, paddingVertical: 11, borderRadius: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18 },
  cta: { padding: 14, borderRadius: 12, alignItems: 'center' },
});
