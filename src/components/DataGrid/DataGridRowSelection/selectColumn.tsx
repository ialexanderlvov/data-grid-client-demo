import type { ColumnDef } from '@tanstack/react-table';

import { IndeterminateCheckbox } from './IndeterminateCheckbox';

/**
 * Reserved id for the auto-injected row-selection column. The
 * header row uses this constant to skip the column when registering
 * `useSortable` items — the select column must stay anchored at the
 * left edge and can't be dragged. `useTanstackTable` injects it
 * whenever `enableRowSelection` is on, and seeds
 * `columnPinning.left` with this id so it sticks to the left of
 * the table.
 */
export const SELECT_COLUMN_ID = '__select__';

const headerCellStyle = { display: 'flex', justifyContent: 'center', width: '100%' };

/**
 * Auto-injected select-all / per-row checkbox column. Typed as
 * `ColumnDef<unknown>` to match the type-erased shape
 * `DataGridContext` uses for `Table<unknown>` — `useTanstackTable`
 * casts it to the consumer's `ColumnDef<TData>` at injection time.
 *
 * The column is locked down at the column-def level. None of those
 * affordances (sort, hide, resize, pin) make sense on a
 * system-managed checkbox column, and turning them off here keeps
 * the header cell from rendering their UI in the first place.
 */
export const selectColumn: ColumnDef<unknown> = {
	id: SELECT_COLUMN_ID,
	size: 48,
	minSize: 48,
	maxSize: 48,
	enableSorting: false,
	enableHiding: false,
	enableResizing: false,
	enablePinning: false,
	header: ({ table }) => (
		<div style={headerCellStyle}>
			<IndeterminateCheckbox
				checked={table.getIsAllRowsSelected()}
				indeterminate={table.getIsSomeRowsSelected()}
				onChange={table.getToggleAllRowsSelectedHandler()}
				aria-label='Select all rows'
			/>
		</div>
	),
	cell: ({ row }) => (
		<div style={headerCellStyle}>
			<IndeterminateCheckbox
				checked={row.getIsSelected()}
				disabled={!row.getCanSelect()}
				indeterminate={row.getIsSomeSelected()}
				onChange={row.getToggleSelectedHandler()}
				aria-label='Select row'
			/>
		</div>
	),
};
