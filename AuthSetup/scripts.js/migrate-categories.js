// scripts/migrate-categories.js
import mongoose from 'mongoose';
import Post from '../models/post.model.js';
import Reel from '../models/reel.model.js';
import User from '../models/user.model.js';

const migrateExistingData = async () => {
  try {
    console.log('🚀 Starting category migration...');

    // 1. Update existing posts with default category
    const postsUpdated = await Post.updateMany(
      { category: { $exists: false } },
      { 
        $set: { 
          category: 'other',
          tags: [],
          views: 0,
          shares: 0,
          visibility: 'public',
          isPromoted: false
        }
      }
    );
    console.log(`✅ Updated ${postsUpdated.modifiedCount} posts`);

    // 2. Update existing reels with default category
    const reelsUpdated = await Reel.updateMany(
      { category: { $exists: false } },
      { 
        $set: { 
          category: 'other',
          tags: [],
          views: 0,
          shares: 0,
          duration: 30,
          visibility: 'public',
          isPromoted: false,
          watchTime: 0
        }
      }
    );
    console.log(`✅ Updated ${reelsUpdated.modifiedCount} reels`);

    // 3. Update existing users with preferences
    const usersUpdated = await User.updateMany(
      { preferences: { $exists: false } },
      { 
        $set: { 
          preferences: {
            favoriteCategories: [],
            contentLanguage: 'en',
            isOnboardingCompleted: false,
            allowAdultContent: false
          },
          analytics: {
            totalViews: 0,
            totalLikes: 0,
            engagementRate: 0,
            lastActiveAt: new Date()
          }
        }
      }
    );
    console.log(`✅ Updated ${usersUpdated.modifiedCount} users`);

    console.log('🎉 Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
  }
};

// Run migration
migrateExistingData();
