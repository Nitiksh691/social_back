import express from 'express';
import { 
  uploadReel, 
  getallReel, 
  like, 
  comment,
  getReelsByCategory 
} from '../controller/reel.js';
import protect from '../middleware/authmiddleware.js';
import { upload } from '../utils/multer.js';

const router = express.Router();

// Upload a new reel
router.post('/upload', protect, upload.single('media'), uploadReel);

// Get all reels
router.get('/all', protect, getallReel);

// Like/unlike a reel - ✅ This is correct (:reelId)
router.put('/like/:reelId', protect, like);

// Add comment to a reel - ✅ This is correct (:reelId)
router.post('/comment/:reelId', protect, comment);

router.get('/category/:category', protect, getReelsByCategory)

export default router;
