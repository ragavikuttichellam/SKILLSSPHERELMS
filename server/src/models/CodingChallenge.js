import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema({
  stdin: { type: String, default: '' },
  expectedOutput: { type: String, required: true },
  hidden: { type: Boolean, default: false }
}, { _id: false });

const codingChallengeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'easy'
  },
  language: {
    type: String,
    enum: ['javascript'],
    default: 'javascript'
  },
  starterCode: {
    type: String,
    default: 'function solve(input) {\n  return input.trim();\n}'
  },
  tags: [{ type: String, trim: true }],
  timeMinutes: { type: Number, default: 10, min: 1 },
  testCases: [testCaseSchema],
  published: { type: Boolean, default: true }
}, { timestamps: true });

codingChallengeSchema.index(
  { title: 'text', description: 'text', tags: 'text' },
  { default_language: 'none', language_override: '_language' }
);

export const CodingChallenge = mongoose.model('CodingChallenge', codingChallengeSchema);
