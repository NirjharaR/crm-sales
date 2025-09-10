'use client';

import { Box } from '@mui/material';

export default function PrivateRoute({ children }) {
  // No authentication check - allow all access
  return children;
}
