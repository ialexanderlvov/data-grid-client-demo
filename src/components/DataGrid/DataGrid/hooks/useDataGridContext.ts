import { useContext } from 'react';

import { DataGridContext, type DataGridContextValue } from '../DataGridContext';

/**
 * Read the `DataGridContext` from inside any slot component. Throws when
 * the consumer forgot to wrap the slots in `<DataGrid>`, instead of
 * silently returning a stale default — failures show up at the call site
 * the developer is actually editing.
 *
 * The optional `TData` parameter lets callers narrow `table` /
 * `renderRowDetail` to their specific row shape; under the hood the cast
 * is identity-only since the context value is generic.
 */
export function useDataGridContext<TData = unknown>(): DataGridContextValue<TData> {
	const ctx = useContext(DataGridContext);
	if (ctx === null) {
		throw new Error('DataGrid.* components must be used inside <DataGrid>');
	}
	return ctx as unknown as DataGridContextValue<TData>;
}
