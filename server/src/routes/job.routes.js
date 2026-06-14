import { Router } from 'express';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../constants/roles.js';
import slugify from 'slugify';
const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const query = { status: 'approved' };

    if (req.query.type) query.type = req.query.type;
    if (req.query.skill) query.skills = { $in: [req.query.skill] };
    if (req.query.remote === 'true') query.remote = true;
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { companyName: { $regex: req.query.search, $options: 'i' } },
        { skills: { $elemMatch: { $regex: req.query.search, $options: 'i' } } }
      ];
    }

    const jobs = await Job.find(query).sort('-createdAt');
    res.json(jobs);
  } catch (error) {
    next(error);
  }
});

router.get('/recruiter/dashboard/summary', authenticate, authorize(ROLES.RECRUITER, ROLES.ADMIN), async (req, res, next) => {
  try {
    const filter = req.user.role === ROLES.ADMIN ? {} : { recruiter: req.user.id };
    const jobs = await Job.find(filter).sort('-createdAt');
    const jobIds = jobs.map((job) => job.id);
    const applications = jobIds.length ? await Application.find({ job: { $in: jobIds } }).populate('job', 'title') : [];

    res.json({
      jobs,
      applications,
      openJobs: jobs.filter((job) => job.status === 'approved').length,
      totalApplications: applications.length
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const job = await Job.findOne({ slug: req.params.slug, status: 'approved' }).populate('recruiter', 'name company');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, authorize(ROLES.RECRUITER, ROLES.ADMIN), async (req, res, next) => {
  try {
    const job = await Job.create({ ...req.body, recruiter: req.user.id });
    res.status(201).json(job);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/apply', authenticate, authorize(ROLES.STUDENT), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).select('status');
    if (!job || job.status !== 'approved') return res.status(404).json({ message: 'Job not found' });

    const application = await Application.findOneAndUpdate(
      { job: req.params.id, student: req.user.id },
      { $set: { resumeUrl: req.body.resumeUrl, coverLetter: req.body.coverLetter, status: 'applied' } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
});

router.get('/:id/applicants', authenticate, authorize(ROLES.RECRUITER, ROLES.ADMIN), async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).select('recruiter');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (req.user.role !== ROLES.ADMIN && job.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const applicants = await Application.find({ job: req.params.id })
      .populate('student', 'name email resume')
      .sort('-createdAt');
    res.json(applicants);
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, async (req, res) => {
  const job = await Job.create({
    ...req.body,
    slug: slugify(req.body.title, {
      lower: true,
      strict: true
    }),
    recruiter: req.user.id
  });

  res.status(201).json(job);
});

export default router;
