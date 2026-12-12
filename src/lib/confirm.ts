import { Alert } from 'react-native';

export function confirmSignOut(onConfirm: () => void) {
  Alert.alert('Deconectezi?', 'IDNP-ul și notele salvate se șterg de pe telefon.', [
    { text: 'Anulează', style: 'cancel' },
    { text: 'Deconectează', style: 'destructive', onPress: onConfirm },
  ]);
}
