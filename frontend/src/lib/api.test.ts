/**
 * Tests for the api module (axios instance configuration).
 *
 * We mock axios.create to capture the config and interceptors
 * that api.ts registers during module initialization.
 */

// We need to capture interceptor callbacks during module load.
// Use variables to store them before jest.mock hoists.
let requestInterceptorFn: ((config: { headers: Record<string, string> }) => { headers: Record<string, string> }) | null = null;
let responseSuccessFn: ((response: unknown) => unknown) | null = null;
let responseErrorFn: ((error: unknown) => Promise<never>) | null = null;
let createCalledWith: unknown = null;

jest.mock('axios', () => {
  const mockInstance = {
    interceptors: {
      request: {
        use: jest.fn((fn: typeof requestInterceptorFn) => {
          requestInterceptorFn = fn;
        }),
      },
      response: {
        use: jest.fn((successFn: typeof responseSuccessFn, errorFn: typeof responseErrorFn) => {
          responseSuccessFn = successFn;
          responseErrorFn = errorFn;
        }),
      },
    },
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  };
  return {
    __esModule: true,
    default: {
      create: jest.fn((config: unknown) => {
        createCalledWith = config;
        return mockInstance;
      }),
    },
  };
});

const mockCookieGet = jest.fn();
const mockCookieRemove = jest.fn();

jest.mock('js-cookie', () => ({
  __esModule: true,
  default: {
    get: (...args: unknown[]) => mockCookieGet(...args),
    set: jest.fn(),
    remove: (...args: unknown[]) => mockCookieRemove(...args),
  },
}));

// Import api to trigger module initialization (calls axios.create, registers interceptors)
import '@/lib/api';

describe('api module', () => {
  beforeEach(() => {
    mockCookieGet.mockReset();
    mockCookieRemove.mockReset();
  });

  it('creates an axios instance with correct baseURL and headers', () => {
    expect(createCalledWith).toEqual({
      baseURL: 'http://localhost:3000',
      headers: { 'Content-Type': 'application/json' },
    });
  });

  it('request interceptor adds Authorization header when token exists', () => {
    expect(requestInterceptorFn).toBeDefined();
    mockCookieGet.mockReturnValue('test-token-123');
    const config = { headers: {} as Record<string, string> };
    const result = requestInterceptorFn!(config);
    expect(result.headers.Authorization).toBe('Bearer test-token-123');
  });

  it('request interceptor does not add Authorization when no token', () => {
    mockCookieGet.mockReturnValue(undefined);
    const config = { headers: {} as Record<string, string> };
    const result = requestInterceptorFn!(config);
    expect(result.headers.Authorization).toBeUndefined();
  });

  it('response interceptor passes through successful responses', () => {
    expect(responseSuccessFn).toBeDefined();
    const response = { data: 'ok', status: 200 };
    expect(responseSuccessFn!(response)).toBe(response);
  });

  it('response interceptor handles 401 by removing token and redirecting', async () => {
    const originalLocation = window.location;
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { href: '' },
    });

    expect(responseErrorFn).toBeDefined();
    const error = { response: { status: 401 } };
    await expect(responseErrorFn!(error)).rejects.toBe(error);
    expect(mockCookieRemove).toHaveBeenCalledWith('token');
    expect(window.location.href).toBe('/login');

    Object.defineProperty(window, 'location', {
      writable: true,
      value: originalLocation,
    });
  });

  it('response interceptor rejects non-401 errors without redirecting', async () => {
    expect(responseErrorFn).toBeDefined();
    const error = { response: { status: 500 } };
    await expect(responseErrorFn!(error)).rejects.toBe(error);
    expect(mockCookieRemove).not.toHaveBeenCalled();
  });
});
