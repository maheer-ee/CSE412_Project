export const maxReviewLength = 2000;

export function parseReviewInput(body) {
  const rating = body?.rating;
  const text = body?.text ?? '';
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null;
  if (typeof text !== 'string' || text.length > maxReviewLength) return null;
  return { rating, text: text.trim() || null };
}
