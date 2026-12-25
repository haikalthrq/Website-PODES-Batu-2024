import React from 'react';
import { Box, Card, CardContent, Grid, Skeleton, Paper, Stack } from '@mui/material';

export const KPICardsSkeleton = () => (
  <Grid container spacing={2} sx={{ mb: 3 }}>
    {[1, 2, 3, 4].map((i) => (
      <Grid size={{ xs: 6, sm: 3 }} key={i}>
        <Card>
          <CardContent sx={{ p: 2.25 }}>
            <Skeleton variant="text" width="55%" height={18} />
            <Skeleton variant="text" width="45%" height={36} sx={{ my: 0.5 }} />
            <Skeleton variant="text" width="75%" height={16} />
          </CardContent>
        </Card>
      </Grid>
    ))}
  </Grid>
);

export const ChartSkeleton = () => (
  <Paper sx={{ p: 3, mb: 3 }}>
    <Skeleton variant="text" width="35%" height={28} sx={{ mb: 1 }} />
    <Skeleton variant="text" width="55%" height={18} sx={{ mb: 2.5 }} />
    <Skeleton variant="rounded" width="100%" height={320} />
  </Paper>
);

export const DashboardSkeleton = () => (
  <Stack spacing={3}>
    <KPICardsSkeleton />
    <ChartSkeleton />
    <ChartSkeleton />
  </Stack>
);

export default {
  KPICardsSkeleton,
  ChartSkeleton,
  DashboardSkeleton
};
