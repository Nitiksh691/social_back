import express from 'express';
import { 
  uploadPost, 
  getAllPost, 
  likePost, 
  commentPost ,
  savePost,
  getSavedPosts,
  getPostsByCategory,
  getTrendingPosts,


} from '../controller/post.js';
import protect from '../middleware/authmiddleware.js';
import { upload } from '../utils/multer.js';

const router = express.Router();

// Create a new post
router.post('/upload', protect, upload.single('media'), uploadPost);

// Get all posts for current user
router.get('/all', protect, getAllPost);

// Like/unlike a post
router.put('/like/:postId', protect, likePost);

// Add comment to a post
router.post('/comment/:postId', protect, commentPost);

router.post('/save/:postId', protect, savePost);
router.get('/saved', protect, getSavedPosts);

router.get('/category/:category', protect, getPostsByCategory);
router.get('/trending', protect, getTrendingPosts);

export default router;