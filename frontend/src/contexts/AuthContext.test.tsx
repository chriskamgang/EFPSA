import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';

// Mock api
const mockGet = jest.fn();
const mockPost = jest.fn();
jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  },
}));

// Mock js-cookie
const mockCookieGet = jest.fn();
const mockCookieSet = jest.fn();
const mockCookieRemove = jest.fn();
jest.mock('js-cookie', () => ({
  __esModule: true,
  default: {
    get: (...args: unknown[]) => mockCookieGet(...args),
    set: (...args: unknown[]) => mockCookieSet(...args),
    remove: (...args: unknown[]) => mockCookieRemove(...args),
  },
}));

const mockUser = {
  id: 1,
  nom: 'Dupont',
  prenom: 'Jean',
  compte: 'jdupont',
  email: 'jean@efpsa.com',
  telephone: '123',
  role: 'admin',
  estActif: true,
  derniereConnexion: '2025-01-01',
  etablissementId: 1,
  createdAt: '2025-01-01',
  updatedAt: '2025-01-01',
};

// Test component that consumes AuthContext
function TestConsumer() {
  const { user, loading, token, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="loading">{loading ? 'loading' : 'ready'}</span>
      <span data-testid="user">{user ? user.prenom : 'none'}</span>
      <span data-testid="token">{token ?? 'no-token'}</span>
      <button onClick={() => login('admin', 'pass123')}>Login</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

describe('AuthContext', () => {
  let originalLocation: Location;

  beforeEach(() => {
    jest.clearAllMocks();
    originalLocation = window.location;
    Object.defineProperty(window, 'location', {
      writable: true,
      value: { href: '' },
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'location', {
      writable: true,
      value: originalLocation,
    });
  });

  it('throws when useAuth is used outside AuthProvider', () => {
    // Suppress console.error for this test
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<TestConsumer />)).toThrow(
      'useAuth doit etre utilise dans un AuthProvider'
    );
    spy.mockRestore();
  });

  it('starts in loading state and resolves when no token', async () => {
    mockCookieGet.mockReturnValue(undefined);

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    // Should quickly become ready since no token
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('ready');
    });
    expect(screen.getByTestId('user')).toHaveTextContent('none');
    expect(screen.getByTestId('token')).toHaveTextContent('no-token');
  });

  it('fetches profile when token exists on mount', async () => {
    mockCookieGet.mockReturnValue('saved-token');
    mockGet.mockResolvedValueOnce({ data: mockUser });

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('ready');
    });
    expect(mockGet).toHaveBeenCalledWith('/auth/profile');
    expect(screen.getByTestId('user')).toHaveTextContent('Jean');
    expect(screen.getByTestId('token')).toHaveTextContent('saved-token');
  });

  it('clears token when profile fetch fails', async () => {
    mockCookieGet.mockReturnValue('bad-token');
    mockGet.mockRejectedValueOnce(new Error('Unauthorized'));

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('ready');
    });
    expect(mockCookieRemove).toHaveBeenCalledWith('token');
    expect(screen.getByTestId('user')).toHaveTextContent('none');
  });

  it('login calls API and sets user/token', async () => {
    mockCookieGet.mockReturnValue(undefined);
    mockPost.mockResolvedValueOnce({
      data: { token: 'new-token', utilisateur: mockUser },
    });

    const user = userEvent.setup();

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('ready');
    });

    await user.click(screen.getByText('Login'));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/auth/login', {
        compte: 'admin',
        motDePasse: 'pass123',
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('Jean');
    });
    expect(mockCookieSet).toHaveBeenCalledWith('token', 'new-token', { expires: 1 });
  });

  it('logout clears state and redirects to /login', async () => {
    mockCookieGet.mockReturnValue('token');
    mockGet.mockResolvedValueOnce({ data: mockUser });

    const user = userEvent.setup();

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('Jean');
    });

    await user.click(screen.getByText('Logout'));

    expect(mockCookieRemove).toHaveBeenCalledWith('token');
    expect(window.location.href).toBe('/login');
  });
});
