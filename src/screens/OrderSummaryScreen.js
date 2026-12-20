import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrdersContext';
import { useTheme } from '../context/ThemeContext';
import { showAlert } from '../utils/alert';
import { SERVICE_RATE, TAX_RATE, computeTotals, money } from '../utils/pricing';

export default function OrderSummaryScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { state, dispatch: cartDispatch } = useCart();
  const { placeOrder } = useOrders();
  const { type, tableId, tableName, pickupTime } = route.params;
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // useMemo: recompute only when the cart items or discount change, not on unrelated re-renders.
  const totals = useMemo(() => computeTotals(state.items, state.discountPercent), [state.items, state.discountPercent]);

  const onPlaceOrder = async () => {
    setSubmitting(true);
    setError('');
    try {
      const created = await placeOrder({
        items: state.items.map((i) => ({
          menuItemId: i.id || i._id,
          quantity: i.quantity,
          note: i.note || '',
        })),
        type,
        tableId: type === 'dine-in' ? tableId : null,
        pickupTime: type === 'takeaway' ? pickupTime : null,
        promoCode: state.promoCode,
      });
      cartDispatch({ type: 'CLEAR_CART' });
      navigation.popToTop();
      navigation.getParent().navigate('OrdersTab', {
        screen: 'OrderTracking',
        params: { orderId: created.id || created._id },
      });
    } catch (err) {
      const msg = err.message || 'Could not place order';
      setError(msg);
      showAlert('Order failed', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const Line = ({ label, value, bold, color }) => (
    <View style={s.line}>
      <Text style={{ color: color ?? colors.text, fontWeight: bold ? '800' : '400', fontSize: bold ? 18 : 15 }}>
        {label}
      </Text>
      <Text style={{ color: color ?? colors.text, fontWeight: bold ? '800' : '400', fontSize: bold ? 18 : 15 }}>
        {value}
      </Text>
    </View>
  );

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      {!!error && (
        <View style={[s.card, { backgroundColor: 'rgba(239, 68, 68, 0.14)', borderColor: colors.danger, borderWidth: 1 }]}>
          <Text style={{ color: colors.danger, fontWeight: '600' }}>{error}</Text>
        </View>
      )}
      <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
        <Text style={[s.h, { color: colors.text }]}>
          {type === 'dine-in' ? `🍽️ Dine-in · ${tableName || tableId}` : `🥡 Takeaway · ${pickupTime}`}
        </Text>
        {state.items.map((i) => (
          <View key={i.id || i._id}>
            <Line label={`${i.quantity} × ${i.name}`} value={money(i.price * i.quantity)} />
            {!!i.note && <Text style={{ color: colors.subtext, fontSize: 12 }}>Note: {i.note}</Text>}
          </View>
        ))}
      </View>
      <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
        <Line label="Subtotal" value={money(totals.subtotal)} />
        {state.discountPercent > 0 && (
          <Line label={`Promo ${state.promoCode} (−${state.discountPercent}%)`} value={`− ${money(totals.discount)}`} color={colors.success} />
        )}
        <Line label={`Service charge (${SERVICE_RATE * 100}%)`} value={money(totals.serviceCharge)} />
        <Line label={`Sales tax (${TAX_RATE * 100}%)`} value={money(totals.tax)} />
        <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 6 }} />
        <Line label="Grand total" value={money(totals.grandTotal)} bold />
      </View>
      <Pressable
        disabled={state.items.length === 0 || submitting}
        onPress={onPlaceOrder}
        style={[s.cta, { backgroundColor: colors.primary, opacity: submitting ? 0.65 : 1 }]}
      >
        {submitting ? (
          <ActivityIndicator color={colors.onPrimary} />
        ) : (
          <Text style={{ color: colors.onPrimary, fontWeight: '800', fontSize: 16 }}>Place Order</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  card: { padding: 14, borderRadius: 12, gap: 6 },
  h: { fontWeight: '800', fontSize: 16, marginBottom: 6 },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
  cta: { padding: 14, borderRadius: 12, alignItems: 'center' },
});
