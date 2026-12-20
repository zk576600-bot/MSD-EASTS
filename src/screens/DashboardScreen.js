import React, { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useMenu } from '../context/MenuContext';
import { useOrders } from '../context/OrdersContext';
import { useReservations } from '../context/ReservationsContext';
import { useTheme } from '../context/ThemeContext';
import { showAlert } from '../utils/alert';
import { MENU_CATEGORIES } from '../utils/constants';
import { money } from '../utils/pricing';

const TABS = ['Incoming Orders', 'Reservations', 'Menu Management'];
const ACTIONS = ['Preparing', 'Ready', 'Served', 'Cancelled'];
const FLOW = ['Pending', 'Preparing', 'Ready', 'Served'];

export default function DashboardScreen() {
  const { colors } = useTheme();
  const [tab, setTab] = useState(0);
  const { orders, updateOrderStatus, refreshOrders } = useOrders();
  const { reservations, updateReservationStatus, refreshReservations } = useReservations();
  const { items, createItem, updateItem, refreshMenu } = useMenu();
  const [prices, setPrices] = useState({});
  const [form, setForm] = useState({ name: '', description: '', price: '', category: 'Chicken' });
  const [busyId, setBusyId] = useState(null);

  const Btn = ({ label, onPress, active, color, disabled }) => (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        s.btn,
        { backgroundColor: active ? colors.border : color ?? colors.primary, opacity: disabled ? 0.45 : 1 },
      ]}
    >
      <Text style={{ color: colors.onPrimary, fontWeight: '700', fontSize: 12 }}>{label}</Text>
    </Pressable>
  );

  const handleOrderAction = async (id, status) => {
    setBusyId(id);
    try {
      await updateOrderStatus(id, status);
    } catch (err) {
      showAlert('Order update failed', err.message || 'Invalid status change');
    } finally {
      setBusyId(null);
    }
  };

  const handleResAction = async (id, status) => {
    setBusyId(id);
    try {
      await updateReservationStatus(id, status);
    } catch (err) {
      showAlert('Reservation update failed', err.message || 'Could not update booking');
    } finally {
      setBusyId(null);
    }
  };

  const savePrice = async (id) => {
    const p = Number(prices[id]);
    if (!Number.isFinite(p) || p < 0) return showAlert('Invalid price', 'Enter a valid non-negative number.');
    setBusyId(id);
    try {
      await updateItem(id, { price: p });
      setPrices((x) => ({ ...x, [id]: undefined }));
    } catch (err) {
      showAlert('Update failed', err.message || 'Could not update price');
    } finally {
      setBusyId(null);
    }
  };

  const toggleAvailability = async (item) => {
    const id = item.id || item._id;
    setBusyId(id);
    try {
      await updateItem(id, { isAvailable: !item.isAvailable });
    } catch (err) {
      showAlert('Update failed', err.message || 'Could not toggle availability');
    } finally {
      setBusyId(null);
    }
  };

  const addItem = async () => {
    const price = Number(form.price);
    if (!form.name.trim() || !Number.isFinite(price) || price < 0) {
      return showAlert('Missing details', 'Name and a valid price are required.');
    }
    try {
      await createItem({
        name: form.name.trim(),
        description: form.description.trim() || 'Chef specialty dish',
        price,
        category: form.category,
        image: '🍽️',
        isSpecial: false,
        isAvailable: true,
      });
      setForm({ name: '', description: '', price: '', category: 'Chicken' });
    } catch (err) {
      showAlert('Add failed', err.message || 'Could not add menu item');
    }
  };

  const input = [s.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.surface }];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={s.tabs}>
        {TABS.map((t, i) => (
          <Pressable
            key={t}
            onPress={() => setTab(i)}
            style={[
              s.tab,
              {
                backgroundColor: tab === i ? colors.primary : colors.card,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            <Text style={{ color: tab === i ? colors.onPrimary : colors.text, fontWeight: '700', fontSize: 12 }}>
              {t}
            </Text>
          </Pressable>
        ))}
      </View>

      {tab === 0 && (
        <FlatList
          data={orders}
          keyExtractor={(o) => String(o.id || o._id)}
          refreshing={false}
          onRefresh={refreshOrders}
          contentContainerStyle={{ padding: 12, gap: 10 }}
          ListEmptyComponent={<Text style={{ color: colors.subtext, textAlign: 'center' }}>No orders yet.</Text>}
          renderItem={({ item: o }) => {
            const oid = o.id || o._id;
            const curIdx = FLOW.indexOf(o.status);
            return (
              <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>
                  {o.orderCode || oid} · {o.customerName}
                </Text>
                <Text style={{ color: colors.subtext }}>
                  {o.type === 'dine-in' ? `Dine-in, ${o.tableName || o.tableId}` : `Takeaway, ${o.pickupTime}`} ·{' '}
                  {money(o.total)}
                </Text>
                <Text style={{ color: colors.text }}>
                  {o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                </Text>
                <Text style={{ color: colors.primaryLight, fontWeight: '700' }}>Status: {o.status}</Text>
                <View style={s.rowWrap}>
                  {ACTIONS.map((a) => {
                    const invalidCancel = a === 'Cancelled' && o.status !== 'Pending';
                    const invalidForward = a !== 'Cancelled' && (o.status === 'Cancelled' || FLOW.indexOf(a) <= curIdx);
                    const disabled = busyId === oid || invalidCancel || invalidForward;
                    return (
                      <Btn
                        key={a}
                        label={a}
                        active={o.status === a}
                        disabled={disabled}
                        color={a === 'Cancelled' ? colors.danger : undefined}
                        onPress={() => handleOrderAction(oid, a)}
                      />
                    );
                  })}
                </View>
              </View>
            );
          }}
        />
      )}

      {tab === 1 && (
        <FlatList
          data={reservations}
          keyExtractor={(r) => String(r.id || r._id)}
          refreshing={false}
          onRefresh={refreshReservations}
          contentContainerStyle={{ padding: 12, gap: 10 }}
          ListEmptyComponent={<Text style={{ color: colors.subtext, textAlign: 'center' }}>No reservations.</Text>}
          renderItem={({ item: r }) => {
            const rid = r.id || r._id;
            return (
              <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
                <Text style={{ color: colors.text, fontWeight: '800' }}>
                  {r.customerName} · {r.partySize} guests
                </Text>
                <Text style={{ color: colors.subtext }}>
                  {r.date} {r.timeSlot} · {r.tableName || r.tableId} · {r.phone}
                </Text>
                <Text style={{ color: colors.primaryLight, fontWeight: '700' }}>Status: {r.status}</Text>
                {r.status === 'Pending' && (
                  <View style={s.rowWrap}>
                    <Btn
                      label="Accept"
                      color={colors.success}
                      disabled={busyId === rid}
                      onPress={() => handleResAction(rid, 'Accepted')}
                    />
                    <Btn
                      label="Decline"
                      color={colors.danger}
                      disabled={busyId === rid}
                      onPress={() => handleResAction(rid, 'Declined')}
                    />
                  </View>
                )}
              </View>
            );
          }}
        />
      )}

      {tab === 2 && (
        <ScrollView contentContainerStyle={{ padding: 12, gap: 10 }} keyboardShouldPersistTaps="handled">
          <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
            <Text style={{ color: colors.text, fontWeight: '800' }}>Add new item</Text>
            <TextInput
              style={input}
              placeholder="Name"
              placeholderTextColor={colors.subtext}
              value={form.name}
              onChangeText={(name) => setForm({ ...form, name })}
            />
            <TextInput
              style={input}
              placeholder="Description"
              placeholderTextColor={colors.subtext}
              value={form.description}
              onChangeText={(description) => setForm({ ...form, description })}
            />
            <TextInput
              style={input}
              placeholder="Price (Rs.)"
              placeholderTextColor={colors.subtext}
              keyboardType="numeric"
              value={form.price}
              onChangeText={(price) => setForm({ ...form, price })}
            />
            <View style={s.rowWrap}>
              {MENU_CATEGORIES.map((c) => (
                <Btn
                  key={c.id}
                  label={c.name}
                  active={false}
                  color={form.category === c.name ? colors.primary : colors.chip}
                  onPress={() => setForm({ ...form, category: c.name })}
                />
              ))}
            </View>
            <Btn label="Add item" onPress={addItem} />
          </View>
          <Pressable onPress={refreshMenu} style={[s.refreshBtn, { borderColor: colors.border }]}>
            <Text style={{ color: colors.primaryLight, fontWeight: '700', fontSize: 12 }}>↻ Reload menu from server</Text>
          </Pressable>
          {items.map((i) => {
            const iid = i.id || i._id;
            return (
              <View key={iid} style={[s.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
                <View style={s.between}>
                  <Text style={{ color: colors.text, fontWeight: '700' }}>
                    {i.image} {i.name}
                  </Text>
                  <Switch
                    value={i.isAvailable}
                    disabled={busyId === iid}
                    onValueChange={() => toggleAvailability(i)}
                  />
                </View>
                <View style={s.between}>
                  <TextInput
                    style={[...input, { width: 110 }]}
                    keyboardType="numeric"
                    value={prices[iid] ?? String(i.price)}
                    onChangeText={(t) => setPrices((x) => ({ ...x, [iid]: t }))}
                  />
                  <Btn label="Save price" disabled={busyId === iid} onPress={() => savePrice(iid)} />
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 6, padding: 12 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  card: { padding: 12, borderRadius: 12, gap: 6 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  btn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  input: { borderWidth: 1, borderRadius: 8, padding: 10 },
  refreshBtn: { padding: 10, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
});
