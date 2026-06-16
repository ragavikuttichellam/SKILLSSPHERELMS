import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { Notification } from '../models/Notification.js';

const router = Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user.id })
      .sort('-createdAt')
      .limit(50);
    res.json(notifications);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/read', authenticate, async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { readAt: new Date() },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    res.json(notification);
  } catch (error) {
    next(error);
  }
});

// Mark every unread notification as read in one DB round-trip.
router.patch('/read-all', authenticate, async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      { user: req.user.id, readAt: null },
      { readAt: new Date() }
    );
    res.json({ updated: result.modifiedCount });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;