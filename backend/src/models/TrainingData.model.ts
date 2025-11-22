import mongoose, { Document, Schema } from 'mongoose';

export interface ITrainingData extends Document {
  userId: mongoose.Types.ObjectId;
  question: string;
  questionType: 'tarot' | 'horoscope' | 'magic8ball' | 'fortunecookie' | 'numerology' | 'ai_chat' | 'general';
  category: 'love' | 'career' | 'health' | 'finance' | 'relationships' | 'spiritual' | 'general';
  sentiment: 'positive' | 'negative' | 'neutral' | 'anxious' | 'hopeful';
  complexity: 'simple' | 'moderate' | 'complex';
  userContext: {
    zodiacSign?: string;
    age?: number;
    subscription: string;
    totalReadings: number;
    readingStreak: number;
    preferredLanguage: string;
    timeOfDay: string;
    deviceType: string;
  };
  aiResponse?: string;
  userRating?: number;
  userFeedback?: string;
  responseQuality: {
    relevance: number; // 1-5
    helpfulness: number; // 1-5
    accuracy: number; // 1-5
    personalization: number; // 1-5
  };
  metadata: {
    timestamp: Date;
    sessionId: string;
    ipAddress?: string;
    userAgent?: string;
    referrer?: string;
    [key: string]: any;
  };
  tags?: string[];
  isTrainingData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const trainingDataSchema = new Schema<ITrainingData>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    question: {
      type: String,
      required: true,
      maxlength: 1000,
      index: 'text',
    },
    questionType: {
      type: String,
      required: true,
      enum: ['tarot', 'horoscope', 'magic8ball', 'fortunecookie', 'numerology', 'ai_chat', 'general'],
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: ['love', 'career', 'health', 'finance', 'relationships', 'spiritual', 'general'],
      index: true,
    },
    sentiment: {
      type: String,
      required: true,
      enum: ['positive', 'negative', 'neutral', 'anxious', 'hopeful'],
      index: true,
    },
    complexity: {
      type: String,
      required: true,
      enum: ['simple', 'moderate', 'complex'],
      index: true,
    },
    userContext: {
      zodiacSign: {
        type: String,
        enum: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']
      },
      age: {
        type: Number,
        min: 13,
        max: 120
      },
      subscription: {
        type: String,
        enum: ['free', 'premium', 'pro'],
        required: true
      },
      totalReadings: {
        type: Number,
        default: 0
      },
      readingStreak: {
        type: Number,
        default: 0
      },
      preferredLanguage: {
        type: String,
        default: 'en'
      },
      timeOfDay: {
        type: String,
        enum: ['morning', 'afternoon', 'evening', 'night']
      },
      deviceType: {
        type: String,
        enum: ['mobile', 'desktop', 'tablet', 'unknown']
      }
    },
    aiResponse: {
      type: String,
      maxlength: 2000,
    },
    userRating: {
      type: Number,
      min: 1,
      max: 5,
      index: true,
    },
    userFeedback: {
      type: String,
      maxlength: 500,
    },
    responseQuality: {
      relevance: {
        type: Number,
        min: 1,
        max: 5,
        default: 3
      },
      helpfulness: {
        type: Number,
        min: 1,
        max: 5,
        default: 3
      },
      accuracy: {
        type: Number,
        min: 1,
        max: 5,
        default: 3
      },
      personalization: {
        type: Number,
        min: 1,
        max: 5,
        default: 3
      }
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {}
    },
    tags: [{
      type: String,
      maxlength: 50,
    }],
    isTrainingData: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for better query performance
trainingDataSchema.index({ userId: 1, createdAt: -1 });
trainingDataSchema.index({ userId: 1, questionType: 1, createdAt: -1 });
trainingDataSchema.index({ userId: 1, category: 1, createdAt: -1 });
trainingDataSchema.index({ userId: 1, sentiment: 1, createdAt: -1 });
trainingDataSchema.index({ questionType: 1, category: 1, createdAt: -1 });
trainingDataSchema.index({ category: 1, sentiment: 1, createdAt: -1 });
trainingDataSchema.index({ userRating: 1, createdAt: -1 });
trainingDataSchema.index({ isTrainingData: 1, createdAt: -1 });

// Text index for search functionality
trainingDataSchema.index({
  question: 'text',
  aiResponse: 'text',
  userFeedback: 'text'
});

// Virtual for data age
trainingDataSchema.virtual('age').get(function() {
  return Math.floor((Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24));
});

// Method to add tags
trainingDataSchema.methods.addTag = function(tag: string) {
  if (!this.tags) this.tags = [];
  if (!this.tags.includes(tag) && this.tags.length < 10) {
    this.tags.push(tag);
  }
  return this.save();
};

// Method to remove tag
trainingDataSchema.methods.removeTag = function(tag: string) {
  if (this.tags) {
    this.tags = this.tags.filter((t: string) => t !== tag);
  }
  return this.save();
};

// Method to update response quality
trainingDataSchema.methods.updateResponseQuality = function(quality: Partial<ITrainingData['responseQuality']>) {
  this.responseQuality = { ...this.responseQuality, ...quality };
  return this.save();
};

// Static method to get user's training data stats
trainingDataSchema.statics.getUserTrainingStats = function(userId: string) {
  return this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalQuestions: { $sum: 1 },
        avgRating: { $avg: '$userRating' },
        avgRelevance: { $avg: '$responseQuality.relevance' },
        avgHelpfulness: { $avg: '$responseQuality.helpfulness' },
        avgAccuracy: { $avg: '$responseQuality.accuracy' },
        avgPersonalization: { $avg: '$responseQuality.personalization' },
        questionTypes: { $addToSet: '$questionType' },
        categories: { $addToSet: '$category' },
        sentiments: { $addToSet: '$sentiment' },
        lastQuestion: { $max: '$createdAt' }
      }
    }
  ]);
};

