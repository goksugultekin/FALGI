import mongoose, { Document, Schema } from 'mongoose';

export interface IReading extends Document {
  userId: mongoose.Types.ObjectId;
  type: 'tarot' | 'horoscope' | 'magic8ball' | 'fortunecookie' | 'numerology' | 'ai_chat';
  question?: string;
  result: any;
  isFavorite: boolean;
  metadata?: {
    spreadType?: string;
    zodiacSign?: string;
    period?: string;
    birthDate?: Date;
    lifePathNumber?: number;
    useAI?: boolean;
    timestamp?: Date;
    [key: string]: any;
  };
  tags?: string[];
  rating?: number;
  createdAt: Date;
  updatedAt: Date;
}

const readingSchema = new Schema<IReading>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: ['tarot', 'horoscope', 'magic8ball', 'fortunecookie', 'numerology', 'ai_chat'],
      index: true,
    },
    question: {
      type: String,
      maxlength: 500,
    },
    result: {
      type: Schema.Types.Mixed,
      required: true,
    },
    isFavorite: {
      type: Boolean,
      default: false,
      index: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    tags: [{
      type: String,
      maxlength: 50,
    }],
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for better query performance
readingSchema.index({ userId: 1, createdAt: -1 });
readingSchema.index({ userId: 1, type: 1, createdAt: -1 });
readingSchema.index({ userId: 1, isFavorite: 1, createdAt: -1 });
readingSchema.index({ type: 1, createdAt: -1 });
readingSchema.index({ 'metadata.useAI': 1, createdAt: -1 });

// Text index for search functionality
readingSchema.index({
  question: 'text',
  'result.interpretation': 'text',
  'result.response': 'text'
});

// Virtual for reading age
readingSchema.virtual('age').get(function() {
  return Math.floor((Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24));
});

// Method to add tags
readingSchema.methods.addTag = function(tag: string) {
  if (!this.tags) this.tags = [];
  if (!this.tags.includes(tag) && this.tags.length < 10) {
    this.tags.push(tag);
  }
  return this.save();
};

// Method to remove tag
readingSchema.methods.removeTag = function(tag: string) {
  if (this.tags) {
    this.tags = this.tags.filter((t: string) => t !== tag);
  }
  return this.save();
};

// Static method to get user's reading stats
readingSchema.statics.getUserStats = function(userId: string) {
  return this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        totalReadings: { $sum: 1 },
        favoriteReadings: { $sum: { $cond: ['$isFavorite', 1, 0] } },
        avgRating: { $avg: '$rating' },
        readingTypes: { $addToSet: '$type' },
        aiReadings: {
          $sum: { $cond: [{ $eq: ['$metadata.useAI', true] }, 1, 0] }
        },
        lastReading: { $max: '$createdAt' }
      }
    }
  ]);
};

// Static method to get popular readings
readingSchema.statics.getPopularReadings = function(limit: number = 10) {
  return this.aggregate([
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        avgRating: { $avg: '$rating' }
      }
    },
    { $sort: { count: -1 } },
    { $limit: limit }
  ]);
};

// Pre-save middleware to update user stats
readingSchema.pre('save', async function(next) {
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
      console.error('Error updating user stats:', error);
    }
  }
  next();
});

export default mongoose.model<IReading>('Reading', readingSchema);