import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import useReservation from '../hooks/useReservation';
import { showAlert, showConfirm } from '../utils/alert';

// UI only: every rule (availability, validation, save, cancel) lives in useReservation + server.
export default function ReservationScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const r = useReservation(user);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onReserve = () => {
    if (r.validate()) setShowConfirm(true);
  };

  const onConfirm = async () => {
    setSubmitting(true);
    try {
      await r.createReservation();
      setShowConfirm(false);
      showAlert('Reservation sent', 'Status: Pending manager approval.');
    } catch (err) {
      setShowConfirm(false);
      showAlert('Reservation failed', err.message || 'Could not create reservation');
    } finally {
      setSubmitting(false);
    }
  };

  const onCancel = (id) =>
    showConfirm(
      'Cancel reservation?',
      'This cannot be undone.',
      async () => {
        try {
          await r.cancelReservation(id);
        } catch (err) {
          showAlert('Error', err.message || 'Could not cancel reservation');
        }
      },
      'Cancel booking'
    );

  const Chip = ({ label, active, disabled, onPress, sub }) => (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        s.chip,
        {
          backgroundColor: active ? colors.primary : colors.card,
          borderColor: colors.border,
          borderWidth: 1,
          opacity: disabled ? 0.35 : 1,
        },
      ]}
    >
      <Text style={{ color: active ? colors.onPrimary : colors.text, fontWeight: '600' }}>{label}</Text>
      {!!sub && <Text style={{ color: colors.subtext, fontSize: 10 }}>{sub}</Text>}
    </Pressable>
  );

  const Err = ({ k }) => (r.errors[k] ? <Text style={{ color: colors.danger, fontSize: 12 }}>{r.errors[k]}</Text> : null);
  const tableName = (b) => b.tableName || r.tables.find((t) => String(t.id || t._id) === String(b.tableId))?.name || 'Table';
  const input = [s.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }];
  const label = (t) => <Text style={[s.h, { color: colors.text }]}>{t}</Text>;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, gap: 10 }}
      keyboardShouldPersistTaps="handled"
    >
      {label('Party size')}
      <View style={s.row}>
        <Pressable
          onPress={() => r.setPartySize(Math.max(1, r.partySize - 1))}
          style={[s.step, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
        >
          <Text style={{ color: colors.text, fontSize: 18 }}>−</Text>
        </Pressable>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700', minWidth: 30, textAlign: 'center' }}>
          {r.partySize}
        </Text>
        <Pressable
          onPress={() => r.setPartySize(Math.min(12, r.partySize + 1))}
          style={[s.step, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}
        >
          <Text style={{ color: colors.text, fontSize: 18 }}>+</Text>
        </Pressable>
      </View>
      <Err k="partySize" />

      {label('Date')}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={s.row}>
          {r.dateOptions.map((d) => (
            <Chip key={d} label={d.slice(5)} active={r.date === d} onPress={() => r.setDate(d)} />
          ))}
        </View>
      </ScrollView>
      <Err k="date" />

      {label('Time slot')}
      <View style={s.wrap}>
        {r.slots.map((sl) => (
          <Chip
            key={sl.time}
            label={sl.time}
            sub={sl.reason}
            disabled={sl.disabled}
            active={r.timeSlot === sl.time}
            onPress={() => r.setTimeSlot(sl.time)}
          />
        ))}
      </View>
      <Err k="timeSlot" />

      {r.timeSlot && (
        <>
          {label('Table')}
          <View style={s.wrap}>
            {r.availableTables.map((t) => {
              const tid = t.id || t._id;
              return (
                <Chip
                  key={tid}
                  label={`${t.name} (${t.seats})`}
                  active={(r.selectedTable?.id || r.selectedTable?._id) === tid}
                  onPress={() => r.setTableId(tid)}
                />
              );
            })}
          </View>
        </>
      )}

      {label('Contact details')}
      <TextInput
        style={input}
        placeholder="Name"
        placeholderTextColor={colors.subtext}
        value={r.name}
        onChangeText={r.setName}
      />
      <Err k="name" />
      <TextInput
        style={input}
        placeholder="Phone (03XX-XXXXXXX)"
        placeholderTextColor={colors.subtext}
        keyboardType="phone-pad"
        value={r.phone}
        onChangeText={r.setPhone}
      />
      <Err k="phone" />

      <Pressable onPress={onReserve} style={[s.cta, { backgroundColor: colors.primary }]}>
        <Text style={{ color: colors.onPrimary, fontWeight: '800', fontSize: 16 }}>Reserve Table</Text>
      </Pressable>

      {label('My Reservations')}
      {r.myReservations.length === 0 && <Text style={{ color: colors.subtext }}>No reservations yet.</Text>}
      {r.myReservations.map((b) => {
        const bid = b.id || b._id;
        return (
          <View key={bid} style={[s.card, { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '700' }}>
                {b.date} · {b.timeSlot} · {b.partySize} guests
              </Text>
              <Text style={{ color: colors.subtext }}>
                {tableName(b)} · {b.status}
              </Text>
            </View>
            {['Pending', 'Accepted'].includes(b.status) && (
              <Pressable onPress={() => onCancel(bid)}>
                <Text style={{ color: colors.danger, fontWeight: '700' }}>Cancel</Text>
              </Pressable>
            )}
          </View>
        );
      })}

      <Modal transparent animationType="fade" visible={showConfirm} onRequestClose={() => setShowConfirm(false)}>
        <View style={s.overlay}>
          <View style={[s.modal, { backgroundColor: colors.card, borderColor: colors.borderStrong, borderWidth: 1 }]}>
            <Text style={[s.h, { color: colors.text }]}>Confirm reservation</Text>
            <Text style={{ color: colors.text }}>📅 {r.date} at {r.timeSlot}</Text>
            <Text style={{ color: colors.text }}>
              👥 {r.partySize} guests · {r.selectedTable?.name}
            </Text>
            <Text style={{ color: colors.text }}>👤 {r.name} · {r.phone}</Text>
            <View style={[s.row, { marginTop: 12 }]}>
              <Pressable onPress={() => setShowConfirm(false)} style={[s.btn, { backgroundColor: colors.chip }]}>
                <Text style={{ color: colors.text }}>Edit</Text>
              </Pressable>
              <Pressable disabled={submitting} onPress={onConfirm} style={[s.btn, { backgroundColor: colors.primary }]}>
                <Text style={{ color: colors.onPrimary, fontWeight: '800' }}>
                  {submitting ? 'Saving…' : 'Confirm'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  h: { fontWeight: '800', fontSize: 15, marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, alignItems: 'center' },
  step: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 16 },
  cta: { padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 6 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12 },
  overlay: { flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 24 },
  modal: { padding: 20, borderRadius: 14, gap: 6 },
  btn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center' },
});
