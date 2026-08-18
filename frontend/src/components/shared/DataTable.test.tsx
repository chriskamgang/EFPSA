import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import DataTable, { Column } from '@/components/shared/DataTable';

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  Pencil: ({ className }: { className?: string }) => <span data-testid="pencil-icon" className={className} />,
  Trash2: ({ className }: { className?: string }) => <span data-testid="trash-icon" className={className} />,
  Loader2: ({ className }: { className?: string }) => <span data-testid="loader-icon" className={className} />,
}));

interface TestItem {
  id: number;
  name: string;
  code: string;
}

const columns: Column<TestItem>[] = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
];

const mockData: TestItem[] = [
  { id: 1, name: 'Item One', code: 'A001' },
  { id: 2, name: 'Item Two', code: 'A002' },
];

describe('DataTable', () => {
  it('shows loading state when loading is true', () => {
    render(<DataTable columns={columns} data={[]} loading={true} />);
    expect(screen.getByText('Chargement...')).toBeInTheDocument();
  });

  it('shows empty state when data is empty and not loading', () => {
    render(<DataTable columns={columns} data={[]} loading={false} />);
    expect(screen.getByText('Aucun element trouve.')).toBeInTheDocument();
  });

  it('renders column headers', () => {
    render(<DataTable columns={columns} data={mockData} />);
    expect(screen.getByText('Code')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
  });

  it('renders data rows', () => {
    render(<DataTable columns={columns} data={mockData} />);
    expect(screen.getByText('A001')).toBeInTheDocument();
    expect(screen.getByText('Item One')).toBeInTheDocument();
    expect(screen.getByText('A002')).toBeInTheDocument();
    expect(screen.getByText('Item Two')).toBeInTheDocument();
  });

  it('renders Actions column when onEdit is provided', () => {
    const onEdit = jest.fn();
    render(<DataTable columns={columns} data={mockData} onEdit={onEdit} />);
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  it('does not render Actions column when no callbacks provided', () => {
    render(<DataTable columns={columns} data={mockData} />);
    expect(screen.queryByText('Actions')).not.toBeInTheDocument();
  });

  it('calls onEdit with the correct item when edit button is clicked', () => {
    const onEdit = jest.fn();
    render(<DataTable columns={columns} data={mockData} onEdit={onEdit} />);
    const editButtons = screen.getAllByTitle('Modifier');
    fireEvent.click(editButtons[0]);
    expect(onEdit).toHaveBeenCalledWith(mockData[0]);
  });

  it('calls onDelete with the correct item when delete button is clicked', () => {
    const onDelete = jest.fn();
    render(<DataTable columns={columns} data={mockData} onDelete={onDelete} />);
    const deleteButtons = screen.getAllByTitle('Supprimer');
    fireEvent.click(deleteButtons[1]);
    expect(onDelete).toHaveBeenCalledWith(mockData[1]);
  });

  it('renders custom column content via render function', () => {
    const columnsWithRender: Column<TestItem>[] = [
      { key: 'code', label: 'Code', render: (item) => <strong>{item.code}!</strong> },
      { key: 'name', label: 'Name' },
    ];
    render(<DataTable columns={columnsWithRender} data={mockData} />);
    expect(screen.getByText('A001!')).toBeInTheDocument();
  });

  it('renders custom actions when actions prop is provided', () => {
    const actions = (item: TestItem) => <button>Custom {item.id}</button>;
    render(<DataTable columns={columns} data={mockData} actions={actions} />);
    expect(screen.getByText('Custom 1')).toBeInTheDocument();
    expect(screen.getByText('Custom 2')).toBeInTheDocument();
  });
});
