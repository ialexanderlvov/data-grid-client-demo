'use no memo';

import { useMemo } from 'react';
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import type { Header } from '@tanstack/react-table';

import { cn } from '../../../utils/cn';
import { useDataGridContext } from '../DataGrid/hooks/useDataGridContext';
import { DataGridHeaderRowCell } from '../DataGridHeaderRowCell/DataGridHeaderRowCell';
import { DataGridSortableHeaderRowCell } from '../DataGridHeaderRowCell/DataGridSortableHeaderRowCell';
import { EXPAND_COLUMN_ID } from '../DataGridExpanding/expandColumn';
import { SELECT_COLUMN_ID } from '../DataGridRowSelection/selectColumn';

import type { DataGridHeaderRowProps } from './DataGridHeaderRow.props';

const SYSTEM_COLUMN_IDS: ReadonlySet<string> = new Set([EXPAND_COLUMN_ID, SELECT_COLUMN_ID]);

/**
 * Build the per-cell prop bundle shared between the plain
 * `DataGridHeaderRowCell` and its sortable variant. Centralising it
 * here keeps the two map paths in lockstep — if a new state-derived
 * prop is added, it lands on both cell variants at once.
 */
const deriveHeaderCellProps = (header: Header<unknown, unknown>) => ({
	key: header.id,
	header,
	pinned: header.column.getIsPinned(),
	sorted: header.column.getIsSorted(),
	filtered: header.column.getIsFiltered(),
	groupedIndex: header.column.getIsGrouped() ? header.column.getGroupedIndex() : (false as const),
});

/**
 * One row of header cells. Two render paths depending on whether
 * column drag-and-drop is enabled:
 *
 * - **DnD off**: a straight map over `headerGroup.headers` rendering
 *   the plain `DataGridHeaderRowCell` for each.
 * - **DnD on**: wraps the cells in a `SortableContext`, and renders
 *   the sortable variant of the header cell for user columns. System
 *   columns (select / expand) keep the plain variant — registering
 *   them with `useSortable` would inject a grip handle into the
 *   checkbox / expand column and add an unwanted drop target.
 */
export const DataGridHeaderRow = ({ headerGroup, className, ...props }: DataGridHeaderRowProps) => {
	const { enableColumnDragDrop } = useDataGridContext();

	// `items` for `SortableContext` must match the column ids used by
	// the cells' `useSortable({ id })`. Includes only the visible leaf
	// columns of THIS header row, in current order. System columns
	// (select / expand) are intentionally excluded — they stay
	// anchored at the left edge and can't be dragged.
	const sortableItems = useMemo(
		() => headerGroup.headers.filter((h) => !SYSTEM_COLUMN_IDS.has(h.column.id)).map((h) => h.column.id),
		[headerGroup.headers],
	);

	const rowClassName = cn('flex', className);

	if (!enableColumnDragDrop) {
		return (
			<div data-slot='data-grid-header-row' role='row' className={rowClassName} {...props}>
				{headerGroup.headers.map((header) => (
					<DataGridHeaderRowCell {...deriveHeaderCellProps(header)} />
				))}
			</div>
		);
	}

	return (
		<div data-slot='data-grid-header-row' role='row' className={rowClassName} {...props}>
			<SortableContext items={sortableItems} strategy={horizontalListSortingStrategy}>
				{headerGroup.headers.map((header) => {
					const cellProps = deriveHeaderCellProps(header);
					// See the component-level JSDoc for why system columns
					// stick with the plain variant inside the `SortableContext`.
					return SYSTEM_COLUMN_IDS.has(header.column.id) ? (
						<DataGridHeaderRowCell {...cellProps} />
					) : (
						<DataGridSortableHeaderRowCell {...cellProps} />
					);
				})}
			</SortableContext>
		</div>
	);
};
