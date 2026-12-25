import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Box, Button, Stack } from '@mui/material';
import { UnfoldMoreRounded, UnfoldLessRounded } from '@mui/icons-material';
import { AccordionContext } from './AccordionContext';
import './accordion.css';

export const Accordion = ({
  children,
  type = 'multiple',
  defaultOpenKeys = [],
  persistKey = null,
  allowToggleAll = true,
  allKeys = [],
  className = '',
  ...props
}) => {
  const [openKeys, setOpenKeys] = useState(() => {
    if (persistKey && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(`podes-acc-${persistKey}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // Ignore storage errors
      }
    }
    return defaultOpenKeys;
  });

  const itemRefs = useRef(new Map());
  const itemKeysRef = useRef([]);

  useEffect(() => {
    if (persistKey && typeof window !== 'undefined') {
      try {
        localStorage.setItem(`podes-acc-${persistKey}`, JSON.stringify(openKeys));
      } catch {
        // Ignore storage errors
      }
    }
  }, [openKeys, persistKey]);

  const registerItem = useCallback((key, ref) => {
    itemRefs.current.set(key, ref);
    if (!itemKeysRef.current.includes(key)) {
      itemKeysRef.current.push(key);
    }
  }, []);

  const unregisterItem = useCallback((key) => {
    itemRefs.current.delete(key);
    itemKeysRef.current = itemKeysRef.current.filter((k) => k !== key);
  }, []);

  const toggleItem = useCallback(
    (key) => {
      setOpenKeys((prev) => {
        if (type === 'single') {
          return prev.includes(key) ? [] : [key];
        }
        return prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      });
    },
    [type]
  );

  const targetKeys = allKeys.length > 0 ? allKeys : itemKeysRef.current;

  const openAll = useCallback(() => {
    if (type === 'multiple') {
      setOpenKeys([...targetKeys]);
    }
  }, [type, targetKeys]);

  const closeAll = useCallback(() => {
    setOpenKeys([]);
  }, []);

  const handleKeyDown = useCallback(
    (event, currentKey) => {
      const keys = itemKeysRef.current;
      const currentIndex = keys.indexOf(currentKey);
      if (currentIndex === -1) return;

      let nextIndex = currentIndex;
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          nextIndex = (currentIndex + 1) % keys.length;
          break;
        case 'ArrowUp':
          event.preventDefault();
          nextIndex = currentIndex > 0 ? currentIndex - 1 : keys.length - 1;
          break;
        case 'Home':
          event.preventDefault();
          nextIndex = 0;
          break;
        case 'End':
          event.preventDefault();
          nextIndex = keys.length - 1;
          break;
        case 'Escape':
          if (openKeys.includes(currentKey)) toggleItem(currentKey);
          return;
        default:
          return;
      }

      const nextRef = itemRefs.current.get(keys[nextIndex]);
      if (nextRef) nextRef.focus();
    },
    [openKeys, toggleItem]
  );

  const contextValue = {
    openKeys,
    toggleItem,
    registerItem,
    unregisterItem,
    handleKeyDown
  };

  return (
    <AccordionContext.Provider value={contextValue}>
      <Box className={`enhanced-accordion ${className}`} {...props}>
        {allowToggleAll && type === 'multiple' && targetKeys.length > 1 && (
          <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mb: 1.5 }}>
            <Button
              size="small"
              variant="text"
              startIcon={<UnfoldMoreRounded fontSize="small" />}
              onClick={openAll}
              disabled={openKeys.length >= targetKeys.length}
            >
              Buka Semua
            </Button>
            <Button
              size="small"
              variant="text"
              startIcon={<UnfoldLessRounded fontSize="small" />}
              onClick={closeAll}
              disabled={openKeys.length === 0}
            >
              Tutup Semua
            </Button>
          </Stack>
        )}
        <Stack spacing={1.5}>{children}</Stack>
      </Box>
    </AccordionContext.Provider>
  );
};

export default Accordion;
