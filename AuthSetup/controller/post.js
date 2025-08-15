// controller/post.js
import Post from "../models/post.model.js";
import User from "../models/user.model.js";
import uploadCloudinary from "../utils/claudinary.js";

export const uploadPost = async (req, res) => {
  try {
    const { mediaType, description, category, tags } = req.body;
    let media;
    
    if (req.file) {
      media = await uploadCloudinary(req.file.path);
      if (!media) {
        media = `/uploads/${req.file.filename}`;
        console.log('Using local file path:', media);
      }
    }

    if (!media) {
      return res.status(400).json({ error: "Media upload failed" });
    }

    // ✅ NEW: Include category and tags
    const post = await Post.create({
      author: req.user._id,
      mediaType,
      media,
      description,
      category: category || 'other', // Default to 'other' if not provided
      tags: tags ? tags.split(',').map(tag => tag.trim().toLowerCase()) : []
    });

    const user = await User.findById(req.user._id);
    user.posts.push(post._id);
    await user.save();

    const populatedPost = await Post.findById(post._id)
      .populate("author", "name userName profileImg");

    return res.status(200).json({ success: true, post: populatedPost });
  } catch (error) {
    console.error('Upload post error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// ✅ NEW: Get posts by category
export const getPostsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const posts = await Post.find({ category })
      .populate("author", "name userName profileImg")
      .populate("comments.author", "name userName profileImg")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Post.countDocuments({ category });

    return res.status(200).json({
      success: true,
      posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPosts: total
      }
    });
  } catch (error) {
    console.error('Get posts by category error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// ✅ NEW: Get trending posts by category
export const getTrendingPosts = async (req, res) => {
  try {
    const { category } = req.query;
    const timeFrame = new Date();
    timeFrame.setDate(timeFrame.getDate() - 7); // Last 7 days

    const matchStage = {
      createdAt: { $gte: timeFrame }
    };

    if (category && category !== 'all') {
      matchStage.category = category;
    }

    const trendingPosts = await Post.aggregate([
      { $match: matchStage },
      {
        $addFields: {
          likesCount: { $size: "$likes" },
          commentsCount: { $size: "$comments" },
          engagementScore: {
            $add: [
              { $multiply: [{ $size: "$likes" }, 2] },
              { $multiply: [{ $size: "$comments" }, 3] },
              "$views"
            ]
          }
        }
      },
      { $sort: { engagementScore: -1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: "users",
          localField: "author",
          foreignField: "_id",
          as: "author",
          pipeline: [{ $project: { name: 1, userName: 1, profileImg: 1 } }]
        }
      },
      { $unwind: "$author" }
    ]);

    return res.status(200).json({
      success: true,
      posts: trendingPosts
    });
  } catch (error) {
    console.error('Get trending posts error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// ✅ UPDATED: Include category in response
export const getAllPost = async (req, res) => {
  try {
    const { category, tags } = req.query;
    
    let query = {};
    if (category && category !== 'all') {
      query.category = category;
    }
    if (tags) {
      query.tags = { $in: tags.split(',') };
    }

    const posts = await Post.find(query)
      .populate("author", "name userName profileImg")
      .populate("comments.author", "name userName profileImg")
      .sort({ createdAt: -1 });
      
    return res.status(200).json({ success: true, posts });
  } catch (error) {
    console.error('Get all posts error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// ✅ Keep your existing functions (likePost, commentPost, savePost, getSavedPosts)
// Just make sure they return success: true
export const likePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ error: "Post not found" });

    const userIdStr = req.user._id.toString();
    if (post.likes.map(id => id.toString()).includes(userIdStr)) {
      post.likes = post.likes.filter(id => id.toString() !== userIdStr);
    } else {
      post.likes.push(req.user._id);
    }

    // ✅ NEW: Update view count
    post.views = (post.views || 0) + 1;
    
    await post.save();
    await post.populate("author", "name userName profileImg");

    return res.status(200).json({ success: true, post });
  } catch (error) {
    console.error('Like post error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// ✅ Rest of your existing functions with success flags added...
export const commentPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ error: "Post not found" });

    post.comments.push({
      author: req.user._id,
      message
    });

    await post.save();
    await post.populate("comments.author", "name userName profileImg");

    return res.status(200).json({ success: true, post });
  } catch (error) {
    console.error('Comment post error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

export const savePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const user = await User.findById(userId);
    const isSaved = user.saved.includes(postId);

    if (isSaved) {
      user.saved = user.saved.filter(id => id.toString() !== postId);
    } else {
      user.saved.push(postId);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: isSaved ? "Post removed from saved" : "Post saved successfully",
      isSaved: !isSaved
    });

  } catch (error) {
    console.error('Save post error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

export const getSavedPosts = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const user = await User.findById(userId)
      .populate({
        path: "saved",
        populate: {
          path: "author",
          select: "name userName profileImg"
        }
      });

    return res.status(200).json({
      success: true,
      savedPosts: user.saved
    });
  } catch (error) {
    console.error('Get saved posts error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};
