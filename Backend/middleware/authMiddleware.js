import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Middleware to verify if a user is logged in
export const protect = async (req, res, next) => {
  let token;

  // Check if the request contains a secure authorization token in the headers
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get the token from the header (Authorization: Bearer <token>)
      token = req.headers.authorization.split(' ')[1];

      // Decode/verify the token using our secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Fetch the user profile from the database (excluding password details) and attach to request
      req.user = await User.findById(decoded.id).select('-password');
      next(); // Success! Move on to the actual API route logic
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, login token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no login token provided' });
  }
};

// Middleware to restrict access based on roles
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // If the logged-in user's role is not included in the allowed list, block them
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `Role (${req.user.role}) is not authorized to perform this action` 
      });
    }
    next();
  };
};