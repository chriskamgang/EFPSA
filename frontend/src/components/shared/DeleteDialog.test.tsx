import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import DeleteDialog from '@/components/shared/DeleteDialog';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Loader2: ({ className }: { className?: string }) => <span data-testid="loader-icon" className={className} />,
  AlertTriangle: ({ className }: { className?: string }) => <span data-testid="alert-icon" className={className} />,
}));

// Mock Radix Dialog to render content directly (no portal/overlay complexity)
jest.mock('@/components/ui/dialog', () => ({
  Dialog: ({ children, open }: { children: React.ReactNode; open: boolean }) =>
    open ? <div data-testid="dialog">{children}</div> : null,
  DialogContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DialogHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DialogTitle: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <h2 className={className}>{children}</h2>
  ),
  DialogDescription: ({ children }: { children: React.ReactNode }) => <p>{children}</p>,
  DialogFooter: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('DeleteDialog', () => {
  const defaultProps = {
    open: true,
    onOpenChange: jest.fn(),
    onConfirm: jest.fn(),
    loading: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders nothing when open is false', () => {
    render(<DeleteDialog {...defaultProps} open={false} />);
    expect(screen.queryByText('Confirmer la suppression')).not.toBeInTheDocument();
  });

  it('renders with default title and description when open', () => {
    render(<DeleteDialog {...defaultProps} />);
    expect(screen.getByText('Confirmer la suppression')).toBeInTheDocument();
    expect(
      screen.getByText('Etes-vous sur de vouloir supprimer cet element ? Cette action est irreversible.')
    ).toBeInTheDocument();
  });

  it('renders with custom title and description', () => {
    render(
      <DeleteDialog
        {...defaultProps}
        title="Supprimer la filiere"
        description="Voulez-vous vraiment supprimer cette filiere ?"
      />
    );
    expect(screen.getByText('Supprimer la filiere')).toBeInTheDocument();
    expect(screen.getByText('Voulez-vous vraiment supprimer cette filiere ?')).toBeInTheDocument();
  });

  it('renders Annuler and Supprimer buttons', () => {
    render(<DeleteDialog {...defaultProps} />);
    expect(screen.getByText('Annuler')).toBeInTheDocument();
    expect(screen.getByText('Supprimer')).toBeInTheDocument();
  });

  it('calls onOpenChange(false) when Annuler is clicked', () => {
    render(<DeleteDialog {...defaultProps} />);
    fireEvent.click(screen.getByText('Annuler'));
    expect(defaultProps.onOpenChange).toHaveBeenCalledWith(false);
  });

  it('calls onConfirm when Supprimer is clicked', () => {
    render(<DeleteDialog {...defaultProps} />);
    fireEvent.click(screen.getByText('Supprimer'));
    expect(defaultProps.onConfirm).toHaveBeenCalled();
  });

  it('disables buttons when loading is true', () => {
    render(<DeleteDialog {...defaultProps} loading={true} />);
    expect(screen.getByText('Annuler').closest('button')).toBeDisabled();
    expect(screen.getByText('Supprimer').closest('button')).toBeDisabled();
  });

  it('shows loader icon when loading', () => {
    render(<DeleteDialog {...defaultProps} loading={true} />);
    expect(screen.getByTestId('loader-icon')).toBeInTheDocument();
  });
});
