// models/User.js
import mongoose, { Mongoose } from "mongoose";

const { Schema, model } = mongoose;

const PostSchema = new Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true
  },
  mediaType: {
    type: String,
    enum:["video","photo"],
    required:true
  },
  media: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  category:{
    type:String,
    enum:[
      "entertainment", "sports", "fashion", "technology", "food", 
      "travel", "music", "gaming", "education", "fitness", 
      "art", "comedy", "lifestyle", "business", "news", "other","College Life","Day in My Life"
    ],
    required:true,
    default:"other"
  },
  tags:[{
    type:String,
    required:true,
    lowercase:true
  }],
  visibility:{
    type:String,
    enum:["public","private","followers"],
    default:"public"
  },
  likes:[
    {
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    }
  ],
  comments:[
    {
      author:{  type:mongoose.Schema.Types.ObjectId,
        ref:"User"
      },
      message:{
        type:String,
        required:true
      }

    }
  ],
     createdAt: {
      type: Date,
      default: Date.now
    },
     views: {
    type: Number,
    default: 0
  },
  shares: {
    type: Number,
    default: 0
  }
  
});

PostSchema.index({ category: 1, createdAt: -1 });
PostSchema.index({ tags: 1 });
PostSchema.index({ author: 1, category: 1 });

const Post = model("Post", PostSchema);
export default Post;
