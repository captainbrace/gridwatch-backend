// const jwt = require('jsonwebtoken');

// function authenticateToken(req, res, next) {
//   const authHeader = req.headers.authorization;
//   const token = authHeader && authHeader.startsWith('Bearer ')
//     ? authHeader.split(' ')[1]
//     : null;

//   if (!token) {
//     return res.status(401).json({ error: 'Authentication required.' });
//   }

//   try {
//     const payload = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = payload; // { id, email, role }
//     next();
//   } catch (err) {
//     return res.status(403).json({ error: 'Invalid or expired token.' });
//   }
// }

// function optionalAuth(req, res, next) {
//   const authHeader = req.headers.authorization;
//   const token = authHeader && authHeader.startsWith('Bearer ')
//     ? authHeader.split(' ')[1]
//     : null;
//   if (token) {
//     try {
//       req.user = jwt.verify(token, process.env.JWT_SECRET);
//     } catch (_) {
//       req.user = null;
//     }
//   }
//   next();
// }

// function requireAdmin(req, res, next) {
//   if (!req.user || req.user.role !== 'admin') {
//     return res.status(403).json({ error: 'Admin access required.' });
//   }
//   next();
// }

// module.exports = { authenticateToken, optionalAuth, requireAdmin };

const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, email, role }
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
}

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : null;
  if (token) {
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (_) {
      req.user = null;
    }
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

module.exports = { authenticateToken, optionalAuth, requireAdmin }; 