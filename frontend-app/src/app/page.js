'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Box, CircularProgress, Typography, Container, Paper } from '@mui/material';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Automatically redirect to leads page without authentication
    const timer = setTimeout(() => {
      router.push('/leads');
    }, 500);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Digital CRM
        </Typography>
        <Typography variant="body1" sx={{ mb: 3 }}>
          Sales Team Management Platform
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
        <Typography variant="body2" sx={{ ml: 2 }}>
          Redirecting to application...
        </Typography>
      </Box>
      </Paper>
    </Container>
  );
}
