import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { darkColors, lightColors } from '../theme/theme';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(true);
  const toggleTheme = useCallback(() => setIsDark((d) => !d), []);
  const value = useMemo(() => ({ isDark, toggleTheme, colors: isDark ? darkColors : lightColors }), [isDark, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>. Wrap your app in ThemeProvider.');
  return ctx;
}
