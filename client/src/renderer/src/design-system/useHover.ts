import { useState } from 'react';

export function useHover() {
  const [isHovered, setIsHovered] = useState(false);
  return {
    isHovered,
    hoverHandlers: {
      onHoverIn: () => setIsHovered(true),
      onHoverOut: () => setIsHovered(false),
    },
  };
}
