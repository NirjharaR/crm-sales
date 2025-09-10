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
  IconButton,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';
import Layout from '../../components/Layout';
import api from '../../lib/api';

const leadStatusOptions = [
  { value: 'New', label: 'New' },
  { value: 'Contacted', label: 'Contacted' },
  { value: 'Qualified', label: 'Qualified' }
];

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openLeadForm, setOpenLeadForm] = useState(false);
  const [openConvertForm, setOpenConvertForm] = useState(false);
  const [openDeleteConfirm, setOpenDeleteConfirm] = useState(false);
  const [currentLead, setCurrentLead] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'New'
  });
  const [convertData, setConvertData] = useState({
    title: '',
    value: 0
  });

  // Fetch leads on component mount
  useEffect(() => {
    fetchLeads();
  }, []);

  // Fetch leads from API
  const fetchLeads = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/leads');
      setLeads(response.data);
    } catch (err) {
      console.error('Error fetching leads:', err);
      setError('Failed to fetch leads. Please try again.');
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

  // Handle convert form input changes
  const handleConvertInputChange = (e) => {
    const { name, value } = e.target;
    setConvertData({
      ...convertData,
      [name]: value
    });
  };

  // Open lead form for creating a new lead
  const handleAddLead = () => {
    setCurrentLead(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      status: 'New'
    });
    setOpenLeadForm(true);
  };

  // Open lead form for editing an existing lead
  const handleEditLead = (lead) => {
    setCurrentLead(lead);
    setFormData({
      name: lead.name,
      email: lead.email,
      phone: lead.phone || '',
      status: lead.status
    });
    setOpenLeadForm(true);
  };

  // Open convert form for converting a lead to opportunity
  const handleOpenConvert = (lead) => {
    setCurrentLead(lead);
    setConvertData({
      title: `${lead.name} - New Opportunity`,
      value: 0
    });
    setOpenConvertForm(true);
  };

  // Open delete confirmation dialog
  const handleOpenDelete = (lead) => {
    setCurrentLead(lead);
    setOpenDeleteConfirm(true);
  };

  // Submit lead form (create or update)
  const handleLeadSubmit = async () => {
    try {
      if (currentLead) {
        // Update existing lead
        await api.patch(`/leads/${currentLead.id}`, formData);
      } else {
        // Create new lead
        await api.post('/leads', formData);
      }
      setOpenLeadForm(false);
      fetchLeads();
    } catch (err) {
      console.error('Error saving lead:', err);
      setError('Failed to save lead. Please try again.');
    }
  };

  // Submit convert form
  const handleConvertSubmit = async () => {
    try {
      await api.post(`/leads/${currentLead.id}/convert`, convertData);
      setOpenConvertForm(false);
      fetchLeads();
    } catch (err) {
      console.error('Error converting lead:', err);
      setError('Failed to convert lead. Please try again.');
    }
  };

  // Delete lead
  const handleDeleteLead = async () => {
    try {
      await api.delete(`/leads/${currentLead.id}`);
      setOpenDeleteConfirm(false);
      fetchLeads();
    } catch (err) {
      console.error('Error deleting lead:', err);
      setError('Failed to delete lead. Please try again.');
    }
  };

  return (
    <Layout>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4" component="h1">
            Leads
          </Typography>
          <Box>
            <Button 
              variant="outlined" 
              startIcon={<RefreshIcon />} 
              onClick={fetchLeads}
              sx={{ mr: 1 }}
            >
              Refresh
            </Button>
            <Button 
              variant="contained" 
              startIcon={<AddIcon />} 
              onClick={handleAddLead}
            >
              Add Lead
            </Button>
          </Box>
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
        ) : leads.length === 0 ? (
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body1">No leads found. Create your first lead!</Typography>
          </Paper>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {leads.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell>{lead.name}</TableCell>
                    <TableCell>{lead.email}</TableCell>
                    <TableCell>{lead.phone}</TableCell>
                    <TableCell>{lead.status}</TableCell>
                    <TableCell align="right">
                      <IconButton 
                        color="primary" 
                        onClick={() => handleEditLead(lead)}
                        size="small"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton 
                        color="error" 
                        onClick={() => handleOpenDelete(lead)}
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                      {lead.status !== 'Qualified' && (
                        <IconButton 
                          color="success" 
                          onClick={() => handleOpenConvert(lead)}
                          size="small"
                        >
                          <ArrowForwardIcon />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {/* Lead Form Dialog */}
      <Dialog open={openLeadForm} onClose={() => setOpenLeadForm(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{currentLead ? 'Edit Lead' : 'Add New Lead'}</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            name="name"
            label="Name"
            fullWidth
            variant="outlined"
            value={formData.name}
            onChange={handleInputChange}
            required
          />
          <TextField
            margin="dense"
            name="email"
            label="Email"
            type="email"
            fullWidth
            variant="outlined"
            value={formData.email}
            onChange={handleInputChange}
            required
          />
          <TextField
            margin="dense"
            name="phone"
            label="Phone"
            fullWidth
            variant="outlined"
            value={formData.phone}
            onChange={handleInputChange}
          />
          <TextField
            margin="dense"
            name="status"
            label="Status"
            select
            fullWidth
            variant="outlined"
            value={formData.status}
            onChange={handleInputChange}
          >
            {leadStatusOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenLeadForm(false)}>Cancel</Button>
          <Button onClick={handleLeadSubmit} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Convert Lead Dialog */}
      <Dialog open={openConvertForm} onClose={() => setOpenConvertForm(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Convert Lead to Opportunity</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Converting {currentLead?.name} to an opportunity
          </Typography>
          <TextField
            margin="dense"
            name="title"
            label="Opportunity Title"
            fullWidth
            variant="outlined"
            value={convertData.title}
            onChange={handleConvertInputChange}
            required
          />
          <TextField
            margin="dense"
            name="value"
            label="Value ($)"
            type="number"
            fullWidth
            variant="outlined"
            value={convertData.value}
            onChange={handleConvertInputChange}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConvertForm(false)}>Cancel</Button>
          <Button onClick={handleConvertSubmit} variant="contained" color="success">
            Convert
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteConfirm} onClose={() => setOpenDeleteConfirm(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the lead "{currentLead?.name}"?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteConfirm(false)}>Cancel</Button>
          <Button onClick={handleDeleteLead} variant="contained" color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
