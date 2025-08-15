import User from "../models/user.model.js";
import uploadCloudinary from "../utils/claudinary.js";

export const getCurrentUser = async (req, res) => {
  try {
    // ✅ FIXED: Only use req.user._id
    const userId = req.user._id;
    if (!userId) return res.status(400).json({ error: "User ID missing in request" });

    const user = await User.findById(userId)
      .select("-password")
      .populate("posts reel story");

    if (!user) return res.status(404).json({ error: "User not found" });

    return res.status(200).json(user);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

export const editProfile = async (req, res) => {
  try {
    const { bio, profession, name, userName } = req.body;
    // ✅ FIXED: Only use req.user._id
    const userId = req.user._id;
    if (!userId) return res.status(400).json({ error: "User ID missing in request" });

    const user = await User.findById(userId).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });

    const sameUserWithUserName = await User.findOne({ userName });
    if (sameUserWithUserName && sameUserWithUserName._id.toString() !== userId.toString()) {
      return res.status(400).json({ error: "Username already exists" });
    }

    let profileImg = user.profileImg;
    if (req.file) {
      profileImg = await uploadCloudinary(req.file.path);
    }

    user.name = name;
    user.userName = userName;
    user.bio = bio;
    user.profession = profession;
    user.profileImg = profileImg;

    await user.save();
    return res.status(200).json({ message: "Profile updated successfully", user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// ✅ Rest of your user controller functions are correct as they already use req.user._id
export const getProfile = async (req, res) => {
  try {
    console.log('=== PROFILE LOAD DEBUG ===');
    const rawUsername = req.params.userName || req.params.username;
    
    if (!rawUsername) {
      return res.status(400).json({ error: "Username parameter is required" });
    }
    
    const userName = decodeURIComponent(rawUsername);
    console.log('1. Looking for user:', userName);
    
    const user = await User.findOne({ userName })
      .select("-password")
      .populate('follower', 'name userName profileImg')
      .populate('following', 'name userName profileImg')
      .populate('posts')
      .populate('reel');
    
    console.log('2. User found:', !!user);
    console.log('3. Followers count:', user?.follower?.length);
    console.log('4. Following count:', user?.following?.length);
    console.log('5. Followers data:', user?.follower);
    console.log('6. Following data:', user?.following);
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    return res.status(200).json(user);
  } catch (error) {
    console.error('Profile load error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};



export const followUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id; // ✅ Already correct

    if (userId === currentUserId.toString()) {
      return res.status(400).json({ error: "You cannot follow yourself" });
    }

    const userToFollow = await User.findById(userId);
    if (!userToFollow) {
      return res.status(404).json({ error: "User not found" });
    }

    const currentUser = await User.findById(currentUserId);

    // Check if already following
    const isFollowing = currentUser.following.includes(userId);

    if (isFollowing) {
      // Unfollow
      currentUser.following = currentUser.following.filter(
        id => id.toString() !== userId
      );
      userToFollow.follower = userToFollow.follower.filter(
        id => id.toString() !== currentUserId.toString()
      );
    } else {
      // Follow
      currentUser.following.push(userId);
      userToFollow.follower.push(currentUserId);
    }

    await currentUser.save();
    await userToFollow.save();

    return res.status(200).json({
      message: isFollowing ? "User unfollowed successfully" : "User followed successfully",
      isFollowing: !isFollowing,
      followerCount: userToFollow.follower.length,
      followingCount: currentUser.following.length
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// ✅ All other functions in user controller are already correct
export const getFollowers = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId)
      .populate("follower", "name userName profileImg")
      .select("follower");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(200).json({
      followers: user.follower
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

export const getFollowing = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId)
      .populate("following", "name userName profileImg")
      .select("following");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(200).json({
      following: user.following
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

export const searchUsers = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: "Search query is required" });
    }

    const users = await User.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { userName: { $regex: query, $options: 'i' } }
      ]
    })
    .select("name userName profileImg bio follower following")
    .limit(20);

    return res.status(200).json({
      users: users
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

export const getSuggestedUsers = async (req, res) => {
  try {
    const currentUserId = req.user._id; // ✅ Already correct
    const currentUser = await User.findById(currentUserId);

    // Get users not followed by current user
    const suggestedUsers = await User.find({
      _id: { 
        $ne: currentUserId,
        $nin: currentUser.following 
      }
    })
    .select("name userName profileImg bio follower")
    .limit(10)
    .sort({ createdAt: -1 }); // Most recent users first

    return res.status(200).json({
      suggestedUsers: suggestedUsers
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};

// controller/user.js - Add this new method
export const completeOnboarding = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      userName,
      bio,
      profession,
      personalInfo,
      education,
      career,
      interests,
      socialLinks,
      preferences,
      privacy
    } = req.body;

    // Check if username is already taken
    if (userName) {
      const existingUser = await User.findOne({ 
        userName, 
        _id: { $ne: userId } 
      });
      if (existingUser) {
        return res.status(400).json({ error: "Username already taken" });
      }
    }

    // Handle profile image upload
    let profileImg;
    if (req.file) {
      profileImg = await uploadCloudinary(req.file.path);
    }

    // Update user with all onboarding data
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        userName: userName || req.user.userName,
        bio: bio || '',
        profession: profession || '',
        profileImg: profileImg || req.user.profileImg,
        personalInfo: personalInfo || {},
        education: education || {},
        career: career || {},
        interests: interests || {},
        socialLinks: socialLinks || {},
        preferences: {
          ...preferences,
          isOnboardingCompleted: true
        },
        privacy: privacy || {}
      },
      { new: true }
    ).select('-password');

    return res.status(200).json({
      success: true,
      message: "Onboarding completed successfully!",
      user: updatedUser
    });

  } catch (error) {
    console.error('Complete onboarding error:', error);
    return res.status(500).json({ error: "Something went wrong" });
  }
};
