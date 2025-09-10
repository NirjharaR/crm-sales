const express = require('express');
const cors = require('cors');
const leadController = require('./controllers/leadController');
const oppController = require('./controllers/opportunityController');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Mock user middleware for testing (bypasses authentication)
app.use((req, res, next) => {
  if (req.path.startsWith('/api/leads') || req.path.startsWith('/api/opportunities')) {
    req.user = { id: 'u3', role: 'rep' }; // Mock user for testing
  }
  next();
});

// Health check endpoint for Render
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Digital CRM API is running' });
});


// Leads routes
app.get('/api/leads', leadController.listLeads);
app.post('/api/leads', leadController.createLead);
app.patch('/api/leads/:id', leadController.updateLead);
app.delete('/api/leads/:id', leadController.deleteLead);
app.post('/api/leads/:id/convert', leadController.convertLead);

// Opportunities routes
app.get('/api/opportunities', oppController.listOpps);
app.patch('/api/opportunities/:id', oppController.updateOpp);

module.exports = app;
