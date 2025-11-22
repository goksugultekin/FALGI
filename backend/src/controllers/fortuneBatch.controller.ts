import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import Reading from '../models/Reading.model';
import { expertTarotService } from '../services/expertTarot.service';
import { expertHoroscopeService } from '../services/expertHoroscope.service';
import { getTarotReading } from '../services/tarot.service';
import { generateHoroscope, ZodiacSign } from '../services/horoscope.service';
import { getMagic8BallAnswer } from '../services/magic8ball.service';
import { getFortuneCookie } from '../services/fortunecookie.service';
import { calculateLifePathNumber } from '../services/numerology.service';

// Batch Tarot Reading
export const batchTarotReading = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { spreadType, question, useExpert = true } = req.body;
    const userId = req.userId;

    // Get basic tarot reading
    const basicResult = getTarotReading(spreadType || '1-card');

    let enhancedResult = basicResult;

    // Enhance with expert interpretations if requested
    if (useExpert) {
      try {
        const expertReading = await expertTarotService.getExpertReading(basicResult.cards);
        
        enhancedResult = {
          ...basicResult,
          cards: expertReading.cards,
          interpretation: expertReading.overallReading,
          expertAdvice: expertReading.expertAdvice,
          source: expertReading.source,
          enhanced: true
        };
      } catch (expertError) {
        console.error('Expert enhancement failed:', expertError);
        // Continue with basic reading
      }
    }

    // Save reading to database
    const reading = new Reading({
      userId,
      type: 'tarot',
      question,
      result: enhancedResult,
      metadata: {
        spreadType,
        useExpert,
        timestamp: new Date()
      }
    });
    await reading.save();

    res.json({
      success: true,
      type: 'tarot',
      result: enhancedResult,
      savedId: reading._id
    });
  } catch (error) {
    console.error('Batch tarot reading error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate tarot reading'
    });
  }
};

// Batch Horoscope Reading
export const batchHoroscopeReading = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { zodiacSign, period } = req.body;
    const userId = req.userId;

    // Get expert horoscope
    let enhancedResult;
    
    try {
      enhancedResult = await expertHoroscopeService.getExpertHoroscope(
        zodiacSign,
        period || 'daily'
      );
    } catch (expertError) {
      console.error('Expert horoscope failed, using basic:', expertError);
      // Fallback to basic horoscope
      enhancedResult = generateHoroscope(zodiacSign as ZodiacSign, period || 'daily');
    }

    // Save reading to database
    const reading = new Reading({
      userId,
      type: 'horoscope',
      result: enhancedResult,
      metadata: {
        zodiacSign,
        period,
        timestamp: new Date()
      }
    });
    await reading.save();

    res.json({
      success: true,
      type: 'horoscope',
      result: enhancedResult,
      savedId: reading._id
    });
  } catch (error) {
    console.error('Batch horoscope reading error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate horoscope'
    });
  }
};

// Batch Magic 8-Ball Reading
export const batchMagic8BallReading = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { question } = req.body;
    const userId = req.userId;

    const result = getMagic8BallAnswer(question || 'What does the future hold?');

    // Save reading to database
    const reading = new Reading({
      userId,
      type: 'magic8ball',
      question,
      result,
      metadata: {
        timestamp: new Date()
      }
    });
    await reading.save();

    res.json({
      success: true,
      type: 'magic8ball',
      result,
      savedId: reading._id
    });
  } catch (error) {
    console.error('Batch Magic 8-Ball reading error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate Magic 8-Ball reading'
    });
  }
};

// Batch Fortune Cookie Reading
export const batchFortuneCookieReading = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    const result = getFortuneCookie();

    // Save reading to database
    const reading = new Reading({
      userId,
      type: 'fortunecookie',
      result,
      metadata: {
        timestamp: new Date()
      }
    });
    await reading.save();

    res.json({
      success: true,
      type: 'fortunecookie',
      result,
      savedId: reading._id
    });
  } catch (error) {
    console.error('Batch Fortune cookie reading error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate fortune cookie'
    });
  }
};

// Batch Numerology Reading
export const batchNumerologyReading = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { birthDate } = req.body;
    const userId = req.userId;

    if (!birthDate) {
      res.status(400).json({
        success: false,
        error: 'Birth date is required for numerology reading'
      });
      return;
    }

    const lifePathNumber = calculateLifePathNumber(birthDate);
    const result = {
      birthDate,
      lifePathNumber,
      interpretation: `Your life path number is ${lifePathNumber}. This number reveals your life's purpose and the lessons you're here to learn.`,
      timestamp: new Date().toISOString()
    };

    // Save reading to database
    const reading = new Reading({
      userId,
      type: 'numerology',
      result,
      metadata: {
        birthDate,
        timestamp: new Date()
      }
    });
    await reading.save();

    res.json({
      success: true,
      type: 'numerology',
      result,
      savedId: reading._id
    });
  } catch (error) {
    console.error('Batch Numerology reading error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate numerology reading'
    });
  }
};