import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce, () => {});
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => listener.remove();
  }, []);
  return reduce;
}

/** Glides from the value shown to the new one, fast at first and settling. */
export function useGlide(target: number, duration = 600) {
  const reduce = useReduceMotion();
  const [value, setValue] = useState(target * 0.8);
  const shown = useRef(target * 0.8);

  useEffect(() => {
    const from = shown.current;
    const start = Date.now();
    let frame = 0;
    const step = () => {
      const t = reduce ? 1 : Math.min(1, (Date.now() - start) / duration);
      shown.current = from + (target - from) * (1 - Math.pow(1 - t, 4));
      setValue(shown.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, reduce]);

  return value;
}
