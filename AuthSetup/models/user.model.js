// models/user.model.js - Simplified Enhanced Version
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const UserSchema = new Schema({
  // ✅ Basic Info (existing)
  name: { type: String, required: true },
  userName: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profileImg: String, // Keep this simple for now
  bio: { type: String, maxlength: 500 },
  profession: String,
  
  // ✅ NEW: Personal Information
  personalInfo: {
    age: { type: Number, min: 13, max: 120 },
    gender: { 
      type: String, 
      enum: ['male', 'female', 'non-binary', 'prefer-not-to-say'] 
    },
    location: {
      city: String,
      state: String,
      country: String
    },
    relationshipStatus: {
      type: String,
      enum: ['single', 'in-relationship', 'married', 'complicated', 'prefer-not-to-say'],
      default: 'prefer-not-to-say'
    }
  },

  // ✅ NEW: Educational Background
  education: {
    currentStatus: {
      type: String,
      enum: ['school', 'college', 'university', 'graduate', 'working', 'other']
    },
    instituteName: String,
    degree: String,
    fieldOfStudy: String,
    currentSemester: String,
    graduationYear: Number,
    currentlyStudying: String
  },

  // ✅ NEW: Career & Interests
  career: {
    currentJob: String,
    company: String,
    careerInterest: String, // What they want to become
    skills: [String]
  },

  // ✅ NEW: Hobbies & Interests  
  interests: {
    hobbies: [String],
    favoriteBooks: [String],
    favoriteMovies: [String],
    favoriteSports: [String],
    musicGenres: [String]
  },

  // ✅ NEW: Social Links
  socialLinks: {
    instagram: String,
    twitter: String,
    linkedin: String,
    youtube: String,
    website: String
  },

  // ✅ Enhanced preferences
  preferences: {
    favoriteCategories: [{
      type: String,
      enum: [
        "entertainment", "sports", "fashion", "technology", "food", 
        "travel", "music", "gaming", "education", "fitness", 
        "art", "comedy", "lifestyle", "business", "news", "other"
      ]
    }],
    contentLanguage: { type: String, default: "en" },
    isOnboardingCompleted: { type: Boolean, default: false }
  },

  // ✅ NEW: Privacy Settings
  privacy: {
    profileVisibility: { 
      type: String, 
      enum: ['public', 'friends', 'private'], 
      default: 'public' 
    },
    allowMessagesFrom: { 
      type: String, 
      enum: ['everyone', 'friends', 'none'], 
      default: 'friends' 
    },
    showAge: { type: Boolean, default: false },
    showRelationship: { type: Boolean, default: false }
  },

  // ✅ Keep existing fields
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  follower: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  saved: [{ type: mongoose.Schema.Types.ObjectId, refPath: 'savedType' }],
  savedType: [{ type: String, enum: ['Post', 'Reel'] }],
  reel: [{ type: mongoose.Schema.Types.ObjectId, ref: "Reel" }],
  posts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Post" }],
  story: { type: mongoose.Schema.Types.ObjectId, ref: "Story" },

  // ✅ OTP & Security (existing)
  resetOTP: String,
  expiresOTP: Date,
  isOTPVerified: { type: Boolean, default: false }
}, { timestamps: true });

const User = model("User", UserSchema);
export default User;
