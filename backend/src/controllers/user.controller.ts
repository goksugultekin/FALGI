import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import User from '../models/User.model';
import Reading from '../models/Reading.model';

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId).select('-password');

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Error fetching user profile' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { name, zodiacSign, birthDate } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { name, zodiacSign, birthDate },
      { new: true }
    ).select('-password');

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.json({ message: 'Profile updated successfully', user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Error updating user profile' });
  }
};

export const getReadingHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { type, limit = 20, page = 1 } = req.query;

    const query: any = { userId };
    if (type) query.type = type;

    const readings = await Reading.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Reading.countDocuments(query);

    res.json({
      readings,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error('Get reading history error:', error);
    res.status(500).json({ message: 'Error fetching reading history' });
  }
};

export const toggleFavorite = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { readingId } = req.params;

    const reading = await Reading.findOne({ _id: readingId, userId });

    if (!reading) {
      res.status(404).json({ message: 'Reading not found' });
      return;
    }

    reading.isFavorite = !reading.isFavorite;
    await reading.save();

    res.json({
      message: reading.isFavorite ? 'Added to favorites' : 'Removed from favorites',
      reading,
    });
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ message: 'Error updating favorite status' });
  }
};

export const deleteReading = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;
    const { readingId } = req.params;

    const reading = await Reading.findOneAndDelete({ _id: readingId, userId });

    if (!reading) {
      res.status(404).json({ message: 'Reading not found' });
      return;
    }

    res.json({ message: 'Reading deleted successfully' });
  } catch (error) {
    console.error('Delete reading error:', error);
    res.status(500).json({ message: 'Error deleting reading' });
  }
};

export const getFavorites = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    const favorites = await Reading.find({ userId, isFavorite: true }).sort({
      createdAt: -1,
    });

    res.json({ favorites });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ message: 'Error fetching favorites' });
  }
};

