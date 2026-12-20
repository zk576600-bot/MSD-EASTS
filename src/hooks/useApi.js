import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest } from '../api/client';

/**
 * Custom hook for GET API requests returning { data, loading, error, refetch }.
 */
export default function useApi(path, { immediate = true, initialData = [] } = {}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(Boolean(immediate));
  const [error, setError] = useState(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refetch = useCallback(
    async (overridePath) => {
      const target = typeof overridePath === 'string' ? overridePath : path;
      if (!target) return null;
      setLoading(true);
      setError(null);
      try {
        const res = await apiRequest(target);
        if (mounted.current) {
          setData(res);
          setLoading(false);
        }
        return res;
      } catch (err) {
        if (mounted.current) {
          setError(err.message || 'Failed to load data');
          setLoading(false);
        }
        return null;
      }
    },
    [path]
  );

  useEffect(() => {
    if (immediate) {
      refetch();
    }
  }, [immediate, refetch]);

  return { data, loading, error, refetch, setData };
}
