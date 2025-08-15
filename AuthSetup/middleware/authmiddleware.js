import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

const protect = async (req, res, next) => {
  let token;

  if (req.cookies.token) {
    try {
      token = req.cookies.token;
      console.log('🔐 Auth: Token found in cookies'); // Debug log
      
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('✅ Auth: Token verified for user:', decoded.userId); // Debug log
      
      // Get user from token - now using correct field name
      req.user = await User.findById(decoded.userId).select('-password'); 
      
      if (!req.user) {
        console.log('❌ Auth: User not found in database'); // Debug log
        return res.status(401).json({ error: 'User not found' });
      }
      
      console.log('✅ Auth: User authenticated:', req.user._id); // Debug log
      next();
    } catch (error) {
      console.error('❌ Auth error details:', error.message); // Enhanced debug log
      
      // Clear the invalid cookie
      res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      });
      
      return res.status(401).json({ error: 'Invalid token, please login again' });
    }
  } else {
    console.log('❌ Auth: No token found in cookies'); // Debug log
    return res.status(401).json({ error: 'Not authorized, no token' });
  }
};

export default protect;
