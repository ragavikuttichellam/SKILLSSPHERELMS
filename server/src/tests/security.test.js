import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import os from 'os';
import path from 'path';

process.env.JWT_ACCESS_SECRET = 'test_access_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
process.env.MONGOMS_DOWNLOAD_DIR = path.join(os.tmpdir(), 'skillsphere-mongodb-binaries');
process.env.MONGOMS_PREFER_GLOBAL_PATH = '0';

const { app } = await import('../app.js');
const { ROLES } = await import('../constants/roles.js');
const { User } = await import('../models/User.js');
const { Course } = await import('../models/Course.js');
const { Enrollment } = await import('../models/Enrollment.js');
const { Job } = await import('../models/Job.js');
const { Application } = await import('../models/Application.js');
const { CodingChallenge } = await import('../models/CodingChallenge.js');
const { getCoursePaymentAmount } = await import('../services/payment.service.js');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) {
    await mongo.stop();
  }
});

function tokenFor(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
}

describe('security hardening', () => {
  it('forces public registration to student even when a privileged role is requested', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Mallory', email: 'mallory@example.com', password: 'password123', role: ROLES.ADMIN });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe(ROLES.STUDENT);
    await expect(User.findOne({ email: 'mallory@example.com' })).resolves.toMatchObject({ role: ROLES.STUDENT });
  });

  it('revokes the current refresh token on logout', async () => {
    const user = new User({ name: 'Student', email: 'student@example.com', role: ROLES.STUDENT });
    await user.setPassword('password123');
    await user.save();

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student@example.com', password: 'password123' });
    const refreshCookie = login.headers['set-cookie'].find((cookie) => cookie.startsWith('refreshToken='));

    const logout = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', refreshCookie);

    const refresh = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', refreshCookie);

    const updatedUser = await User.findById(user.id);
    expect(logout.status).toBe(200);
    expect(updatedUser.refreshTokens).toHaveLength(0);
    expect(refresh.status).toBe(401);
  });

  it('blocks recruiters from reading applicants for jobs they do not own', async () => {
    const owner = await User.create({ name: 'Owner', email: 'owner@example.com', role: ROLES.RECRUITER });
    const otherRecruiter = await User.create({ name: 'Other', email: 'other@example.com', role: ROLES.RECRUITER });
    const student = await User.create({ name: 'Student', email: 'student@example.com', role: ROLES.STUDENT });
    const job = await Job.create({ recruiter: owner.id, title: 'Frontend Developer', status: 'approved' });
    await Application.create({ job: job.id, student: student.id });

    const res = await request(app)
      .get(`/api/jobs/${job.id}/applicants`)
      .set('Authorization', `Bearer ${tokenFor(otherRecruiter)}`);

    expect(res.status).toBe(403);
  });

  it('computes lesson progress on the server instead of trusting client progressPercent', async () => {
    const trainer = await User.create({ name: 'Trainer', email: 'trainer@example.com', role: ROLES.TRAINER });
    const student = await User.create({ name: 'Student', email: 'student@example.com', role: ROLES.STUDENT });
    const course = await Course.create({
      trainer: trainer.id,
      title: 'Secure MERN',
      slug: 'secure-mern',
      published: true,
      lessons: [{ title: 'One', order: 1 }, { title: 'Two', order: 2 }]
    });
    await Enrollment.create({ student: student.id, course: course.id });

    const res = await request(app)
      .patch(`/api/courses/${course.id}/progress`)
      .set('Authorization', `Bearer ${tokenFor(student)}`)
      .send({ lessonId: course.lessons[0].id, progressPercent: 100 });

    expect(res.status).toBe(200);
    expect(res.body.progressPercent).toBe(50);
  });

  it('rejects progress updates without a valid lesson id', async () => {
    const trainer = await User.create({ name: 'Trainer', email: 'trainer@example.com', role: ROLES.TRAINER });
    const student = await User.create({ name: 'Student', email: 'student@example.com', role: ROLES.STUDENT });
    const course = await Course.create({
      trainer: trainer.id,
      title: 'Secure MERN',
      slug: 'secure-mern',
      published: true,
      lessons: [{ title: 'One', order: 1 }]
    });
    await Enrollment.create({ student: student.id, course: course.id });

    const res = await request(app)
      .patch(`/api/courses/${course.id}/progress`)
      .set('Authorization', `Bearer ${tokenFor(student)}`)
      .send({ progressPercent: 100 });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Valid lessonId is required');
  });

  it('derives payment amount from course price, not client input', () => {
    expect(getCoursePaymentAmount({ premium: true, price: 499 })).toBe(49900);
    expect(getCoursePaymentAmount({ premium: false, price: 499 })).toBeNull();
  });

  it('lists published coding challenges and runs JavaScript submissions', async () => {
    const student = await User.create({ name: 'Student', email: 'coder@example.com', role: ROLES.STUDENT });
    const challenge = await CodingChallenge.create({
      title: 'Echo Input',
      slug: 'echo-input',
      description: 'Return the provided input.',
      difficulty: 'easy',
      language: 'javascript',
      starterCode: 'function solve(input) { return input; }',
      testCases: [
        { stdin: 'SkillSphere', expectedOutput: 'SkillSphere' },
        { stdin: 'Hidden', expectedOutput: 'Hidden', hidden: true }
      ]
    });

    const list = await request(app)
      .get('/api/coding/challenges')
      .set('Authorization', `Bearer ${tokenFor(student)}`);

    const run = await request(app)
      .post(`/api/coding/challenges/${challenge.id}/run`)
      .set('Authorization', `Bearer ${tokenFor(student)}`)
      .send({ code: 'function solve(input) { return input; }', stdin: 'SkillSphere' });

    const submit = await request(app)
      .post(`/api/coding/challenges/${challenge.id}/submit`)
      .set('Authorization', `Bearer ${tokenFor(student)}`)
      .send({ code: 'function solve(input) { return input; }' });

    expect(list.status).toBe(200);
    expect(list.body.data).toHaveLength(1);
    expect(run.status).toBe(200);
    expect(run.body.stdout).toBe('SkillSphere');
    expect(submit.status).toBe(200);
    expect(submit.body.passed).toBe(true);
  });
});
