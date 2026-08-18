import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import FilieresPage from '@/app/(admin)/structure/filieres/page';

// Mock api
const mockGet = jest.fn();
const mockPost = jest.fn();
const mockPut = jest.fn();
const mockDelete = jest.fn();

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
    put: (...args: unknown[]) => mockPut(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  },
}));

// Mock react-hot-toast
jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: Object.assign(jest.fn(), {
    success: jest.fn(),
    error: jest.fn(),
  }),
}));

// Mock lucide-react
jest.mock('lucide-react', () => ({
  Plus: ({ className }: { className?: string }) => <span data-testid="plus-icon" className={className} />,
  Loader2: ({ className }: { className?: string }) => <span data-testid="loader-icon" className={className} />,
  Layers: ({ className }: { className?: string }) => <span data-testid="layers-icon" className={className} />,
  Pencil: ({ className }: { className?: string }) => <span data-testid="pencil-icon" className={className} />,
  Trash2: ({ className }: { className?: string }) => <span data-testid="trash-icon" className={className} />,
  AlertTriangle: ({ className }: { className?: string }) => <span data-testid="alert-icon" className={className} />,
}));

// Mock the Dialog components from Radix (simplify for testing)
jest.mock('@/components/ui/dialog', () => ({
  Dialog: ({ children, open }: { children: React.ReactNode; open: boolean }) =>
    open ? <div data-testid="dialog">{children}</div> : null,
  DialogContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DialogHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DialogTitle: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
  DialogFooter: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const mockFilieres = [
  { id: 1, code: 'PS', libelle: 'PERSONNELS SANITAIRES', categorie: 'SAN', montantInscription: 30000, createdAt: '', updatedAt: '' },
  { id: 2, code: 'PHY', libelle: 'PHYSIOTHERAPY', categorie: 'SAN', montantInscription: 30000, createdAt: '', updatedAt: '' },
];

function renderWithQueryClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      {ui}
    </QueryClientProvider>
  );
}

describe('FilieresPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGet.mockResolvedValue({ data: mockFilieres });
  });

  it('renders page title and subtitle', async () => {
    renderWithQueryClient(<FilieresPage />);
    expect(screen.getByText('Filieres')).toBeInTheDocument();
    expect(screen.getByText(/Gestion des filieres/)).toBeInTheDocument();
  });

  it('renders Nouveau button', () => {
    renderWithQueryClient(<FilieresPage />);
    expect(screen.getByText('Nouveau')).toBeInTheDocument();
  });

  it('displays data from API in the table', async () => {
    renderWithQueryClient(<FilieresPage />);
    await waitFor(() => {
      expect(screen.getByText('PS')).toBeInTheDocument();
    });
    expect(screen.getByText('PERSONNELS SANITAIRES')).toBeInTheDocument();
    expect(screen.getByText('PHY')).toBeInTheDocument();
    expect(screen.getByText('PHYSIOTHERAPY')).toBeInTheDocument();
  });

  it('shows the count of filieres', async () => {
    renderWithQueryClient(<FilieresPage />);
    await waitFor(() => {
      expect(screen.getByText('Liste des filieres (2)')).toBeInTheDocument();
    });
  });

  it('opens create dialog when Nouveau is clicked', async () => {
    renderWithQueryClient(<FilieresPage />);
    fireEvent.click(screen.getByText('Nouveau'));
    await waitFor(() => {
      expect(screen.getByText('Nouvelle filiere')).toBeInTheDocument();
    });
  });

  it('shows loading state while fetching', () => {
    mockGet.mockReturnValue(new Promise(() => {})); // never resolves
    renderWithQueryClient(<FilieresPage />);
    expect(screen.getByText('Chargement...')).toBeInTheDocument();
  });

  it('calls api.get to fetch filieres', async () => {
    renderWithQueryClient(<FilieresPage />);
    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith('/filieres');
    });
  });

  it('renders column headers', async () => {
    renderWithQueryClient(<FilieresPage />);
    await waitFor(() => {
      expect(screen.getByText('Code Filiere')).toBeInTheDocument();
    });
    expect(screen.getByText('Categorie')).toBeInTheDocument();
    expect(screen.getByText('Libelle')).toBeInTheDocument();
    expect(screen.getByText('Montant inscription')).toBeInTheDocument();
  });
});
