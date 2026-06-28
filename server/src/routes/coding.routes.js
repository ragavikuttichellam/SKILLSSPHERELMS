import { Router } from 'express';
import mongoose from 'mongoose';
import { body, param, query, validationResult } from 'express-validator';
import { CodingChallenge } from '../models/CodingChallenge.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { runUntrustedCode } from '../services/sandbox.js';

const router = Router();
const MAX_CODE_LENGTH = 12000;

const codeValidation = [
  body('code')
    .isString()
    .trim()
    .isLength({ min: 1, max: MAX_CODE_LENGTH })
    .withMessage(`Code is required and must be ${MAX_CODE_LENGTH} characters or fewer`),
  body('stdin').optional().isString().isLength({ max: 4000 })
];

const idValidation = [
  param('id').custom((value) => {
    if (mongoose.Types.ObjectId.isValid(value)) return true;
    throw new Error('Valid challenge id is required');
  })
];

function sendValidationErrors(req, res) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return false;
  res.status(422).json({ success: false, errors: errors.array() });
  return true;
}

function normalizeOutput(value) {
  return String(value ?? '').replace(/\r\n/g, '\n').trim();
}

async function executeChallenge(challenge, code, stdin) {
  if (challenge.language !== 'javascript') {
    const error = new Error(`Running ${challenge.language} challenges is not supported yet`);
    error.statusCode = 422;
    throw error;
  }

  const result = await runUntrustedCode(code, stdin);

  if (result.timedOut) {
    const error = new Error('Execution timed out or exceeded memory limit');
    error.statusCode = 422;
    throw error;
  }

  return normalizeOutput(result.stdout);
}

async function findChallenge(id) {
  return CodingChallenge.findOne({ _id: id, published: true });
}

router.get(
  '/challenges',
  query('difficulty').optional().isIn(['easy', 'medium', 'hard']),
  async (req, res, next) => {
    try {
      if (sendValidationErrors(req, res)) return;

      const filter = { published: true };
      if (req.query.difficulty) filter.difficulty = req.query.difficulty;
      if (req.query.search) filter.$text = { $search: req.query.search };

      const data = await CodingChallenge.find(filter)
        .select('-testCases.expectedOutput')
        .sort({ difficulty: 1, createdAt: -1 });

      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/challenges/:id', idValidation, async (req, res, next) => {
  try {
    if (sendValidationErrors(req, res)) return;

    const challenge = await findChallenge(req.params.id);
    if (!challenge) return res.status(404).json({ success: false, message: 'Challenge not found' });

    const payload = challenge.toObject();
    payload.testCases = payload.testCases.filter((testCase) => !testCase.hidden);
    res.json({ success: true, data: payload });
  } catch (error) {
    next(error);
  }
});

router.post('/challenges/:id/run', authenticate, idValidation, codeValidation, async (req, res, next) => {
  try {
    if (sendValidationErrors(req, res)) return;

    const challenge = await findChallenge(req.params.id);
    if (!challenge) return res.status(404).json({ success: false, message: 'Challenge not found' });

    const { timedOut, stdout, stderr } = await runUntrustedCode(req.body.code, req.body.stdin || '');

    if (timedOut) {
      return res.status(422).json({ success: false, message: 'Execution timed out or exceeded memory limit' });
    }

    res.json({ success: true, stdout: normalizeOutput(stdout), stderr: stderr || '' });
  } catch (error) {
    next(error);
  }
});

router.post('/challenges/:id/submit', authenticate, idValidation, codeValidation, async (req, res, next) => {
  try {
    if (sendValidationErrors(req, res)) return;

    const challenge = await findChallenge(req.params.id);
    if (!challenge) return res.status(404).json({ success: false, message: 'Challenge not found' });
    if (!challenge.testCases.length) {
      return res.status(422).json({ success: false, message: 'Challenge has no test cases' });
    }

    const results = await Promise.all(
      challenge.testCases.map(async (testCase, index) => {
        const { timedOut, stdout } = await runUntrustedCode(req.body.code, testCase.stdin || '');
        if (timedOut) {
          return { index, hidden: testCase.hidden, passed: false, stdout: 'Time limit exceeded', expectedOutput: testCase.hidden ? undefined : normalizeOutput(testCase.expectedOutput) };
        }
        const actualOutput   = normalizeOutput(stdout);
        const expectedOutput = normalizeOutput(testCase.expectedOutput);
        return {
          index,
          hidden: testCase.hidden,
          passed: actualOutput === expectedOutput,
          stdout: testCase.hidden ? undefined : actualOutput,
          expectedOutput: testCase.hidden ? undefined : expectedOutput
        };
      })
    );

    const passed = results.every((r) => r.passed);
    const visibleResults = results.filter((r) => !r.hidden);
    res.json({
      success: true,
      passed,
      message: passed ? 'All tests passed' : 'One or more tests failed',
      total: results.length,
      passedCount: results.filter((r) => r.passed).length,
      results: visibleResults
    });
  } catch (error) {
    next(error);
  }
});

export default router;