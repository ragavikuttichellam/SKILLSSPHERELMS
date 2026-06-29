/**
 * sanitize.js — Data sanitization helpers
 * FIX: sanitizeUser was called in user.routes.js and admin.routes.js
 * but was NEVER DEFINED — causing 500 crashes on every user request.
 */

/**
 * Strip sensitive fields from a User document before sending to client.
 * Works with both Mongoose documents and plain objects.
 */
export function sanitizeUser(user) {
  if (!user) return null;

  // Handle Mongoose documents
  const u = user.toObject ? user.toObject() : { ...user };

  // Remove all sensitive fields
  delete u.passwordHash;
  delete u.refreshTokens;
  delete u.passwordResetTokenHash;
  delete u.passwordResetExpiresAt;
  delete u.emailVerifyTokenHash;
  delete u.emailVerifyExpiresAt;
  delete u.__v;

  return u;
}

/**
 * Strip internal fields from a Job document.
 */
export function sanitizeJob(job) {
  if (!job) return null;
  const j = job.toObject ? job.toObject() : { ...job };
  delete j.__v;
  return j;
}

/**
 * Strip internal fields from a Course document.
 */
export function sanitizeCourse(course) {
  if (!course) return null;
  const c = course.toObject ? course.toObject() : { ...course };
  delete c.__v;
  // Remove cloudinary IDs from client response
  delete c.thumbnailCloudinaryId;
  c.modules?.forEach(m => {
    m.lessons?.forEach(l => {
      delete l.videoCloudinaryId;
      delete l.pdfCloudinaryId;
    });
  });
  return c;
}

/**
 * Standard API success response shape.
 */
export function apiSuccess(res, data, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    ...data
  });
}

/**
 * Standard API error response shape.
 */
export function apiError(res, message, statusCode = 400, errors = null) {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(statusCode).json(body);
}