import { useEffect, useRef, type ComponentRef } from 'react';
import type { View } from 'react-native';

export default function useScrollIntoView(isActive: boolean) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    const element = ref.current as unknown as HTMLElement | null;
    if (isActive) element?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }, [isActive]);
  return ref;
}
