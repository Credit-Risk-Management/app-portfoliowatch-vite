const RATE_LIMIT_PATTERN = /wait a moment|rate limit|too many requests/i;

export const getApiErrorMessage = (error) => {
  if (!error) return '';
  if (typeof error === 'string') return error;
  if (typeof error.message === 'string') return error.message;
  return '';
};

export const isRateLimitApiError = (error) => RATE_LIMIT_PATTERN.test(getApiErrorMessage(error));

/**
 * Retry transient API failures (QA rate limit is 10 req/s per IP).
 */
export const withApiRetry = async (fn, { maxAttempts = 4, baseDelayMs = 350 } = {}) => {
  let lastError;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (!isRateLimitApiError(error) || attempt >= maxAttempts - 1) {
        throw error;
      }
      const delayMs = baseDelayMs * (attempt + 1);
      await new Promise((resolve) => {
        setTimeout(resolve, delayMs);
      });
    }
  }

  throw lastError;
};