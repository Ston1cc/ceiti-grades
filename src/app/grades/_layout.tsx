import { TabStack } from '@/components/tab-stack';

export const unstable_settings = { anchor: 'index' };

export default function GradesLayout() {
  return <TabStack title="Note" detail="[subject]" />;
}
