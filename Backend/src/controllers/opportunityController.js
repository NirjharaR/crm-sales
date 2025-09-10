const { readDB, writeDB } = require('../utils/json-store');

// List opportunities - filtered by ownership for reps, all for managers/admins
async function listOpps(req, res) {
  try {
    const db = await readDB();
    let opportunities = db.opportunities;
    
    // Filter opportunities by ownership if user is a rep
    if (req.user.role === 'rep') {
      opportunities = opportunities.filter(opp => opp.ownerId === req.user.id);
    }
    
    res.json(opportunities);
  } catch (error) {
    console.error('List opportunities error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Update an existing opportunity
async function updateOpp(req, res) {
  try {
    const { id } = req.params;
    const { title, value, stage } = req.body;
    
    // Get current database state
    const db = await readDB();
    const oppIndex = db.opportunities.findIndex(opp => opp.id === id);
    
    if (oppIndex === -1) {
      return res.status(404).json({ error: 'Opportunity not found' });
    }
    
    // Update opportunity properties
    const updatedOpp = {
      ...db.opportunities[oppIndex],
      title: title || db.opportunities[oppIndex].title,
      value: value !== undefined ? parseFloat(value) : db.opportunities[oppIndex].value,
      stage: stage || db.opportunities[oppIndex].stage
    };
    
    // Save updated opportunity
    db.opportunities[oppIndex] = updatedOpp;
    await writeDB(db);
    
    res.json(updatedOpp);
  } catch (error) {
    console.error('Update opportunity error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  listOpps,
  updateOpp
};
