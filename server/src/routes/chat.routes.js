import { Router } from 'express';
import mongoose from 'mongoose';
import { body, param, validationResult } from 'express-validator';
import { authenticate } from '../middleware/auth.middleware.js';
import { Conversation } from '../models/Conversation.js';

const router = Router();
router.use(authenticate);

function sendValidationErrors(req, res) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return false;
  res.status(422).json({ success: false, errors: errors.array() });
  return true;
}

const conversationParam = [
  param('id').custom((value) => {
    if (mongoose.Types.ObjectId.isValid(value)) return true;
    throw new Error('Valid conversation id is required');
  })
];

function userCanAccess(conversation, userId) {
  return conversation.participants.some((participant) => participant._id?.toString?.() === userId || participant.toString() === userId);
}

router.get('/conversations', async (req, res, next) => {
  try {
    const data = await Conversation.find({ participants: req.user.id })
      .populate('participants', 'name role avatarUrl')
      .sort('-lastMessageAt');
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/conversations',
  body('participantId').custom((value) => {
    if (mongoose.Types.ObjectId.isValid(value)) return true;
    throw new Error('Valid participantId is required');
  }),
  async (req, res, next) => {
    try {
      if (sendValidationErrors(req, res)) return;
      if (req.body.participantId === req.user.id) {
        return res.status(422).json({ success: false, message: 'Cannot start a conversation with yourself' });
      }

      const participantIds = [req.user.id, req.body.participantId].sort();
      let conversation = await Conversation.findOne({ participants: { $all: participantIds, $size: 2 } });
      if (!conversation) conversation = await Conversation.create({ participants: participantIds });

      const data = await Conversation.findById(conversation.id).populate('participants', 'name role avatarUrl');
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/conversations/:id/messages', conversationParam, async (req, res, next) => {
  try {
    if (sendValidationErrors(req, res)) return;

    const conversation = await Conversation.findById(req.params.id).populate('messages.sender', 'name role avatarUrl');
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });
    if (!userCanAccess(conversation, req.user.id)) return res.status(403).json({ success: false, message: 'Forbidden' });

    const data = conversation.messages.map((message) => ({
      _id: message._id,
      sender: message.sender?._id || message.sender,
      senderName: message.sender?.name,
      content: message.content,
      createdAt: message.createdAt,
      readAt: message.readAt
    }));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/conversations/:id/messages',
  conversationParam,
  body('content').trim().isLength({ min: 1, max: 3000 }),
  async (req, res, next) => {
    try {
      if (sendValidationErrors(req, res)) return;

      const conversation = await Conversation.findById(req.params.id);
      if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });
      if (!userCanAccess(conversation, req.user.id)) return res.status(403).json({ success: false, message: 'Forbidden' });

      conversation.messages.push({ sender: req.user.id, content: req.body.content });
      conversation.lastMessageAt = new Date();
      await conversation.save();

      const message = conversation.messages.at(-1);
      res.status(201).json({
        success: true,
        data: {
          _id: message._id,
          sender: req.user.id,
          senderName: req.user.email,
          content: message.content,
          createdAt: message.createdAt
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
