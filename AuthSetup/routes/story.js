import express from 'express';
import { 
  uploadStory, 
  viewerStory,
  getAllStories,
  likeStory,
  commentStory
} from '../controller/story.js';
import protect from '../middleware/authmiddleware.js';
import { upload } from '../utils/multer.js';

const router = express.Router();

// Upload a new story
router.post('/upload', protect, upload.single('media'), uploadStory);

// Get all stories
router.get('/all', protect, getAllStories);

// View a story
router.put('/view/:storyID', protect, viewerStory);

// Like a story
router.put('/like/:storyID', protect, likeStory);

// Comment on a story
router.post('/comment/:storyID', protect, commentStory);

export default router;
