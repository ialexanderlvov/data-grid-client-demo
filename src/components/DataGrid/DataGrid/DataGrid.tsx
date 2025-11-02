import type { RowData } from '@tanstack/react-table';

import { DataGridColumnDragDropProvider } from '../DataGridColumnDragDrop/DataGridColumnDragDropProvider';
import { DataGridContext, type DataGridContextValue } from './DataGridContext';

import type { DataGridProps } from './DataGrid.props';

/**
 * Thin renderer for the DataGrid. Receives the `grid` value produced by
 * `useDataGrid()` (which owns the TanStack table instance, cell-interaction
 * state, and DOM container refs) and plugs it straight into
 * `DataGridContext` so the slot descendants (`<DataGridHeader/>`,
 * `<DataGridBody/>`, filters, pagination, etc.) can read it.
 *
 * When column drag-and-drop is enabled, `children` are wrapped in
 * `DataGridColumnDragDropProvider` so the DnD listeners mount above the
 * header row in the React tree.
 */
export const DataGrid = <TData extends RowData>({ grid, children }: DataGridProps<TData>) => {
	const inner = grid.enableColumnDragDrop ? (
		<DataGridColumnDragDropProvider>{children}</DataGridColumnDragDropProvider>
	) : (
		children
	);
	return <DataGridContext.Provider value={grid as DataGridContextValue}>{inner}</DataGridContext.Provider>;
};
