// Safe URL validation and shared UI category helpers

/**
 * Validates that a URL uses http: or https: protocol to prevent javascript:/data: XSS.
 * Returns normalized href string or empty string if unsafe/invalid.
 */
export function getSafeHttpUrl(rawUrl, { allowImplicitHttps = false } = {}) {
  if (typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  const candidate =
    allowImplicitHttps && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
      ? `https://${trimmed}`
      : trimmed;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Maps exam category names to consistent badge CSS tone classes.
 */
export function getExamCategoryTone(category) {
  if (category === 'PSU') return 'coral';
  if (category === 'Technical') return 'tech';
  if (category === 'Offcampus') return 'cyan';
  return 'non-tech';
}
