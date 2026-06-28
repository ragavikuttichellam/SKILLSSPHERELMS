import { Router } from 'express';
import mongoose from 'mongoose';
import { body, param, validationResult } from 'express-validator';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../constants/roles.js';
import { ForumThread } from '../models/ForumThread.js';

const router = Router();

function sendValidationErrors(req, res) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return false;
  res.status(422).json({ success: false, errors: errors.array() });
  return true;
}

const objectIdParam = (name) =>
  param(name).custom((value) => {
    if (mongoose.Types.ObjectId.isValid(value)) return true;
    throw new Error(`Valid ${name} is required`);
  });

const populateThread = (query) =>
  query
    .populate('author', 'name role avatarUrl')
    .populate('replies.author', 'name role avatarUrl');

router.get('/threads', authenticate, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.answered === 'false') filter.answered = false;
    if (req.query.search) filter.$text = { $search: req.query.search };

    const sort = req.query.sort === 'votes' ? { votes: -1, createdAt: -1 } : { pinned: -1, createdAt: -1 };
    const data = await populateThread(ForumThread.find(filter).sort(sort).limit(100));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/threads',
  authenticate,
  body('title').trim().isLength({ min: 5, max: 180 }),
  body('body').trim().isLength({ min: 10, max: 5000 }),
  body('category').optional().isIn(['Q&A', 'Showcase', 'Announcements', 'Help', 'General']),
  body('tags').optional().isArray({ max: 8 }),
  async (req, res, next) => {
    try {
      if (sendValidationErrors(req, res)) return;

      const thread = await ForumThread.create({
        author: req.user.id,
        title: req.body.title,
        body: req.body.body,
        category: req.body.category || 'General',
        tags: (req.body.tags || []).slice(0, 8)
      });

      const data = await populateThread(ForumThread.findById(thread.id));
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/threads/:id', authenticate, objectIdParam('id'), async (req, res, next) => {
  try {
    if (sendValidationErrors(req, res)) return;

    const thread = await populateThread(ForumThread.findById(req.params.id));
    if (!thread) return res.status(404).json({ success: false, message: 'Thread not found' });
    res.json({ success: true, data: thread });
  } catch (error) {
    next(error);
  }
});

router.post(
  '/threads/:id/replies',
  authenticate,
  objectIdParam('id'),
  body('body').trim().isLength({ min: 2, max: 3000 }),
  async (req, res, next) => {
    try {
      if (sendValidationErrors(req, res)) return;

      const thread = await ForumThread.findById(req.params.id);
      if (!thread) return res.status(404).json({ success: false, message: 'Thread not found' });

      thread.replies.push({ author: req.user.id, body: req.body.body });
      await thread.save();

      const data = await populateThread(ForumThread.findById(thread.id));
      res.status(201).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/threads/:id/replies/:replyId/vote',
  authenticate,
  objectIdParam('id'),
  objectIdParam('replyId'),
  async (req, res, next) => {
    try {
      if (sendValidationErrors(req, res)) return;

      const userId = new mongoose.Types.ObjectId(req.user.id);

      // Atomic findOneAndUpdate prevents race conditions on concurrent votes.
      // If the user already voted ($in voters), pull their vote (toggle off).
      // Otherwise add their vote ($nin voters, not the author).
      const alreadyVoted = await ForumThread.exists({
        _id: req.params.id,
        'replies._id': req.params.replyId,
        'replies.voters': userId,
      });

      const thread = await ForumThread.findById(req.params.id);
      if (!thread) return res.status(404).json({ success: false, message: 'Thread not found' });

      const reply = thread.replies.id(req.params.replyId);
      if (!reply) return res.status(404).json({ success: false, message: 'Reply not found' });

      // Prevent self-voting
      if (reply.author.toString() === req.user.id) {
        return res.status(403).json({ success: false, message: 'Cannot vote on your own reply' });
      }

      if (alreadyVoted) {
        // Toggle off — remove voter and decrement
        reply.voters.pull(userId);
        reply.votes = Math.max(0, reply.votes - 1);
      } else {
        // Cast vote
        reply.voters.addToSet(userId);
        reply.votes += 1;
      }

      await thread.save();

      const data = await populateThread(ForumThread.findById(thread.id));
      res.json({ success: true, data, voted: !alreadyVoted });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  '/threads/:id/replies/:replyId/accept',
  authenticate,
  objectIdParam('id'),
  objectIdParam('replyId'),
  async (req, res, next) => {
    try {
      if (sendValidationErrors(req, res)) return;

      const thread = await ForumThread.findById(req.params.id);
      if (!thread) return res.status(404).json({ success: false, message: 'Thread not found' });
      if (thread.author.toString() !== req.user.id && req.user.role !== ROLES.ADMIN) {
        return res.status(403).json({ success: false, message: 'Only the thread author can accept a reply' });
      }

      const reply = thread.replies.id(req.params.replyId);
      if (!reply) return res.status(404).json({ success: false, message: 'Reply not found' });

      thread.replies.forEach((item) => { item.accepted = item.id === reply.id; });
      thread.answered = true;
      await thread.save();

      const data = await populateThread(ForumThread.findById(thread.id));
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
);

router.patch('/threads/:id/pin', authenticate, authorize(ROLES.ADMIN), objectIdParam('id'), async (req, res, next) => {
  try {
    if (sendValidationErrors(req, res)) return;
    const data = await populateThread(
      ForumThread.findByIdAndUpdate(req.params.id, { pinned: Boolean(req.body.pinned) }, { new: true })
    );
    if (!data) return res.status(404).json({ success: false, message: 'Thread not found' });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

export default router;
