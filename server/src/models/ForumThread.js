import mongoose from 'mongoose';

const replySchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true, trim: true },
  votes: { type: Number, default: 0 },
  voters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  accepted: { type: Boolean, default: false }
}, { timestamps: true });

const forumThreadSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  body: { type: String, required: true, trim: true, maxlength: 5000 },
  category: {
    type: String,
    enum: ['Q&A', 'Showcase', 'Announcements', 'Help', 'General'],
    default: 'General'
  },
  tags: [{ type: String, trim: true, lowercase: true }],
  votes: { type: Number, default: 0 },
  pinned: { type: Boolean, default: false },
  answered: { type: Boolean, default: false },
  replies: [replySchema]
}, { timestamps: true });

forumThreadSchema.index({ title: 'text', body: 'text', tags: 'text' });

export const ForumThread = mongoose.model('ForumThread', forumThreadSchema);