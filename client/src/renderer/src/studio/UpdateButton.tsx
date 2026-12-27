import { useEffect, useState } from 'react';
import { Button } from '../design-system';
import studioBridge from '../studioBridge';

const { viewer } = studioBridge;

interface UpdateButtonProps {
  isExporting: boolean;
}

/** Shows up once a new version has downloaded. Without it, the update waits until the app quits. */
export function UpdateButton({ isExporting }: UpdateButtonProps) {
  const [isReady, setIsReady] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);

  useEffect(() => viewer.onUpdateReady(() => setIsReady(true)), []);

  if (!isReady) return null;
  return (
    <Button
      label={isRestarting ? 'Restarting…' : 'Restart to update'}
      isDisabled={isExporting || isRestarting}
      onPress={() => {
        setIsRestarting(true);
        viewer.restartToUpdate();
      }}
    />
  );
}
