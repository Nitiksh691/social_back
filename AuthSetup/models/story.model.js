import mongoose from "mongoose";

const { Schema, model } = mongoose;

const StorySchema = new Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  mediaType: {
    type: String,
    enum: ["video", "photo"],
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
    }
  }],
  views: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }],
  createdAt: {
    type: Date,  // Changed from Date() to Date
    default: Date.now,  // Removed parentheses ()
    expires: 86400  // Document will auto-delete after 24 hours
  }
});

const Story = model("Story", StorySchema);
export default Story;