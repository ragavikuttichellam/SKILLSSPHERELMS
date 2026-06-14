export function getCoursePaymentAmount(course) {
  if (!course.premium || course.price <= 0) return null;
  return Math.round(course.price * 100);
}
