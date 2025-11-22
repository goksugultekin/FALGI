import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  getReadingHistory,
  toggleFavorite,
  deleteReading,
  getFavorites,
} from '../controllers/user.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/readings', getReadingHistory);
router.get('/favorites', getFavorites);
router.patch('/readings/:readingId/favorite', toggleFavorite);
router.delete('/readings/:readingId', deleteReading);

export default router;

