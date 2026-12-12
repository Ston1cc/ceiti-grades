import { Row, T } from '@/components/ui';
import { useGrades } from '@/lib/store';
import { useColors } from '@/lib/theme';

export function UpdateRow() {
  const colors = useColors();
  const { refreshing, refresh } = useGrades();
  return (
    <Row label="Actualizează notele" onPress={refresh}>
      <T style={{ color: colors.tint }}>
        {refreshing ? 'Se actualizează' : 'Actualizează notele'}
      </T>
    </Row>
  );
}
