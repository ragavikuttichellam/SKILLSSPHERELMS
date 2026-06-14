import { Router } from 'express';
import crypto from 'crypto';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../constants/roles.js';
import { Enrollment } from '../models/Enrollment.js';
import { Certificate } from '../models/Certificate.js';

const router = Router();

router.post('/', authenticate, authorize(ROLES.STUDENT, ROLES.ADMIN), async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOne({ student: req.user.id, course: req.body.courseId });
    if (!enrollment || enrollment.progressPercent < 100) return res.status(400).json({ message: 'Course completion required' });
    const certificateId = `SS-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
    const certificate = await Certificate.findOneAndUpdate(
      { user: req.user.id, course: req.body.courseId },
      {
        certificateId,
        downloadUrl: `/api/certificates/${certificateId}/download`
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    enrollment.certificateUrl = certificate.downloadUrl;
    await enrollment.save();
    res.status(201).json(certificate);
  } catch (error) {
    next(error);
  }
});

router.get('/:certificateId', async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.certificateId }).populate('user course', 'name title');
    if (!certificate) return res.status(404).json({ message: 'Certificate not found' });
    res.json(certificate);
  } catch (error) {
    next(error);
  }
});

router.get('/:certificateId/download', async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.certificateId }).populate('user course', 'name title');
    if (!certificate) return res.status(404).json({ message: 'Certificate not found' });

    res.json({
      certificateId: certificate.certificateId,
      issuedAt: certificate.issuedAt,
      learner: certificate.user?.name,
      course: certificate.course?.title,
      downloadUrl: certificate.downloadUrl
    });
  } catch (error) {
    next(error);
  }
});

export default router;
