'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  MenuItem,
  Alert,
  CircularProgress
} from '@mui/material';
import { Refresh as RefreshIcon } from '@mui/icons-material';
import Layout from '../../components/Layout';
import api from '../../lib/api';

const opportunityStageOptions = [
  { value: 'Discovery', label: 'Discovery' },
  { value: 'Proposal', label: 'Proposal' },
  { value: 'Won', label: 'Won' },
  { value: 'Lost', label: 'Lost' }
];

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openUpdateForm, setOpenUpdateForm] = useState(false);
  const [currentOpp, setCurrentOpp] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    value: 0,
    stage: 'Discovery'
  });

  // Fetch opportunities on component mount
  useEffect(() => {
    fetchOpportunities();
  }, []);

  // Fetch opportunities from API
  const fetchOpportunities = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/opportunities');
      setOpportunities(response.data);
    } catch (err) {
      console.error('Error fetching opportunities:', err);
      setError('Failed to fetch opportunities. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Open update form for editing an opportunity
  const handleUpdateStage = (opp) => {
    setCurrentOpp(opp);
    setFormData({
      title: opp.title,
      value: opp.value,
      stage: opp.stage
    });
    setOpenUpdateForm(true);
  };

  // Submit update form
  const handleUpdateSubmit = async () => {
    try {
      await api.patch(`/opportunities/${currentOpp.id}`, formData);
      setOpenUpdateForm(false);
      fetchOpportunities();
    } catch (err) {
      console.error('Error updating opportunity:', err);
      setError('Failed to update opportunity. Please try again.');
    }
  };

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  return (
    <Layout>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4" component="h1">
            Opportunities
          </Typography>
          <Button 
            variant="outlined" 
            startIcon={<RefreshIcon />} 
            onClick={fetchOpportunities}
          >
            Refresh
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
        ) : opportunities.length === 0 ? (
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body1">
              No opportunities found. Convert leads to create opportunities!
            </Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>Value</TableCell>
                  <TableCell>Stage</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {opportunities.map((opp) => (
                  <TableRow key={opp.id}>
                    <TableCell>{opp.title}</TableCell>
                    <TableCell>{formatCurrency(opp.value)}</TableCell>
                    <TableCell>
                      <Box sx={{ 
                        display: 'inline-block', 
                        px: 1, 
                        py: 0.5, 
                        borderRadius: 1,
                        bgcolor: 
                          opp.stage === 'Won' ? 'success.light' : 
                          opp.stage === 'Lost' ? 'error.light' : 
                          opp.stage === 'Proposal' ? 'info.light' : 
                          'warning.light'
                      }}>
                        {opp.stage}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="outlined" 
                        size="small" 
                        onClick={() => handleUpdateStage(opp)}
                      >
                        Update Stage
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {/* Update Opportunity Dialog */}
      <Dialog open={openUpdateForm} onClose={() => setOpenUpdateForm(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Opportunity</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            name="title"
            label="Title"
            fullWidth
            variant="outlined"
            value={formData.title}
            onChange={handleInputChange}
            required
          />
          <TextField
            margin="dense"
            name="value"
            label="Value ($)"
            type="number"
            fullWidth
            variant="outlined"
            value={formData.value}
            onChange={handleInputChange}
            required
          />
          <TextField
            margin="dense"
            name="stage"
            label="Stage"
            select
            fullWidth
            variant="outlined"
            value={formData.stage}
            onChange={handleInputChange}
          >
            {opportunityStageOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUpdateForm(false)}>Cancel</Button>
          <Button onClick={handleUpdateSubmit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
