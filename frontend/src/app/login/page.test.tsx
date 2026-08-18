import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '@/app/login/page';

// Mock next/navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => '/login',
}));

// Mock api
const mockPost = jest.fn();
jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    post: (...args: unknown[]) => mockPost(...args),
    get: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  },
}));

// Mock js-cookie
jest.mock('js-cookie', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    set: jest.fn(),
    remove: jest.fn(),
  },
}));

// Mock react-hot-toast
const mockToastSuccess = jest.fn();
const mockToastError = jest.fn();
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: Object.assign(
    jest.fn(),
    {
      success: (...args: unknown[]) => mockToastSuccess(...args),
      error: (...args: unknown[]) => mockToastError(...args),
    }
  ),
  Toaster: () => <div data-testid="toaster" />,
}));

// Mock lucide-react
jest.mock('lucide-react', () => ({
  GraduationCap: ({ className }: { className?: string }) => <span data-testid="grad-cap" className={className} />,
  Loader2: ({ className }: { className?: string }) => <span data-testid="loader" className={className} />,
}));

describe('LoginPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the login form with GPS title', () => {
    render(<LoginPage />);
    expect(screen.getByText('GPS')).toBeInTheDocument();
    expect(screen.getByText('Gestion Professionnelle de la Scolarite')).toBeInTheDocument();
  });

  it('renders compte and mot de passe fields', () => {
    render(<LoginPage />);
    expect(screen.getByPlaceholderText('Entrez votre identifiant')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Entrez votre mot de passe')).toBeInTheDocument();
  });

  it('renders OK and Annuler buttons', () => {
    render(<LoginPage />);
    expect(screen.getByText('OK')).toBeInTheDocument();
    expect(screen.getByText('Annuler')).toBeInTheDocument();
  });

  it('shows validation errors when submitting empty form', async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    await user.click(screen.getByText('OK'));

    await waitFor(() => {
      expect(screen.getByText('Le compte est requis')).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByText('Le mot de passe est requis')).toBeInTheDocument();
    });
  });

  it('calls api.post and redirects on successful login', async () => {
    mockPost.mockResolvedValueOnce({
      data: { access_token: 'fake-token-abc' },
    });

    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByPlaceholderText('Entrez votre identifiant'), 'admin');
    await user.type(screen.getByPlaceholderText('Entrez votre mot de passe'), 'password123');
    await user.click(screen.getByText('OK'));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/auth/login', {
        compte: 'admin',
        motDePasse: 'password123',
      });
    });

    await waitFor(() => {
      expect(mockToastSuccess).toHaveBeenCalledWith('Connexion reussie !');
    });

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('shows error toast on failed login', async () => {
    mockPost.mockRejectedValueOnce({
      response: { data: { message: 'Compte invalide' } },
    });

    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByPlaceholderText('Entrez votre identifiant'), 'wrong');
    await user.type(screen.getByPlaceholderText('Entrez votre mot de passe'), 'wrong');
    await user.click(screen.getByText('OK'));

    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith('Compte invalide');
    });
  });

  it('shows default error message when no message in response', async () => {
    mockPost.mockRejectedValueOnce({
      response: {},
    });

    const user = userEvent.setup();
    render(<LoginPage />);

    await user.type(screen.getByPlaceholderText('Entrez votre identifiant'), 'user');
    await user.type(screen.getByPlaceholderText('Entrez votre mot de passe'), 'pass');
    await user.click(screen.getByText('OK'));

    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith('Identifiants incorrects');
    });
  });

  it('resets form when Annuler is clicked', async () => {
    const user = userEvent.setup();
    render(<LoginPage />);

    const compteInput = screen.getByPlaceholderText('Entrez votre identifiant') as HTMLInputElement;
    const passwordInput = screen.getByPlaceholderText('Entrez votre mot de passe') as HTMLInputElement;

    await user.type(compteInput, 'test');
    await user.type(passwordInput, 'test');
    expect(compteInput.value).toBe('test');

    await user.click(screen.getByText('Annuler'));

    await waitFor(() => {
      expect(compteInput.value).toBe('');
      expect(passwordInput.value).toBe('');
    });
  });

  it('renders copyright notice', () => {
    render(<LoginPage />);
    expect(screen.getByText(/EFPSA.*2025.*Tous droits reserves/)).toBeInTheDocument();
  });
});
