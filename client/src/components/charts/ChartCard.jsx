import React, { useRef } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import { BRAND_TOKENS } from '../../theme/theme';
import ChartDownloadButton from './ChartDownloadButton';

export default function ChartCard({
  title,
  subtitle,
  downloadFilename,
  footer,
  children,
  sx = {}
}) {
  const captureRef = useRef(null);

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        ...sx
      }}
    >
      <Box
        sx={{
          px: 2.5,
          py: 1.75,
          borderBottom: `1px solid ${BRAND_TOKENS.border}`,
          bgcolor: BRAND_TOKENS.canvas,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: BRAND_TOKENS.textPrimary }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        {downloadFilename && (
          <ChartDownloadButton chartRef={captureRef} filename={downloadFilename} />
        )}
      </Box>

      <CardContent
        ref={captureRef}
        sx={{
          flex: 1,
          p: 2.5,
          bgcolor: BRAND_TOKENS.surface,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {children}
      </CardContent>

      {footer && (
        <Box
          sx={{
            px: 2.5,
            py: 1.25,
            borderTop: `1px solid ${BRAND_TOKENS.border}`,
            bgcolor: BRAND_TOKENS.canvas
          }}
        >
          {typeof footer === 'string' ? (
            <Typography variant="caption" color="text.secondary">
              {footer}
            </Typography>
          ) : (
            footer
          )}
        </Box>
      )}
    </Card>
  );
}
