import { View } from 'react-native';

import { PasteButton } from '@/components/paste-button.web';

export function UpdateRow() {
  return (
    <View style={{ padding: 16 }}>
      <PasteButton label="Lipește notele noi" />
    </View>
  );
}
