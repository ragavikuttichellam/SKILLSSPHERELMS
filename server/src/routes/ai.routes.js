import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate } from '../middleware/auth.middleware.js';
import { generateAiResponse } from '../services/ai.service.js';
import { Chat } from '../models/Chat.js';

const router = Router();

// Tighter per-user limiter for AI endpoints — prevents runaway API cost.
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => req.user.id,  // per user, not per IP
  message: { message: 'Too many AI requests, please try again later.' }
});

router.use(authenticate, aiLimiter);

router.get('/chats', async (req, res, next) => {
  try {
    const chats = await Chat.find({ user: req.user.id }).sort('-updatedAt').limit(20);
    res.json(chats);
  } catch (error) {
    next(error);
  }
});

router.post('/chat', async (req, res, next) => {
  try {
    const chat = req.body.chatId
      ? await Chat.findOne({ _id: req.body.chatId, user: req.user.id })
      : await Chat.create({ user: req.user.id, type: 'assistant', messages: [] });

    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    const context = { ...req.body, history: chat.messages.slice(-8) };
    const answer = await generateAiResponse('chat', context);

    chat.messages.push(
      { role: 'user',      content: req.body.message || '' },
      { role: 'assistant', content: answer.text }
    );
    await chat.save();

    res.json({ answer: answer.text, chatId: chat.id, chat, data: answer });
  } catch (error) {
    next(error);
  }
});

router.delete('/chats/:id', async (req, res, next) => {
  try {
    const deleted = await Chat.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!deleted) return res.status(404).json({ message: 'Chat not found' });
    res.json({ message: 'Chat deleted' });
  } catch (error) {
    next(error);
  }
});

// Extracts a numeric score from the AI's markdown response.
// Looks for patterns like "Score: 74", "ATS Score: 74/100", "**74**".
// Falls back to null so the client knows parsing failed rather than showing a wrong number.
function parseAtsScore(text) {
  const patterns = [
    /(?:ats\s+)?score[:\s]+(\d{1,3})(?:\/100)?/i,
    /\*{1,2}(\d{1,3})\*{1,2}(?:\/100)?/,
    /(\d{1,3})(?:\/100)/
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n >= 0 && n <= 100) return n;
    }
  }
  return null;
}

router.post('/resume/analyze', async (req, res, next) => {
  try {
    const analysis = await generateAiResponse('resume-analyzer', req.body);
    res.json({
      analysis: analysis.text,
      score: parseAtsScore(analysis.text),  // real score, null if unparseable
      data: analysis
    });
  } catch (error) {
    next(error);
  }
});

router.post('/interview/questions', async (req, res, next) => {
  try {
    const questions = await generateAiResponse('interview-generator', req.body);
    res.json({ questions: questions.text, data: questions });
  } catch (error) {
    next(error);
  }
});

router.post('/career-roadmap', async (req, res, next) => {
  try {
    const roadmap = await generateAiResponse('career-roadmap', req.body);
    res.json({ roadmap: roadmap.text, data: roadmap });
  } catch (error) {
    next(error);
  }
});

router.post('/course-recommendations', async (req, res, next) => {
  try {
    const recommendations = await generateAiResponse('course-recommendations', req.body);
    res.json({ recommendations: recommendations.text, data: recommendations });
  } catch (error) {
    next(error);
  }
});

router.post('/skill-gap', async (req, res, next) => {
  try {
    const analysis = await generateAiResponse('skill-gap', req.body);
    res.json({ analysis: analysis.text, data: analysis });
  } catch (error) {
    next(error);
  }
});

export default router;
