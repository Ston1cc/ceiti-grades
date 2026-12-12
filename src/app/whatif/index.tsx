import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { Goal } from '@/components/goal';
import { Segmented } from '@/components/segmented';
import { Simulator } from '@/components/simulator';
import { SampleNotice, Screen } from '@/components/ui';

export default function Plan() {
  const { subject } = useLocalSearchParams<{ subject?: string }>();
  const [view, setView] = useState(subject ? 1 : 0);
  // Arriving with a subject means "try it": show the simulator.
  useEffect(() => {
    if (subject) setView(1);
  }, [subject]);

  return (
    <Screen title="Plan">
      <Segmented values={['Obiectiv', 'Simulator']} index={view} onChange={setView} />
      {view === 0 ? <Goal /> : <Simulator />}
      <SampleNotice />
    </Screen>
  );
}
