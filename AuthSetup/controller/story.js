import Story from "../models/story.model.js";
import User from "../models/user.model.js";
import uploadCloudinary from "../utils/claudinary.js";

export const uploadStory = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.story) {
      await Story.findByIdAndDelete(user.story);
      user.story = null;
    }

    const { mediaType, description } = req.body;
    if (!req.file) {
      return res.status(400).json({ error: "Media is required" });
    }

    // Upload with timeout handling
    const uploadPromise = uploadCloudinary(req.file.path);
    
    let media;
    try {
      media = await Promise.race([
        uploadPromise,
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Upload timeout')), 20000)
        )
      ]);
    } catch (uploadError) {
      console.error('Upload error:', uploadError);
      // Use local fallback
      const filename = path.basename(req.file.path);
      media = `http://localhost:3000/uploads/${filename}`;
    }
    
    if (!media) {
      return res.status(400).json({ error: "Failed to upload media" });
    }

    const story = await Story.create({
      author: user._id,
      media,
      mediaType: mediaType || 'photo',
      description: description || ''
    });

    user.story = story._id;
    await user.save();

    const populatedStory = await Story.findById(story._id)
      .populate("author", "name userName profileImg")
      .populate("views", "name userName profileImg");

    return res.status(201).json({
      message: "Story uploaded successfully",
      story: populatedStory
    });
    
  } catch (error) {
    console.error('Story upload error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};
export const viewerStory = async (req, res) => {
  try {
    const storyID = req.params.storyID;
    const story = await Story.findById(storyID);
    if (!story) return res.status(404).json({ error: "Story not found" });

    const viewersID = story.views.map(v => v.toString());
    
    // ✅ If already viewed, return success instead of error
    if (viewersID.includes(req.user._id.toString())) {
      const populatedStory = await Story.findById(storyID)
        .populate("author", "name userName profileImg")
        .populate("views", "name userName profileImg");
        
      return res.status(200).json({
        message: "Story already viewed",
        story: populatedStory
      });
    }

    // Add new view
    story.views.push(req.user._id);
    await story.save();

    const populatedStory = await Story.findById(storyID)
      .populate("author", "name userName profileImg")
      .populate("views", "name userName profileImg");

    return res.status(200).json({
      message: "Story viewed successfully",
      story: populatedStory
    });
  } catch (error) {
    console.error('View story error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// Add these functions to your existing story controller

// Get all stories (grouped by users)
export const getAllStories = async (req, res) => {
  try {
    const stories = await Story.find()
      .populate("author", "name userName profileImg")
      .populate("views", "name userName profileImg")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Stories fetched successfully",
      stories
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// Like a story
export const likeStory = async (req, res) => {
  try {
    const { storyID } = req.params;
    const story = await Story.findById(storyID);
    if (!story) return res.status(404).json({ error: "Story not found" });

    const userIdStr = req.user._id.toString();
    if (story.likes.map(id => id.toString()).includes(userIdStr)) {
      story.likes = story.likes.filter(id => id.toString() !== userIdStr);
    } else {
      story.likes.push(req.user._id);
    }

    await story.save();
    await story.populate("author", "name userName profileImg");

    return res.status(200).json({ 
      message: "Story liked/unliked successfully",
      story 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// Comment on a story
export const commentStory = async (req, res) => {
  try {
    const { storyID } = req.params;
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const story = await Story.findById(storyID);
    if (!story) return res.status(404).json({ error: "Story not found" });

    story.comments.push({
      author: req.user._id,
      message
    });

    await story.save();
    await story.populate("comments.author", "name userName profileImg");

    return res.status(200).json({ 
      message: "Comment added successfully",
      story 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};
