const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
  }
  try {
    const secret = process.env.JWT_SECRET || 'secret_key';
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

const adminMiddleware = (req, res, next) => {
  authMiddleware(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required.' });
    }
    next();
  });
};

const shopOwnerMiddleware = (req, res, next) => {
  authMiddleware(req, res, () => {
    if (req.user.role !== 'shop' && req.user.role !== 'shop_owner' && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Shop owner access required.' });
    }
    next();
  });
};

module.exports = { authMiddleware, adminMiddleware, shopOwnerMiddleware };
