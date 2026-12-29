import { BusinessMapApiError } from './businessmap-error.js';

/**
 * Only transient failures are worth retrying: a rejected token or a wrong URL
 * fails the same way on every attempt.
 */
export function isRetryableConnectionError(error: unknown): boolean {
  if (!(error instanceof BusinessMapApiError)) {
    return false;
  }
  const { status, isNetworkError } = error;
  return (
    isNetworkError || status === 408 || status === 429 || (status !== undefined && status >= 500)
  );
}

function getHint(error: unknown): string | undefined {
  if (!(error instanceof BusinessMapApiError)) {
    return undefined;
  }
  if (error.isNetworkError) {
    return 'Check BUSINESSMAP_API_URL and your network, VPN or proxy.';
  }
  if (error.status === 401 || error.status === 403) {
    return (
      'Check that BUSINESSMAP_API_TOKEN is a current API key for this account ' +
      'and that its user is allowed to access the API.'
    );
  }
  if (error.status === 404) {
    return 'Check BUSINESSMAP_API_URL (expected format: https://<account>.kanbanize.com/api/v2).';
  }
  return undefined;
}

/** Describe a startup failure in a single line: the actual cause, then how to fix it. */
export function describeStartupError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const hint = getHint(error);
  return hint ? `${message} 💡 ${hint}` : message;
}
