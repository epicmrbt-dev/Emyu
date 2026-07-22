/**
 * Normalizes a URL string by trimming whitespace and ensuring http:// or https:// protocol is present.
 */
export const normalizeUrl = (rawUrl: string): string => {
  let trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  // If protocol is missing, prepend https://
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = 'https://' + trimmed;
  }
  return trimmed;
};
