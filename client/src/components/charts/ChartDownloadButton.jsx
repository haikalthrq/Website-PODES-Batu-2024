import React, { useState } from 'react';
import {
  CircularProgress,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
  Snackbar,
  Alert
} from '@mui/material';
import { DownloadRounded, ImageRounded } from '@mui/icons-material';

/**
 * Lazy-loads html2canvas only when user clicks Download so it stays out of initial bundle.
 */
export default function ChartDownloadButton({
  chartRef,
  filename = 'podes-chart',
  size = 'small',
  backgroundColor = '#ffffff'
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleClose = () => setAnchorEl(null);

  const handleDownload = async (format) => {
    handleClose();
    const element = typeof chartRef === 'string' ? document.getElementById(chartRef) : chartRef?.current;
    if (!element) {
      setFeedback({ severity: 'error', message: 'Elemen grafik tidak ditemukan.' });
      return;
    }

    setDownloading(true);
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(element, {
        backgroundColor,
        scale: 2,
        logging: false,
        useCORS: true,
        removeContainer: true
      });

      const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (result) => (result ? resolve(result) : reject(new Error('Gagal membuat gambar'))),
          mimeType,
          0.95
        );
      });

      const url = URL.createObjectURL(blob);
      const cleanName = String(filename)
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '');

      const link = document.createElement('a');
      link.download = `${cleanName || 'chart'}.${format}`;
      link.href = url;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 150);
      setFeedback({ severity: 'success', message: `Grafik diunduh sebagai ${format.toUpperCase()}.` });
    } catch (err) {
      console.error('Chart download error:', err);
      setFeedback({ severity: 'error', message: 'Gagal mengunduh grafik. Silakan coba lagi.' });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <Tooltip title="Unduh grafik">
        <span>
          <IconButton
            size={size}
            disabled={downloading}
            aria-label="Unduh grafik sebagai gambar"
            onClick={(e) => setAnchorEl(e.currentTarget)}
            sx={{
              color: 'text.secondary',
              '&:hover': { color: 'primary.main', bgcolor: 'action.hover' }
            }}
          >
            {downloading ? <CircularProgress size={18} /> : <DownloadRounded fontSize={size} />}
          </IconButton>
        </span>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={() => handleDownload('png')}>
          <ListItemIcon>
            <ImageRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText>Unduh PNG</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleDownload('jpg')}>
          <ListItemIcon>
            <ImageRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText>Unduh JPG</ListItemText>
        </MenuItem>
      </Menu>

      <Snackbar
        open={Boolean(feedback)}
        autoHideDuration={3000}
        onClose={() => setFeedback(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        {feedback ? (
          <Alert severity={feedback.severity} variant="filled" onClose={() => setFeedback(null)}>
            {feedback.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </>
  );
}
