import { useMemo, useState } from 'react';
import { useReservations } from '../context/ReservationsContext';
import { addDays, slotToDate, toDateKey } from '../utils/date';

export const TIME_SLOTS = Array.from({ length: 11 }, (_, i) => `${String(12 + i).padStart(2, '0')}:00`); // 12:00 - 22:00
const PHONE_RE = /^03\d{2}-\d{7}$/;

// All reservation business logic lives here. ReservationScreen only renders UI.
export default function useReservation(user) {
  const {
    tables,
    bookedSlots,
    reservations,
    createReservation: createOnServer,
    updateReservationStatus,
  } = useReservations();

  const [date, setDate] = useState(toDateKey(new Date()));
  const [timeSlot, setTimeSlot] = useState(null);
  const [partySize, setPartySize] = useState(2);
  const [tableId, setTableId] = useState(null);
  const [name, setName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});

  const dateOptions = useMemo(() => Array.from({ length: 14 }, (_, i) => toDateKey(addDays(new Date(), i))), []);

  // Tables with enough seats and no active booking for that date + slot.
  const freeTablesAt = (slot) =>
    tables.filter((t) => {
      const tid = String(t.id || t._id);
      return (
        t.seats >= partySize &&
        !bookedSlots.some(
          (b) => String(b.tableId) === tid && b.date === date && b.timeSlot === slot
        )
      );
    });

  const slots = TIME_SLOTS.map((time) => {
    const tooSoon = slotToDate(date, time).getTime() - Date.now() < 60 * 60 * 1000; // needs >= 1 hour notice
    const free = freeTablesAt(time);
    return {
      time,
      disabled: tooSoon || free.length === 0,
      reason: tooSoon ? 'Too soon' : free.length === 0 ? 'Full' : '',
    };
  });

  const availableTables = timeSlot ? freeTablesAt(timeSlot) : [];
  const selectedTable =
    availableTables.find((t) => String(t.id || t._id) === String(tableId)) ?? availableTables[0] ?? null;

  const validate = () => {
    const e = {};
    if (date < toDateKey(new Date())) e.date = 'Date cannot be in the past';
    if (!Number.isInteger(partySize) || partySize < 1 || partySize > 12) e.partySize = 'Party size must be 1 to 12';
    if (!timeSlot) e.timeSlot = 'Choose a time slot';
    else if (slotToDate(date, timeSlot).getTime() - Date.now() < 60 * 60 * 1000) e.timeSlot = 'Book at least one hour ahead';
    else if (!selectedTable) e.timeSlot = 'No table free at this time';
    if (!name.trim()) e.name = 'Name is required';
    if (!PHONE_RE.test(phone)) e.phone = 'Use format 03XX-XXXXXXX';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const createReservation = async () => {
    const created = await createOnServer({
      customerName: name.trim(),
      phone,
      date,
      timeSlot,
      partySize,
      tableId: selectedTable.id || selectedTable._id,
    });
    setTimeSlot(null);
    setTableId(null);
    setPhone('');
    return created;
  };

  const cancelReservation = async (id) => {
    await updateReservationStatus(id, 'Cancelled');
  };

  const myReservations = [...reservations].sort((a, b) =>
    (a.date + a.timeSlot).localeCompare(b.date + b.timeSlot)
  );

  return {
    tables,
    date,
    setDate,
    dateOptions,
    timeSlot,
    setTimeSlot,
    partySize,
    setPartySize,
    tableId,
    setTableId,
    name,
    setName,
    phone,
    setPhone,
    errors,
    slots,
    availableTables,
    selectedTable,
    validate,
    createReservation,
    cancelReservation,
    myReservations,
  };
}
