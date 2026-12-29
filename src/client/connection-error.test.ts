import { BusinessMapApiError } from './businessmap-error.js';
import { describeStartupError, isRetryableConnectionError } from './connection-error.js';

const apiError = (status: number) => new BusinessMapApiError(`API Error (${status})`, { status });
const networkError = new BusinessMapApiError('Network Error: ENOTFOUND', { isNetworkError: true });

describe('isRetryableConnectionError', () => {
  it.each([408, 429, 500, 503])('retries status %i', (status) => {
    expect(isRetryableConnectionError(apiError(status))).toBe(true);
  });

  it.each([400, 401, 403, 404])('does not retry status %i', (status) => {
    expect(isRetryableConnectionError(apiError(status))).toBe(false);
  });

  it('retries network errors but not unrelated errors', () => {
    expect(isRetryableConnectionError(networkError)).toBe(true);
    expect(isRetryableConnectionError(new Error('API URL is not configured'))).toBe(false);
  });
});

describe('describeStartupError', () => {
  it.each([
    [apiError(401), 'BUSINESSMAP_API_TOKEN'],
    [apiError(403), 'BUSINESSMAP_API_TOKEN'],
    [apiError(404), 'BUSINESSMAP_API_URL'],
    [networkError, 'BUSINESSMAP_API_URL'],
  ])('keeps the cause and adds a hint on one line: %s', (error, variable) => {
    const description = describeStartupError(error);

    expect(description.startsWith(error.message)).toBe(true);
    expect(description).toContain(variable);
    expect(description).not.toContain('\n');
  });

  it('returns only the message when there is no specific hint', () => {
    expect(describeStartupError(apiError(500))).toBe('API Error (500)');
    expect(describeStartupError(new Error('Port in use'))).toBe('Port in use');
    expect(describeStartupError('boom')).toBe('boom');
  });
});
