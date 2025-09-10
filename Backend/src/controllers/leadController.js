const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB } = require('../utils/json-store');

// List leads - filtered by ownership for reps, all for managers/admins
async function listLeads(req, res) {
  try {
    const db = await readDB();
    let leads = db.leads;
    
    // Filter leads by ownership if user is a rep
    if (req.user.role === 'rep') {
      leads = leads.filter(lead => lead.ownerId === req.user.id);
    }
    
    res.json(leads);
  } catch (error) {
    console.error('List leads error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Create a new lead
async function createLead(req, res) {
  try {
    const { name, email, phone, status = 'New' } = req.body;
    
    // Validation
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    
    const newLead = {
      id: uuidv4(),
      name,
      email,
      phone: phone || '',
      status,
      ownerId: req.user.id
    };
    
    // Save lead to database
    const db = await readDB();
    db.leads.push(newLead);
    await writeDB(db);
    
    res.status(201).json(newLead);
  } catch (error) {
    console.error('Create lead error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Update an existing lead
async function updateLead(req, res) {
  try {
    const { id } = req.params;
    const { name, email, phone, status } = req.body;
    
    // Get current database state
    const db = await readDB();
    const leadIndex = db.leads.findIndex(lead => lead.id === id);
    
    if (leadIndex === -1) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    
    // Update lead properties
    const updatedLead = {
      ...db.leads[leadIndex],
      name: name || db.leads[leadIndex].name,
      email: email || db.leads[leadIndex].email,
      phone: phone !== undefined ? phone : db.leads[leadIndex].phone,
      status: status || db.leads[leadIndex].status
    };
    
    // Save updated lead
    db.leads[leadIndex] = updatedLead;
    await writeDB(db);
    
    res.json(updatedLead);
  } catch (error) {
    console.error('Update lead error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Delete a lead
async function deleteLead(req, res) {
  try {
    const { id } = req.params;
    
    // Get current database state
    const db = await readDB();
    const leadIndex = db.leads.findIndex(lead => lead.id === id);
    
    if (leadIndex === -1) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    
    // Remove lead from database
    db.leads.splice(leadIndex, 1);
    await writeDB(db);
    
    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Convert lead to opportunity
async function convertLead(req, res) {
  try {
    const { id } = req.params;
    const { title, value } = req.body;
    
    // Validation
    if (!title || value === undefined) {
      return res.status(400).json({ error: 'Title and value are required' });
    }
    
    // Get current database state
    const db = await readDB();
    const lead = db.leads.find(lead => lead.id === id);
    
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    
    // Create new opportunity
    const newOpportunity = {
      id: uuidv4(),
      title: title || `${lead.name} - New Opportunity`,
      value: parseFloat(value) || 0,
      stage: 'Discovery',
      ownerId: lead.ownerId,
      leadId: lead.id
    };
    
    // Update lead status to Qualified
    const leadIndex = db.leads.findIndex(l => l.id === id);
    db.leads[leadIndex].status = 'Qualified';
    
    // Save opportunity and updated lead
    db.opportunities.push(newOpportunity);
    await writeDB(db);
    
    res.status(201).json({
      lead: db.leads[leadIndex],
      opportunity: newOpportunity
    });
  } catch (error) {
    console.error('Convert lead error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  listLeads,
  createLead,
  updateLead,
  deleteLead,
  convertLead
};
