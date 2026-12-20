import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';

const ReservationsContext = createContext(null);

export function ReservationsProvider({ children }) {
  const { user, token } = useAuth();
  const [tables, setTables] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refreshReservations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [tablesData, slotsData] = await Promise.all([
        apiRequest('/api/tables'),
        apiRequest('/api/reservations/slots'),
      ]);
      setTables(Array.isArray(tablesData) ? tablesData : []);
      setBookedSlots(Array.isArray(slotsData) ? slotsData : []);

      if (user && token) {
        const endpoint = user.role === 'manager' ? '/api/reservations' : '/api/reservations/my';
        const resData = await apiRequest(endpoint, { token });
        setReservations(Array.isArray(resData) ? resData : []);
      } else {
        setReservations([]);
      }
    } catch (err) {
      setError(err.message || 'Could not load reservations');
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    refreshReservations();
  }, [refreshReservations]);

  const createReservation = useCallback(
    async (payload) => {
      const created = await apiRequest('/api/reservations', {
        method: 'POST',
        body: payload,
        token,
      });
      await refreshReservations();
      return created;
    },
    [token, refreshReservations]
  );

  const updateReservationStatus = useCallback(
    async (id, status) => {
      const updated = await apiRequest(`/api/reservations/${id}`, {
        method: 'PATCH',
        body: { status },
        token,
      });
      await refreshReservations();
      return updated;
    },
    [token, refreshReservations]
  );

  const value = useMemo(
    () => ({
      tables,
      bookedSlots,
      reservations,
      loading,
      error,
      ready: true,
      refreshReservations,
      createReservation,
      updateReservationStatus,
    }),
    [
      tables,
      bookedSlots,
      reservations,
      loading,
      error,
      refreshReservations,
      createReservation,
      updateReservationStatus,
    ]
  );

  return <ReservationsContext.Provider value={value}>{children}</ReservationsContext.Provider>;
}

export function useReservations() {
  const ctx = useContext(ReservationsContext);
  if (!ctx) throw new Error('useReservations must be used inside <ReservationsProvider>.');
  return ctx;
}
