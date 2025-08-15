// utils/generateToken.js
import jwt from 'jsonwebtoken';

export const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  
  if (!userId) {
    throw new Error('User ID is required to generate token');
  }
  
  return jwt.sign({ userId: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};
