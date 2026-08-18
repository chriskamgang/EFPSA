import React from 'react';
import { render, screen } from '@testing-library/react';
import DashboardPage from '@/app/(admin)/dashboard/page';

// Mock the AuthContext
const mockUser = {
  id: 1,
  nom: 'Dupont',
  prenom: 'Jean',
  compte: 'jdupont',
  email: 'jean@efpsa.com',
  telephone: '123456',
  role: 'admin',
  estActif: true,
  derniereConnexion: '2025-01-01',
  etablissementId: 1,
  createdAt: '2025-01-01',
  updatedAt: '2025-01-01',
};

const mockUseAuth = jest.fn();
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

// Mock lucide-react
jest.mock('lucide-react', () => ({
  Users: ({ className }: { className?: string }) => <span data-testid="users-icon" className={className} />,
  CreditCard: ({ className }: { className?: string }) => <span data-testid="creditcard-icon" className={className} />,
  GraduationCap: ({ className }: { className?: string }) => <span data-testid="grad-icon" className={className} />,
  TrendingUp: ({ className }: { className?: string }) => <span data-testid="trending-icon" className={className} />,
  Calendar: ({ className }: { className?: string }) => <span data-testid="calendar-icon" className={className} />,
  UserCheck: ({ className }: { className?: string }) => <span data-testid="usercheck-icon" className={className} />,
}));

describe('DashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders welcome message with user name', () => {
    mockUseAuth.mockReturnValue({ user: mockUser, token: 'token', loading: false, login: jest.fn(), logout: jest.fn() });
    render(<DashboardPage />);
    expect(screen.getByText(/Bienvenue, Jean Dupont !/)).toBeInTheDocument();
  });

  it('renders fallback when user is null', () => {
    mockUseAuth.mockReturnValue({ user: null, token: null, loading: false, login: jest.fn(), logout: jest.fn() });
    render(<DashboardPage />);
    expect(screen.getByText(/Bienvenue, Utilisateur !/)).toBeInTheDocument();
    expect(screen.getByText(/Non connecte/)).toBeInTheDocument();
  });

  it('renders stat cards', () => {
    mockUseAuth.mockReturnValue({ user: mockUser, token: 'token', loading: false, login: jest.fn(), logout: jest.fn() });
    render(<DashboardPage />);
    expect(screen.getByText('Etudiants inscrits')).toBeInTheDocument();
    expect(screen.getByText('Inscriptions')).toBeInTheDocument();
    expect(screen.getByText('Paiements recus')).toBeInTheDocument();
    expect(screen.getByText('Taux de recouvrement')).toBeInTheDocument();
  });

  it('renders exercise badge', () => {
    mockUseAuth.mockReturnValue({ user: mockUser, token: 'token', loading: false, login: jest.fn(), logout: jest.fn() });
    render(<DashboardPage />);
    expect(screen.getAllByText(/EXERCICE OUVERT/)).toHaveLength(2);
  });

  it('renders activity and alert sections', () => {
    mockUseAuth.mockReturnValue({ user: mockUser, token: 'token', loading: false, login: jest.fn(), logout: jest.fn() });
    render(<DashboardPage />);
    expect(screen.getByText('Activites recentes')).toBeInTheDocument();
    expect(screen.getByText('Aucune activite recente')).toBeInTheDocument();
    expect(screen.getByText('Alertes')).toBeInTheDocument();
    expect(screen.getByText('Aucune alerte')).toBeInTheDocument();
  });

  it('renders connected user info bar', () => {
    mockUseAuth.mockReturnValue({ user: mockUser, token: 'token', loading: false, login: jest.fn(), logout: jest.fn() });
    render(<DashboardPage />);
    expect(screen.getByText(/UTILISATEUR CONNECTE : Jean Dupont/)).toBeInTheDocument();
  });
});
