import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from './AuthContext';

const OrdersContext = createContext(null);

export function OrdersProvider({ children }) {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refreshOrders = useCallback(async () => {
    if (!user || !token) {
      setOrders([]);
      return [];
    }
    setLoading(true);
    setError(null);
    try {
      const endpoint = user.role === 'manager' ? '/api/orders' : '/api/orders/my';
      const data = await apiRequest(endpoint, { token });
      setOrders(Array.isArray(data) ? data : []);
      return data;
    } catch (err) {
      setError(err.message || 'Could not load orders');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  const placeOrder = useCallback(
    async (payload) => {
      const created = await apiRequest('/api/orders', { method: 'POST', body: payload, token });
      await refreshOrders();
      return created;
    },
    [token, refreshOrders]
  );

  const updateOrderStatus = useCallback(
    async (id, status) => {
      const updated = await apiRequest(`/api/orders/${id}/status`, {
        method: 'PATCH',
        body: { status },
        token,
      });
      await refreshOrders();
      return updated;
    },
    [token, refreshOrders]
  );

  const value = useMemo(
    () => ({
      orders,
      loading,
      error,
      ready: true,
      refreshOrders,
      placeOrder,
      updateOrderStatus,
    }),
    [orders, loading, error, refreshOrders, placeOrder, updateOrderStatus]
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error('useOrders must be used inside <OrdersProvider>.');
  return ctx;
}
