import { auth } from '@src/utils/firebase';
import { $global } from '@src/signals';
import { getApiErrorMessage, isRateLimitApiError } from '@src/utils/apiRetry.utils';

const AUTH_ERROR_PATTERN = /no token|unauthorized|not authenticated|token expired|invalid token/i;

export const formatUserFacingApiError = (error, { context } = {}) => {
  const raw = getApiErrorMessage(error) || 'Unknown error';
  if (isRateLimitApiError(error)) {
    return 'The server is rate-limiting requests. Wait a moment and try again.';
  }
  if (context) {
    return `${context}: ${raw}`;
  }
  return raw;
};

export const canCallAuthenticatedApi = () => (
  Boolean(auth.currentUser) && Boolean($global.value.isSignedIn)
);

/**
 * Avoid toast spam on /login when in-flight protected requests fail after sign-out.
 */
export const shouldSurfaceApiFetchError = (error) => {
  if (!canCallAuthenticatedApi()) {
    return false;
  }

  const message = String(error?.message ?? error ?? '');
  if (AUTH_ERROR_PATTERN.test(message)) {
    return false;
  }

  return true;
};