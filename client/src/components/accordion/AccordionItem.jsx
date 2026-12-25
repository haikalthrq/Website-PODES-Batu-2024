import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, Collapse, Chip } from '@mui/material';
import { ExpandMoreRounded } from '@mui/icons-material';
import { useAccordion } from './AccordionContext';
import { BRAND_TOKENS } from '../../theme/theme';

const AccordionItem = ({
  id,
  title,
  typeLabel,
  previewMetric,
  children,
  disabled = false
}) => {
  const { openKeys, toggleItem, registerItem, unregisterItem, handleKeyDown } = useAccordion();
  const buttonRef = useRef(null);
  const [hasOpened, setHasOpened] = useState(false);

  const isOpen = openKeys.includes(id);
  const buttonId = `accordion-${id}-button`;
  const panelId = `accordion-${id}-panel`;

  useEffect(() => {
    registerItem(id, buttonRef.current);
    return () => unregisterItem(id);
  }, [id, registerItem, unregisterItem]);

  useEffect(() => {
    if (isOpen && !hasOpened) {
      setHasOpened(true);
    }
  }, [isOpen, hasOpened]);

  return (
    <Box
      className="accordion-item"
      sx={{
        borderRadius: 2.5,
        border: `1px solid ${isOpen ? BRAND_TOKENS.primary : BRAND_TOKENS.border}`,
        bgcolor: BRAND_TOKENS.surface,
        overflow: 'hidden',
        transition: 'border-color 160ms ease, box-shadow 160ms ease',
        boxShadow: isOpen ? '0 6px 18px rgba(15, 76, 129, 0.08)' : '0 1px 2px rgba(15, 76, 129, 0.04)'
      }}
    >
      <Box
        component="button"
        ref={buttonRef}
        id={buttonId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        disabled={disabled}
        onClick={() => !disabled && toggleItem(id)}
        onKeyDown={(e) => handleKeyDown(e, id)}
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          px: { xs: 2, sm: 2.5 },
          py: 1.75,
          minHeight: 58,
          border: 'none',
          background: isOpen ? BRAND_TOKENS.canvas : BRAND_TOKENS.surface,
          cursor: disabled ? 'not-allowed' : 'pointer',
          textAlign: 'left',
          transition: 'background-color 150ms ease',
          '&:hover': {
            bgcolor: BRAND_TOKENS.canvas
          },
          '&:focus-visible': {
            outline: `2px solid ${BRAND_TOKENS.primary}`,
            outlineOffset: -2
          }
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: BRAND_TOKENS.textPrimary, lineHeight: 1.3 }}>
              {title}
            </Typography>
            {typeLabel && (
              <Chip
                label={typeLabel}
                size="small"
                sx={{
                  height: 20,
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  bgcolor: BRAND_TOKENS.subtle,
                  color: BRAND_TOKENS.textSecondary
                }}
              />
            )}
          </Box>
          <Typography variant="caption" color="text.secondary">
            {isOpen ? 'Klik untuk menyembunyikan detail visualisasi' : 'Klik untuk membuka grafik & rincian'}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0 }}>
          {previewMetric && (
            <Chip
              label={previewMetric}
              size="small"
              className="tabular-nums"
              sx={{
                display: { xs: 'none', sm: 'inline-flex' },
                bgcolor: BRAND_TOKENS.primarySoft,
                color: BRAND_TOKENS.primary,
                fontWeight: 700,
                fontSize: '0.75rem'
              }}
            />
          )}
          <ExpandMoreRounded
            aria-hidden="true"
            sx={{
              color: isOpen ? BRAND_TOKENS.primary : BRAND_TOKENS.textSecondary,
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 180ms ease'
            }}
          />
        </Box>
      </Box>

      <Collapse in={isOpen} timeout={180} unmountOnExit={false}>
        <Box
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          sx={{
            p: { xs: 2, sm: 3 },
            borderTop: `1px solid ${BRAND_TOKENS.border}`,
            bgcolor: BRAND_TOKENS.canvas
          }}
        >
          {hasOpened ? children : null}
        </Box>
      </Collapse>
    </Box>
  );
};

export default AccordionItem;
