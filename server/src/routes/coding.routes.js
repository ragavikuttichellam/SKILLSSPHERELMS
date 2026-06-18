import { Router } from 'express';
import mongoose from 'mongoose';
import vm from 'node:vm';
import { body, param, query, validationResult } from 'express-validator';
import { CodingChallenge } from '../models/CodingChallenge.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();
const RUN_TIMEOUT_MS = 1000;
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

function runJavaScript(code, stdin = '') {
  const logs = [];
  const context = vm.createContext({
    input: stdin,
    console: {
      log: (...args) => logs.push(args.map(String).join(' '))
    }
  });

  const wrapped = `
    "use strict";
    ${code}
    ;(typeof solve === "function" ? solve(input) : undefined);
  `;

  const script = new vm.Script(wrapped, { filename: 'submission.js' });
  const result = script.runInContext(context, { timeout: RUN_TIMEOUT_MS });
  return normalizeOutput(result === undefined ? logs.join('\n') : result);
}

function executeChallenge(challenge, code, stdin) {
  if (challenge.language !== 'javascript') {
    const error = new Error(`Running ${challenge.language} challenges is not supported yet`);
    error.statusCode = 422;
    throw error;
  }

  return runJavaScript(code, stdin);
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

    const stdout = executeChallenge(challenge, req.body.code, req.body.stdin || '');
    res.json({ success: true, stdout, stderr: '' });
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

    const results = challenge.testCases.map((testCase, index) => {
      const stdout = executeChallenge(challenge, req.body.code, testCase.stdin || '');
      const expectedOutput = normalizeOutput(testCase.expectedOutput);
      return {
        index,
        hidden: testCase.hidden,
        passed: stdout === expectedOutput,
        stdout: testCase.hidden ? undefined : stdout,
        expectedOutput: testCase.hidden ? undefined : expectedOutput
      };
    });

    const passed = results.every((result) => result.passed);
    const visibleResults = results.filter((result) => !result.hidden);
    res.json({
      success: true,
      passed,
      message: passed ? 'All tests passed' : 'One or more tests failed',
      total: results.length,
      passedCount: results.filter((result) => result.passed).length,
      results: visibleResults
    });
  } catch (error) {
    next(error);
  }
});

export default router;
