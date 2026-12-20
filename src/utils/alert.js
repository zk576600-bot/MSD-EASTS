import { Alert, Platform } from 'react-native';

/**
 * Cross-platform alert helper.
 * `react-native-web` implements Alert.alert as a no-op, so we use browser dialogs on web.
 */
export function showAlert(title, message) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && typeof window.alert === 'function') {
      window.alert(message ? `${title}\n\n${message}` : title);
    }
    return;
  }
  Alert.alert(title, message);
}

/**
 * Cross-platform destructive/confirmation prompt.
 */
export function showConfirm(title, message, onConfirm, confirmLabel = 'Confirm') {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
      const ok = window.confirm(message ? `${title}\n\n${message}` : title);
      if (ok && typeof onConfirm === 'function') onConfirm();
    }
    return;
  }
  Alert.alert(title, message, [
    { text: 'Keep', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
