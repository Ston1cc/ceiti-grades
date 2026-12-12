import SegmentedControl from '@expo/ui/community/segmented-control';

export function Segmented({
  values,
  index,
  onChange,
}: {
  values: string[];
  index: number;
  onChange: (index: number) => void;
}) {
  return (
    <SegmentedControl
      values={values}
      selectedIndex={index}
      onChange={(e) => onChange(e.nativeEvent.selectedSegmentIndex)}
    />
  );
}
