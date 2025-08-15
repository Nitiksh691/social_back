import express from 'express';
import { 
  uploadStory, 
  viewStory 
} from '../controller/story.controller.js';
import protect from '../middleware/authmiddleware.js';
import { upload } from '../utils/multer.js';

const router = express.Router();
router.post('/upload', protect, upload.single('media'), uploadStory);
router.put('/view/:storyId', protect, viewStory);

export default router;