import React, { useLayoutEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';

/**
 * Exact container-width chart host using ResizeObserver.
 * Prevents Recharts v3 ResponsiveContainer width drift/overflow inside CSS Grid/Flex items.
 */
export default function ResponsiveChartBox({ height = 260, children, sx = {} }) {
  const hostRef = useRef(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return undefined;

    const measure = () => {
      const nextWidth = Math.floor(el.getBoundingClientRect().width);
      setWidth((prev) => (prev === nextWidth ? prev : nextWidth));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <Box
      ref={hostRef}
      sx={{
        width: '100%',
        minWidth: 0,
        height,
        position: 'relative',
        overflow: 'hidden',
        ...sx
      }}
    >
      {width > 0 ? children(width, height) : null}
    </Box>
  );
}
