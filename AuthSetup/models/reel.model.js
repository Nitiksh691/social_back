// models/reel.model.js
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const ReelSchema = new Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  media: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  // ✅ NEW: Category System (same as posts)
  category: {
    type: String,
    enum: [
      "entertainment", "sports", "fashion", "technology", "food", 
      "travel", "music", "gaming", "education", "fitness", 
      "art", "comedy", "lifestyle", "business", "news", "other"
    ],
    default: "other",
    required: true
  },
  // ✅ NEW: Tags for better searchability
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  // ✅ NEW: Reel-specific metadata
  duration: {
    type: Number, // in seconds
    default: 30
  },
  isPromoted: {
    type: Boolean,
    default: false
  },
  visibility: {
    type: String,
    enum: ["public", "followers", "private"],
    default: "public"
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }],
  comments: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    message: {
      type: String,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  // ✅ NEW: Analytics fields
  views: {
    type: Number,
    default: 0
  },
  shares: {
    type: Number,
    default: 0
  },
  watchTime: {
    type: Number, // Total watch time in seconds
    default: 0
  }
}, { timestamps: true });

// ✅ NEW: Indexes for better performance
ReelSchema.index({ category: 1, createdAt: -1 });
ReelSchema.index({ tags: 1 });
ReelSchema.index({ author: 1, category: 1 });
ReelSchema.index({ views: -1 }); // For trending reels

const Reel = model("Reel", ReelSchema);
export default Reel;
