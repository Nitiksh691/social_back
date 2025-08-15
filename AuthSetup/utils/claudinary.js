import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';

// Configure Cloudinary with explicit checks
const configureCloudinary = () => {
  const config = {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  };

  console.log('Cloudinary config values:', {
    cloud_name: config.cloud_name ? 'SET' : 'NOT SET',
    api_key: config.api_key ? 'SET' : 'NOT SET',
    api_secret: config.api_secret ? 'SET' : 'NOT SET',
  });

  if (config.cloud_name && config.api_key && config.api_secret) {
    cloudinary.config(config);
    return true;
  }
  return false;
};

const uploadCloudinary = async (localFilePath) => {
  try {
    if (!localFilePath || !fs.existsSync(localFilePath)) {
      return null;
    }

    // Check if Cloudinary is properly configured
    const isConfigured = configureCloudinary();
    
    if (!isConfigured) {
      console.log('Cloudinary not configured, using local fallback');
      return `http://localhost:3000/uploads/${path.basename(localFilePath)}`;
    }

    console.log('Starting Cloudinary upload...');
    
    // Upload with timeout
    const uploadPromise = cloudinary.uploader.upload(localFilePath, {
      resource_type: 'auto',
      timeout: 60000, // 60 seconds timeout
    });

    const response = await Promise.race([
      uploadPromise,
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Cloudinary upload timeout')), 15000)
      )
    ]);

    console.log('Cloudinary upload successful:', response.secure_url);

    // Delete local file
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }

    return response.secure_url;

  } catch (error) {
    console.error('Cloudinary upload failed:', error.message);
    
    // Return local path as fallback
    const filename = path.basename(localFilePath);
    const localUrl = `http://localhost:3000/uploads/${filename}`;
    
    // Move file to uploads directory
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    
    const newPath = path.join(uploadsDir, filename);
    if (fs.existsSync(localFilePath) && !fs.existsSync(newPath)) {
      fs.copyFileSync(localFilePath, newPath);
      fs.unlinkSync(localFilePath);
    }
    
    return localUrl;
  }
};

export default uploadCloudinary;
