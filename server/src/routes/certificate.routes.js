
import { Router } from 'express';
import crypto from 'crypto';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../constants/roles.js';
import { Enrollment } from '../models/Enrollment.js';
import { Certificate } from '../models/Certificate.js';

const router = Router();

// Public certificate view — strip email so guessing a certificate ID
// doesn't expose the learner's personal data.
function publicCertificate(cert) {
  return {
    certificateId: cert.certificateId,
    issuedAt: cert.issuedAt,
    learner: cert.user?.name,
    course: cert.course?.title,
    downloadUrl: cert.downloadUrl
  };
}

router.post('/', authenticate, authorize(ROLES.STUDENT, ROLES.ADMIN), async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: req.body.courseId
    });
    if (!enrollment || enrollment.progressPercent < 100) {
      return res.status(400).json({ message: 'Course completion required' });
    }

    // Always generate a fresh ID so a re-issued certificate gets a new URL.
    // If the cert already exists (upsert), the old downloadUrl is superseded.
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

// Public — intentional. Anyone with the certificate ID can verify it.
// Email is excluded via publicCertificate() to avoid exposing PII.
router.get('/:certificateId', async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({
      certificateId: req.params.certificateId
    }).populate('user', 'name').populate('course', 'title');  // name only, no email
    if (!certificate) return res.status(404).json({ message: 'Certificate not found' });
    res.json(publicCertificate(certificate));
  } catch (error) {
    next(error);
  }
});

// Public download — same PII policy as GET above.
// TODO: replace JSON stub with real PDF generation (pdfkit / puppeteer)
// or a signed Cloudinary URL before going live.
router.get('/:certificateId/download', async (req, res, next) => {
  try {
    const certificate = await Certificate.findOne({
      certificateId: req.params.certificateId
    }).populate('user', 'name').populate('course', 'title');
    if (!certificate) return res.status(404).json({ message: 'Certificate not found' });
    res.json(publicCertificate(certificate));
  } catch (error) {
    next(error);
  }
});

export default router;