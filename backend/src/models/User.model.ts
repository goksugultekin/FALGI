import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  zodiacSign?: string;
  birthDate?: Date;
  profilePicture?: string;
  preferences: {
    language: string;
    theme: 'light' | 'dark';
    notifications: boolean;
    aiEnabled: boolean;
  };
  subscription: {
    type: 'free' | 'premium' | 'pro';
    startDate?: Date;
    endDate?: Date;
    features: string[];
  };
  stats: {
    totalReadings: number;
    favoriteReadings: number;
    lastActive: Date;
    readingStreak: number;
  };
  isActive: boolean;
  isVerified: boolean;
  verificationToken?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
    },
    zodiacSign: {
      type: String,
      enum: [
        'Aries', 'Taurus', 'Gemini', 'Cancer', 
        'Leo', 'Virgo', 'Libra', 'Scorpio', 
        'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
      ],
    },
    birthDate: {
      type: Date,
      validate: {
        validator: function(date: Date) {
          return date < new Date();
        },
        message: 'Birth date must be in the past'
      }
    },
    profilePicture: {
      type: String,
      default: null,
    },
    preferences: {
      language: {
        type: String,
        default: 'en',
        enum: ['en', 'tr', 'es', 'fr', 'de', 'it']
      },
      theme: {
        type: String,
        default: 'light',
        enum: ['light', 'dark']
      },
      notifications: {
        type: Boolean,
        default: true
      },
      aiEnabled: {
        type: Boolean,
        default: true
      }
    },
    subscription: {
      type: {
        type: String,
        default: 'free',
        enum: ['free', 'premium', 'pro']
      },
      startDate: Date,
      endDate: Date,
      features: [{
        type: String,
        enum: ['unlimited_readings', 'ai_insights', 'premium_cards', 'priority_support']
      }]
    },
    stats: {
      totalReadings: {
        type: Number,
        default: 0
      },
      favoriteReadings: {
        type: Number,
        default: 0
      },
      lastActive: {
        type: Date,
        default: Date.now
      },
      readingStreak: {
        type: Number,
        default: 0
      }
    },
    isActive: {
      type: Boolean,
      default: true
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    verificationToken: String,
    resetPasswordToken: String,
    resetPasswordExpires: Date,
  },
  {
    timestamps: true,
  }
);

// Indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ 'subscription.type': 1 });
userSchema.index({ 'stats.lastActive': -1 });
userSchema.index({ createdAt: -1 });

// Virtual for user's age
userSchema.virtual('age').get(function() {
  if (!this.birthDate) return null;
  const today = new Date();
  const birthDate = new Date(this.birthDate);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
});

// Method to check if user has premium features
userSchema.methods.hasFeature = function(feature: string): boolean {
  return this.subscription.features.includes(feature);
};

// Method to update last active
userSchema.methods.updateLastActive = function() {
  this.stats.lastActive = new Date();
  return this.save();
};

export default mongoose.model<IUser>('User', userSchema);