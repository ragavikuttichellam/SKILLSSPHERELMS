import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { generateAiResponse } from '../services/ai.service.js';
import { Chat } from '../models/Chat.js';

const router = Router();

router.get('/chats', authenticate, async (req, res, next) => {
  try {
    const chats = await Chat.find({ user: req.user.id }).sort('-updatedAt').limit(20);
    res.json(chats);
  } catch (error) {
    next(error);
  }
});

router.post('/chat', authenticate, async (req, res, next) => {
  try {
    const chat = req.body.chatId
      ? await Chat.findOne({ _id: req.body.chatId, user: req.user.id })
      : await Chat.create({ user: req.user.id, type: 'assistant', messages: [] });

    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    const context = {
      ...req.body,
      history: chat.messages.slice(-8)
    };
    const answer = await generateAiResponse('chat', context);

    chat.messages.push(
      { role: 'user', content: req.body.message || '' },
      { role: 'assistant', content: answer.text }
    );
    await chat.save();

    res.json({ answer: answer.text, chatId: chat.id, chat, data: answer });
  } catch (error) {
    next(error);
  }
});

router.delete('/chats/:id', authenticate, async (req, res, next) => {
  try {
    const deleted = await Chat.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!deleted) return res.status(404).json({ message: 'Chat not found' });
    res.json({ message: 'Chat deleted' });
  } catch (error) {
    next(error);
  }
});

router.post('/resume/analyze', authenticate, async (req, res, next) => {
  try {
    const analysis = await generateAiResponse('resume-analyzer', req.body);
    res.json({ analysis: analysis.text, score: 82, data: analysis });
  } catch (error) {
    next(error);
  }
});

router.post('/interview/questions', authenticate, async (req, res, next) => {
  try {
    const questions = await generateAiResponse('interview-generator', req.body);
    res.json({ questions: questions.text, data: questions });
  } catch (error) {
    next(error);
  }
});

router.post('/career-roadmap', authenticate, async (req, res, next) => {
  try {
    const roadmap = await generateAiResponse('career-roadmap', req.body);
    res.json({ roadmap: roadmap.text, data: roadmap });
  } catch (error) {
    next(error);
  }
});

router.post('/course-recommendations', authenticate, async (req, res, next) => {
  try {
    const recommendations = await generateAiResponse(
      'course-recommendations',
      req.body
    );
    res.json({ recommendations: recommendations.text, data: recommendations });
  } catch (error) {
    next(error);
  }
});

router.post('/skill-gap', authenticate, async (req, res, next) => {
  try {
    const analysis = await generateAiResponse('skill-gap', req.body);
    res.json({ analysis: analysis.text, data: analysis });
  } catch (error) {
    next(error);
  }
});

export default router;
