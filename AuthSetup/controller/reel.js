// controller/reel.js
import Reel from "../models/reel.model.js";
import User from "../models/user.model.js";
import uploadCloudinary from "../utils/claudinary.js";

export const uploadReel = async(req,res) => {
    try {
        const { description, category, tags, duration } = req.body;
        let media;
        if(req.file){
            media = await uploadCloudinary(req.file.path);
        }
        
        if (!media) {
            return res.status(400).json({ error: "Failed to upload media" });
        }
        
        // ✅ NEW: Include category and other fields
        const reel = await Reel.create({
            author: req.user._id,
            media,
            description,
            category: category || 'other',
            tags: tags ? tags.split(',').map(tag => tag.trim().toLowerCase()) : [],
            duration: duration || 30
        });
        
        const user = await User.findById(req.user._id);
        user.reel.push(reel._id);
        await user.save();
        
        const populateReel = await Reel.findById(reel._id)
            .populate("author", "name userName profileImg");
        
        return res.status(200).json({ success: true, reel: populateReel });
    } catch (error) {
        console.error('Upload reel error:', error);
        return res.status(500).json({ error: "Something went wrong" });
    }
}

// ✅ NEW: Get reels by category
export const getReelsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const reels = await Reel.find({ category })
      .populate("author", "name userName profileImg")
      .populate("comments.author", "name userName profileImg")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Reel.countDocuments({ category });

    return res.status(200).json({
      success: true,
      reels,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalReels: total
      }
    });
  } catch (error) {
    console.error('Get reels by category error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// ✅ UPDATED: Your existing functions with categories
export const getallReel = async (req,res) => {
    try {
        const { category, tags } = req.query;
        
        let query = {};
        if (category && category !== 'all') {
            query.category = category;
        }
        if (tags) {
            query.tags = { $in: tags.split(',') };
        }

        const reels = await Reel.find(query)
            .populate("author", "name userName profileImg")
            .populate("comments.author", "name userName profileImg")
            .sort({ createdAt: -1 });
        
        return res.status(200).json({ success: true, reels });

    } catch (error) {
        console.error('Get all reels error:', error);
        return res.status(500).json({ error: "Something went wrong" });
    }
}

// ✅ Keep your existing like and comment functions - they're already good!
export const like = async(req,res) => {
    try {
        const reelId = req.params.reelId;
        const reel = await Reel.findById(reelId);
        
        if (!reel) {
            return res.status(404).json({ error: 'Reel not found' });
        }
        
        if (reel.likes.includes(req.user._id)) {
            reel.likes = reel.likes.filter((id) => id.toString() !== req.user._id.toString());
        } else {
            reel.likes.push(req.user._id);
        }
        
        // ✅ NEW: Update view count
        reel.views = (reel.views || 0) + 1;
        
        await reel.save();
        await reel.populate("author", "name userName profileImg");
        
        return res.status(200).json({ success: true, reel });

    } catch (error) {
        console.error('Like reel error:', error);
        return res.status(500).json({ error: "Something went wrong" });
    }
}

// ✅ Your comment function is already perfect!
export const comment = async (req,res) => {
    try {
        const reelId = req.params.reelId;
        const { message } = req.body;
        
        const reel = await Reel.findById(reelId);
        
        if (!reel) {
            return res.status(404).json({ error: 'Reel not found' });
        }
        
        if (!message || !message.trim()) {
            return res.status(400).json({ error: 'Comment message is required' });
        }
        
        reel.comments.push({
            author: req.user._id,
            message: message.trim()
        });
        
        await reel.save();
        await reel.populate("author", "name userName profileImg");
        await reel.populate("comments.author", "name userName profileImg");
        
        return res.status(200).json({ success: true, reel });

    } catch (error) {
        console.error('Comment reel error:', error);
        return res.status(500).json({ error: "Something went wrong" });
    }
}