// Static method to get popular question patterns
trainingDataSchema.statics.getPopularPatterns = function(limit: number = 10) {
  return this.aggregate([
    {
      $group: {
        _id: {
          category: '$category',
          sentiment: '$sentiment',
          complexity: '$complexity'
        },
        count: { $sum: 1 },
        avgRating: { $avg: '$userRating' },
        avgPersonalization: { $avg: '$responseQuality.personalization' }
      }
    },
    { $sort: { count: -1 } },
    { $limit: limit }
  ]);
};

// Static method to get training data for AI model
trainingDataSchema.statics.getTrainingDataForModel = function(
  limit: number = 1000,
  minRating: number = 3
) {
  return this.find({
    userRating: { $gte: minRating },
    isTrainingData: true
  })
  .sort({ createdAt: -1 })
  .limit(limit)
  .select('question questionType category sentiment complexity userContext aiResponse userRating responseQuality');
};

// Static method to get user behavior patterns
trainingDataSchema.statics.getUserBehaviorPatterns = function() {
  return this.aggregate([
    {
      $group: {
        _id: {
          subscription: '$userContext.subscription',
          ageGroup: {
            $switch: {
              branches: [
                { case: { $lt: ['$userContext.age', 18] }, then: 'teen' },
                { case: { $lt: ['$userContext.age', 25] }, then: 'young_adult' },
                { case: { $lt: ['$userContext.age', 35] }, then: 'adult' },
                { case: { $lt: ['$userContext.age', 50] }, then: 'middle_aged' },
                { case: { $lt: ['$userContext.age', 65] }, then: 'mature' }
              ],
              default: 'senior'
            }
          },
          zodiacSign: '$userContext.zodiacSign'
        },
        questionCount: { $sum: 1 },
        avgRating: { $avg: '$userRating' },
        favoriteCategories: { $addToSet: '$category' },
        favoriteSentiments: { $addToSet: '$sentiment' }
      }
    },
    { $sort: { questionCount: -1 } }
  ]);
};

// Static method to get AI response quality metrics
trainingDataSchema.statics.getAIResponseQuality = function() {
  return this.aggregate([
    {
      $group: {
        _id: null,
        totalResponses: { $sum: 1 },
        avgRelevance: { $avg: '$responseQuality.relevance' },
        avgHelpfulness: { $avg: '$responseQuality.helpfulness' },
        avgAccuracy: { $avg: '$responseQuality.accuracy' },
        avgPersonalization: { $avg: '$responseQuality.personalization' },
        avgUserRating: { $avg: '$userRating' },
        highQualityResponses: {
          $sum: {
            $cond: [
              { $gte: ['$userRating', 4] },
              1,
              0
            ]
          }
        }
      }
    }
  ]);
};

// Pre-save middleware to update user stats
trainingDataSchema.pre('save', async function(next) {
  if (this.isNew) {
    try {
      const User = mongoose.model('User');
      await User.findByIdAndUpdate(
        this.userId,
        { 
          $inc: { 'stats.totalReadings': 1 },
          $set: { 'stats.lastActive': new Date() }
        }
      );
    } catch (error) {
      console.error('Error updating user stats from training data:', error);
    }
  }
  next();
});

export default mongoose.model<ITrainingData>('TrainingData', trainingDataSchema);













