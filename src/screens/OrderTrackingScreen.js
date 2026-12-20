import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useOrders } from '../context/OrdersContext';
import { useTheme } from '../context/ThemeContext';
import useApi from '../hooks/useApi';
import { STATUSES } from '../reducers/ordersReducer';
import { showAlert } from '../utils/alert';
import { money } from '../utils/pricing';

export default function OrderTrackingScreen({ route }) {
  const { colors } = useTheme();
  const { updateOrderStatus } = useOrders();
  const { data: apiOrders, loading, error, refetch } = useApi('/api/orders/my', {
    immediate: true,
    initialData: [],
  });

  const mine = Array.isArray(apiOrders) ? apiOrders : [];
  const [selectedId, setSelectedId] = useState(route.params?.orderId ?? null);
  useEffect(() => {
    if (route.params?.orderId) {
      setSelectedId(route.params.orderId);
      refetch();
    }
  }, [route.params?.orderId, refetch]);

  const order = mine.find((o) => (o.id || o._id) === selectedId) ?? mine[0];

  // Poll GET /api/orders/my every 10 seconds so manager updates appear automatically without restarting.
  useEffect(() => {
    const id = setInterval(() => {
      refetch();
    }, 10000);
    return () => clearInterval(id);
  }, [refetch]);

  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!order?.createdAt) return undefined;
    const startMs = new Date(order.createdAt).getTime();
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [order?.createdAt]);

  const onCancel = async () => {
    try {
      await updateOrderStatus(order.id || order._id, 'Cancelled');
      await refetch();
    } catch (err) {
      showAlert('Cannot cancel', err.message || 'Unable to cancel order');
    }
  };

  if (loading && mine.length === 0) {
    return (
      <View style={[s.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.subtext, marginTop: 8 }}>Loading your orders…</Text>
      </View>
    );
  }

  if (error && mine.length === 0) {
    return (
      <View style={[s.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.danger, marginBottom: 10 }}>{error}</Text>
        <Pressable onPress={refetch} style={[s.retry, { backgroundColor: colors.primary }]}>
          <Text style={{ color: colors.onPrimary, fontWeight: '700' }}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={[s.center, { backgroundColor: colors.background }]}>
        <Text style={{ fontSize: 48 }}>📦</Text>
        <Text style={{ color: colors.subtext, marginTop: 8 }}>No orders yet. Place one from your cart.</Text>
      </View>
    );
  }

  const cancelled = order.status === 'Cancelled';
  const step = STATUSES.indexOf(order.status);
  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const ss = String(elapsed % 60).padStart(2, '0');

  return (
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={s.row}>
          {mine.map((o) => {
            const oid = o.id || o._id;
            const active = oid === (order.id || order._id);
            return (
              <Pressable
                key={oid}
                onPress={() => setSelectedId(oid)}
                style={[
                  s.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: '700' }}>
                  {o.orderCode || oid.slice(-6)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
        <Text style={{ color: colors.primaryLight, fontWeight: '800', fontSize: 18 }}>
          {order.orderCode || order.id}
        </Text>
        <Text style={{ color: colors.subtext }}>
          {order.type === 'dine-in'
            ? `Dine-in · ${order.tableName || order.tableId}`
            : `Takeaway · ${order.pickupTime}`}
        </Text>
        <Text style={{ color: colors.text, fontSize: 32, fontWeight: '800', marginVertical: 6 }}>
          ⏱ {mm}:{ss}
        </Text>
        {cancelled ? (
          <Text style={{ color: colors.danger, fontWeight: '800' }}>❌ Order cancelled</Text>
        ) : (
          <View style={s.steps}>
            {STATUSES.map((st, i) => (
              <View key={st} style={s.stepCol}>
                <View style={[s.dot, { backgroundColor: i <= step ? colors.success : colors.border }]}>
                  <Text style={{ color: '#fff', fontSize: 11 }}>{i < step ? '✓' : i + 1}</Text>
                </View>
                <Text
                  style={{
                    color: i === step ? colors.text : colors.subtext,
                    fontSize: 11,
                    fontWeight: i === step ? '800' : '400',
                  }}
                >
                  {st}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
        {order.items.map((i, idx) => (
          <Text key={`${i.menuItem || i.id}-${idx}`} style={{ color: colors.text }}>
            {i.quantity} × {i.name}
            {i.note ? ` (${i.note})` : ''}
          </Text>
        ))}
        <Text style={{ color: colors.primaryLight, fontWeight: '800', marginTop: 6 }}>
          Total: {money(order.total)}
        </Text>
      </View>

      {order.status === 'Pending' && (
        <Pressable onPress={onCancel} style={[s.cancel, { borderColor: colors.danger }]}>
          <Text style={{ color: colors.danger, fontWeight: '700' }}>Cancel order</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  retry: { paddingHorizontal: 22, paddingVertical: 10, borderRadius: 10 },
  row: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16 },
  card: { padding: 16, borderRadius: 12, gap: 2 },
  steps: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  stepCol: { alignItems: 'center', gap: 4, flex: 1 },
  dot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  cancel: { padding: 12, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
});
