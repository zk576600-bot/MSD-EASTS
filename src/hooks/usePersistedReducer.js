import { useEffect, useReducer, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// useReducer + AsyncStorage. Effect 1 loads saved data once at start (then `loaded` = true).
// Effect 2 saves on every change, but only after loading finished so defaults never overwrite saved data.
export default function usePersistedReducer(key, reducer, initialState) {
  const [state, dispatch] = useReducer(
    (s, a) => (a.type === 'HYDRATE' ? a.payload : reducer(s, a)),
    initialState
  );
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(key)
      .then((raw) => { if (alive && raw) dispatch({ type: 'HYDRATE', payload: JSON.parse(raw) }); })
      .catch(() => {})
      .finally(() => { if (alive) setLoaded(true); });
    return () => { alive = false; };
  }, [key]);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(key, JSON.stringify(state)).catch(() => {});
  }, [key, state, loaded]);

  return [state, dispatch, loaded];
}
