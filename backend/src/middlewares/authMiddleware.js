const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    req.user = decoded; // Contains user_id, org_id, role
    
    // Explicitly enforce that all authenticated API calls inject org_id into the context
    // if req.user has an org_id
    if (!req.user.org_id && req.path !== '/auth/login') {
      // Allow them to exist if they are not yet assigned to an org, but for this spec, 
      // most operations require an org_id. Let controller handle specific cases.
    }
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

module.exports = authMiddleware;
