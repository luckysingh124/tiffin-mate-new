// Pure, dependency-free so client components and dashboards can import it too.
/** An unpaid payment link stays valid this long; after that the student starts a new checkout. */
export const PAYMENT_LINK_TTL_MS = 24 * 60 * 60 * 1000;
/** Only 'created' payments expire. Paid, failed and refunded ones keep their own status. */
export const isExpired = (p, now = Date.now()) =>
  p.status === 'created' && !!p.createdAt && now - new Date(p.createdAt).getTime() > PAYMENT_LINK_TTL_MS;
