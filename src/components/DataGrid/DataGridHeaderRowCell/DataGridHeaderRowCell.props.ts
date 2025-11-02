import type { HTMLAttributes, ReactNode, Ref } from 'react';
import type { ColumnPinningPosition, Header, SortDirection } from '@tanstack/react-table';

/** Props for the memoized `<DataGridHeaderRowCell>`. The state-derived
 *  values (`pinned` / `sorted` / `filtered` / `groupedIndex`) are
 *  pre-computed by `<DataGridHeaderRow>` and threaded through as
 *  per-cell snapshots so the cell can shallow-compare them in its
 *  memo comparator. */
export type DataGridHeaderRowCellProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & {
	header: Header<unknown, unknown>;
	/**
	 * Snapshot of `header.column.getIsPinned()`. Threaded as a prop
	 * so the memo busts on a pin / unpin click (the pin buttons need
	 * to swap variants). Sticky positioning itself flows through CSS
	 * variables, so outside of the pin / unpin flip this prop stays
	 * stable.
	 */
	pinned?: ColumnPinningPosition | false;
	/**
	 * Snapshot of `header.column.getIsSorted()`. Threaded so the memo
	 * busts when the column's sort direction flips. `false` when
	 * unsorted, `'asc'` / `'desc'` when actively sorted.
	 */
	sorted?: SortDirection | false;
	/**
	 * Whether this column currently has a filter value applied.
	 * Threaded as a per-cell boolean so the memo busts only when this
	 * column's filter flips on or off — the filter icon swaps to its
	 * active style.
	 */
	filtered?: boolean;
	/**
	 * Position of this column in `state.grouping` (0-based), or
	 * `false` when the column is not currently grouped. Threaded as
	 * a per-cell value so the memo busts only when this column joins
	 * or leaves the grouping.
	 */
	groupedIndex?: number | false;
	/**
	 * Forwarded to the cell's root element.
	 * `DataGridSortableHeaderRowCell` passes `useSortable().setNodeRef`
	 * here so dnd-kit can attach its drag transform directly to the
	 * cell node.
	 */
	ref?: Ref<HTMLDivElement>;
	/**
	 * Optional render slot for a drag-handle button (or any other
	 * leading affordance). Sits left of the header content. Only the
	 * sortable variant supplies it; the plain variant leaves it
	 * `undefined`.
	 */
	dragHandle?: ReactNode;
};
