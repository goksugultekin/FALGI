import { useState } from 'react';
import { fortuneAPI } from '../../services/api';
import type { Magic8BallResult } from '../../types/index';
import { aiService } from '../../config/ai';

export default function Magic8BallPage() {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<Magic8BallResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [error, setError] = useState('');

  const handleAsk = async () => {
    if (!question.trim()) {
      setError('Please enter a question');
      return;
    }

    setShaking(true);
    setError('');
    
    // Shake animation
    setTimeout(async () => {
      setLoading(true);
      try {
        // Mock Magic 8-Ball responses
        const mockResponses = [
          { answer: 'It is certain', category: 'affirmative' },
          { answer: 'It is decidedly so', category: 'affirmative' },
          { answer: 'Without a doubt', category: 'affirmative' },
          { answer: 'Yes definitely', category: 'affirmative' },
          { answer: 'You may rely on it', category: 'affirmative' },
          { answer: 'As I see it, yes', category: 'affirmative' },
          { answer: 'Most likely', category: 'affirmative' },
          { answer: 'Outlook good', category: 'affirmative' },
          { answer: 'Yes', category: 'affirmative' },
          { answer: 'Signs point to yes', category: 'affirmative' },
          { answer: 'Reply hazy, try again', category: 'nonCommittal' },
          { answer: 'Ask again later', category: 'nonCommittal' },
          { answer: 'Better not tell you now', category: 'nonCommittal' },
          { answer: 'Cannot predict now', category: 'nonCommittal' },
          { answer: 'Concentrate and ask again', category: 'nonCommittal' },
          { answer: "Don't count on it", category: 'negative' },
          { answer: 'My reply is no', category: 'negative' },
          { answer: 'My sources say no', category: 'negative' },
          { answer: 'Outlook not so good', category: 'negative' },
          { answer: 'Very doubtful', category: 'negative' }
        ];

        // Try to get AI Fortune Teller Magic 8-Ball response
        let aiResult = null;
        try {
          // Use AI Fortune Teller for enhanced mystical Magic 8-Ball response
          const aiContent = await aiService.generateAIFortuneTellerReading(
            `Please provide a detailed Magic 8-Ball style answer to this question: "${question}". Give a mystical, insightful response with guidance.`,
            undefined
          );
          // Parse AI response and create Magic 8-Ball result
          aiResult = parseAIMagic8Ball(aiContent, question);
        } catch (aiError) {
          console.log('AI Fortune Teller not available, using mock Magic 8-Ball');
          // Fallback to mock Magic 8-Ball responses
          const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
          aiResult = {
            question: question,
            answer: randomResponse.answer,
            category: randomResponse.category,
            timestamp: new Date().toISOString()
          };
        }

        setResult(aiResult);
        setShaking(false);
      } catch (err: any) {
        setError('Failed to get answer');
        setShaking(false);
      } finally {
        setLoading(false);
      }
    }, 1500);
  };

  // Parse AI Magic 8-Ball response
  const parseAIMagic8Ball = (aiContent: string, question: string): Magic8BallResult => {
    // Try to determine category based on AI response content
    let category: 'affirmative' | 'negative' | 'nonCommittal' = 'nonCommittal';
    
    const positiveWords = ['yes', 'certain', 'definitely', 'sure', 'positive', 'good', 'favorable', 'success'];
    const negativeWords = ['no', 'negative', 'doubtful', 'unlikely', 'bad', 'unfavorable', 'failure', 'not'];
    
    const lowerContent = aiContent.toLowerCase();
    
    if (positiveWords.some(word => lowerContent.includes(word))) {
      category = 'affirmative';
    } else if (negativeWords.some(word => lowerContent.includes(word))) {
      category = 'negative';
    }

    return {
      question,
      answer: aiContent.length > 200 ? aiContent.substring(0, 200) + '...' : aiContent,
      category,
      timestamp: new Date().toISOString()
    };
  };

  const resetQuestion = () => {
    setResult(null);
    setQuestion('');
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'affirmative':
        return 'text-green-400';
      case 'negative':
        return 'text-red-400';
      case 'nonCommittal':
        return 'text-yellow-400';
      default:
        return 'text-yellow-400';
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-4xl font-bold mb-6">🎱 Magic 8-Ball</h1>

      <div className="card-glass p-8 space-y-6">
        <div className="text-center mb-8">
          <div
            className={`inline-block text-9xl ${
              shaking ? 'animate-bounce' : ''
            } transition-all`}
          >
            🎱
          </div>
        </div>

        {!result ? (
          <>
            <div>
              <label className="block text-sm font-medium mb-2">
                Ask a Yes/No Question
              </label>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAsk()}
                placeholder="Will I find success?"
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                disabled={loading || shaking}
              />
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              onClick={handleAsk}
              disabled={loading || shaking}
              className="btn-primary w-full disabled:opacity-50"
            >
              {shaking ? 'Shaking...' : loading ? 'Revealing...' : 'Ask the Magic 8-Ball'}
            </button>
          </>
        ) : (
          <div className="space-y-6 text-center">
            <div className="card-glass p-6 bg-black/40">
              <p className="text-gray-400 mb-2 italic">"{result.question}"</p>
              <div className={`text-3xl font-bold ${getCategoryColor(result.category)}`}>
                {result.answer}
              </div>
            </div>

            <button onClick={resetQuestion} className="btn-secondary w-full">
              Ask Another Question
            </button>
          </div>
        )}

        <div className="text-center text-sm text-gray-400 mt-8">
          <p>💡 Tip: Focus on your question and let the magic guide you</p>
        </div>
      </div>
    </div>
  );
}

