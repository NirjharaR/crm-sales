const { readDB } = require('../utils/json-store');

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}

function allowOwnerOrRoles(modelName, idParam = 'id') {
  return async (req, res, next) => {
    const { [idParam]: recId } = req.params;
    const db = await readDB();
    const rec = db[modelName].find(r => r.id === recId);
    
    if (!rec) {
      return res.status(404).json({ error: 'Not found' });
    }
    
    if (req.user.role === 'admin' || 
        req.user.role === 'manager' || 
        rec.ownerId === req.user.id) {
      next();
    } else {
      res.status(403).json({ error: 'Forbidden' });
    }
  };
}

module.exports = {
  requireRole,
  allowOwnerOrRoles
};
