import React, { createContext, useCallback, useContext, useMemo } from 'react';
import { apiRequest } from '../api/client';
import useApi from '../hooks/useApi';

const MenuContext = createContext(null);

// Shared menu state backed by MongoDB via GET /api/menu.
// Manager edits reload the list from the server so every screen sees the update.
export function MenuProvider({ children }) {
  const { data: items, loading, error, refetch } = useApi('/api/menu', {
    immediate: true,
    initialData: [],
  });

  const createItem = useCallback(
    async (payload) => {
      await apiRequest('/api/menu', { method: 'POST', body: payload });
      return refetch();
    },
    [refetch]
  );

  const updateItem = useCallback(
    async (id, payload) => {
      await apiRequest(`/api/menu/${id}`, { method: 'PUT', body: payload });
      return refetch();
    },
    [refetch]
  );

  const deleteItem = useCallback(
    async (id) => {
      await apiRequest(`/api/menu/${id}`, { method: 'DELETE' });
      return refetch();
    },
    [refetch]
  );

  const value = useMemo(
    () => ({
      items: Array.isArray(items) ? items : [],
      loading,
      error,
      ready: true,
      refreshMenu: refetch,
      createItem,
      updateItem,
      deleteItem,
    }),
    [items, loading, error, refetch, createItem, updateItem, deleteItem]
  );

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error('useMenu must be used inside <MenuProvider>.');
  return ctx;
}
