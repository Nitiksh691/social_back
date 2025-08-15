// routes/auth.js
import express from 'express';
import { getCurrentUser,editProfile, getProfile, followUser, getFollowers, getFollowing, searchUsers, getSuggestedUsers ,completeOnboarding} from '../controller/user.js';
import { upload } from '../utils/multer.js';
import protect from '../middleware/authmiddleware.js';


const router = express.Router();

router.get('/me',protect, getCurrentUser);
router.get("/getProfile/:userName",protect,getProfile)
router.post("/editProfile",protect,upload.single("profileImg"),editProfile)
router.post("/follow/:userId", protect, followUser);
router.get("/followers/:userId", protect, getFollowers);
router.get("/following/:userId", protect, getFollowing);
router.get("/search", protect, searchUsers);
router.get("/suggested", protect, getSuggestedUsers);


router.post('/complete-onboarding', protect, upload.single('profileImg'), completeOnboarding);


export default router;
