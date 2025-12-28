export const requireAuth = (req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || 'http://localhost:5173');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    return res.status(401).json({
      success: false,
      error: 'Unauthorized - Admin access required'
    });
  }

  try {
    const base64Credentials = authHeader.split(' ')[1];
    const credentials = Buffer.from(base64Credentials, 'base64').toString('ascii');
    const [id, password] = credentials.split(':');

    if (
      !process.env.ADMIN_ID ||
      !process.env.ADMIN_PASSWORD ||
      id !== process.env.ADMIN_ID ||
      password !== process.env.ADMIN_PASSWORD
    ) {
      res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || 'http://localhost:5173');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      return res.status(401).json({
        success: false,
        error: 'Unauthorized - Invalid admin credentials'
      });
    }

    next();
  } catch {
    res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || 'http://localhost:5173');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    return res.status(401).json({
      success: false,
      error: 'Unauthorized - Invalid authentication header'
    });
  }
};
